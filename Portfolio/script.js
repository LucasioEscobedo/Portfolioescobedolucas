/* =====================================================================
   TUS CATEGORÍAS Y PROYECTOS

   El mapa tiene una línea TRONCAL (las primeras estaciones) que en la
   última estación troncal se divide en DOS RAMALES. Podés agregar o
   sacar estaciones en cualquiera de los tres grupos: el mapa se
   reacomoda solo para que entren todas sin scroll horizontal.

   Cada categoría:  id (sin espacios ni tildes), nombre, texto, proyectos.
   Cada proyecto:
     titulo   Nombre del proyecto.
     anio     Año (número). Con esto se arma la sección Recorrido.
     detalle  Texto corto debajo del título.
     tipo     "pdf"      -> archivo PDF           src: "pdfs/archivo.pdf"
              "video"    -> video propio (.mp4)   src: "videos/archivo.mp4"
              "youtube"  -> video de YouTube      src: solo el ID del video
              "web"      -> sitio web             src: "https://..."
     src      Ruta del archivo o dirección, según el tipo.
     portada  (opcional) Imagen de portada: "img/portada.jpg".
   ===================================================================== */
const ORDEN_RECORRIDO = "asc";   // "asc" = del más viejo al más nuevo · "desc" = al revés

const troncal = [
  { id:"diseno", nombre:"Identidad Corporativa", texto:"Identidades, afiches y piezas editoriales.",
    proyectos:[
      { titulo:"Identidad para una cafetería", anio:2026, detalle:"Logo y packaging", tipo:"pdf", src:"pdfs/ejemplo.pdf" },
      { titulo:"Afiche de festival", anio:2024, detalle:"Tipografía", tipo:"pdf", src:"pdfs/ejemplo.pdf" }
    ] },
  { id:"ilustracion", nombre:"Ilustración", texto:"Dibujo a mano y digital para libros y revistas.",
    proyectos:[
      { titulo:"Serie de plantas", anio:2025, detalle:"Tinta y acuarela", tipo:"pdf", src:"pdfs/ejemplo.pdf" },
      { titulo:"Proceso de una ilustración", anio:2023, detalle:"Time-lapse", tipo:"video", src:"videos/ejemplo.mp4" }
    ] },
  { id:"fotografia", nombre:"Fotografía", texto:"Retrato, calle y producto.",
    proyectos:[
      { titulo:"Calle de noche", anio:2026, detalle:"Serie de 12 fotos", tipo:"pdf", src:"pdfs/ejemplo.pdf" },
      { titulo:"Detrás de cámara", anio:2025, detalle:"Video", tipo:"youtube", src:"ID_DEL_VIDEO" }
    ] }
];

const ramales = [
  { nombre:"Ramal digital", estaciones:[
    { id:"web", nombre:"Desarrollo web", texto:"Sitios simples, rápidos y fáciles de mantener.",
      proyectos:[
        { titulo:"Sitio de un estudio", anio:2026, detalle:"HTML, CSS y JS", tipo:"web", src:"https://example.com" },
        { titulo:"Tienda de ceramistas", anio:2024, detalle:"Catálogo y carrito", tipo:"web", src:"https://example.com" }
      ] },
    { id:"motion", nombre:"Motion", texto:"Animación y video para redes y proyectos.",
      proyectos:[
        { titulo:"Animación de logo", anio:2025, detalle:"After Effects", tipo:"video", src:"videos/ejemplo.mp4" },
        { titulo:"Intro para un canal", anio:2023, detalle:"Video", tipo:"youtube", src:"ID_DEL_VIDEO" }
      ] },
    { id:"motion", nombre:"Nigga", texto:"Animación y video para redes y proyectos.",
      proyectos:[
        { titulo:"Animación de logo", anio:2025, detalle:"After Effects", tipo:"video", src:"videos/ejemplo.mp4" },
        { titulo:"Intro para un canal", anio:2023, detalle:"Video", tipo:"youtube", src:"ID_DEL_VIDEO" }
      ] }
  ] },
  { nombre:"Ramal impreso", estaciones:[
    { id:"editorial", nombre:"Editorial", texto:"Libros, revistas y fanzines.",
      proyectos:[
        { titulo:"Libro de recetas", anio:2025, detalle:"Diseño editorial", tipo:"pdf", src:"pdfs/ejemplo.pdf" },
        { titulo:"Fanzine de barrio", anio:2023, detalle:"Maquetación", tipo:"pdf", src:"pdfs/ejemplo.pdf" }
      ] },
    { id:"serigrafia", nombre:"Serigrafía", texto:"Estampas y ediciones limitadas.",
      proyectos:[
        { titulo:"Serie de remeras", anio:2024, detalle:"Estampado", tipo:"pdf", src:"pdfs/ejemplo.pdf" },
        { titulo:"Posters en tirada corta", anio:2026, detalle:"Tres tintas", tipo:"pdf", src:"pdfs/ejemplo.pdf" }
      ] }
  ] }
];

