/* =====================================================================
   ESTACIONES DEL MAPA

   La línea TROCAL se divide en DOS RAMALES a partir de su última estación.
   Cada estación tiene:
     nombre  Lo que se ve en el mapa.
     pagina  Archivo al que lleva al hacer clic (copiá identidad-corporativa.html
             para crear las demás y poné acá el nombre del archivo nuevo).

   Podés agregar o sacar estaciones en cualquier grupo: el mapa se
   reacomoda solo para que entren todas sin scroll horizontal.
   ===================================================================== */
const troncal = [
  { nombre:"Identidad corporativa", pagina:"identidad-corporativa.html" },
  { nombre:"Avisos",         pagina:"avisos.html" }
];
const ramales = [
  { nombre:"Ramal digital", estaciones:[
    { nombre:"Desarrollo web", pagina:"desarrollo-web.html" },
    { nombre:"Misceláneo",         pagina:"mixto.html" }
  ] },
  { nombre:"Ramal impreso", estaciones:[
    { nombre:"Señalización", pagina:"señal.html" },
    { nombre:"Discos",  pagina:"discos.html" }
  ] }
];

/* ---------- A partir de acá no hace falta tocar nada ---------- */
const col = ["var(--line)", "var(--ramal-a)", "var(--ramal-b)"];
const T = troncal.length;
const B = ramales.map(r => r.estaciones.length);
const m = 8;                                                   // margen del mapa (%)
const dx = (100 - 2 * m) / (T - 1 + 0.8 + Math.max(...B) - 1); // separación entre estaciones (%)
const x = i => m + i * dx;
const xf = x(T - 1);                                           // estación donde se divide la línea
const ys = [28, 72];                                           // altura de cada ramal (%)

let h = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M' + m + ' 50H' + xf + '" stroke="' + col[0] + '"/>';
ramales.forEach((r, i) => {
  const xe = xf + (0.8 + B[i] - 1) * dx;
  h += '<path d="M' + xf + ' 50L' + (xf + 0.5 * dx) + ' ' + ys[i] + 'H' + xe + '" stroke="' + col[i + 1] + '"/>';
});
h += '</svg>';

const est = (c, color, ramal, px, py, cls) =>
  '<a class="est ' + cls + '" href="' + c.pagina + '" title="' + ramal +
  '" style="left:' + px + '%;top:' + py + '%;--c:' + color + '"><span class="nom">' + c.nombre + '</span></a>';

troncal.forEach((c, i) => { h += est(c, col[0], "Línea principal", x(i), 50, i === T - 1 ? "fork abajo izq" : "arriba"); });
ramales.forEach((r, i) => r.estaciones.forEach((c, j) => {
  h += est(c, col[i + 1], r.nombre, xf + (0.8 + j) * dx, ys[i], i ? "abajo" : "arriba");
}));
document.getElementById("mapa").innerHTML = h;
