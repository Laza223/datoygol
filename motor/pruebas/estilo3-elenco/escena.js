// Prueba del elenco y el escenario del estilo 3 (paso 2 de /personaje-y-motor):
//   0–5 s    estadio de día: abierto (el dirigente entra caminando de perfil y se da vuelta), corte a
//            plano medio y golpe de zoom (1,7×) a primer plano del 10 (sonrisa → risa)
//   5–10 s   estadio de noche: abierto, corte a plano medio, golpe de zoom al 5 (furia → sudor)
//   10–15 s  la banca: los tres sentados, corte a plano medio, golpe de zoom al 10 (llanto)
//   15–19 s  galería de caras del 10 en primer plano: las 8, una cada 0,5 s
//   19–22,5 s los tres, cabeza con cabeza, para mirar los ojos: normal, risa y sorpresa (hoja comparacion-ojos)
// Elenco (variante A, la elegida): el 10 del Barrio, el 5 de la visita (barba) y el dirigente
// (traje y anteojos). Equipos y carteles inventados.

import { crearMarioneta } from "./motor/estilo3/marioneta.js";
import { crearEstadio, crearBanca, EQUIPOS } from "./motor/estilo3/escenario.js";
import { crearCamara } from "./motor/estilo3/camara.js";
import { alCuadro } from "./motor/estilo3/reloj.js";

const DURACION = 22.5;
export const ELENCO = {
  diez: { variante: "A", piel: "trigueña", pelo: { tipo: "corto", color: "negro" }, camiseta: EQUIPOS.barrio[0], detalle: EQUIPOS.barrio[1], short: "#F4F2EA", medias: "#F4F2EA", numero: 10, semilla: 11 },
  cinco: { variante: "A", piel: "oscura", pelo: { tipo: "rulos", color: "negro" }, barba: "corta", camiseta: EQUIPOS.visita[0], detalle: EQUIPOS.visita[1], short: EQUIPOS.visita[0], medias: EQUIPOS.visita[1], numero: 5, semilla: 4 },
  dirigente: { variante: "A", piel: "clara", pelo: { tipo: "jopo", color: "canoso" }, anteojos: true, ropa: "traje", saco: "#3A3F4B", corbata: "#B8312E", semilla: 23 },
};
const ESCALA = 0.95, PIES = 1760;

// primer plano: la cabeza en ~38 % del ancho y su centro en y ≈ 830 (la cara entre 520 y 1150,
// debajo de la franja de subtítulos). El plano medio es el mismo encuadre 1,7 veces más abierto:
// el golpe de zoom va de uno al otro (que no se meta de más: Lazar ya rechazó zooms muy cerca).
const GOLPE = 1.7;
function primerPlano(cam, m, { ancho = 0.38, alto = 830 } = {}) {
  const c = m.cabeza();
  const zoom = (1080 * ancho) / c.ancho;
  return cam.encuadre({ x: c.x, y: c.y - (alto - 960) / zoom, zoom });
}
function planoMedio(cam, m, op) {
  const cerca = primerPlano(cam, m, op);
  const zoom = cerca.zoom / GOLPE;
  const c = m.cabeza();
  return { cerca, medio: cam.encuadre({ x: c.x, y: c.y - (760 - 960) / zoom, zoom }) };
}

function escena(tl, svg, { hora, cartel, cercana }) {
  const est = crearEstadio(svg, { hora, cartel, cercana, semilla: hora === "noche" ? 9 : 7 });
  const cam = crearCamara(est.lista);
  return { est, cam, nuevos: [] };
}

function poner(est, datos, pose) {
  const m = crearMarioneta(datos);
  est.capas.personajes.appendChild(m.el);
  Object.assign(m.pose, { escala: ESCALA, y: PIES }, pose);
  return m;
}

