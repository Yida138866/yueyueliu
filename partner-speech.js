// Route Vietnamese read-aloud on the original home and chat pages to the northern voice.
(() => {
  const native = window.speechSynthesis;
  if (!native || !window.Worker) return;
  const speak = native.speak.bind(native);
  const cancel = native.cancel.bind(native);
  let worker, player, objectURL, sequence = 0;
  function stop() {
    sequence++;
    worker?.terminate(); worker = null;
    if (player) { player.onended = player.onerror = null; player.pause(); player = null; }
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = null;
  }
  native.cancel = () => { stop(); cancel(); };
  native.speak = utterance => {
    if (!/^vi(?:-|$)/i.test(utterance.lang)) return speak(utterance);
    stop(); cancel();
    const id = sequence;
    const finish = event => {
      if (id !== sequence) return;
      stop();
      utterance.dispatchEvent(new Event(event));
    };
    const play = source => {
      if (id !== sequence) return;
      player = new Audio(source);
      player.preservesPitch = true; player.playbackRate = utterance.rate || 1;
      player.onended = () => finish("end"); player.onerror = () => finish("error");
      player.play().catch(() => finish("error"));
    };
    const word = utterance.text.trim().normalize("NFC");
    const substitutions = {"ă":"aw","â":"aa","ê":"ee","ô":"oo","ơ":"ow","ư":"uw","đ":"dd"};
    const toneClip = "tn_" + [...word].map(ch=>substitutions[ch] || ch).join("") + ".mp3";
    const key = self.northernClipIndex?.[toneClip];
    if (key) {
      fetch("./north/assets/northern-audio/" + key + ".json").then(r => {
        if (!r.ok) throw new Error("Audio download failed");
        return r.json();
      }).then(pack => play("data:audio/mpeg;base64," + pack[toneClip])).catch(() => finish("error"));
      return;
    }
    worker = new Worker("./north/assets/voice/reader.js");
    worker.onerror = () => finish("error");
    worker.onmessage = ({data}) => {
      if (id !== sequence) return;
      if (!data.wav) return finish("error");
      objectURL = URL.createObjectURL(data.wav); play(objectURL);
    };
    worker.postMessage(word);
  };
})();
