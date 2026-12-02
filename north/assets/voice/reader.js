// Dynamic chat runs locally in a worker. Textbook playback never loads this model.
importScripts("piper_phonemize.js", "ort.wasm.min.js");
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/";

async function voiceModel() {
  const url = "https://huggingface.co/rhasspy/piper-voices/resolve/670c4b326e8dfbdbbe6c14a9c5f56d4bb93dcd05/vi/vi_VN/vais1000/medium/vi_VN-vais1000-medium.onnx";
  const cache = await caches.open("yll-northern-model-v1").catch(() => null);
  const saved = await cache?.match(url);
  if (saved) return new Uint8Array(await saved.arrayBuffer());
  const response = await fetch(url);
  if (!response.ok) throw new Error("Voice model download failed");
  const bytes = await response.arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hash = Array.from(digest, x => x.toString(16).padStart(2, "0")).join("");
  if (hash !== "0567643f67b8329a46b3f0b549befc58e1e7e21ef558677768068d23a41d8471") throw new Error("Voice model checksum failed");
  await cache?.put(url, new Response(bytes)).catch(() => {});
  return new Uint8Array(bytes);
}

function wave(samples, rate) {
  const bytes = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(bytes);
  const tag = (offset, value) => [...value].forEach((ch, i) => view.setUint8(offset+i, ch.charCodeAt(0)));
  tag(0, "RIFF"); view.setUint32(4, bytes.byteLength-8, true);
  tag(8, "WAVE"); tag(12, "fmt "); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate*2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  tag(36, "data"); view.setUint32(40, samples.length*2, true);
  let peak = 0.01;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  samples.forEach((x, i) => view.setInt16(44+i*2, Math.round(x / peak * 31000), true));
  return new Blob([bytes], { type: "audio/wav" });
}

self.onmessage = async ({data: text}) => {
  try {
    const cfg = await (await fetch("voice.onnx.json")).json();
    const ids = [];
    const phonemizer = await createPiperPhonemize({
      noInitialRun: true,
      locateFile: file => "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/" + file,
      print: line => ids.push(...JSON.parse(line).phoneme_ids),
    });
    phonemizer.callMain(["-l", cfg.espeak.voice, "--input", JSON.stringify([{text}]), "--espeak_data", "/espeak-ng-data"]);
    if (!ids.length) throw new Error("Empty phoneme sequence");
    const session = await ort.InferenceSession.create(await voiceModel(), {executionProviders:["wasm"]});
    const scales = cfg.inference;
    const result = await session.run({
      input: new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), [1,ids.length]),
      input_lengths: new ort.Tensor("int64", BigInt64Array.of(BigInt(ids.length)), [1]),
      scales: new ort.Tensor("float32", Float32Array.of(scales.noise_scale, scales.length_scale, scales.noise_w), [3])
    });
    self.postMessage({wav: wave(result.output.data, cfg.audio.sample_rate)});
  } catch (error) { self.postMessage({error: String(error)}); }
};
