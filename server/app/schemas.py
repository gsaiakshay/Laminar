from pydantic import BaseModel
from datetime import datetime

class Health(BaseModel):
    status: str
    version: str


class VenueRead(BaseModel):
    id: int
    name: str
    capacity: int | None

    class Config:
        orm_mode = True
