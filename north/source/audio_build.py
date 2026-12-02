"""Build all textbook MP3s with local northern Vietnamese Piper models.
Install piper-tts and ffmpeg. Pass female VAIS1000 and male Diemdam ONNX paths
(with adjacent .onnx.json configs). Optional recorded overrides go in recordings/.
"""
import argparse
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
import wave

from piper import PiperVoice, SynthesisConfig
from piper.config import PiperConfig
import onnxruntime as ort

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
OUT = ROOT.parent / "audio"
OUT.mkdir(exist_ok=True)

def slug(s: str) -> str:
    m = {"ă":"aw","â":"aa","ê":"ee","ô":"oo","ơ":"ow","ư":"uw","đ":"dd","Đ":"dd","∅":"0"}
    return "".join(m.get(ch, ch) for ch in s)

jobs = []  # (text, voice, name)

def add(text, voice, name):
    text = (text or "").strip()
    if not text: return
    if not name.endswith(".mp3"): name += ".mp3"
    jobs.append((text, voice, name))

pron = json.loads((DATA/"pron.json").read_text(encoding="utf-8"))
for lt in pron["letters"] + pron["digraphs"]:
    add(lt["sample"], "F", lt["audio"])
for tn in pron.get("tones", []):
    for w, _ in tn.get("ex", []):
        add(w, "F", "tn_" + slug(w))
for b in pron.get("toneBases", []):
    for w, _ in b["items"]:
        add(w, "F", "tn_" + slug(w))
for c in pron.get("contrasts", []):
    for w, _ in c["pairs"]:
        add(w, "F", "tn_" + slug(w))
for f in pron.get("finals", []):
    add(f["sample"], "F", f["audio"])
for syl in pron["chart"]["cells"].values():
    add(syl, "F", "c_" + slug(syl))

lessons = json.loads((DATA/"lessons.json").read_text(encoding="utf-8"))
for les in lessons:
    for v in les["vocab"]:
        add(v["vi"], "F", v["audio"])
        if v.get("ex"): add(v["ex"], "F", v["audio"] + "_ex")
    for ln in les["dialogue"]["lines"]:
        add(ln["vi"], ln["s"], ln["audio"])
    for ex in les["exercises"]:
        if ex.get("audio") and ex.get("vi"):
            add(ex["vi"], "F", ex["audio"])

listen = json.loads((DATA/"listen.json").read_text(encoding="utf-8"))
for s in listen:
    for it in s["items"]:
        for g in it["segs"]:
            add(g["vi"], g["s"], g["audio"])

for row in json.loads((DATA / "phrases.json").read_text()):
    add(row["vi"], "F", row["audio"])


def load_voice(path):
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    config = PiperConfig.from_dict(json.loads(Path(str(path) + ".json").read_text()))
    session = ort.InferenceSession(str(path), options, providers=["CPUExecutionProvider"])
    return PiperVoice(session, config)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--female", required=True)
    parser.add_argument("--male", required=True)
    args = parser.parse_args()
    voices = {"F": load_voice(args.female), "M": load_voice(args.male)}
    by_name = {}
    for text, role, name in jobs:
        if name in by_name and by_name[name] != (text, role):
            raise ValueError(f"Conflicting clips for {name}")
        by_name[name] = (text, role)
    with tempfile.TemporaryDirectory(dir=OUT.parent) as staging:
        stage = Path(staging)
        cache = {}
        for name, (text, role) in by_name.items():
            recording = ROOT / "recordings" / name
            if recording.is_file():
                data = recording.read_bytes()
            else:
                key = (text, role)
                if key not in cache:
                    buf = io.BytesIO()
                    with wave.open(buf, "wb") as wav:
                        settings = SynthesisConfig(length_scale=1.8 if len(text.split()) == 1 else 1.12)
                        voices[role].synthesize_wav(text, wav, settings)
                    cache[key] = subprocess.run(
                        ["ffmpeg","-loglevel","error","-i","pipe:0","-map","0:a:0",
                         "-af","adelay=50:all=1,apad=pad_dur=0.18",
                         "-codec:a","libmp3lame","-b:a","64k","-f","mp3","pipe:1"],
                        input=buf.getvalue(), capture_output=True, check=True
                    ).stdout
                data = cache[key]
            if not data:
                raise ValueError(f"Empty audio for {name}")
            (stage / name).write_bytes(data)
        for name in by_name:
            os.replace(stage / name, OUT / name)
    from pack_audio import pack
    pack((OUT / name for name in by_name), OUT.parent / "assets")
    print(f"{len(by_name)} clips built")


if __name__ == "__main__":
    main()
