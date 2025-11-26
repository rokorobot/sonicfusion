"""
Test with actual user files to see if the issue is with synthetic audio
"""
import sys
import os

# Check if user provided test files
if len(sys.argv) < 3:
    print("Usage: python debug_real_files.py <audio.mp3> <video.mp4>")
    print("This script tests the processor with real files")
    sys.exit(1)

audio_file = sys.argv[1]
video_file = sys.argv[2]

if not os.path.exists(audio_file):
    print(f"Audio file not found: {audio_file}")
    sys.exit(1)
    
if not os.path.exists(video_file):
    print(f"Video file not found: {video_file}")
    sys.exit(1)

from processor import process_media
import time

def print_progress(p):
    print(f"Progress: {p:.2f}%")

print(f"Testing with:")
print(f"  Audio: {audio_file}")
print(f"  Video: {video_file}")
print(f"  Mode: match_audio")
print()

start = time.time()
success, msg = process_media(
    audio_file, 
    [video_file], 
    "debug_real_output.mp4", 
    duration_mode="match_audio",
    progress_callback=print_progress
)

end = time.time()
print(f"\nFinished. Success: {success}, Message: {msg}")
print(f"Time taken: {end - start:.2f}s")
