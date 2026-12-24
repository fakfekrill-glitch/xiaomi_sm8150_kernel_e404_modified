#!/usr/bin/env python3
"""Generate update.json from release zip artifacts and optional notes."""

import argparse
import datetime
import hashlib
import json
import pathlib


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser(description="Build static update.json for E404 WebUI")
    parser.add_argument("--tag", required=True, help="Release tag, e.g. R8.0-SuSFS-v2.4.0")
    parser.add_argument("--name", default="", help="Release display title")
    parser.add_argument("--repo", default="fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified")
    parser.add_argument("--notes", default="", help="Path to markdown release notes")
    parser.add_argument("--out", default="update.json", help="Output JSON path")
    parser.add_argument("assets", nargs="+", help="Paths to release zip files")
    args = parser.parse_args()

    body = ""
    if args.notes:
        notes_path = pathlib.Path(args.notes)
        if notes_path.is_file():
            body = notes_path.read_text(encoding="utf-8")

    asset_entries = []
    for raw in args.assets:
        p = pathlib.Path(raw)
        if not p.is_file():
            continue
        asset_entries.append(
            {
                "name": p.name,
                "size": p.stat().st_size,
                "sha256": sha256_file(p),
                "download_count": 0,
                "browser_download_url": f"https://github.com/{args.repo}/releases/download/{args.tag}/{p.name}",
            }
        )

    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    payload = {
        "schema": 1,
        "generated_at": now_iso,
        "releases": [
            {
                "tag_name": args.tag,
                "name": args.name or args.tag,
                "published_at": now_iso,
                "html_url": f"https://github.com/{args.repo}/releases/tag/{args.tag}",
                "body": body,
                "prerelease": any(k in args.tag.lower() for k in ("alpha", "beta", "rc")),
                "author": {"login": args.repo.split("/")[0]},
                "assets": asset_entries,
            }
        ],
    }

    out_path = pathlib.Path(args.out)
    out_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {out_path} with {len(asset_entries)} assets")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
