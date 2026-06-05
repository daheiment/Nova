# Nova

**Premium game testing hub with neural vision aim assist controls.**

Nova is a developer tool for game developers. It runs a neural vision detector (YOLO/ONNX) against your screen and applies configurable aim assist to test how aim mechanics feel at various intensities — all from a clean, modern desktop UI.

---

## Download

Head to [Releases](https://github.com/daheiment/Nova/releases) and grab the latest:

| Platform | File |
|---|---|
| Windows | `Nova-Setup-x.x.x.exe` |
| macOS | `Nova-x.x.x.dmg` |
| Linux | `Nova-x.x.x.AppImage` |

No extra dependencies needed — Python is bundled inside the app.

---

## Running from source

**Prerequisites:** Node.js 20+, Python 3.10+

```bash
git clone https://github.com/daheiment/Nova.git
cd Nova

# Install Node dependencies
npm install

# Install Python dependencies (for dev mode detector)
pip install onnxruntime mss numpy pyautogui

# Start in dev mode
npm run dev
```

---

## Building a release yourself

```bash
# 1. Build the bundled Python detector (run once per platform)
python scripts/build-detector.py

# 2. Package for your current platform
npm run build:win    # Windows → release/Nova-Setup-x.x.x.exe
npm run build:mac    # macOS  → release/Nova-x.x.x.dmg
npm run build:linux  # Linux  → release/Nova-x.x.x.AppImage
```

---

## Releasing a new version

1. Bump `"version"` in `package.json`
2. Commit and push
3. Create and push a tag: `git tag v1.x.x && git push origin v1.x.x`

GitHub Actions will automatically build all three platforms and publish a release.

---

## Setting up your model

Nova uses YOLOv8-format ONNX models for detection.

1. Train or obtain a YOLOv8 model for your game's entities
2. Export to ONNX: `yolo export model=best.pt format=onnx`
3. Open Nova → **Target** page → paste the path to your `.onnx` file

---

## Pages

| Page | What it does |
|---|---|
| **Dashboard** | Arm/disarm toggle, live detection stats, FOV visualizer |
| **Aim** | Strength, smoothing, FOV, flick vs tracking mode, prediction |
| **Mouse** | Humanization, acceleration curve, jitter, recoil control |
| **Target** | Bone priority, confidence threshold, model configuration |
| **Profiles** | Save and switch named configurations |
| **Assistant** | Built-in AI that explains every feature (works offline) |
| **Settings** | Hotkeys, overlay, auto-update, OpenAI API key |

---

## Nova Assistant

The built-in assistant explains every feature — no internet required.  
Optionally add an OpenAI API key in **Settings → Nova Assistant** for GPT-powered answers.

---

## Tech stack

- **Electron 30** + **electron-vite**
- **React 18** + **TypeScript**
- **Tailwind CSS** + **Framer Motion**
- **Python** (PyInstaller-bundled) for neural vision inference
- **ONNX Runtime** for model inference
- **electron-updater** for auto-updates via GitHub Releases
