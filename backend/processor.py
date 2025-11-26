import os
import proglog
from moviepy.editor import VideoFileClip, AudioFileClip, concatenate_videoclips, vfx

class ProgressLogger(proglog.ProgressBarLogger):
    def __init__(self, callback):
        super().__init__()
        self.progress_notify = callback
        self.bar_totals = {} # {bar_name: total}

    def bars_callback(self, bar, attr, value, old_value=None):
        if attr == 'total':
            self.bar_totals[bar] = value
        elif attr == 'index':
            total = self.bar_totals.get(bar, 0)
            if total > 0:
                percentage = (value / total) * 100
                # We might have multiple bars (audio, video). 
                # We want to report the one that is currently active and progressing.
                # For simplicity, we just report the latest update.
                self.progress_notify(percentage)

def process_media(audio_path: str, video_paths: list[str], output_path: str, duration_mode: str = "match_video", progress_callback=None):
    """
    Concatenates video files and replaces the audio with the provided audio file.
    duration_mode:
        - 'match_video': Final duration = video duration. Audio loops or cuts.
        - 'match_audio': Final duration = audio duration. Video loops or cuts.
    """
    try:
        # Load video clips
        video_clips = [VideoFileClip(path) for path in video_paths]
        
        # Concatenate videos
        final_video = concatenate_videoclips(video_clips, method="compose")
        
        # Load audio
        audio_clip = AudioFileClip(audio_path)
        
        if duration_mode == "match_audio":
            target_duration = audio_clip.duration
            
            # Handle video duration
            if final_video.duration < target_duration:
                # Loop video if shorter
                # Calculate how many times we need to loop
                n_loops = int(target_duration / final_video.duration) + 1
                # Important: Remove audio from video clips before looping to avoid audio issues
                final_video_no_audio = final_video.without_audio()
                final_video = concatenate_videoclips([final_video_no_audio] * n_loops)
            else:
                # Remove original audio if we're not looping
                final_video = final_video.without_audio()
                
            # Cut video to exact audio length (whether it was looped or originally longer)
            final_video = final_video.subclip(0, target_duration)
            
            # Set audio (no looping needed as we matched its length)
            final_video = final_video.set_audio(audio_clip)
            
        else: # match_video (default)
            target_duration = final_video.duration
            
            # Handle audio duration
            if audio_clip.duration < target_duration:
                # Loop audio if shorter
                audio_clip = audio_clip.fx(vfx.loop, duration=target_duration)
            else:
                # Cut audio if longer
                audio_clip = audio_clip.subclip(0, target_duration)
                
            # Set audio to video
            final_video = final_video.set_audio(audio_clip)
        
        # Write output
        # codec='libx264' is standard for mp4. audio_codec='aac' is standard for audio in mp4.
        logger = None
        if progress_callback:
            logger = ProgressLogger(progress_callback)
            
        final_video.write_videofile(
            output_path, 
            codec='libx264', 
            audio_codec='aac',
            logger=logger or 'bar'
        )
        
        # Close clips to release resources
        for clip in video_clips:
            clip.close()
        audio_clip.close()
        final_video.close()
        
        return True, "Processing successful"
    except Exception as e:
        return False, str(e)
