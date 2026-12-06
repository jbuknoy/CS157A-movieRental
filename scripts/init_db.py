"""Initialize this project's MySQL database without dropping existing data."""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--demo", action="store_true", help="Add development-only sample data")
parser.add_argument("--no-docker", action="store_true", help="Use an already running MySQL server")
args = parser.parse_args()
if not (root / ".env").exists():
    shutil.copyfile(root / ".env.example", root / ".env")
try:
    if not args.no_docker:
        subprocess.run(["docker", "compose", "up", "-d", "--wait"], cwd=root, check=True)
    for command in (["migrate"], ["check"]):
        subprocess.run([sys.executable, "backend/manage.py", *command], cwd=root, check=True)
    if args.demo:
        subprocess.run([sys.executable, "backend/manage.py", "seed_demo"], cwd=root, check=True)
except (subprocess.CalledProcessError, FileNotFoundError) as exc:
    sys.exit(f"Setup failed: {exc}. Check Docker Desktop, .env and installed dependencies.")
