"""
Build script — compiles detector.py into a standalone executable using PyInstaller.
Run before packaging: python scripts/build-detector.py

Output: build/detector/detector  (or detector.exe on Windows)
The electron-builder config copies this into the app's extraResources.
"""
import sys
import os
import subprocess
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC  = os.path.join(ROOT, "src", "python", "detector.py")
OUT  = os.path.join(ROOT, "build", "detector")


def main() -> None:
    # Ensure PyInstaller is available
    try:
        import PyInstaller  # noqa: F401
    except ImportError:
        print("Installing PyInstaller...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "pyinstaller"])

    # Clean previous build artefacts
    work_dir = os.path.join(ROOT, "build", "_pyinstaller")
    for d in [work_dir]:
        if os.path.exists(d):
            shutil.rmtree(d)

    os.makedirs(OUT, exist_ok=True)

    cmd = [
        sys.executable, "-m", "PyInstaller",
        "--onefile",
        "--noconfirm",
        "--clean",
        f"--distpath={OUT}",
        f"--workpath={work_dir}",
        f"--specpath={os.path.join(ROOT, 'build')}",
        "--name=detector",
        "--hidden-import=mss",
        "--hidden-import=numpy",
        "--hidden-import=pyautogui",
        "--hidden-import=onnxruntime",
        "--hidden-import=onnxruntime.capi._pybind_state",
        SRC,
    ]

    print(f"Building detector from {SRC} ...")
    result = subprocess.run(cmd, cwd=ROOT)
    if result.returncode != 0:
        print("PyInstaller failed.", file=sys.stderr)
        sys.exit(1)

    exe_name = "detector.exe" if sys.platform == "win32" else "detector"
    out_path = os.path.join(OUT, exe_name)
    if os.path.exists(out_path):
        size_mb = os.path.getsize(out_path) / 1024 / 1024
        print(f"\n✓ Detector built: {out_path} ({size_mb:.1f} MB)")
    else:
        print(f"Expected output not found: {out_path}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
