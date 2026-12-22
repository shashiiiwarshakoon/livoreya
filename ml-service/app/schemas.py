"""Request and response shapes. Pydantic checks every field, like Zod does on the Node side."""

from typing import Literal

from pydantic import BaseModel


class Health(BaseModel):
    status: Literal["ok"]
    version: str
    models_loaded: bool