export function iniciar(tl) {
  const todos = [];
  const abierto = { x: 540, y: 960, zoom: 1, giro: 0 };

  // --- 1. día ---------------------------------------------------------------------------------------
  {
    const { est, cam } = escena(tl, document.getElementById("svg-dia"), { hora: "dia", cartel: "TORNEO DEL BARRIO · 2026", cercana: "arco" });
    const diez = poner(est, ELENCO.diez, { x: 300 });
    const cinco = poner(est, ELENCO.cinco, { x: 560 });
    const dir = poner(est, ELENCO.dirigente, { x: 1180, vista: 2, mira: -1, caminar: 1 });
    // el dirigente entra caminando de perfil, frena y se da vuelta
    tl.fromTo(dir.pose, { x: 1180 }, { x: 830, duration: 1.5, ease: "none", immediateRender: false }, 0);
    tl.to(dir.pose, { caminar: 0, duration: 0.15, ease: "power1.out" }, 1.35);
    // se da vuelta: perfil → dos cuadros a tres cuartos → frente
    tl.set(dir.pose, { vista: 0, tresCuartos: 1 }, 1.5 - 2 / 30);
    tl.set(dir.pose, { tresCuartos: 0 }, 1.5);
    dir.caras([[0, "normal"], [1.5, "sonrisa"], [3.2, "normal"]]);
    cinco.caras([[0, "normal"], [1.1, "canchero"]]);
    diez.caras([[0, "normal"], [2.8, "sonrisa"], [3.8, "risa"]]);
    // el 10 levanta el brazo cuando se ríe
    tl.to(diez.pose, { hombroDer: 120, codoDer: 70, duration: 0.25, ease: "back.out(2)" }, 3.85);
    const { cerca, medio } = planoMedio(cam, diez);
    cam.corte(tl, 0, abierto);
    cam.corte(tl, 1.7, medio);
    cam.golpe(tl, 2.2, medio, cerca, { duracion: 0.5, giro: 4 });
    todos.push({ est, cam, ms: [diez, cinco, dir] });
  }

  // --- 2. noche -------------------------------------------------------------------------------------
  {
    const { est, cam } = escena(tl, document.getElementById("svg-noche"), { hora: "noche", cartel: "COPA NOCTURNA · 1998", cercana: "arco" });
    const diez = poner(est, ELENCO.diez, { x: 270 });
    const cinco = poner(est, ELENCO.cinco, { x: 540 });
    const dir = poner(est, ELENCO.dirigente, { x: 810 });
    cinco.caras([[0, "normal"], [7.75, "furia"], [9.0, "sudor"]]);
    dir.caras([[0, "normal"], [6.0, "canchero"]]);
    diez.caras([[0, "normal"], [6.4, "sorpresa"]]);
    tl.to(cinco.pose, { hombroIzq: 40, codoIzq: 60, hombroDer: 40, codoDer: 60, duration: 0.2, ease: "back.out(2)" }, 7.8);
    const { cerca, medio } = planoMedio(cam, cinco);
    cam.corte(tl, 0, abierto);
    cam.corte(tl, 6.7, medio);
    cam.golpe(tl, 7.2, medio, cerca, { duracion: 0.5, giro: -3 });
    todos.push({ est, cam, ms: [diez, cinco, dir] });
  }

  // --- 3. banca -------------------------------------------------------------------------------------
  {
    const { est, cam } = escena(tl, document.getElementById("svg-banca"), { hora: "dia", cartel: "TORNEO DEL BARRIO · 2026" });
    const asientos = crearBanca(est.capas.personajes, { x: 540, pies: PIES, escala: ESCALA, n: 5, separacion: 300 });
    const sentado = { sentado: 1, hombroIzq: 16, codoIzq: -48, hombroDer: 16, codoDer: -48 };
    const diez = poner(est, ELENCO.diez, { x: asientos[1].x, ...sentado });
    const cinco = poner(est, ELENCO.cinco, { x: asientos[2].x, ...sentado });
    const dir = poner(est, ELENCO.dirigente, { x: asientos[3].x, ...sentado });
    diez.caras([[0, "normal"], [12.75, "llanto"]]);
    cinco.caras([[0, "normal"], [11.0, "sonrisa"]]);
    dir.caras([[0, "normal"], [13.4, "sudor"]]);
    const { cerca, medio } = planoMedio(cam, diez);
    cam.corte(tl, 0, abierto);
    cam.corte(tl, 11.7, medio);
    cam.golpe(tl, 12.2, medio, cerca, { duracion: 0.5, giro: 4 });
    todos.push({ est, cam, ms: [diez, cinco, dir] });
  }

  // --- 4. galería de caras --------------------------------------------------------------------------
  {
    const { est, cam } = escena(tl, document.getElementById("svg-caras"), { hora: "dia", cartel: "TORNEO DEL BARRIO · 2026" });
    const diez = poner(est, ELENCO.diez, { x: 540 });
    const estados = ["normal", "sonrisa", "risa", "canchero", "sorpresa", "furia", "sudor", "llanto"];
    diez.caras(estados.map((e, i) => [15 + i * 0.5, e]));
    cam.corte(tl, 0, primerPlano(cam, diez));
    todos.push({ est, cam, ms: [diez] });
  }

  // --- 5. ojos de los tres ------------------------------------------------------------------------
  {
    const { est, cam } = escena(tl, document.getElementById("svg-ojos"), { hora: "dia", cartel: "TORNEO DEL BARRIO · 2026" });
    const ms = [["diez", 385], ["cinco", 540], ["dirigente", 695]].map(([k, x]) => poner(est, ELENCO[k], { x }));
    for (const m of ms) m.caras([[0, "normal"], [20, "risa"], [21, "sorpresa"]]);
    const c = ms[1].cabeza();
    cam.corte(tl, 0, cam.encuadre({ x: 540, y: c.y + 60, ancho: 500 }));
    todos.push({ est, cam, ms });
  }

  alCuadro(tl, (t) => {
    for (const { est, cam, ms } of todos) {
      est.actualizar(t);
      cam.aplicar();
      for (const m of ms) m.actualizar(t);
    }
  }, DURACION);
}