/* ---------- A partir de acá no hace falta tocar nada ---------- */
const etiquetas = { pdf:"PDF", video:"Video", youtube:"Video", web:"Sitio web" };
const col = ["var(--line)","var(--ramal-a)","var(--ramal-b)"];
const todas = [
  ...troncal.map(c => ({ ...c, col:col[0], ramal:"Línea principal" })),
  ...ramales.flatMap((r, i) => r.estaciones.map(c => ({ ...c, col:col[i + 1], ramal:r.nombre })))
];

/* ----- Visor ----- */
const visor = document.getElementById("visor");
const cuerpo = document.getElementById("visor-cuerpo");
function abrir(p) {
  let el, directo = p.src;
  if (p.tipo === "video") {
    el = document.createElement("video");
    el.controls = true;
    el.src = p.src;
  } else {
    el = document.createElement("iframe");
    el.title = p.titulo;
    el.allowFullscreen = true;
    if (p.tipo === "youtube") {
      el.src = "https://www.youtube.com/embed/" + p.src;
      el.allow = "fullscreen; picture-in-picture";
      directo = "https://www.youtube.com/watch?v=" + p.src;
    } else {
      el.src = p.src;
    }
  }
  cuerpo.replaceChildren(el);
  document.getElementById("visor-titulo").textContent = p.titulo;
  document.getElementById("visor-enlace").href = directo;
  visor.showModal();
}
visor.addEventListener("close", () => cuerpo.replaceChildren());   // corta el sonido del video
document.getElementById("visor-cerrar").addEventListener("click", () => visor.close());
visor.addEventListener("click", e => { if (e.target === visor) visor.close(); });

/* ----- Mapa horizontal: troncal + dos ramales ----- */
const T = troncal.length;
const B = ramales.map(r => r.estaciones.length);
const m = 7;                                         // margen del mapa (%)
const dx = (100 - 2 * m) / (T - 1 + 0.8 + Math.max(...B) - 1);   // separación entre estaciones (%)
const x = i => m + i * dx;
const xf = x(T - 1);                                 // estación donde se divide la línea
const ys = [30, 70];                                 // altura de cada ramal (%)

let h = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M' + m + ' 50H' + xf + '" stroke="' + col[0] + '"/>';
ramales.forEach((r, i) => {
  const xe = xf + (0.8 + B[i] - 1) * dx;
  h += '<path d="M' + xf + ' 50L' + (xf + 0.5 * dx) + ' ' + ys[i] + 'H' + xe + '" stroke="' + col[i + 1] + '"/>';
});
h += '</svg>';

const est = (c, px, py, cls) =>
  '<a class="est ' + cls + '" data-id="' + c.id + '" href="#' + c.id + '" title="' + c.ramal +
  '" style="left:' + px + '%;top:' + py + '%;--c:' + c.col + '"><span class="nom">' + c.nombre + '</span></a>';

