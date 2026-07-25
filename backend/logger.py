import logging
import sys
import os

from app_paths import get_log_dir

# Dev: backend/logs/  |  Packaged app: %APPDATA%/easyLyf/logs/ (writable)
LOG_DIR = get_log_dir()

LOG_FILE = os.path.join(LOG_DIR, "app.log")

# Create a custom logger
logger = logging.getLogger("easyLyf")
logger.setLevel(logging.DEBUG) # Set global level to DEBUG

# Create formatters
formatter = logging.Formatter(
    fmt="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)

# 1. Console Handler (Outputs to terminal)
console_handler = logging.StreamHandler(sys.stdout)
console_handler.setLevel(logging.INFO) # Keep terminal a bit cleaner (INFO and above)
console_handler.setFormatter(formatter)

# 2. File Handler (Outputs to app.log)
file_handler = logging.FileHandler(LOG_FILE, encoding="utf-8")
file_handler.setLevel(logging.DEBUG) # Save EVERYTHING (DEBUG and above) to the file
file_handler.setFormatter(formatter)

# Add handlers to the logger
if not logger.handlers:
    logger.addHandler(console_handler)
    logger.addHandler(file_handler)

def get_logger(name: str) -> logging.Logger:
    """
    Utility function to get a child logger for different modules.
    Example usage in other files:
        from logger import get_logger
        logger = get_logger(__name__)
    """
    return logging.getLogger(f"easyLyf.{name}")
