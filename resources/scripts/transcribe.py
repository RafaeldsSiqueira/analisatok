#!/usr/bin/env python3
import os
import sys
import subprocess
import glob
import speech_recognition as sr
from pydub import AudioSegment
from pydub.utils import make_chunks

def transcribe_video(video_path):
    base_name = os.path.splitext(video_path)[0]
    txt_path = base_name + ".txt"
    wav_path = base_name + "_temp.wav"
    
    if os.path.exists(txt_path):
        print(f"Skipping {os.path.basename(video_path)} (already transcribed).")
        return True
        
    print(f"Processing: {os.path.basename(video_path)}")
    
    # Extract audio using ffmpeg
    try:
        print(" -> Extracting audio...")
        cmd = [
            "ffmpeg", "-y", "-i", video_path,
            "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1",
            wav_path
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    except Exception as e:
        print(f" -> Error extracting audio: {e}")
        if os.path.exists(wav_path):
            os.remove(wav_path)
        return False

    # Chunk audio and transcribe
    try:
        print(" -> Loading audio file...")
        audio = AudioSegment.from_wav(wav_path)
        chunk_length_ms = 50000 # 50 seconds
        chunks = make_chunks(audio, chunk_length_ms)
        
        recognizer = sr.Recognizer()
        full_transcript = []
        
        print(f" -> Transcribing in {len(chunks)} chunk(s)...")
        for idx, chunk in enumerate(chunks):
            temp_chunk_path = f"{base_name}_chunk_{idx}.wav"
            chunk.export(temp_chunk_path, format="wav")
            
            with sr.AudioFile(temp_chunk_path) as source:
                audio_data = recognizer.record(source)
                try:
                    text = recognizer.recognize_google(audio_data, language="pt-BR")
                    full_transcript.append(text)
                except sr.UnknownValueError:
                    pass
                except sr.RequestError as e:
                    print(f" -> API request error on chunk {idx}: {e}")
            
            if os.path.exists(temp_chunk_path):
                os.remove(temp_chunk_path)
        
        transcript_text = " ".join(full_transcript).strip()
        
        # Write to txt file
        with open(txt_path, "w", encoding="utf-8") as f:
            f.write(transcript_text)
            
        print(f" -> Done! Saved transcription to {os.path.basename(txt_path)}.")
        return True
        
    except Exception as e:
        print(f" -> Error transcribing: {e}")
        return False
    finally:
        if os.path.exists(wav_path):
            os.remove(wav_path)

def main():
    if len(sys.argv) < 2:
        print("Usage: python3 transcribe.py <folder_path>")
        sys.exit(1)
        
    target_dir = sys.argv[1]
    if not os.path.isdir(target_dir):
        print(f"Error: {target_dir} is not a valid directory.")
        sys.exit(1)
        
    video_files = sorted(glob.glob(os.path.join(target_dir, "*.mp4")))
    if not video_files:
        print(f"No .mp4 files found in {target_dir}.")
        return
        
    print(f"Found {len(video_files)} videos in {target_dir} to transcribe.")
    success_count = 0
    for v in video_files:
        if transcribe_video(v):
            success_count += 1
            
    print(f"Transcription complete: {success_count}/{len(video_files)} succeeded.")

if __name__ == "__main__":
    main()
