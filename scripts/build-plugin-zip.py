"""Builds the installable WooCommerce plugin zip (WordPress admin > Plugins > Add New > Upload).

    python scripts/build-plugin-zip.py

Output: dist/hosted-card-payments-<version>.zip

The zip's single top-level folder is `hosted-card-payments/`, entries use forward slashes (some
Windows tools write backslashes, which break extraction on Linux hosts), and nothing from the test
rig or dotfiles is included.
"""
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "wordpress-plugin" / "hosted-card-payments"
SLUG = "hosted-card-payments"
SKIP_NAMES = {".DS_Store", "Thumbs.db"}


def version() -> str:
    header = (SRC / f"{SLUG}.php").read_text(encoding="utf-8")
    match = re.search(r"^\s*\*\s*Version:\s*([0-9][^\s]*)", header, re.MULTILINE)
    if not match:
        sys.exit("Could not read the Version header from the plugin file.")
    return match.group(1)


def main() -> None:
    if not (SRC / f"{SLUG}.php").exists():
        sys.exit(f"Plugin source not found at {SRC}")

    ver = version()
    out_dir = ROOT / "dist"
    out_dir.mkdir(exist_ok=True)
    out = out_dir / f"{SLUG}-{ver}.zip"
    if out.exists():
        out.unlink()

    files = sorted(
        p for p in SRC.rglob("*")
        if p.is_file() and p.name not in SKIP_NAMES and not any(part.startswith(".") for part in p.relative_to(SRC).parts)
    )

    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for path in files:
            arcname = f"{SLUG}/{path.relative_to(SRC).as_posix()}"
            z.write(path, arcname)

    # Verify what was written.
    with zipfile.ZipFile(out) as z:
        names = z.namelist()
        assert f"{SLUG}/{SLUG}.php" in names, "main plugin file missing from the zip"
        assert all("\\" not in n for n in names), "backslash in an entry name"
        assert all(n.startswith(f"{SLUG}/") for n in names), "an entry is outside the plugin folder"
        assert z.testzip() is None, "corrupt zip"

    print(f"Built {out.relative_to(ROOT)}  ({out.stat().st_size / 1024:.1f} KB, {len(files)} files, v{ver})")
    for path in files:
        print("  " + path.relative_to(SRC).as_posix())


if __name__ == "__main__":
    main()
