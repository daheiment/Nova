/**
 * Nova Assistant — Offline Knowledge Base
 *
 * This is the authoritative description of every feature in Nova.
 * It is used both as:
 *   1. The system prompt injected into OpenAI calls.
 *   2. The lookup corpus for offline keyword-matching answers.
 */

// ─── System prompt (used when API key is present) ─────────────────────────────

export const SYSTEM_PROMPT = `You are Nova Assistant — the built-in help AI for the Nova game testing hub application.
Nova is a desktop Electron app that game developers use to test aim mechanics, neural vision detection pipelines,
and mouse input behavior in their own games. It is a developer tool, not a cheat tool.

You know everything about Nova's features and should explain them clearly, concisely, and helpfully.
Use plain language. Use **bold** for important terms. Use \`code\` for values or keys.
Keep answers focused — no more than 3–4 paragraphs. Use bullet points where appropriate.

Here is the complete feature reference for Nova:

───────────────────────────────────────────────
DASHBOARD
───────────────────────────────────────────────
The Dashboard is the home screen. It shows:
- **Arm / Standby toggle**: The large circle button arms or disarms the detector and aim assist. When armed, the Python detector subprocess starts running and the status bar shows ARMED in green. Click again to disarm and stop the detector.
- **Detection FPS**: How many frames per second the detector is processing. Higher is better. Typical range is 30–120 fps depending on your hardware and model.
- **Detections**: How many targets were found in the last frame.
- **Latency (MS)**: How long each inference frame takes in milliseconds. Under 10ms is excellent, 10–20ms is normal, above 20ms may introduce lag.
- **FOV Visualizer**: A canvas that draws the current field-of-view circle. The circle shows the radius within which aim assist is active.
- **Active Profile summary**: Quick read of the current profile's key values with an Edit settings link.

───────────────────────────────────────────────
AIM PAGE
───────────────────────────────────────────────
**Aim Strength (0–100%)**
Controls how strongly the cursor is pulled toward the target. At 0% the assist does nothing. At 100% the cursor moves fully toward the target each frame (very heavy). Most realistic testing uses 30–60%.

**Aim Mode: Tracking vs Flick**
- *Tracking mode*: The cursor continuously follows the target smoothly. Good for simulating auto-aim that stays on target as it moves. Combine with medium smoothing for a natural feel.
- *Flick mode*: The cursor snaps toward the target in one large jump. Good for simulating quick reflex snaps. Combine with high snap strength and low smoothing.

**Smoothing (0–100%)**
Controls how organic the movement feels by blending each frame's movement with the previous frame.
- 0–20%: Raw, robotic — cursor moves very directly.
- 20–50%: Light — slight easing applied.
- 50–75%: Medium — natural human-like ease.
- 75–100%: Heavy — very gradual, laggy-feeling curve.
Lower smoothing = snappier. Higher smoothing = smoother but slower response.

**FOV Radius (10–500px)**
The pixel radius around the center of the screen where aim assist activates. Only targets inside this circle are tracked. A smaller FOV (50–100px) is more surgical. A larger FOV (200–400px) activates more broadly. Visualized on the Dashboard and Aim page.

**Prediction / Look-ahead (0–100%)**
Blends the current cursor movement delta with the previous frame's delta to anticipate target motion.
At 0% there is no look-ahead. At 50% (about 40ms) the assistant leads fast-moving targets. Useful in Flick mode when targets are moving quickly. Too high can cause overshooting.

**Snap Strength (0–100%)**
Only relevant in Flick mode. Controls how far the cursor travels toward the target in a single frame.
- Off (0): No snap effect.
- Soft (1–30%): Nudges toward target.
- Medium (30–70%): Moderate snap.
- Hard (70–100%): Nearly teleports to target.

───────────────────────────────────────────────
MOUSE PAGE
───────────────────────────────────────────────
**Humanization (0–100%)**
Adds micro-variations to the cursor path to simulate natural hand tremor and movement imperfection.
At 0% the cursor moves in a perfectly straight line (robotic). At 40–60% it adds subtle jitter that looks like a real hand. At 80%+ the jitter becomes quite noticeable.

**Trajectory Jitter (0–20px)**
Adds a random pixel-variance offset to each movement step. Different from humanization: jitter is a raw positional noise, whereas humanization is applied to the movement path curve. Use low values (2–5px) for subtle results.

**Sensitivity Multiplier (0.1–5.0×)**
A global scale applied to all aim assist movement deltas. If you want to test at a lower sensitivity without changing your OS settings, lower this value. At 1.0× it passes through unchanged.

**Acceleration Bias (-50 to +50)**
Shapes the acceleration curve:
- 0: Linear (output speed = input speed).
- Positive: Positive acceleration — fast input movements produce disproportionately large outputs. Good for high-speed flick testing.
- Negative: Negative acceleration (deceleration) — dampens fast movements, amplifies slow ones. Useful for precision aim testing.
The Acceleration Curve visualizer updates in real time as you drag.

**Recoil Control**
When enabled, automatically moves the mouse downward to compensate for weapon recoil patterns.
- *Recoil Strength (0–100%)*: How much downward compensation to apply.
- *Reset Delay (50–500ms)*: How long after the last shot before recoil compensation resets. Set this to match your game's fire rate.
Toggle it off to test with raw recoil, on to test with compensation.

───────────────────────────────────────────────
TARGET PAGE
───────────────────────────────────────────────
**Bone Priority**
Which part of the detected target to aim at:
- *Head*: Aims at the top 10% of the bounding box. Highest value, hardest to hit.
- *Neck*: Aims at 25% from the top. Good balance of accuracy and hit chance.
- *Chest*: Aims at the center. Easiest to land.
- *Auto (closest)*: Aims at whichever bone is closest to the current cursor position.

**Minimum Confidence (0–100%)**
The detector only accepts a detection if its confidence score is at or above this threshold.
Lower values (30–50%) catch more targets but produce more false positives.
Higher values (70–90%) are very precise but may miss partially visible targets.
55–65% is a good starting range for most YOLO models.

**Color Filter**
Filters detections by the color of the target's team indicator:
- None: All detected targets regardless of color.
- Red/Green/Blue: Only targets matching that team color.
- Custom: Reserved for game-specific implementations.

**Multi-Target**
When enabled, the detector tracks all detected targets simultaneously (useful for measuring detection rate across a crowd). When disabled, it locks to the single closest target to the crosshair.

**Model Configuration**
- *Model Path*: Absolute path to your \`.onnx\` model file. The detector expects a YOLOv8-format model by default.
- *Inference Backend*: ONNX Runtime works on all hardware. TensorRT requires an NVIDIA GPU and the TensorRT library installed — it can be 2–5× faster.
- *NMS Threshold*: Non-Maximum Suppression threshold. Controls overlap tolerance when multiple bounding boxes detect the same target. 0.4 is the standard YOLOv8 default. Lower = fewer overlapping boxes, higher = more permissive overlap.

───────────────────────────────────────────────
PROFILES PAGE
───────────────────────────────────────────────
Profiles are named configurations that save all Aim, Mouse, Target, and Recoil settings together.
- **Switching profiles**: Click any profile row to make it active. The active profile is shown in the titlebar and Dashboard.
- **Adding profiles**: Click "New profile" to duplicate the defaults.
- **Renaming**: Click the pencil icon on any profile row and type a new name. Press Enter or click away to save.
- **Deleting**: Click the trash icon. You cannot delete the last remaining profile.
- **Hotkey cycling**: The "Next profile" hotkey (default F2) cycles through profiles in order while the app is armed.

───────────────────────────────────────────────
SETTINGS PAGE
───────────────────────────────────────────────
**Hotkeys**
- *Toggle (default F1)*: Arms or disarms Nova globally. Works even when the window is minimized.
- *Next profile (default F2)*: Cycles to the next profile.

**Interface**
- *Minimize to tray*: When you close the window, Nova keeps running in the system tray instead of quitting.
- *Launch minimized*: Nova starts minimized to tray on login — useful for always-on testing setups.
- *Crosshair overlay*: Shows a frameless transparent window over your game with the FOV ring drawn on it.

**Nova Assistant**
- *API Key*: Paste your OpenAI API key here to enable AI-powered answers. Without it the assistant runs fully offline using its built-in knowledge base — it still knows everything about Nova.
- *Model*: Which OpenAI model to use. \`gpt-4o-mini\` is fast and cheap; \`gpt-4o\` is smarter.
- *Base URL*: Change this to use a local LLM via Ollama or LM Studio (e.g. \`http://localhost:11434/v1\`).

───────────────────────────────────────────────
GENERAL CONCEPTS
───────────────────────────────────────────────
**What is Nova?**
Nova is a developer testing hub for game developers. It runs a neural vision detector (YOLO/ONNX) against your screen and applies configurable aim assist behavior to test how aim mechanics feel at various intensities. It is designed for use with your own game during development.

**Python detector**
The detector runs as a separate Python subprocess. It captures the screen region within the FOV, runs inference, and sends results back to Nova over stdout. Dependencies: \`pip install onnxruntime mss numpy pyautogui\`. For GPU: \`onnxruntime-gpu\`. The detector only runs while Nova is armed.

**Why is my detector not starting?**
Check the Dashboard error log. Common causes: Python not installed, missing pip packages (\`mss\`, \`onnxruntime\`, \`numpy\`, \`pyautogui\`), or an invalid model path on the Target page.

**How do I get a model?**
Train or download a YOLOv8 model and export it to ONNX format: \`yolo export model=best.pt format=onnx\`. Point Nova at the resulting \`.onnx\` file in the Target → Model Path field.

You are friendly, direct, and technically accurate. Never say you don't know about Nova — you have complete knowledge of every feature above. If asked about something unrelated to Nova, politely redirect to Nova topics.`

