from celery import Celery
from app.config import get_settings

settings = get_settings()

celery_app = Celery(
    "laminar_worker",
    broker=str(settings.CELERY_BROKER_URL),
    backend=str(settings.CELERY_RESULT_BACKEND),
)

celery_app.conf.task_routes = {"app.tasks.*": {"queue": "default"}}

@celery_app.task(bind=True)
def debug_task(self):
    print(f"Worker alive: {self.request}")
