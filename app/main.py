from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.routes import router

from app.database import engine
from app.models import Base

app = FastAPI()

# Create database tables automatically
Base.metadata.create_all(bind=engine)

# Static files
app.mount(
    "/static",
    StaticFiles(directory="app/static"),
    name="static"
)

# Routes
app.include_router(router)