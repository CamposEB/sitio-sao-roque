/* ==========================================================
   Sítio São Roque — comportamento
   Edite apenas o bloco CONFIG para atualizar dados do site.
   ========================================================== */
const CONFIG = {
  whatsapp: "5585996580010",
  timezone: "America/Fortaleza",
  // horários de visita: dia da semana (0 = domingo ... 6 = sábado), abre e fecha (hora)
  hours: { 6: [9, 16], 0: [9, 15] },
  // próxima edição da Rota do Café (formato AAAA-MM-DD). Troque quando houver nova data.
  evento: {
    data: "2026-08-21",
    dataTexto: "Sexta, 21 de agosto",
    inscricao: "https://www.instagram.com/arteetal.vivencias/"
  }
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const wa = t => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`;
const agoraBR = () => new Date(new Date().toLocaleString("en-US", { timeZone: CONFIG.timezone }));

/* tenta outras extensões se a imagem falhar */
const EXTS = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"];
const consertar = img => {
  const i = img._i || 0;
  if (i < EXTS.length) {
    img._i = i + 1;
    img.src = img.getAttribute("src").replace(/\.\w+$/, "") + "." + EXTS[i];
  } else {
    img.classList.add("falhou");
    if (img.parentElement && img.parentElement.id === "gal") img.style.display = "none";
  }
};
$$("img").forEach(img => {
  img.addEventListener("error", () => consertar(img));
  if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) consertar(img);
});

/* WhatsApp flutuante */
$("#wa").href = wa("Olá! Gostaria de saber mais sobre as visitas ao Sítio São Roque.");

/* faixa animada */
const palavras = ["Café artesanal 1913", "Casarão centenário", "Trilhas na serra", "Colheita do pé", "Rota Verde do Café"];
$("#mq").innerHTML = palavras.map(p => `<span>${p}</span><span><i>✦</i></span>`).join("").repeat(4);

/* header */
const hd = $("#hd");
addEventListener("scroll", () => {
  hd.classList.toggle("s", scrollY > 60);
}, { passive: true });

/* menu mobile */
const burger = $("#burger");
burger.onclick = () => {
  const o = hd.classList.toggle("open");
  burger.setAttribute("aria-expanded", o);
};
$$("nav a").forEach(a => a.addEventListener("click", () => { hd.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));

/* revelar ao rolar */
const io = new IntersectionObserver(es => es.forEach(x => {
  if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
}), { threshold: .12 });
$$(".rv").forEach(el => io.observe(el));

/* status ao vivo das visitas */
(() => {
  const n = agoraBR(), h = n.getHours() + n.getMinutes() / 60, j = CONFIG.hours[n.getDay()];
  const aberto = !!j && h >= j[0] && h < j[1];
  $("#dot").classList.toggle("on", aberto);
  $("#st1").textContent = aberto ? "Recebendo visitas agora" : "Visitas com agendamento";
  if (aberto) $("#st2").textContent = "Hoje o sítio está aberto. Fale com a gente para confirmar sua visita.";
})();

/* Rota do Café: estado da edição */
(() => {
  const ev = CONFIG.evento;
  const d = new Date(ev.data + "T00:00:00-03:00"), hoje = agoraBR();
  const dias = Math.ceil((d - new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())) / 864e5);
  const st = $("#evStatus"), tx = $("#evStatusTxt"), cta = $("#evCta"), cta2 = $("#evCta2");
  cta2.href = wa("Olá! Quero saber sobre a Rota do Café & Colheita na Serra.");
  if (dias > 0) {
    st.classList.add("open");
    tx.textContent = dias === 1 ? "Amanhã! Últimas vagas" : `Inscrições abertas · faltam ${dias} dias`;
    cta.textContent = "Garantir minha vaga";
    cta.href = ev.inscricao;
  } else {
    tx.textContent = "Edição realizada · próxima data em breve";
    cta.textContent = "Quero ser avisado da próxima";
    cta.href = wa("Olá! Quero ser avisado da próxima edição da Rota do Café & Colheita na Serra.");
  }
})();

/* galeria horizontal */
const g = $("#gal");
$("#nx").onclick = () => g.scrollBy({ left: g.clientWidth * .6, behavior: "smooth" });
$("#pv").onclick = () => g.scrollBy({ left: -g.clientWidth * .6, behavior: "smooth" });
g.addEventListener("play", e => $$("video", g).forEach(v => v !== e.target && v.pause()), true);

/* lightbox (pôsteres e fotos) — lista montada no clique, pula imagens que falharam */
const lb = $("#lb"), lbImg = $("#lbImg");
const imgDe = el => el.tagName === "IMG" ? el : el.querySelector("img");
const lista = () => $$("[data-lb], .gal img").filter(el => {
  const im = imgDe(el);
  return im && !im.classList.contains("falhou") && im.naturalWidth > 0;
});
let itens = [], atual = 0;
const mostrar = i => {
  atual = (i + itens.length) % itens.length;
  const im = imgDe(itens[atual]);
  lbImg.src = im.currentSrc || im.src;
  lbImg.alt = im.alt || "";
};
document.addEventListener("click", e => {
  const el = e.target.closest("[data-lb], .gal img");
  if (!el) return;
  itens = lista();
  const i = itens.indexOf(el);
  if (i < 0) return;
  mostrar(i);
  lb.showModal();
});
$(".lb-x").onclick = () => lb.close();
$(".lb-n").onclick = () => mostrar(atual + 1);
$(".lb-p").onclick = () => mostrar(atual - 1);
lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-in")) lb.close(); });
lb.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") mostrar(atual + 1);
  if (e.key === "ArrowLeft") mostrar(atual - 1);
});

/* formulário de visita -> WhatsApp */
const dt = $("#d");
dt.min = new Date().toISOString().slice(0, 10);
dt.onchange = () => {
  const w = new Date(dt.value + "T12:00").getDay();
  $("#h").textContent = (w > 0 && w < 6) ? "Dia útil: as visitas são aos sábados, domingos e feriados. Confirmamos pelo WhatsApp." : "";
};
$("#f").onsubmit = e => {
  e.preventDefault();
  const it = $$(".chips input:checked").map(i => i.value);
  const data = dt.value ? dt.value.split("-").reverse().join("/") : "a combinar";
  const t = `Olá! Gostaria de agendar uma visita ao Sítio São Roque.\n\nNome: ${$("#n").value}\nData: ${data}\nPessoas: ${$("#p").value}\nInteresses: ${it.join(", ") || "a combinar"}\n\nPode me confirmar a disponibilidade?`;
  window.open(wa(t), "_blank", "noopener");
};