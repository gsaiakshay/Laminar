from loguru import logger
from .config import get_settings

settings = get_settings()

def configure_logging() -> None:
    logger.remove()
    level = "DEBUG" if settings.ENV == "development" else "INFO"
    logger.add("/var/log/laminar.log", rotation="10 MB", level=level, backtrace=True, diagnose=True)
    logger.add(lambda msg: print(msg, end=""), level=level)
