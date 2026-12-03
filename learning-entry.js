(() => {
  const url = new URL(location.href);
  const chatEntry = url.searchParams.get("chat") === "1";
  const newPage = () => new URL("./north/" + (location.hash || "#/"), location.href);
  function followLesson() {
    if (!chatEntry && /^#\/(pron|lessons?|listen)(?:\/|$)/.test(location.hash)) location.replace(newPage());
  }
  followLesson();
  window.addEventListener("hashchange", followLesson);

  // The established chat remains at its original origin and uses its own UI.
  // Only a deliberate click on the learning partner's chat button opens it.
  let opened = false;
  const sync = () => {
    for (const el of document.querySelectorAll(".note,.muted,.warn,p")) {
      if (el.childElementCount || !el.textContent.includes("Hoài My") || !el.textContent.includes("Nam Minh")) continue;
      el.textContent = document.documentElement.lang === "zh-Hant"
        ? "教材採用越南北部示範音。六聲入門使用真人錄音，其他教材主要使用北部合成語音。"
        : "教材采用越南北部示范音。六声入门使用真人录音，其他教材主要使用北部合成语音。";
    }
    if (!chatEntry || document.querySelector(".bb-chooser")) return;
    if (document.querySelector(".yll-chat")) { opened = true; return; }
    if (opened) { location.replace(newPage()); return; }
    const chat = document.querySelector(".bb-menu button.bb-item.pri");
    if (chat) { chat.click(); return; }
    const trigger = document.querySelector(".bb-peek, .bb-fab[aria-expanded='false']");
    if (trigger) trigger.click();
  };
  const observer = new MutationObserver(sync);
  window.addEventListener("DOMContentLoaded", () => {
    observer.observe(document.getElementById("root"), {subtree:true,childList:true});
    sync();
  });
})();
