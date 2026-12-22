"""
FastAPI app for the machine-learning parts of Livoreya.

The Express server calls this service; browsers never call it directly.
Planned endpoints (added in the ML sprints):
  POST /v1/sentiment  -> aspect sentiment (safety, transport, water) for one review
  POST /v1/predict    -> AI 1 / AI 2 liveability prediction with SHAP reasons
"""

from fastapi import FastAPI

from app import __version__
from app.schemas import Health


def create_app() -> FastAPI:
    app = FastAPI(title="Livoreya ML service", version=__version__)

    @app.get("/health", response_model=Health)
    def health() -> Health:
        # models_loaded becomes True once the trained model files are loaded at start-up.
        return Health(status="ok", version=__version__, models_loaded=False)

    return app


app = create_app()
