// ===== EDIT THESE =====
const WHATSAPP = "2340000000000"; // your number, country code first, no + or spaces
const CURRENCY = "₦";
// price: 0 shows "Price on request". Replace the descriptions with your real blurbs.
const BOOKS = [
 {id:"echoes",title:"Echoes of the Crooked",type:"Children’s Books",price:0,tone:"#123f91",text:"A watchful girl and a school with something to hide."},
 {id:"evil",title:"Evil That Men Do",type:"Children’s Books",price:0,tone:"#7a1420",text:"Power, ambition and the choices people answer for."},
 {id:"mercy",title:"A Mercy Abused",type:"Children’s Books",price:0,tone:"#8d1220",text:"A helping hand turns into a deadly trap."},
 {id:"predestined",title:"Predestined",type:"Children’s Books",price:0,tone:"#76206f",text:"A story about dreams, friendship and what is meant to be."},
 {id:"twist",title:"Twist of Fate",type:"Children’s Books",price:0,tone:"#0c5a35",text:"Two boys, two very different turns of life."},
 {id:"prima",title:"A Beginner's Prima",type:"Children’s Books",price:0,tone:"#11628f",text:"Keywords series for children aged 3 to 8."},
 {id:"diamonds",title:"Diamonds Are Forever",type:"Adult Fiction",price:0,tone:"#0b2779",text:"City lights, precious promises and what truly lasts."},
 {id:"roses",title:"Immortal Roses",type:"Adult Fiction",price:0,tone:"#991535",text:"A love story about two hearts walking the same path."},
 {id:"providence",title:"A Touch of Providence",type:"Adult Fiction",price:0,tone:"#4b1d8f",text:"A young man, a winding road and a hope that keeps him looking up."}
];
// ======================
const $ = s => document.querySelector(s);
const find = id => BOOKS.find(b => b.id === id);
const src = b => `images/${b.id}.webp`;
const money = n => n ? CURRENCY + n.toLocaleString() : "Price on request";
let cart = {};
try { cart = JSON.parse(localStorage.getItem("cart")) || {}; } catch {}
for (const id in cart) if (!find(id)) delete cart[id];

let current = 0, timer, toastTimer;
function feature(i) {
  current = i;
  const b = BOOKS[i], img = $("#hImg");
  $("#stage").style.backgroundColor = b.tone;
  $("#hTitle").textContent = b.title;
  $("#hText").textContent = b.text;
  img.src = src(b); img.alt = b.title + " book cover";
  img.classList.remove("swap"); void img.offsetWidth; img.classList.add("swap");
  [...$("#rail").children].forEach((c, n) => c.setAttribute("aria-pressed", n === i));
}
$("#rail").innerHTML = BOOKS.map((b, i) => `<button data-i="${i}" aria-label="${b.title}"><img src="${src(b)}" alt=""></button>`).join("");
$("#rail").onclick = e => { const t = e.target.closest("button"); if (t) { clearInterval(timer); feature(+t.dataset.i); } };
feature(0);
if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
  timer = setInterval(() => feature((current + 1) % BOOKS.length), 6000);
$("#stage").addEventListener("pointerdown", () => clearInterval(timer));
$("#stage").addEventListener("focusin", () => clearInterval(timer));
$("#hAdd").onclick = () => add(BOOKS[current].id);
$("#hView").onclick = () => show(BOOKS[current].id);

let type = "All";
function shelf() {
  const q = $("#search").value.trim().toLowerCase();
  const list = BOOKS.filter(b => (type === "All" || b.type === type) && b.title.toLowerCase().includes(q));
  $("#grid").innerHTML = list.map(b => `<article class="book">
    <button class="cover" data-view="${b.id}" aria-label="View ${b.title}"><img src="${src(b)}" alt="" loading="lazy"></button>
    <h3>${b.title}</h3><p>${money(b.price)}</p><button class="btn" data-add="${b.id}">Add to cart</button></article>`).join("")
    || "<p>No title matches. Try another word or choose All.</p>";
}
$("#filters").innerHTML = ["All", ...new Set(BOOKS.map(b => b.type))].map(t => `<button aria-pressed="${t === "All"}">${t}</button>`).join("");
$("#filters").onclick = e => {
  if (e.target.tagName !== "BUTTON") return;
  type = e.target.textContent;
  [...$("#filters").children].forEach(c => c.setAttribute("aria-pressed", c === e.target));
  shelf();
};
$("#search").oninput = shelf;

