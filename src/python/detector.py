"""
Nova detector — neural vision backend.

This script is spawned as a subprocess by the Electron main process when armed.
It captures the screen, runs inference, applies aim assist, and outputs JSON
lines on stdout that the main process forwards to the renderer.

Usage:
    python detector.py --config '<json-config-string>'

Requirements:
    pip install onnxruntime mss numpy pyautogui
    (Optional for GPU) pip install onnxruntime-gpu
"""

import sys
import json
import time
import argparse
import threading
from typing import Optional

# Lazy imports so we can emit errors gracefully if libs are missing
try:
    import numpy as np
    import mss
    import pyautogui
    pyautogui.FAILSAFE = False
    _DEPS_OK = True
except ImportError as e:
    _DEPS_OK = False
    _DEPS_ERROR = str(e)


def emit(payload: dict) -> None:
    """Write a single JSON line to stdout."""
    print(json.dumps(payload), flush=True)


def emit_error(msg: str) -> None:
    print(msg, file=sys.stderr, flush=True)


# ─── ONNX session ─────────────────────────────────────────────────────────────

def load_model(model_path: str, backend: str):
    """Load the ONNX model. Returns session or None on failure."""
    if not model_path:
        return None
    try:
        import onnxruntime as ort
        providers = (
            ['TensorrtExecutionProvider', 'CUDAExecutionProvider', 'CPUExecutionProvider']
            if backend == 'tensorrt'
            else ['CUDAExecutionProvider', 'CPUExecutionProvider']
        )
        session = ort.InferenceSession(model_path, providers=providers)
        return session
    except Exception as e:
        emit_error(f"Model load failed: {e}")
        return None


# ─── Inference helpers ────────────────────────────────────────────────────────

def preprocess(img_bgr: 'np.ndarray', size: int = 640) -> 'np.ndarray':
    """Resize and normalize a BGR frame to NCHW float32."""
    h, w = img_bgr.shape[:2]
    scale = size / max(h, w)
    new_w, new_h = int(w * scale), int(h * scale)
    resized = np.zeros((size, size, 3), dtype=np.uint8)
    # Manual resize via numpy slice (avoids cv2 dependency)
    import ctypes
    try:
        import cv2
        frame = cv2.resize(img_bgr, (new_w, new_h))
    except ImportError:
        # Fall back to nearest-neighbor resize without cv2
        frame = img_bgr[
            np.round(np.linspace(0, h - 1, new_h)).astype(int), :, :
        ][:, np.round(np.linspace(0, w - 1, new_w)).astype(int), :]

    resized[:new_h, :new_w] = frame
    tensor = resized.astype(np.float32) / 255.0
    tensor = tensor.transpose(2, 0, 1)[np.newaxis]  # HWC → NCHW
    return tensor, scale


def parse_detections(output: 'np.ndarray', confidence_threshold: float, scale: float, scr_w: int, scr_h: int):
    """
    Parse YOLOv8 output tensor (shape [1, 84, 8400]) → list of [x,y,w,h,conf].
    Coordinates are returned in screen pixels.
    """
    preds = output[0].T  # [8400, 84]
    scores = preds[:, 4:].max(axis=1)
    mask = scores >= confidence_threshold
    preds = preds[mask]
    scores = scores[mask]

    if len(preds) == 0:
        return []

    boxes = preds[:, :4]  # cx, cy, w, h  (model space, 640x640)
    size = 640
    cx = boxes[:, 0] / scale
    cy = boxes[:, 1] / scale
    bw = boxes[:, 2] / scale
    bh = boxes[:, 3] / scale

    results = []
    for i in range(len(preds)):
        results.append({
            'x': float(cx[i]),
            'y': float(cy[i]),
            'w': float(bw[i]),
            'h': float(bh[i]),
            'confidence': float(scores[i]),
        })
    return results


# ─── Aim assist math ──────────────────────────────────────────────────────────

def aim_toward(
    target_x: float, target_y: float,
    curr_x: float, curr_y: float,
    strength: float, smoothing: float,
    mode: str, prediction: float,
    snap_strength: float,
    humanization: float,
    prev_dx: float, prev_dy: float,
) -> tuple[float, float]:
    """
    Compute the mouse delta to apply for one frame.
    Returns (dx, dy) in pixels.
    """
    dx_raw = target_x - curr_x
    dy_raw = target_y - curr_y
    dist = (dx_raw ** 2 + dy_raw ** 2) ** 0.5

    if dist < 1.0:
        return 0.0, 0.0

    # Prediction: blend with previous delta
    pred_factor = prediction / 100.0
    dx = dx_raw + prev_dx * pred_factor
    dy = dy_raw + prev_dy * pred_factor

    # Strength scale
    factor = strength / 100.0

    if mode == 'flick':
        # Move most of the way in one frame
        move_frac = min(1.0, (snap_strength / 100.0) * 0.8 + 0.2)
        dx = dx * factor * move_frac
        dy = dy * factor * move_frac
    else:
        # Tracking: smooth interpolation
        smooth_factor = 1.0 - (smoothing / 100.0) * 0.9
        dx = dx * factor * smooth_factor
        dy = dy * factor * smooth_factor

    # Humanization: add small random perturbation
    if humanization > 0:
        import random
        noise_scale = (humanization / 100.0) * 2.0
        dx += random.gauss(0, noise_scale)
        dy += random.gauss(0, noise_scale)

    return dx, dy


