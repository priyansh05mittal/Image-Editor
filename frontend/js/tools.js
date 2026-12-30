const byId = id => document.getElementById(id);
const getCanvas = () => byId("canvasImage");
const drop = byId("inputFile");
let cropping = false, start, area, dragging = false;
const box = Object.assign(document.createElement("div"), { id: "cropBox", hidden: true });
document.body.append(box);

// where the picture sits inside the canvas element (object-fit: contain)
function pictureRect() {
  const c = getCanvas(), r = c.getBoundingClientRect();
  const scale = Math.min(r.width / c.width, r.height / c.height);
  return { scale, left: r.left + (r.width - c.width * scale) / 2, top: r.top + (r.height - c.height * scale) / 2 };
}
function toImage(e) {
  const c = getCanvas(), p = pictureRect(), clamp = (n, max) => Math.min(max, Math.max(0, n));
  return [clamp((e.clientX - p.left) / p.scale, c.width), clamp((e.clientY - p.top) / p.scale, c.height)];
}
function endCrop() {
  cropping = dragging = false;
  area = null;
  box.hidden = true;
  byId("crpBtn").textContent = "Crop";
  drop.style.touchAction = "";
}
drop.addEventListener("click", e => { if (cropping) e.preventDefault(); }); // don't reopen the file picker
drop.addEventListener("pointerdown", e => {
  if (!cropping) return;
  e.preventDefault();
  dragging = true;
  start = toImage(e);
  drop.setPointerCapture(e.pointerId);
});
drop.addEventListener("pointermove", e => {
  if (!dragging) return;
  const [x, y] = toImage(e), p = pictureRect();
  area = [Math.min(x, start[0]), Math.min(y, start[1]), Math.abs(x - start[0]), Math.abs(y - start[1])];
  Object.assign(box.style, {
    left: `${p.left + scrollX + area[0] * p.scale}px`, top: `${p.top + scrollY + area[1] * p.scale}px`,
    width: `${area[2] * p.scale}px`, height: `${area[3] * p.scale}px`
  });
  box.hidden = false;
});
drop.addEventListener("pointerup", () => { dragging = false; });
byId("crpBtn").addEventListener("click", () => {
  const c = getCanvas();
  if (!c) return alert("Upload an image first.");
  if (!cropping) {
    cropping = true;
    byId("crpBtn").textContent = "Apply crop";
    drop.style.touchAction = "none";
    return;
  }
  if (area && area[2] >= 5 && area[3] >= 5) {
    const [x, y, w, h] = area.map(Math.round);
    const part = document.createElement("canvas");
    part.width = w; part.height = h;
    part.getContext("2d").drawImage(c, x, y, w, h, 0, 0, w, h);
    c.width = w; c.height = h;
    c.getContext("2d").drawImage(part, 0, 0);
  }
  endCrop();
});
document.querySelector('button[type="reset"]').addEventListener("click", () => {
  const c = getCanvas();
  if (!c) return;
  c.width = source.width; c.height = source.height;
  c.getContext("2d").drawImage(source, 0, 0);
  endCrop();
});
byId("input").addEventListener("change", e => { endCrop(); setTimeout(() => { e.target.value = ""; }); });
addEventListener("resize", () => { box.hidden = true; area = null; });

// download with the current filters
byId("dlBtn").addEventListener("click", () => {
  const c = getCanvas();
  if (!c) return alert("Upload an image first.");
  const out = document.createElement("canvas");
  out.width = c.width; out.height = c.height;
  const ctx = out.getContext("2d");
  ctx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%) ` +
    `grayscale(${filters.grayscale}%) hue-rotate(${filters.hue}deg) blur(${filters.blur / pictureRect().scale}px)`;
  ctx.drawImage(c, 0, 0);
  out.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "edited-image.png" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
});

// profile
const user = localStorage.getItem("user");
byId("who").textContent = user ? `Signed in as ${user}` : "You're not signed in.";
byId("pwForm").hidden = !user;
byId("logoutBtn").textContent = user ? "Log out" : "Sign in";
byId("profileBtn").onclick = () => byId("profile").showModal();
byId("closeBtn").onclick = () => byId("profile").close();
byId("logoutBtn").onclick = () => { localStorage.removeItem("user"); location.href = "index.html"; };
byId("pwForm").onsubmit = async e => {
  e.preventDefault();
  try {
    const res = await fetch(`${API_URL}/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: user, ...Object.fromEntries(new FormData(e.target)) })
    });
    alert((await res.json()).message);
    if (res.ok) e.target.reset();
  } catch {
    alert("Can't reach the server. Wait a minute and try again.");
  }
};
