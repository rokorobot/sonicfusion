import os
import time
from moviepy.editor import ColorClip, AudioClip
from processor import process_media

# Mock callback
def print_progress(p):
    print(f"Progress: {p:.2f}%")

def run_debug():
    print("Generating assets...")
    # Create dummy assets
    video = ColorClip(size=(640, 480), color=(255, 0, 0), duration=2.0)
    video.fps = 24
    video.write_videofile("debug_video.mp4")
    
    # Create dummy audio (5 seconds silence)
    make_frame = lambda t: 0
    audio = AudioClip(make_frame, duration=10.0)
    audio.fps = 44100
    audio.write_audiofile("debug_audio.mp3")
    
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
