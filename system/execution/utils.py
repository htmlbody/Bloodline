#!/usr/bin/env python3
"""
utils.py — Shared utility functions for execution scripts.
"""

import logging
import os

from dotenv import load_dotenv

logger = logging.getLogger(__name__)


def load_env() -> None:
    """Load environment variables from .env file."""
    env_path = os.path.join(os.path.dirname(__file__), "..", ".env")
    if os.path.exists(env_path):
        load_dotenv(env_path)
        logger.debug("Loaded .env file")
    else:
        logger.warning("No .env file found — using system environment only")


def ensure_tmp_dir() -> str:
    """Ensure the .tmp/ directory exists and return its path."""
    tmp_dir = os.path.join(os.path.dirname(__file__), "..", ".tmp")
    os.makedirs(tmp_dir, exist_ok=True)
    return os.path.abspath(tmp_dir)