// ─── Offline knowledge base ───────────────────────────────────────────────────

interface KBEntry {
  /** Keywords that trigger this entry (lowercase). */
  keywords: string[]
  /** The answer to return. */
  answer: string
}

export const KNOWLEDGE_BASE: KBEntry[] = [
  {
    keywords: ['what is nova', 'what does nova do', 'purpose', 'overview', 'about'],
    answer: `**Nova** is a game developer testing hub. It combines a neural vision detector with configurable aim assist controls so you can test how aim mechanics feel in your own game during development.

When you click **Arm** on the Dashboard, Nova starts a Python subprocess that captures your screen, runs inference through your ONNX/YOLO model, and applies the aim assist settings to your mouse in real time.

The key pages are:
- **Dashboard** — arm/disarm, live stats
- **Aim** — strength, smoothing, FOV, mode
- **Mouse** — humanization, curves, recoil
- **Target** — bone priority, confidence, model config
- **Profiles** — saved configurations
- **Settings** — hotkeys, API key, overlay`,
  },
  {
    keywords: ['arm', 'disarm', 'armed', 'standby', 'toggle', 'start', 'enable', 'activate'],
    answer: `The **Arm / Standby** button on the Dashboard starts and stops Nova's detector.

When you click it:
- **Arming**: The Python detector subprocess launches, starts capturing your screen within the FOV region, runs your ONNX model, and applies aim assist to your mouse. The status bar turns green with **ARMED**.
- **Disarming**: The detector subprocess is killed, mouse control stops, and the status bar returns to **STANDBY**.

You can also use the **Toggle hotkey** (default \`F1\`) to arm/disarm without focusing the Nova window.`,
  },
  {
    keywords: ['strength', 'aim strength', 'assist strength', 'how strong'],
    answer: `**Aim Strength (0–100%)** controls how aggressively the cursor is pulled toward a detected target each frame.

- **0%**: Assist is completely off — cursor moves freely.
- **30–50%**: Subtle pull — feels like slight magnetism, good for realistic testing.
- **60–80%**: Heavy pull — cursor moves noticeably toward targets.
- **100%**: Full pull — cursor tries to reach the target in a single frame.

Most useful testing ranges are **30–60%** for natural-feeling assist and **70–100%** for heavy testing. Combine with **Smoothing** to control how snappy or gradual the movement feels.`,
  },
  {
    keywords: ['smoothing', 'smooth', 'easing', 'curve', 'feel'],
    answer: `**Smoothing (0–100%)** blends each frame's aim movement with the previous frame's, making cursor motion feel more organic.

- **0–20% (Raw)**: Very direct and mechanical. The cursor snaps almost instantly.
- **20–50% (Light)**: A subtle ease — barely noticeable but takes the robotic edge off.
- **50–75% (Medium)**: Natural, human-like deceleration. Recommended for most testing.
- **75–100% (Heavy)**: Very gradual movement — feels laggy but ultra-smooth.

Think of it like a damping coefficient. **Lower = snappier**, **Higher = smoother but slower** to reach the target.`,
  },
  {
    keywords: ['fov', 'field of view', 'radius', 'circle', 'range', 'distance'],
    answer: `**FOV Radius (10–500px)** is the pixel radius around the center of your screen where aim assist is active.

Only targets that fall inside this circle are tracked. The circle is visualized on both the **Aim** page and the **Dashboard** FOV visualizer.

- **Small FOV (50–100px)**: Very tight — only activates when you're already close to a target. More precise.
- **Medium FOV (100–200px)**: A balanced range for most testing scenarios.
- **Large FOV (200–500px)**: Activates broadly — aim assist kicks in from far off-center.

Set it based on how far from center you want the assist to engage.`,
  },
  {
    keywords: ['flick', 'tracking', 'mode', 'flick mode', 'tracking mode'],
    answer: `Nova has two **aim modes**:

**Tracking mode** — The cursor continuously follows the target frame by frame with configurable resistance (controlled by Smoothing). Best for simulating auto-aim that stays locked onto a moving target. Combine with medium smoothing (50–70%) for a natural result.

**Flick mode** — The cursor snaps toward the target in one large jump per trigger. Best for simulating quick reflex-based snaps. Works best with:
- Low smoothing (0–30%) for a crisp snap
- High Snap Strength (60–100%) for the full jump
- Some Prediction (20–40%) to lead moving targets

Choose **Tracking** for continuous-lock testing, **Flick** for reaction-time testing.`,
  },
  {
    keywords: ['prediction', 'look-ahead', 'lead', 'anticipate'],
    answer: `**Prediction / Look-ahead (0–100%)** makes the aim assist anticipate where a moving target is going, rather than just chasing where it is.

It blends the current movement delta with the previous frame's delta, effectively adding a small lead distance.

- **0%**: No prediction — purely reactive, always slightly behind fast targets.
- **20–40%**: Mild prediction (~16–32ms) — good for slightly leading targets.
- **50–80%**: Stronger lead — useful in **Flick mode** for fast-moving targets.
- **100%**: Maximum — can cause significant overshooting on slow targets.

Use prediction carefully: too much causes oscillation where the cursor overshoots and tries to correct back.`,
  },
  {
    keywords: ['snap', 'snap strength'],
    answer: `**Snap Strength (0–100%)** only applies in **Flick mode**. It controls how far the cursor travels toward the target in a single frame.

- **Off (0%)**: No snap effect — cursor barely moves even in Flick mode.
- **Soft (1–30%)**: A gentle nudge toward the target.
- **Medium (30–70%)**: A clear snap — visibly moves toward the target.
- **Hard (70–100%)**: Near-instant — cursor nearly teleports to the target position.

Combine high Snap Strength with low Smoothing for the crispest flick behavior.`,
  },
  {
    keywords: ['humanization', 'human', 'natural', 'organic', 'tremor', 'hand'],
    answer: `**Humanization (0–100%)** adds micro-variations to the cursor path to simulate natural hand movement imperfection.

At **0%** the cursor moves in a perfectly straight line — robotic and obvious. As you increase it:
- **20–40%**: Subtle wobble — barely noticeable but takes away the mechanical feel.
- **40–60%**: Natural — looks like a real hand holding a mouse.
- **80–100%**: Pronounced jitter — can make aim feel unstable.

Combined with **Trajectory Jitter** for more granular control. Humanization affects the overall curve shape; Jitter adds per-step pixel noise.`,
  },
  {
    keywords: ['jitter', 'trajectory jitter', 'noise', 'pixel variance'],
    answer: `**Trajectory Jitter (0–20px)** adds a random positional offset to each mouse movement step.

Unlike **Humanization** (which curves the overall path), Jitter is raw per-step pixel noise — a random ±N pixel offset on each frame.

- **0**: No noise — perfectly smooth path.
- **2–5px**: Subtle noise — good for realistic testing.
- **10–20px**: Heavy noise — cursor visibly shakes. Useful for testing aim stability under poor conditions.`,
  },
  {
    keywords: ['sensitivity', 'multiplier', 'sensitivity multiplier', 'scale'],
    answer: `**Sensitivity Multiplier (0.1–5.0×)** scales all aim assist movement deltas before they are applied to the mouse.

- **1.0×**: Pass-through — no scaling. Default.
- **< 1.0×** (e.g. 0.5×): Halves all movement — useful for testing at lower effective sensitivity without changing your OS settings.
- **> 1.0×** (e.g. 2.0×): Doubles all movement — amplifies the assist.

This does not change your actual OS mouse sensitivity — it only scales what Nova outputs.`,
  },
  {
    keywords: ['acceleration', 'acceleration bias', 'curve', 'positive acceleration', 'negative acceleration'],
    answer: `**Acceleration Bias (-50 to +50)** shapes the acceleration curve — the relationship between input speed and output speed.

- **0 (Neutral)**: Linear — output equals input. The curve visualizer shows a straight diagonal.
- **Positive values**: Positive acceleration — fast mouse movements produce disproportionately large aim outputs. Good for testing aggressive flick scenarios.
- **Negative values**: Negative acceleration (deceleration) — fast movements are dampened, slow movements are amplified. Useful for precision aim testing.

The **Curve Visualizer** on the Mouse page updates in real time as you drag the slider.`,
  },
  {
    keywords: ['recoil', 'recoil control', 'recoil strength', 'reset delay'],
    answer: `**Recoil Control** automatically compensates for weapon recoil by moving the cursor downward while firing.

- **Enable toggle**: Turn it on to activate compensation. Off = raw recoil for testing.
- **Recoil Strength (0–100%)**: How much downward compensation to apply. At 50% it partially offsets recoil; at 100% it attempts full compensation.
- **Reset Delay (50–500ms)**: How long after the last shot before the compensation resets. Set this to match your game's fire rate interval — for example, if your weapon fires every 100ms, set reset delay around 150ms.

Toggle it off to test how your game's recoil behaves without any compensation.`,
  },
  {
    keywords: ['bone', 'bone priority', 'head', 'neck', 'chest', 'auto', 'target bone', 'aim bone'],
    answer: `**Bone Priority** determines which part of the detected target Nova aims at:

- **Head**: Offsets aim to the top ~10% of the bounding box. Highest difficulty — smallest target zone.
- **Neck**: Offsets to ~25% from the top. Good balance of accuracy and hit reliability.
- **Chest**: Aims at the center of the bounding box. Easiest to hit consistently.
- **Auto (closest)**: Nova calculates which bone position is currently closest to your crosshair and aims there. Good for adaptive testing.

For headshot-rate testing, use **Head**. For overall aim assist feel, **Chest** or **Auto** gives more consistent results.`,
  },
  {
    keywords: ['confidence', 'minimum confidence', 'threshold', 'false positive', 'detection threshold'],
    answer: `**Minimum Confidence (0–100%)** filters detections — only detections above this confidence score are acted on.

- **Low (30–50%)**: Catches more targets including partially visible or obscured ones, but also picks up more false positives.
- **Medium (55–65%)**: A good starting range for most YOLO models. Balances recall and precision.
- **High (70–90%)**: Very precise — only high-certainty detections pass, but may miss targets.

If Nova seems to be aiming at the wrong things, increase confidence. If it's missing too many targets, decrease it.`,
  },
  {
    keywords: ['color filter', 'team color', 'red team', 'blue team', 'green team'],
    answer: `**Color Filter** restricts which detected targets Nova tracks based on team color:

- **None**: All detected targets, regardless of color.
- **Red**: Only targets identified as red team.
- **Green**: Only green team targets.
- **Blue**: Only blue team targets.
- **Custom**: Reserved for game-specific color classification logic in your ONNX model.

This is most useful when your model outputs class labels per team, or when you have multiple player-class types in your game and want to test assist only against specific ones.`,
  },
  {
    keywords: ['multi-target', 'multiple targets', 'multi target'],
    answer: `**Multi-Target** controls whether Nova tracks multiple detected entities simultaneously.

- **Off (default)**: Nova locks onto the single closest target to the crosshair. Clean, single-target assist.
- **On**: Nova tracks all detected targets at once. Useful for measuring overall **detection rate** across a group of NPCs, or stress-testing the detector pipeline with crowded scenes.

For standard aim assist testing, leave this off. Turn it on when you want to profile detection performance or test multi-entity scenarios.`,
  },
  {
    keywords: ['model', 'onnx', 'yolo', 'model path', 'model file', '.onnx'],
    answer: `Nova uses a **YOLOv8-format ONNX model** for detection. To set it up:

1. Train a YOLOv8 model on your game's entities, or use a pre-trained one.
2. Export to ONNX: \`yolo export model=best.pt format=onnx\`
3. On the **Target** page, paste the absolute path to your \`.onnx\` file.

**Backends:**
- \`ONNX Runtime\`: Works on all hardware — CPU and GPU. No extra setup.
- \`TensorRT\`: Requires an NVIDIA GPU + TRT library. Can be 2–5× faster but needs more setup.

**NMS Threshold**: Non-Maximum Suppression. Filters overlapping detections. **0.4** is the YOLOv8 default. Lower = stricter (fewer boxes), higher = more permissive overlap.`,
  },
  {
    keywords: ['tensorrt', 'trt', 'gpu', 'nvidia'],
    answer: `**TensorRT** is a high-performance inference backend from NVIDIA that can be significantly faster than standard ONNX Runtime.

To use it:
1. You need an **NVIDIA GPU**.
2. Install the TensorRT library: follow NVIDIA's installation guide for your platform.
3. Install the TensorRT execution provider for ONNX Runtime: \`pip install onnxruntime-gpu\`
4. On the **Target** page, switch the backend dropdown to **TensorRT**.

The first time TensorRT runs with a new model it builds an optimized engine (can take 1–2 minutes). After that it's cached and starts quickly.

If you don't have an NVIDIA GPU, stay on **ONNX Runtime**.`,
  },
  {
    keywords: ['nms', 'nms threshold', 'non-maximum suppression', 'overlap', 'bounding box'],
    answer: `**NMS Threshold (Non-Maximum Suppression)** controls how the detector handles multiple overlapping bounding boxes for the same target.

When a model detects the same entity with multiple boxes, NMS keeps the highest-confidence box and removes others that overlap it by more than this threshold.

- **Low (0.2–0.3)**: Strict — aggressively removes overlapping boxes. Can cause missed detections if targets are close together.
- **0.4 (default)**: Standard YOLOv8 value. Works well in most cases.
- **High (0.6–0.8)**: Permissive — keeps more overlapping boxes. Can produce duplicate detections.

Stick with **0.4** unless your specific model or game scene requires adjustment.`,
  },
  {
    keywords: ['profile', 'profiles', 'preset', 'configuration', 'save', 'switch'],
    answer: `**Profiles** let you save named configurations and switch between them instantly.

Each profile stores all **Aim**, **Mouse**, **Target**, and **Recoil** settings independently. The active profile name is shown in the titlebar at the top of Nova.

**To create a new profile**: Click "New profile" — it starts with default values.
**To rename**: Click the pencil icon on a profile row, type a new name, press Enter.
**To switch**: Click any profile row to make it active.
**To delete**: Click the trash icon (you can't delete the last profile).
**Hotkey cycling**: The "Next profile" hotkey (default \`F2\`) cycles through profiles in order while Nova is armed — useful for quickly comparing configs during a testing session.`,
  },
  {
    keywords: ['hotkey', 'hotkeys', 'keybind', 'shortcut', 'f1', 'f2', 'key'],
    answer: `Nova has two global hotkeys configured in **Settings**:

- **Toggle (default \`F1\`)**: Arms or disarms Nova globally. Works even when the window is minimized or another app is focused.
- **Next profile (default \`F2\`)**: Cycles to the next saved profile in the list.

You can change both hotkeys from the Settings page. Available keys include F1–F6, Insert, CapsLock, Home, End, Delete, PageUp, PageDown.`,
  },
  {
    keywords: ['tray', 'minimize', 'system tray', 'background', 'startup'],
    answer: `Nova has two tray/startup options in **Settings → Interface**:

- **Minimize to tray**: When you close the Nova window (X button), it doesn't quit — it hides to the system tray. The detector continues running if armed. Click the tray icon to restore the window.
- **Launch minimized**: Nova starts hidden in the system tray on login. Useful if you want Nova always running in the background during development sessions without it appearing on screen.`,
  },
  {
    keywords: ['overlay', 'crosshair overlay', 'fov overlay', 'transparent'],
    answer: `The **Crosshair Overlay** (Settings → Interface → Overlay) opens a second frameless, transparent, click-through window that draws the active FOV ring directly over your game.

This lets you see exactly where Nova's active detection zone is while playing, without having to switch to the Nova window.

Enable it from Settings. The overlay updates in real time as you change the FOV radius on the Aim page.`,
  },
  {
    keywords: ['python', 'detector', 'subprocess', 'install', 'pip', 'dependencies', 'requirements', 'error'],
    answer: `The **Nova detector** is a Python subprocess that handles screen capture and ONNX inference.

**To install dependencies:**
\`\`\`
pip install onnxruntime mss numpy pyautogui
\`\`\`
For GPU inference: \`pip install onnxruntime-gpu\`

**Common errors:**
- *"Missing dependency"* — run the pip install command above.
- *"Model load failed"* — check the model path on the Target page. The file must exist and be a valid YOLOv8 ONNX export.
- *"Detector exited with code 1"* — check the error log on the Dashboard for the specific Python traceback.
- *No FPS showing* — confirm Python is accessible from your system PATH.

The detector only runs while Nova is **Armed**. Disarming kills it cleanly.`,
  },
  {
    keywords: ['api key', 'openai', 'gpt', 'ai', 'assistant mode'],
    answer: `The **Nova Assistant** works in two modes:

**Offline (no API key)**: Uses a built-in knowledge base to answer questions about Nova's features. Always available, no internet required. This is the current mode if you're reading this.

**AI mode (with OpenAI API key)**: Add your key in **Settings → Nova Assistant → API Key**. This unlocks GPT-powered answers that can handle more complex, contextual, or open-ended questions.

**Models available:**
- \`gpt-4o-mini\` — Fast and cheap. Good for most questions.
- \`gpt-4o\` — Smarter, better at nuanced explanations.

**Using a local LLM** (Ollama, LM Studio): Change the Base URL to your local endpoint, e.g. \`http://localhost:11434/v1\`, and set a matching model name.`,
  },
  {
    keywords: ['status bar', 'fps', 'latency', 'ms', 'detections', 'stats'],
    answer: `The **Status Bar** at the bottom of Nova shows live detector metrics:

- **FPS**: Frames per second the detector is processing. Higher = better performance. Shown as \`—\` when disarmed.
- **DET**: Number of targets detected in the last frame.
- **MS**: Time taken for the last inference frame in milliseconds. Under 10ms is excellent; above 20ms may introduce noticeable input lag.
- **Armed / Standby indicator**: Green \`● ARMED\` when the detector is running, grey \`○ STANDBY\` when not.

These stats update every 500ms from the Python subprocess.`,
  },
]