# ─── Main loop ────────────────────────────────────────────────────────────────

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--config', type=str, default='{}')
    args = parser.parse_args()

    try:
        config = json.loads(args.config)
    except json.JSONDecodeError:
        emit_error("Invalid config JSON")
        sys.exit(1)

    if not _DEPS_OK:
        emit_error(f"Missing dependency: {_DEPS_ERROR}. Run: pip install onnxruntime mss numpy pyautogui")
        # Still run in stat-only mode so the UI shows detector is alive
        _run_stub()
        return

    profiles: list = config.get('profiles', [])
    active_id: str = config.get('activeProfileId', '')
    profile = next((p for p in profiles if p['id'] == active_id), profiles[0] if profiles else {})

    aim_cfg = profile.get('aim', {})
    mouse_cfg = profile.get('mouse', {})
    target_cfg = profile.get('target', {})
    model_cfg = config.get('model', {})

    strength = aim_cfg.get('strength', 45)
    fov = aim_cfg.get('fov', 120)
    smoothing = aim_cfg.get('smoothing', 60)
    mode = aim_cfg.get('mode', 'tracking')
    prediction = aim_cfg.get('prediction', 20)
    snap_strength = aim_cfg.get('snapStrength', 30)
    humanization = mouse_cfg.get('humanization', 40)
    confidence = target_cfg.get('confidence', 0.55)
    bone = target_cfg.get('bonePriority', 'head')
    model_path = model_cfg.get('path', '')
    backend = model_cfg.get('backend', 'onnx')

    session = load_model(model_path, backend)

    prev_dx, prev_dy = 0.0, 0.0
    frame_count = 0
    fps_timer = time.time()

    with mss.mss() as sct:
        monitor = sct.monitors[1]  # primary monitor
        scr_w, scr_h = monitor['width'], monitor['height']

        # Capture region: FOV circle bounding box centered on screen
        region_size = max(fov * 2, 64)

        while True:
            t0 = time.perf_counter()

            # Screen capture — FOV region
            cx_screen = scr_w // 2
            cy_screen = scr_h // 2
            left = max(0, cx_screen - region_size // 2)
            top = max(0, cy_screen - region_size // 2)
            region = {
                'left': left, 'top': top,
                'width': min(region_size, scr_w - left),
                'height': min(region_size, scr_h - top),
            }

            raw = sct.grab(region)
            frame = np.frombuffer(raw.raw, dtype=np.uint8).reshape(raw.height, raw.width, 4)
            frame_bgr = frame[:, :, :3]  # Drop alpha

            detections = []
            target = None

            if session is not None:
                try:
                    tensor, scale = preprocess(frame_bgr)
                    input_name = session.get_inputs()[0].name
                    output = session.run(None, {input_name: tensor})[0]
                    detections = parse_detections(output, confidence, scale, region_size, region_size)
                except Exception as e:
                    emit_error(f"Inference error: {e}")

            if detections:
                # Pick target closest to center of capture region
                center = (region_size / 2, region_size / 2)
                target = min(detections, key=lambda d: (d['x'] - center[0]) ** 2 + (d['y'] - center[1]) ** 2)

                # Convert to screen coords
                target_screen_x = left + target['x']
                target_screen_y = top + (
                    target['y'] - target['h'] * 0.4  # Offset upward for head bone
                    if bone == 'head'
                    else target['y'] - target['h'] * 0.25 if bone == 'neck'
                    else target['y']
                )

                # Current mouse position
                curr_x, curr_y = pyautogui.position()

                # Distance check (FOV gate)
                dist = ((target_screen_x - curr_x) ** 2 + (target_screen_y - curr_y) ** 2) ** 0.5
                if dist <= fov:
                    dx, dy = aim_toward(
                        target_screen_x, target_screen_y,
                        float(curr_x), float(curr_y),
                        strength, smoothing, mode, prediction, snap_strength,
                        humanization, prev_dx, prev_dy,
                    )
                    if abs(dx) > 0.5 or abs(dy) > 0.5:
                        pyautogui.moveRel(dx, dy, duration=0)
                    prev_dx, prev_dy = dx, dy
                else:
                    prev_dx, prev_dy = 0.0, 0.0
            else:
                prev_dx, prev_dy = 0.0, 0.0

            # FPS tracking
            frame_count += 1
            elapsed = time.time() - fps_timer
            if elapsed >= 0.5:
                fps = frame_count / elapsed
                ms = (time.perf_counter() - t0) * 1000
                emit({
                    'fps': round(fps, 1),
                    'detections': len(detections),
                    'ms': round(ms, 2),
                    'target': target,
                })
                frame_count = 0
                fps_timer = time.time()


def _run_stub() -> None:
    """Runs in stub mode — emits fake stats so UI shows detector is alive without deps."""
    import random
    while True:
        emit({'fps': 0, 'detections': 0, 'ms': 0, 'target': None})
        time.sleep(1)


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        sys.exit(0)
    except Exception as e:
        emit_error(f"Fatal: {e}")
        sys.exit(1)
