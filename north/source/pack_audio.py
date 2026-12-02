"""Group textbook clips in versioned small downloads for GitHub Pages."""
import base64
import hashlib
import json
from pathlib import Path

def pack(files, assets):
    folder = assets / "northern-audio"
    folder.mkdir(exist_ok=True)
    index, group = {}, {}
    encoded_size = 0
    def flush():
        if not group:
            return
        data = json.dumps(group, ensure_ascii=False, separators=(",", ":")).encode()
        key = hashlib.sha256(data).hexdigest()[:16]
        (folder / (key + ".json")).write_bytes(data)
        index.update({name: key for name in group})
        group.clear()
    for file in sorted(files):
        encoded = base64.b64encode(file.read_bytes()).decode()
        if encoded_size + len(encoded) > 96000:
            flush()
            encoded_size = 0
        group[file.name] = encoded
        encoded_size += len(encoded)
    flush()
    (assets / "northern-index.js").write_text("self.northernClipIndex = " + json.dumps(index, ensure_ascii=False) + ";\n")
