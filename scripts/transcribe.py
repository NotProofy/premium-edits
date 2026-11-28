# Word-level transcription on this computer with faster-whisper (fallback when
# `hyperframes transcribe` reports whisper_unavailable or its model download stalls).
#
# Audio is decoded by the system ffmpeg, so PyAV is never loaded: on Windows with
# Smart App Control, PyAV's DLLs are blocked ("An Application Control policy has
# blocked this file"). Never ask the person to turn that protection off.
#
# Run (uv keeps the packages out of the project):
#   uv run --no-project --python 3.12 --with faster-whisper==1.1.1 --with requests \
#       python -I transcribe.py <out_dir> <media> [<media> ...] [--model small.en]
#
# Writes <out_dir>/<name>.transcript.json as [{id, text, start, end, p}] (HyperFrames
# transcript shape) and prints each file's words with times. The model (~480 MB for
# small.en) downloads once from Hugging Face into ~/.cache/huggingface.
#
# Word times are approximate (often 0.1-0.3 s off at pauses): cut on the ffmpeg pause
# map, not on these times, and re-transcribe the assembled cut for caption timing.
import json, os, subprocess, sys, types

sys.modules.setdefault("av", types.ModuleType("av"))  # faster_whisper imports av only to decode paths

import numpy as np
from faster_whisper import WhisperModel

args = sys.argv[1:]
model_name = "small.en"
if "--model" in args:
    i = args.index("--model")
    model_name = args[i + 1]
    del args[i:i + 2]
if len(args) < 2:
    sys.exit("usage: transcribe.py <out_dir> <media> [<media> ...] [--model small.en]")
out_dir, files = args[0], args[1:]


def load_audio(path, sr=16000):
    raw = subprocess.run(
        ["ffmpeg", "-nostdin", "-loglevel", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


model = WhisperModel(model_name, device="cpu", compute_type="int8")
lang = "en" if model_name.endswith(".en") else None
for path in files:
    segments, _ = model.transcribe(load_audio(path), language=lang, word_timestamps=True, vad_filter=False, beam_size=5)
    words = []
    for seg in segments:
        for w in seg.words or []:
            words.append({"id": f"w{len(words)}", "text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "p": round(w.probability, 3)})
    name = os.path.splitext(os.path.basename(path))[0]
    with open(os.path.join(out_dir, f"{name}.transcript.json"), "w", encoding="utf-8") as f:
        json.dump(words, f, indent=1)
    print(f"== {name}: " + " ".join(f"{w['text']}[{w['start']:.2f}-{w['end']:.2f}]" for w in words), flush=True)