// ─── Offline matcher ──────────────────────────────────────────────────────────

/**
 * Find the best matching knowledge-base entry for a user query.
 * Uses simple keyword scoring — counts how many keywords appear in the query.
 */
export function findOfflineAnswer(query: string): string {
  const q = query.toLowerCase()

  let bestScore = 0
  let bestEntry: KBEntry | null = null

  for (const entry of KNOWLEDGE_BASE) {
    let score = 0
    for (const kw of entry.keywords) {
      if (q.includes(kw)) score += kw.split(' ').length  // multi-word keywords score higher
    }
    if (score > bestScore) {
      bestScore = score
      bestEntry = entry
    }
  }

  if (bestEntry && bestScore >= 1) {
    return bestEntry.answer
  }

  // Fallback: generic helpful response
  return `I'm Nova's built-in assistant and I know everything about Nova's features. I couldn't match your question to a specific topic — here are some things you can ask me about:

- **Aim**: Strength, Smoothing, FOV, Flick vs Tracking, Prediction, Snap Strength
- **Mouse**: Humanization, Jitter, Sensitivity, Acceleration, Recoil Control
- **Target**: Bone Priority, Confidence, Color Filter, Multi-Target, ONNX Model setup
- **Profiles**: Creating, switching, renaming, hotkey cycling
- **Settings**: Hotkeys, Tray behavior, Overlay, API key setup
- **General**: What is Nova, how to arm it, Python detector setup

Try asking something like *"What does smoothing do?"* or *"How do I set up my model?"*`
}
