// Piloto del estilo 3 con la voz real de 002 River-Boca títulos (paso 2 de /personaje-y-motor, parte 4).
// Sale de escaleta.json. Los tiempos son los de la voz (tiempos.js, recortado a 14,85 s).
//
// Dos lugares: el estadio con el podio (tomas 1-4 y 7) y la tele del living con la conferencia
// (tomas 5-6), cada uno con sus capas y su cámara. Copas genéricas sin logos; la tele, sin canal.
// Zonas (manual, sección 1): subtítulos en y 320–500; caras en y 520–1150; gráficos en y 520–1380,
// nunca sobre una cara; nada que leer debajo de y 1380 ni a la derecha de x 950 entre y 1000 y 1800.

import { crearMarioneta } from "./motor/estilo3/marioneta.js";
import { crearEstadio } from "./motor/estilo3/escenario.js";
import { crearCamara } from "./motor/estilo3/camara.js";
import { crearKit } from "./motor/estilo3/graficos.js";
import { crearParticulas } from "./motor/estilo3/particulas.js";
import { crearSubtitulos } from "./motor/estilo3/subtitulos.js";
import { crearCopa, crearPodio, crearTele, crearMesa, crearTelon, saltito } from "./motor/estilo3/utileria.js";
import { alCuadro, pista } from "./motor/estilo3/reloj.js";
import tiempos from "./tiempos.js";

const DURACION = tiempos.duracion;
const NS = "http://www.w3.org/2000/svg";
const RIVER = ["#F4F2EA", "#D8392B"]; // blanca con banda roja
const BOCA = ["#1F3A93", "#F2B200"]; // azul y oro
const ELENCO = {
  dirigente: { variante: "A", piel: "clara", pelo: { tipo: "jopo", color: "canoso" }, anteojos: true, ropa: "traje", saco: "#24304A", corbata: "#D8392B", semilla: 23 },
  river: { variante: "A", piel: "clara", pelo: { tipo: "rapado", color: "castaño" }, camiseta: RIVER[0], detalle: RIVER[1], diseno: "banda", short: "#1E2230", medias: RIVER[0], numero: 9, semilla: 41 },
  boca: { variante: "A", piel: "trigueña", pelo: { tipo: "rulos", color: "negro" }, camiseta: BOCA[0], detalle: BOCA[1], diseno: "franja", short: BOCA[0], medias: BOCA[0], numero: 10, semilla: 52 },
};
const g = (padre) => { const e = document.createElementNS(NS, "g"); padre.appendChild(e); return e; };
const BASE = { hombroIzq: 14, codoIzq: -12, hombroDer: 14, codoDer: -12, caderaIzq: 3, rodillaIzq: -2, caderaDer: 3, rodillaDer: -2, cabeza: 0, cuerpo: 0, salto: 0, sentado: 0, izqAtras: 0, derAtras: 0, paso: 1.7, tresCuartos: 0, vista: 0, mira: 1, caminar: 0, mirX: 0, mirY: 0 };

