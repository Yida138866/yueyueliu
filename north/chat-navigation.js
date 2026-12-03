// Keep the existing online conversation and its saved history on the original site.
document.addEventListener("click", event => {
  if (!event.target.closest?.(".bb-menu button.bb-item.pri")) return;
  event.preventDefault();
  event.stopPropagation();
  location.assign(new URL("../?chat=1" + location.hash, location.href));
}, true);
