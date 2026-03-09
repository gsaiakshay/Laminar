from celery import Celery
from app.config import get_settings

settings = get_settings()

celery_app = Celery(
    "laminar_worker",
    broker=str(settings.CELERY_BROKER_URL),
    backend=str(settings.CELERY_RESULT_BACKEND),
)

celery_app.conf.update(
    broker_connection_retry_on_startup=True
)

celery_app.autodiscover_tasks(["app"])