export function iniciar(tl) {
  const svg = document.getElementById("svg-escena");
  const kit = crearKit(svg, { palabras: tiempos.frases });
  const P = (txt, vez) => kit.palabra(txt, vez);
  const F = (txt, vez) => kit.fuerte(txt, vez);
  // los cortes (cada toma de la escaleta)
  const C = { t1: 0, t2: P("Sudamericana").desde, t3: P("Sí,").desde, t4: P("¿Tiene").desde, t5: P("Dijo").desde, t6: P("más").desde, t7: P("después").desde };

  // ================= el estadio con el podio =================
  const mundo = g(svg);
  svg.insertBefore(mundo, kit.el);
  const est = crearEstadio(mundo, { hora: "dia", cartel: "FÚTBOL ARGENTINO · TABLA DE COPAS", semilla: 21, local: RIVER, visita: BOCA });
  const cam = crearCamara(est.lista);
  const capa = est.capas.personajes;
  const fxMundo = crearParticulas(capa, { semilla: 4 }); // detrás de las copas: los rayos quedan atrás
  const podio = crearPodio(capa, { x: 480, piso: 1800, ancho: 230, alturas: [250, 175, 120], color: "#4A5878", entra: [0, 0.13, 0.27] });
  const poner = (datos) => { const m = crearMarioneta(datos); capa.appendChild(m.el); return m; };
  const boca = poner(ELENCO.boca), river = poner(ELENCO.river), dir = poner(ELENCO.dirigente);
  const copa = (op) => { const c = g(capa); crearCopa(c, op); return c; };
  const sud = copa({ metal: "plata", cintas: BOCA, placa: "SUDAMERICANA" });
  const local = copa({ metal: "plata", cintas: RIVER, placa: "TORNEO LOCAL" });
  const liber = copa({ metal: "oro", cintas: ["#FFFFFF", "#F2C200"], placa: "LIBERTADORES", grande: 1.15 });
  const T = [0, 1, 2].map((i) => podio.tope(i));
  const ESC = 0.95; // tamaño de las copas

  // ================= la tele con la conferencia =================
  const living = g(svg);
  svg.insertBefore(living, kit.el);
  const capasTele = ["telon", "personajes", "mesa", "tele"].map((nombre, i) => ({ nombre, g: g(living), profundidad: [0.5, 0.75, 0.75, 1][i] }));
  crearTelon(capasTele[0].g, { color: "#1B2A4A" });
  const dirTele = crearMarioneta(ELENCO.dirigente);
  capasTele[1].g.appendChild(dirTele.el);
  const mesa = crearMesa(capasTele[2].g, { x: 540, y: 1180, ancho: 1300 });
  const tele = crearTele(capasTele[3].g, { x: 540, y: 900, ancho: 900, alto: 700 });
  const camTele = crearCamara(capasTele);

  const fx = crearParticulas(svg, { semilla: 2 });
  const subs = crearSubtitulos(document.getElementById("subs"), tiempos.frases);

  // --- cámara ---------------------------------------------------------------------------------------
  const abierto = { x: 600, y: 1320, zoom: 1.35 }; // ronda 2: más cerca, como la referencia
  const sudCerca = { x: 200, y: 1260, zoom: 1.9 };
  cam.corte(tl, C.t1, abierto);
  cam.golpe(tl, C.t2, abierto, sudCerca, { duracion: 0.45, giro: -4 });
  cam.corte(tl, C.t3, { x: 900, y: 1330, zoom: 1.6 });
  const pregunta = { x: 540, y: 1400, zoom: 1.05 };
  cam.corte(tl, C.t4, pregunta);
  cam.empuje(tl, C.t4, C.t5 - C.t4, pregunta, { porSegundo: 0.1 });
  cam.corte(tl, C.t7, { x: 520, y: 1400, zoom: 1.15 });
  const enTele = { x: 540, y: 960, zoom: 1 };
  camTele.corte(tl, 0, enTele);
  camTele.golpe(tl, C.t6, enTele, { x: 540, y: 960, zoom: 2.05 }, { duracion: 0.45, giro: 3 });

  // --- tiempos de las copas ---------------------------------------------------------------------------
  const tCaeSud = 0.66; // la Sudamericana cae al 1.° cuando el podio ya está
  const tPone = F("arriba"); // el dirigente clava la del torneo local
  const tLib = P("Copa").hasta; // la Libertadores toca el 1.° al terminar "Copa"
  // cada copa: lista de movimientos [t0, t1, desde, hasta, alto]
  const MOV = {
    sud: [[tCaeSud - 0.22, tCaeSud, [T[0].x, 300], [T[0].x, T[0].y], 0], [tPone + 2 / 30, tPone + 0.3, [T[0].x, T[0].y], [T[1].x, T[1].y], 140], [tLib + 0.22, tLib + 0.48, [T[1].x, T[1].y], [T[2].x, T[2].y], 120]],
    local: [[tLib, tLib + 0.26, [T[0].x, T[0].y], [T[1].x, T[1].y], 130]],
    liber: [[tLib - 0.24, tLib, [T[0].x, -500], [T[0].x, T[0].y], 0]],
  };
  function enMovimiento(lista, t) {
    let m = lista[0];
    for (const x of lista) if (t >= x[0]) m = x;
    return saltito(t, m[0], m[1], m[2], m[3], { alto: m[4] });
  }
  function ponerCopa(c, p, esc = ESC) {
    c.setAttribute("transform", `translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.giro.toFixed(1)}) scale(${(esc * (p.aplastado ? 1.08 : 1)).toFixed(3)},${(esc * (p.aplastado ? 0.9 : 1)).toFixed(3)})`);
  }

  // --- gráficos ------------------------------------------------------------------------------------------
  kit.sello({ palabra: "penales.", x: 540, y: 1250, ancho: 560, textoSello: "POR PENALES", tilde: false, sacudir: mundo, hasta: C.t4 - 0.14 });
  kit.botones({ palabra: "¿Tiene", si: { x: 300, y: 570, w: 240, h: 110 }, no: { x: 545, y: 570, w: 240, h: 110 }, hasta: C.t5 - 0.14 });
  fxMundo.emitir("rayos", { t: tLib, hasta: DURACION, x: T[0].x, y: T[0].y - 150, radio: 330 });
  fx.emitir("flash", { t: tLib, cuadros: 1, fuerza: 0.5 });
  fxMundo.emitir("chispa", { t: tLib + 2 / 30, x: T[0].x - 60, y: T[0].y - 230, radio: 90, n: 5 });
  fx.emitir("papelitos", { t: tLib + 3 / 30, x: 540, y: 480, ancho: 1000, n: 34, colores: ["#FFFFFF", "#F6CF3A", "#F4F2EA"] });
  fxMundo.emitir("chispa", { t: tCaeSud, x: T[0].x, y: T[0].y - 40, radio: 50, n: 3 });

  // --- caras ---------------------------------------------------------------------------------------------
  dir.caras([[0, "sonrisa"], [tPone, "canchero"], [C.t7, "sonrisa"], [tLib, "risa"]]);
  boca.caras([[0, "normal"], [F("Sudamericana"), "sorpresa"], [F("Boca."), "furia"], [tLib + 0.5, "llanto"]]);
  river.caras([[0, "canchero"], [F("penales."), "risa"], [C.t4, "canchero"]]);
  const tGolpe = F("importante");
  dirTele.caras([[0, "canchero"], [P("torneo", 2).desde, "sonrisa"], [tGolpe - 0.15, "furia"]]);
  mesa.saltan(tGolpe);

  function posar(t) {
    for (const m of [dir, boca, river, dirTele]) Object.assign(m.pose, BASE);
    // ---------------- dirigente (estadio) ----------------
    const D = dir.pose;
    D.escala = 1; D.y = 1800;
    if (t < C.t3) {
      D.x = pista(t, [[0, 1000], [1.2, 820, "lineal"]]);
      D.caminar = t < 1.2 ? 1 : 0; D.paso = 2; D.mira = -1; D.tresCuartos = t < 1.7 ? 1 : 0;
      // la copa en alto con la izquierda; en "arriba" se estira y la clava en el 1.°
      const estira = pista(t, [[2.25, 0], [tPone - 0.05, 1], [tPone + 0.35, 1], [tPone + 0.7, 0.3]]);
      // la lleva a la altura del pecho (así no tapa los subtítulos) y después estira el brazo
      D.hombroIzq = 38 + 57 * estira; D.codoIzq = 72 - 72 * estira; D.cuerpo = -12 * estira; D.x -= 40 * estira;
      D.mirX = -0.6; D.hombroDer = 20; D.codoDer = -20;
    } else if (t < C.t7) {
      D.x = 800; D.mirX = 0.4;
      const brazos = t >= F("penales.") && t < C.t4 ? pista(t, [[F("penales."), 0], [F("penales.") + 0.15, 1, "back"]]) : 0;
      D.hombroIzq = 30 + 120 * brazos; D.hombroDer = 30 + 120 * brazos; D.codoIzq = -40 + 50 * brazos; D.codoDer = -40 + 50 * brazos;
      if (t >= C.t4) { D.x = 750; D.hombroIzq = 20; D.hombroDer = 20; D.codoIzq = -100; D.codoDer = -100; D.mirX = -0.3; }
    } else {
      // aplaude cuando llega la Libertadores
      D.x = 880; D.mirX = -0.7;
      const ap = t > tLib ? Math.abs(Math.sin((t - tLib) * 14)) : 0;
      D.hombroIzq = 55; D.hombroDer = 55; D.codoIzq = 80 - 20 * ap; D.codoDer = 80 - 20 * ap;
    }
    // ---------------- hincha de Boca ----------------
    const B = boca.pose;
    B.escala = 1; B.y = 1800;
    B.x = t >= C.t7 ? 150 : t >= C.t4 ? 130 : pista(t, [[C.t2, -260], [C.t2 + 0.45, 40, "out"]]);
    B.caminar = t > C.t2 && t < C.t2 + 0.45 ? 1 : 0; B.paso = 3;
    const senala = pista(t, [[F("Sudamericana"), 0], [F("Sudamericana") + 0.2, 1, "back"]]);
    B.hombroDer = 14 + 70 * senala; B.codoDer = -12 + 12 * senala; B.mirX = 0.7; B.mirY = 0.3;
    if (t >= F("Boca.")) { const f = pista(t, [[F("Boca."), 0], [F("Boca.") + 0.15, 1, "back"]]); B.hombroIzq = 14 + 140 * f; B.hombroDer = 14 + 140 * f; B.codoIzq = -12 + 40 * f; B.codoDer = -12 + 40 * f; B.salto = t - F("Boca.") < 0.3 ? -60 * Math.sin((Math.PI * (t - F("Boca."))) / 0.3) : 0; }
    if (t >= C.t4) { B.hombroIzq = 30; B.hombroDer = 30; B.codoIzq = -90; B.codoDer = -90; B.mirX = 0.4; B.salto = 0; }
    if (t >= tLib + 0.5) { B.hombroIzq = 10; B.hombroDer = 10; B.codoIzq = 0; B.codoDer = 0; B.cabeza = 10; B.mirY = 0.5; }
    boca.el.style.display = t >= C.t2 && t < C.t5 || t >= C.t7 ? "" : "none";
    // ---------------- hincha de River (desde la toma 3) ----------------
    const R = river.pose;
    R.escala = 1; R.y = 1800; R.x = 1060; R.mirX = -0.5;
    if (t >= P("River", 2).desde && t < C.t4) {
      const s = pista(t, [[P("River", 2).desde, 0], [P("River", 2).desde + 0.2, 1, "back"]]);
      R.hombroDer = 14 + 40 * s; R.codoDer = -12 - 100 * s; // se señala la banda
    }
    if (t >= F("penales.") && t < C.t4) { const f = pista(t, [[F("penales."), 0], [F("penales.") + 0.15, 1, "back"]]); R.hombroIzq = 14 + 140 * f; R.hombroDer = 14 + 140 * f; R.codoIzq = 20; R.codoDer = 20; }
    if (t >= C.t4) { R.x = 970; R.hombroIzq = 20; R.hombroDer = 20; R.codoIzq = -100; R.codoDer = -100; }
    river.el.style.display = t >= C.t3 && t < C.t5 ? "" : "none";
    // ---------------- dirigente en la tele ----------------
    const E = dirTele.pose;
    E.escala = 1; E.x = 540; E.y = 1600;
    const habla = Math.sin(t * 7);
    E.hombroIzq = 40 + 18 * habla; E.codoIzq = 60 + 20 * habla; E.hombroDer = 40 - 18 * habla; E.codoDer = 60 - 20 * habla;
    E.cabeza = 3 * Math.sin(t * 4.3);
    const sube = pista(t, [[tGolpe - 0.35, 0], [tGolpe - 0.12, 1]]), baja = pista(t, [[tGolpe - 0.06, 0], [tGolpe, 1, "lineal"]]);
    if (t > tGolpe - 0.35) { E.hombroDer = 40 + 100 * sube - 120 * baja; E.codoDer = 60 + 40 * sube - 90 * baja; E.cuerpo = 8 * baja; }
    if (t > tGolpe + 0.5) { E.hombroDer = 20; E.codoDer = -10; }
  }

  window.__kitAvisos = kit.avisos;
  alCuadro(tl, (t) => {
    const tv = t >= C.t5 && t < C.t7;
    mundo.style.display = tv ? "none" : "";
    living.style.display = tv ? "" : "none";
    est.actualizar(t);
    cam.aplicar();
    camTele.aplicar();
    // sacudón de la tele con el puñetazo
    const fg = (t - tGolpe) * 30;
    // la cámara ya entró por la pantalla: la tele deja de dibujarse
    capasTele[3].g.style.display = t >= C.t6 + 0.45 ? "none" : "";
    living.setAttribute("transform", fg >= 0 && fg < 3 ? `translate(${[8, -6, 3][Math.floor(fg)]},${[-5, 4, -2][Math.floor(fg)]})` : "");
    podio.actualizar(t);
    posar(t);
    for (const m of [boca, river, dir, dirTele]) m.actualizar(t);
    mesa.actualizar(t);
    // copas: la Sudamericana desde que cae; la del torneo local en la mano hasta que la clava
    sud.style.display = t >= MOV.sud[0][0] ? "" : "none";
    ponerCopa(sud, enMovimiento(MOV.sud, t));
    if (t < tPone) {
      const mano = dir.mano(-1);
      const k = pista(t, [[tPone - 0.18, 0], [tPone, 1, "out"]]);
      ponerCopa(local, { x: mano.x + (T[0].x - mano.x) * k, y: mano.y - 18 + (T[0].y - mano.y + 18) * k, giro: 0, aplastado: 0 });
    } else ponerCopa(local, t < tLib ? saltito(t, tPone, tPone, [T[0].x, T[0].y], [T[0].x, T[0].y]) : enMovimiento(MOV.local, t));
    liber.style.display = t >= MOV.liber[0][0] ? "" : "none";
    ponerCopa(liber, enMovimiento(MOV.liber, t));
    kit.actualizar(t);
    fx.actualizar(t);
    fxMundo.actualizar(t);
    subs.actualizar(t);
  }, DURACION);
}
