#!/usr/bin/env python3
"""
fetch_url.py — Fetch the content of a URL and save it to a file.

Usage:
    python fetch_url.py --url https://example.com --output .tmp/output.txt
"""

import argparse
import logging
import os
import sys

import requests

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)


def fetch_url(url: str, output_path: str) -> None:
    """Fetch URL content and write it to output_path."""
    logger.info(f"Fetching URL: {url}")
    response = requests.get(url, timeout=30)
    response.raise_for_status()

    # Ensure output directory exists
    os.makedirs(os.path.dirname(output_path) or ".", exist_ok=True)

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(response.text)

    logger.info(f"Content saved to: {output_path} ({len(response.text)} chars)")


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch URL content and save to file.")
    parser.add_argument("--url", required=True, help="URL to fetch")
    parser.add_argument(
        "--output",
        default=os.path.join(".tmp", "output.txt"),
        help="Output file path (default: .tmp/output.txt)",
    )
    args = parser.parse_args()

    try:
        fetch_url(args.url, args.output)
        return 0
    except requests.RequestException as e:
        logger.error(f"Request failed: {e}")
        return 1
    except OSError as e:
        logger.error(f"File I/O error: {e}")
        return 2


if __name__ == "__main__":
    sys.exit(main())
