import { createRoot } from "react-dom/client";
import { App } from "./app";
import { script, setScript } from "./i18n";
setScript(script());
createRoot(document.getElementById("root")!).render(<App />);
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("./sw.js?v=8").catch(() => undefined); });
}
