import os
import shutil
import uuid
from typing import List
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from processor import process_media
import time

app = FastAPI(title="SonicFusion API")

# Job storage: { job_id: { status: str, progress: float, eta: float, start_time: float, message: str } }
jobs = {}

def update_progress(job_id: str, progress: float):
    if job_id in jobs:
        jobs[job_id]["progress"] = progress
        # Simple ETA calculation
        elapsed = time.time() - jobs[job_id]["start_time"]
        if progress > 0:
            total_estimated = elapsed / (progress / 100)
            remaining = total_estimated - elapsed
            jobs[job_id]["eta"] = max(0, remaining)

def process_media_task(job_id: str, audio_path: str, video_paths: list[str], output_path: str, duration_mode: str):
    try:
        jobs[job_id]["status"] = "processing"
        jobs[job_id]["start_time"] = time.time()
        
        success, message = process_media(
            audio_path, 
            video_paths, 
            output_path, 
            duration_mode, 
            progress_callback=lambda p: update_progress(job_id, p)
        )
        
        if success:
            jobs[job_id]["status"] = "completed"
            jobs[job_id]["progress"] = 100
            jobs[job_id]["eta"] = 0
        else:
            jobs[job_id]["status"] = "failed"
            jobs[job_id]["message"] = message
            
    except Exception as e:
        jobs[job_id]["status"] = "failed"
        jobs[job_id]["message"] = str(e)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Directories
UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

@app.post("/upload")
async def upload_files(
    background_tasks: BackgroundTasks,
    audio: UploadFile = File(...),
    videos: List[UploadFile] = File(...),
    duration_mode: str = Form("match_video")
):
    job_id = str(uuid.uuid4())
    job_upload_dir = os.path.join(UPLOAD_DIR, job_id)
    os.makedirs(job_upload_dir, exist_ok=True)
    
    try:
        # Save Audio
        audio_path = os.path.join(job_upload_dir, audio.filename)
        with open(audio_path, "wb") as buffer:
            shutil.copyfileobj(audio.file, buffer)
            
        # Save Videos
        video_paths = []
        for video in videos:
            video_path = os.path.join(job_upload_dir, video.filename)
            with open(video_path, "wb") as buffer:
                shutil.copyfileobj(video.file, buffer)
            video_paths.append(video_path)
            
        # Define output path
        output_filename = f"fusion_{job_id}.mp4"
        output_path = os.path.join(OUTPUT_DIR, output_filename)
        
        # Initialize job
        jobs[job_id] = {
            "status": "pending",
            "progress": 0,
            "eta": 0,
            "start_time": 0,
            "download_url": f"/download/{output_filename}"
        }
        
        # Start background task
        background_tasks.add_task(
            process_media_task, 
            job_id, 
            audio_path, 
            video_paths, 
            output_path, 
            duration_mode
        )
            
        return {
            "job_id": job_id,
            "status": "pending"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/status/{job_id}")
async def get_status(job_id: str):
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    return jobs[job_id]

@app.get("/download/{filename}")
async def download_file(filename: str):
    file_path = os.path.join(OUTPUT_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path, media_type="video/mp4", filename=filename)

@app.get("/health")
def health_check():
    return {"status": "ok"}
