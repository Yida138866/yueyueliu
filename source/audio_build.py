#!/usr/bin/env python3
"""Generate mono 24kHz 32kbps MP3s with edge-tts. Voices: F=HoaiMy, M=NamMinh."""
import asyncio, json, os, re, hashlib
from pathlib import Path
ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
RAW = Path("/workspace/yueyueliu/tts/raw")
OUT = ROOT.parent / "audio"
STAMP = Path("/workspace/yueyueliu/tts/stamp.json")
V = {"F": "vi-VN-HoaiMyNeural", "M": "vi-VN-NamMinhNeural"}
os.chdir(ROOT)
RAW.mkdir(parents=True, exist_ok=True)
OUT.mkdir(parents=True, exist_ok=True)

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
    add(lt["ch"], "F", lt["audio"])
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
    add(f["vi"], "F", f["audio"])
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

# dedupe by filename (last text wins if conflict)
by = {}
for t,v,n in jobs:
    by[n] = (t,v,n)
jobs = list(by.values())
print("jobs", len(jobs))

stamp = json.loads(STAMP.read_text()) if STAMP.exists() else {}
sem = asyncio.Semaphore(6)

async def one(text, v, name):
    key = v + "|" + text
    dest = OUT / name
    if dest.exists() and stamp.get(name) == key:
        return
    async with sem:
        raw = RAW / name
        for a in range(5):
            try:
                import edge_tts
                await edge_tts.Communicate(text, V[v], rate="-10%").save(str(raw))
                break
            except Exception as e:
                await asyncio.sleep(2 + a * 3)
                if a == 4: print("fail", name, e); return
        proc = await asyncio.create_subprocess_exec(
            "ffmpeg","-y","-loglevel","error","-i",str(raw),
            "-af","silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.12",
            "-ac","1","-ar","24000","-b:a","32k", str(dest))
        await proc.wait()
        if dest.exists():
            stamp[name] = key

async def main():
    await asyncio.gather(*[one(*j) for j in jobs])

asyncio.run(main())
STAMP.write_text(json.dumps(stamp, ensure_ascii=False))
names = {j[2] for j in jobs}
for f in OUT.iterdir():
    if f.is_file() and f.name not in names:
        # keep only generated lesson audio in this folder
        if f.suffix == ".mp3":
            f.unlink()
miss = [j[2] for j in jobs if not (OUT/j[2]).exists()]
print(len(jobs), "files, missing", len(miss), miss[:8])
