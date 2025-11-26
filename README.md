# SonicFusion 🎵🎬

A modern web application for merging MP3 audio files with MP4 video files. Upload your audio track and video clips, and SonicFusion will stitch them together with your chosen duration mode.

![SonicFusion](https://img.shields.io/badge/SonicFusion-v1.0-blue)
![Python](https://img.shields.io/badge/Python-3.11-green)
![React](https://img.shields.io/badge/React-18-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-latest-teal)

## Features

✨ **Drag & Drop Upload** - Easy file upload for MP3 audio and MP4 videos  
🎛️ **Duration Control** - Choose to match video length or audio length  
📊 **Real-time Progress** - Live progress bar with time estimation  
🎨 **Modern UI** - Beautiful dark theme with smooth animations  
⚡ **Fast Processing** - Background processing with MoviePy

## Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **MoviePy** - Video processing library
- **Uvicorn** - ASGI server

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Lucide React** - Icons
- **Axios** - HTTP client

## Installation

### Prerequisites
- Python 3.11+
- Node.js 18+

### Backend Setup

```bash
cd backend
pip install fastapi uvicorn "moviepy<2.0" proglog
```

### Frontend Setup

```bash
cd frontend
npm install
```

## Running the Application

### Start Backend Server

```bash
cd backend
python -m uvicorn main:app --reload
```

The backend will run on `http://localhost:8000`

### Start Frontend Server

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

1. Open your browser and navigate to `http://localhost:5173`
2. Upload an MP3 audio file
3. Upload one or more MP4 video files
4. Select your preferred duration mode:
   - **Match Video Length** - Audio will loop or cut to fit the video
   - **Match Audio Length** - Video will loop or cut to fit the audio
5. Click **Fuse Media** and watch the progress bar
6. Download your fused video when complete!

## Project Structure

```
tensor-cassini/
├── backend/
│   ├── main.py           # FastAPI application
│   ├── processor.py      # Video processing logic
│   ├── uploads/          # Temporary upload storage
│   └── outputs/          # Processed video outputs
├── frontend/
│   ├── src/
│   │   ├── App.jsx       # Main React component
│   │   ├── api.js        # API client
│   │   └── index.css     # Styles
│   ├── index.html
│   └── package.json
└── README.md
```

## API Endpoints

### `POST /upload`
Upload audio and video files for processing.

**Form Data:**
- `audio` - MP3 audio file
- `videos` - One or more MP4 video files
- `duration_mode` - Either `match_video` or `match_audio`

**Response:**
```json
{
  "job_id": "uuid",
  "status": "pending"
}
```

### `GET /status/{job_id}`
Get the status of a processing job.

**Response:**
```json
{
  "status": "processing",
  "progress": 45.5,
  "eta": 12.3,
  "download_url": "/download/fusion_uuid.mp4"
}
```

### `GET /download/{filename}`
Download the processed video file.

## License

MIT

## Author

Built with ❤️ using AI assistance
