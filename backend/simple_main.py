from fastapi import FastAPI
import uvicorn

# Create a minimal FastAPI app
app = FastAPI(
    title="EchoRevive AI API",
    description="AI-powered answering machine",
    version="1.0.0",
)

@app.get("/")
async def root():
    return {"message": "Welcome to EchoRevive AI API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "EchoRevive AI API"}

@app.get("/test")
async def test_endpoint():
    return {"test": "ok", "message": "Backend is running on port 8000"}

if __name__ == "__main__":
    uvicorn.run("simple_main:app", host="0.0.0.0", port=8000, reload=True)