troncal.forEach((c, i) => { h += est(todas[i], x(i), 50, i === T - 1 ? "fork abajo izq" : "arriba"); });
let k = T;
ramales.forEach((r, i) => r.estaciones.forEach((c, j) => {
  h += est(todas[k++], xf + (0.8 + j) * dx, ys[i], i ? "abajo" : "arriba");
}));
document.getElementById("mapa").innerHTML = '<div class="mapa-in">' + h + '</div>';

/* ----- Secciones de cada categoría ----- */
function tarjeta(p, c) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "project";
  b.style.setProperty("--c", c);
  b.innerHTML = '<div class="thumb"><span class="tipo"></span></div><h3></h3><p></p>';
  const t = b.querySelector(".thumb");
  if (p.portada) t.style.backgroundImage = "url('" + p.portada + "')";
  else t.classList.add("sin-imagen");
  b.querySelector(".tipo").textContent = etiquetas[p.tipo] || "";
  b.querySelector("h3").textContent = p.titulo;
  b.querySelector("p").textContent = (p.anio ? p.anio + " · " : "") + (p.detalle || "");
  b.addEventListener("click", () => abrir(p));
  return b;
}
const cont = document.getElementById("categorias");
todas.forEach(c => {
  const s = document.createElement("section");
  s.className = "seccion";
  s.id = c.id;
  s.style.setProperty("--c", c.col);
  s.innerHTML = '<h2><span class="punto"></span></h2><p class="desc"></p><div class="grid"></div>';
  s.querySelector("h2").append(c.nombre);
  s.querySelector(".desc").textContent = c.texto;
  const g = s.querySelector(".grid");
  c.proyectos.forEach(p => g.appendChild(tarjeta(p, c.col)));
  cont.appendChild(s);
});

/* ----- Recorrido: todos los trabajos por año ----- */
const items = todas.flatMap(c => c.proyectos.map(p => ({ ...p, cat:c.nombre, col:c.col })));
const anios = [...new Set(items.map(p => p.anio))].sort((a, b) => ORDEN_RECORRIDO === "asc" ? a - b : b - a);
const hitos = document.getElementById("hitos");
anios.forEach(a => {
  const d = document.createElement("div");
  d.className = "hito";
  d.innerHTML = '<span class="dot"></span><h3></h3><ul></ul>';
  d.querySelector("h3").textContent = a;
  const ul = d.querySelector("ul");
  items.filter(p => p.anio === a).forEach(p => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "item";
    b.style.setProperty("--c", p.col);
    b.innerHTML = '<span class="punto"></span><span class="t"></span><span class="meta"></span>';
    b.querySelector(".t").textContent = p.titulo;
    b.querySelector(".meta").textContent = p.cat + " · " + (etiquetas[p.tipo] || "");
    b.addEventListener("click", () => abrir(p));
    li.appendChild(b);
    ul.appendChild(li);
  });
  hitos.appendChild(d);
});

/* ----- Scroll: pinta la línea del Recorrido y marca la estación activa ----- */
const lv = document.getElementById("linea-v");
const fill = document.getElementById("fill");
function actualizar() {
  const punto = innerHeight * 0.5;
  fill.style.height = Math.max(0, Math.min(lv.offsetHeight, punto - lv.getBoundingClientRect().top)) + "px";
  document.querySelectorAll(".hito").forEach(el => {
    const r = el.querySelector(".dot").getBoundingClientRect();
    el.classList.toggle("passed", r.top + r.height / 2 <= punto);
  });
  let act = null;
  document.querySelectorAll("#categorias .seccion").forEach(s => {
    if (s.getBoundingClientRect().top <= innerHeight * 0.4) act = s.id;
  });
  document.querySelectorAll(".est").forEach(e => e.classList.toggle("activa", e.dataset.id === act));
}
addEventListener("scroll", actualizar, { passive:true });
addEventListener("resize", actualizar);
actualizar();