let lastScroll = 0;
function show(id) {
  if (!location.hash.startsWith("#book-")) lastScroll = scrollY;
  location.hash = "book-" + id;
}
const jump = top => scrollTo({ top, behavior: "instant" });
function route(e) {
  const hash = location.hash, b = hash.startsWith("#book-") && find(hash.slice(6));
  const page = b ? "detail" : ["#author", "#cart", "#contact"].includes(hash) ? hash.slice(1) : "";
  document.querySelectorAll("main > section").forEach(s =>
    s.hidden = page ? s.id !== page : ["detail", "author", "cart", "contact"].includes(s.id));
  document.title = (b ? b.title + " | " : page === "cart" ? "Your cart | " : page === "contact" ? "Contact us | " : page ? "About the author | " : "") + "Clarehil Books";
  if (b) {
    const more = BOOKS.filter(x => x !== b).sort((x, y) => (y.type === b.type) - (x.type === b.type)).slice(0, 4);
    $("#detail").innerHTML = `<a class="back" href="#books">‹ All books</a>
      <div class="detail"><div class="cover"><img src="${src(b)}" alt="${b.title} book cover"></div>
      <div><h1>${b.title}</h1><p>${b.text}</p><p>${b.type} by Oge Nwabunike Anya</p><p class="price">${money(b.price)}</p>
      <button class="btn gold" data-add="${b.id}">Add to cart</button></div></div>
      <h2>More books</h2><div class="more">${more.map(x => `<a href="#book-${x.id}"><img src="${src(x)}" alt=""><span>${x.title}</span></a>`).join("")}</div>`;
    jump(0);
  } else if (page) {
    jump(0);
  } else if (e) {
    if (hash === "#books" && e.oldURL.includes("#book-") && lastScroll) jump(lastScroll);
    else if (/^#[a-z]+$/.test(hash)) document.querySelector(hash)?.scrollIntoView();
    else jump(lastScroll);
  }
}
addEventListener("hashchange", route);
function add(id, n = 1) {
  cart[id] = (cart[id] || 0) + n;
  if (cart[id] < 1) delete cart[id];
  render();
  if (n > 0 && location.hash !== "#cart") {
    const t = $("#toast");
    t.textContent = `Added ${find(id).title} to cart`;
    t.classList.add("on"); clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("on"), 2200);
  }
}
function summary() {
  let sum = 0, unpriced = false;
  for (const id in cart) { const p = find(id).price; sum += p * cart[id]; if (!p) unpriced = true; }
  return !sum && unpriced ? "Total: to be confirmed" : `Total: ${CURRENCY}${sum.toLocaleString()}${unpriced ? " + items priced on request" : ""}`;
}
function render() {
  const ids = Object.keys(cart);
  $("#count").textContent = ids.reduce((s, i) => s + cart[i], 0);
  $("#items").innerHTML = ids.map(i => { const b = find(i); return `<li><img src="${src(b)}" alt=""><div><strong>${b.title}</strong><br>${money(b.price)}</div>
    <div><button data-less="${i}" aria-label="One less">−</button> ${cart[i]} <button data-add="${i}" aria-label="One more">+</button></div></li>`; }).join("")
    || "<p>Your cart is empty. Add a book from the shelf.</p>";
  $("#total").textContent = ids.length ? summary() : "";
  $("#checkout").hidden = !ids.length;
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {}
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-add],[data-less],[data-view]");
  if (!t) return;
  const d = t.dataset;
  if (d.add) add(d.add);
  else if (d.less) add(d.less, -1);
  else if (d.view) show(d.view);
});
$("#openCart").onclick = () => { location.hash = "cart"; };
const wa = msg => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
$("#checkout").onsubmit = e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const lines = Object.keys(cart).map(i => `• ${find(i).title} x ${cart[i]}`).join("\n");
  window.open(wa(`Hello Clarehil Books, I want to order:\n${lines}\n${summary()}\n\nName: ${f.name}\nPhone: ${f.phone}\nAddress: ${f.address}`), "_blank");
};
$("#year").textContent = new Date().getFullYear();
shelf(); render(); route();
$("#contactForm").onsubmit = async e => {
  e.preventDefault();
  const form = e.target, button = form.querySelector("button"), status = $("#formStatus");
  button.disabled = true; status.textContent = "Sending…";
  try {
    const res = await fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
    const data = await res.json();
    if (!res.ok || String(data.success) !== "true") throw new Error();
    form.reset(); status.textContent = "Message sent. We will reply by email.";
  } catch {
    status.textContent = "Your message was not sent. Please try again or email clarehilbooksng@gmail.com.";
  }
  button.disabled = false;
};
