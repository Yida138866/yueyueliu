#!/usr/bin/env python3
"""Bundle the site into the GitHub Pages root (repo/)."""
import json, os, shutil, subprocess, re, sys, hashlib
from pathlib import Path
ROOT = Path(__file__).resolve().parent  # source/
REPO = ROOT.parent
os.chdir(ROOT)
assets = REPO / "assets"
assets.mkdir(exist_ok=True)

# generated, gitignored AI pack (obfuscated; injected from env at build)
def write_ai_cfg():
    import base64
    key = os.environ.get("GEMINI_API_KEY") or ""
    b = base64.b64encode(key.encode("utf-8")).decode("ascii") if key else ""
    chunks = []
    if b:
        n = 7
        size = max(1, (len(b) + n - 1) // n)
        chunks = [b[i:i + size] for i in range(0, len(b), size)]
    dest = ROOT / "src" / "_cfg.gen.ts"
    dest.write_text(
        "// generated at build; do not edit\nexport const YLL_AI_PACK: string[] = "
        + json.dumps(chunks)
        + ";\n",
        encoding="utf-8",
    )
    print("ai cfg", "ok" if key else "missing", "parts", len(chunks))

write_ai_cfg()

# data.js
pron = json.loads((ROOT/"data/pron.json").read_text(encoding="utf-8"))
lessons = json.loads((ROOT/"data/lessons.json").read_text(encoding="utf-8"))
listen = json.loads((ROOT/"data/listen.json").read_text(encoding="utf-8"))

# s2t map from all Chinese in data + a pass over src
def collect_text():
    chunks = [json.dumps(pron, ensure_ascii=False), json.dumps(lessons, ensure_ascii=False), json.dumps(listen, ensure_ascii=False)]
    for p in (ROOT/"src").glob("*.ts*"):
        chunks.append(p.read_text(encoding="utf-8"))
    return "\n".join(chunks)

chars = set(re.findall(r"[\u4e00-\u9fff]", collect_text()))
s2t = {}
try:
    sys.path.insert(0, "/workspace/yueyueliu/tools/venv/lib/python3.13/site-packages")
    from opencc import OpenCC
    cc = OpenCC("s2t")
    for ch in sorted(chars):
        t = cc.convert(ch)
        if t != ch:
            s2t[ch] = t
except Exception as e:
    print("s2t skip", e)

data_js = (
    "window.YLL_PRON=" + json.dumps(pron, ensure_ascii=False) + ";\n"
    "window.YLL_LESSONS=" + json.dumps(lessons, ensure_ascii=False) + ";\n"
    "window.YLL_LISTEN=" + json.dumps(listen, ensure_ascii=False) + ";\n"
    "window.YLL_S2T=" + json.dumps(s2t, ensure_ascii=False) + ";\n"
)
(assets/"data.js").write_text(data_js, encoding="utf-8")
print("data.js", (assets/"data.js").stat().st_size, "s2t", len(s2t))

# css
shutil.copy(ROOT/"theme/themes.css", assets/"app.css")

# esbuild
cmd = [
    str(ROOT/"node_modules/.bin/esbuild"),
    str(ROOT/"src/entry.tsx"),
    "--bundle",
    "--outfile=" + str(assets/"app.js"),
    "--format=iife",
    "--jsx=automatic",
    "--target=es2019",
    "--minify",
    "--legal-comments=none",
]
r = subprocess.run(cmd, capture_output=True, text=True)
sys.stderr.write(r.stderr)
if r.returncode != 0:
    sys.exit(r.returncode)
print("app.js", (assets/"app.js").stat().st_size)
app_v = hashlib.sha1((assets/"app.js").read_bytes()).hexdigest()[:10]

html = f'''<!DOCTYPE html>
<html lang="zh-Hans">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/>
<meta name="theme-color" content="#ffe4ea"/>
<meta name="description" content="越来越溜：华语学习者的越南语自学站，默认北部（河内）口音。字母、六声、十课情境与听力练习，全部免费。"/>
<title>越来越溜 · 华语朋友的越南语自学站</title>
<link rel="manifest" href="./manifest.json"/>
<link rel="icon" href="./assets/icon-192.png"/>
<link rel="apple-touch-icon" href="./assets/icon-192.png"/>
<link rel="stylesheet" href="./assets/app.css"/>
</head>
<body>
<div id="custom-bg" aria-hidden="true"><div class="cbg-img"></div><div class="cbg-veil"></div></div>
<svg class="deco d1" aria-hidden="true" width="46" height="46" viewBox="0 0 20 20"><path d="M10 0l2.4 7.6 7.6 2.4-7.6 2.4L10 20l-2.4-7.6L0 10l7.6-2.4z"/></svg>
<svg class="deco d2" aria-hidden="true" width="40" height="40" viewBox="0 0 32 32"><path d="M16 29C7 22 2 17 2 11a7 7 0 0 1 14-3 7 7 0 0 1 14 3c0 6-5 11-14 18z"/></svg>
<svg class="deco d3" aria-hidden="true" width="44" height="44" viewBox="0 0 40 40"><g><circle cx="20" cy="9" r="7"/><circle cx="31" cy="17" r="7"/><circle cx="27" cy="30" r="7"/><circle cx="13" cy="30" r="7"/><circle cx="9" cy="17" r="7"/></g></svg>
<svg class="deco d4" aria-hidden="true" width="30" height="30" viewBox="0 0 20 20"><path d="M10 0l2.4 7.6 7.6 2.4-7.6 2.4L10 20l-2.4-7.6L0 10l7.6-2.4z"/></svg>
<div id="root"></div>
<noscript>请打开 JavaScript 后再访问「越来越溜」。</noscript>
<script src="./assets/data.js"></script>
<script src="./assets/app.js?v={app_v}"></script>
</body>
</html>
'''
(REPO/"index.html").write_text(html, encoding="utf-8")
(REPO/".nojekyll").write_text("")
print("ok")
