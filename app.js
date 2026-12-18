const $ = (selector) => document.querySelector(selector);
const popup = $("#popup");
const form = $("#request");
const extra = $("#extra");
const menu = $("#menu");
const banner = $("#trial-banner");
const bannerKey = "vetta-trial-dismissed";
function hideBanner() {
  banner.hidden = true;
  try {
    sessionStorage.setItem(bannerKey, "1");
  } catch {
    // Dismissal still works on this page when storage is disabled.
  }
}
try {
  banner.hidden = !!sessionStorage.getItem(bannerKey);
} catch {
  banner.hidden = false;
}
$("#hide-banner").onclick = hideBanner;

for (const [cx, cy, r] of [
  [835, 724, 9],
  [996, 621, 9],
  [1194, 520, 9],
  [1346, 426, 9],
  [1454, 252, 13],
]) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  for (const [key, value] of Object.entries({ cx, cy, r }))
    node.setAttribute(key, value);
  $("#nodes").append(node);
}

function toggleMenu(open) {
  $("#links").classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.onclick = () => toggleMenu(menu.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleMenu(false);
});

function show(title, content) {
  $("#heading").textContent = title;
  form.hidden = Boolean(content);
  extra.replaceChildren();
  if (content) extra.append(content);
  if (!popup.open) popup.showModal();
  popup.scrollTop = 0;
  $("#dismiss").focus({ preventScroll: true });
}
function start() {
  show("Vuoi iniziare?");
}
document
  .querySelectorAll("[data-start]")
  .forEach((button) => (button.onclick = start));
$("#dismiss").onclick = () => popup.close();
popup.onclick = (event) => {
  const box = popup.getBoundingClientRect();
  if (
    event.target === popup &&
    (event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom)
  )
    popup.close();
};
$("#privacy").onclick = () => show("Privacy", $("#notice").textContent);
$("#watch").onclick = () => {
  show("Come funziona", $("#come ol").cloneNode(true));
  const button = $("#come button").cloneNode(true);
  button.onclick = start;
  extra.append(button);
};

const alertBox = $("[role=alert]");
form.oninput = () => (alertBox.textContent = "");
form.onsubmit = async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.name = data.name.trim().replace(/\s+/g, " ");
  data.phone = data.phone.replace(/[ ().-]/g, "");
  if (
    !/^\p{L}[\p{L}\p{M}’'.-]*(?: \p{L}[\p{L}\p{M}’'.-]*)+$/u.test(data.name)
  ) {
    alertBox.textContent = "Inserisci sia il nome sia il cognome.";
    form.elements.name.focus();
    return;
  }
  if (!/^\+?\d{7,15}$/.test(data.phone)) {
    alertBox.textContent = "Inserisci un numero di telefono valido.";
    form.elements.phone.focus();
    return;
  }
  const submit = form.querySelector("button");
  submit.disabled = true;
  alertBox.textContent = "Invio in corso…";
  try {
    const response = await fetch("/api/trial", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok || !(await response.json()).saved) throw Error();
    hideBanner();
    form.reset();
    alertBox.textContent = "";
    if (!form.hidden && popup.open)
      show(
        "Richiesta ricevuta!",
        "Grazie! Ti contatteremo al numero indicato per attivare la prova gratuita.",
      );
    else
      alertBox.textContent =
        "Richiesta ricevuta. Ti contatteremo per attivare la prova.";
  } catch {
    alertBox.textContent = "Invio non riuscito. Riprova tra poco.";
  } finally {
    submit.disabled = false;
  }
};
