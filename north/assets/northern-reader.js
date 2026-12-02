// The page and service worker share the same lookup and versioned clip packs.
self.northernClip = async function (file) {
  const key = self.northernClipIndex[file];
  if (!key) throw new Error("Unknown audio clip");
  const response = await fetch("./assets/northern-audio/" + key + ".json");
  if (!response.ok) throw new Error("Audio download failed");
  const base64 = (await response.json())[file];
  if (!base64) throw new Error("Missing audio clip");
  return "data:audio/mpeg;base64," + base64;
};
