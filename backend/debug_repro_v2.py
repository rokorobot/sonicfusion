import numpy as np
from moviepy.editor import ColorClip, AudioClip
from processor import process_media
import time

def print_progress(p):
    print(f"Progress: {p:.2f}%")

def run_debug():
    print("Generating assets...")
    
    # Create dummy video
    video = ColorClip(size=(640, 480), color=(255, 0, 0), duration=2.0)
    video.fps = 24
    video.write_videofile("debug_video.mp4", codec='libx264', audio=False)
    
    # Create proper audio using numpy
    duration = 10.0
    fps = 44100
    
    # Generate a simple sine wave
    def make_frame(t):
        freq = 440  # A4 note
        return np.sin(2 * np.pi * freq * t)
    
    audio = AudioClip(make_frame, duration=duration, fps=fps)
    audio.write_audiofile("debug_audio.mp3", fps=fps)
    
    print("Assets generated. Starting process_media with match_audio...")
    
    start = time.time()
    success, msg = process_media(
        "debug_audio.mp3", 
        ["debug_video.mp4"], 
        "debug_output.mp4", 
        duration_mode="match_audio",
        progress_callback=print_progress
    )
    
    end = time.time()
    print(f"Finished. Success: {success}, Message: {msg}")
    print(f"Time taken: {end - start:.2f}s")

if __name__ == "__main__":
    run_debug()
