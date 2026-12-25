"""Create reproducible NothiSetu v1.0.0 release backup archive & SHA-256 manifest.
Excludes secrets (.env), build artifacts (target/, .next/, node_modules/, __pycache__/,.git/), and unrelated repos.
"""
import hashlib
import json
import zipfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "backups"
ZIP_PATH = OUT_DIR / "nothisetu_v1.0.0_final_release_backup.zip"
MANIFEST_PATH = OUT_DIR / "FINAL_RELEASE_BACKUP_MANIFEST.json"

EXCLUDE_DIRS = {
    "node_modules", ".next", "target", "__pycache__", ".git", ".venv",
    "test-results", "playwright-report", ".idea", ".vscode",
}
EXCLUDE_FILES = {".env", ".env.local", ".env.production", "nothisetu_v1.0.0_release_backup.zip", "nothisetu_v1.0.0_final_release_backup.zip"}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    included = []
    with zipfile.ZipFile(ZIP_PATH, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for p in sorted(ROOT.rglob("*")):
            if p.is_dir():
                continue
            rel = p.relative_to(ROOT)
            if any(part in EXCLUDE_DIRS for part in rel.parts):
                continue
            if p.name in EXCLUDE_FILES or p.name.endswith(".pyc") or p.name.endswith(".jar"):
                continue
            zf.write(p, arcname=rel.as_posix())
            included.append({"path": rel.as_posix(), "bytes": p.stat().st_size, "sha256": sha256_file(p)})

    # Verify archive readability
    with zipfile.ZipFile(ZIP_PATH, "r") as zf:
        bad = zf.testzip()
        if bad is not None:
            raise RuntimeError(f"Corrupt entry in backup zip: {bad}")

    manifest = {
        "project": "NothiSetu",
        "releaseCandidate": "v1.0.0",
        "createdAtUtc": datetime.now(timezone.utc).isoformat(),
        "archive": ZIP_PATH.relative_to(ROOT).as_posix(),
        "archiveBytes": ZIP_PATH.stat().st_size,
        "archiveSha256": sha256_file(ZIP_PATH),
        "fileCount": len(included),
        "excludedPatterns": sorted(EXCLUDE_DIRS | EXCLUDE_FILES),
        "zipIntegrityVerified": True,
        "keyArtifacts": [x for x in included if x["path"].startswith(("backups/", "data/generated/", "docker-compose", "README.md", "DELIVERY_REPORT.md"))],
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"BACKUP_OK files={len(included)} size_mb={ZIP_PATH.stat().st_size/1024/1024:.2f} sha256={manifest['archiveSha256']}")


if __name__ == "__main__":
    main()
