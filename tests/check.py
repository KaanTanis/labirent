"""Run each check in a clean process and guard every original experiment file."""

import hashlib
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def snapshot():
    return {
        file: hashlib.sha256(file.read_bytes()).digest()
        for file in (ROOT / "kanit").rglob("*")
        if file.is_file()
    }


def run(*command):
    print("▶", *command, flush=True)
    subprocess.run(command, cwd=ROOT, check=True)


if __name__ == "__main__":
    before = snapshot()
    try:
        for script in ("bolum_kontrol", "denetle"):
            run(sys.executable, f"kod/{script}.py")
        run(sys.executable, "kod/dene.py", "haritam.txt")
        run(sys.executable, "kod/arayuz/derle.py", "--check")
        for script in (
            "kontrol",
            "iz",
            "yaris",
            "rota_egit",
            "rota_kontrol",
            "rota_test",
            "rota_esitlik_kontrol",
        ):
            run("node", f"kod/arayuz/{script}.cjs")
    finally:
        after = snapshot()
        changed = [
            str(p.relative_to(ROOT))
            for p in before.keys() | after.keys()
            if before.get(p) != after.get(p)
        ]
        if changed:
            raise RuntimeError(f"Değişen deney dosyaları: {changed}")
