from fastapi import FastAPI

app = FastAPI(
    title="Smart Warehouse Routing API",
    version="1.0.0"
)

@app.get("/")
def root():
    return {
        "message": "Smart Warehouse API is running!"
    }