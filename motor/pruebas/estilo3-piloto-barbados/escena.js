// Piloto del estilo 3 con la voz real de 001 Barbados (paso 2 de /personaje-y-motor, parte 4). Sale
// de escaleta.json: una fila por toma. Los tiempos son los de la voz (tiempos.js, recortado a 13,15 s).
//
// Zonas (manual, sección 1): subtítulos en y 320–500; caras en y 520–1150; gráficos en y 520–1380,
// nunca sobre una cara; nada que leer debajo de y 1380 ni a la derecha de x 950 entre y 1000 y 1800.
// Los gráficos del kit van en coordenadas de pantalla; los objetos del mundo (pelota, arco, el pedazo
// de travesaño) en la capa de los personajes, así se mueven con la cámara.

import { crearMarioneta } from "./motor/estilo3/marioneta.js";
import { crearEstadio } from "./motor/estilo3/escenario.js";
import { crearCamara } from "./motor/estilo3/camara.js";
import { crearKit } from "./motor/estilo3/graficos.js";
import { crearParticulas } from "./motor/estilo3/particulas.js";
import { crearSubtitulos } from "./motor/estilo3/subtitulos.js";
import { crearArco, crearTiro, astilla } from "./motor/estilo3/utileria.js";
import { alCuadro, pista, animar } from "./motor/estilo3/reloj.js";
import tiempos from "./tiempos.js";

const DURACION = tiempos.duracion;
const NS = "http://www.w3.org/2000/svg";
const BARBADOS = ["#F2C200", "#1F3A93"]; // amarillo y azul
const GRANADA = ["#C8322B", "#1E8C45"]; // rojo y verde
const ELENCO = {
  defensor: { variante: "A", piel: "oscura", pelo: { tipo: "rapado", color: "negro" }, camiseta: BARBADOS[0], detalle: BARBADOS[1], short: BARBADOS[1], medias: BARBADOS[0], numero: 4, semilla: 31 },
  arquero: { variante: "A", piel: "morena", pelo: { tipo: "rulos", color: "negro" }, barba: "corta", camiseta: "#2E9E4F", detalle: "#F4F2EA", short: "#1E2230", medias: "#2E9E4F", numero: 1, semilla: 17 },
  granada: { variante: "A", piel: "oscura", pelo: { tipo: "corto", color: "negro" }, camiseta: GRANADA[0], detalle: GRANADA[1], diseno: "banda", short: GRANADA[1], medias: GRANADA[0], numero: 9, semilla: 8 },
};
// los cortes (cada toma de la escaleta)
const C = { t1: 0, t2: 2.9, t3: 4.62, t4: 6.45, t5: 8.67, t6: 10.44 };

export function iniciar(tl) {
  const svg = document.getElementById("svg-escena");
  const mundo = document.createElementNS(NS, "g");
  svg.appendChild(mundo);
  const est = crearEstadio(mundo, { hora: "dia", cartel: "COPA DEL CARIBE · 1994", semilla: 12, local: BARBADOS, visita: GRANADA });
  const cam = crearCamara(est.lista);
  const capa = est.capas.personajes;
  const kit = crearKit(svg, { palabras: tiempos.frases });
  const fx = crearParticulas(svg, { semilla: 3 });
  const fxMundo = crearParticulas(capa, { semilla: 6 });
  const subs = crearSubtitulos(document.getElementById("subs"), tiempos.frases);
  const P = (txt, vez) => kit.palabra(txt, vez);
  const F = (txt, vez) => kit.fuerte(txt, vez);

  // el arco va detrás de todos (tomas 4 y 5)
  const arco = crearArco(capa, { x0: 130, x1: 1360, arriba: 800, piso: 1650, fondo: 80 });
  const poner = (datos) => { const m = crearMarioneta(datos); capa.appendChild(m.el); return m; };
  const arq = poner(ELENCO.arquero), gra = poner(ELENCO.granada), def = poner(ELENCO.defensor);
  const enToma = (t, desde, hasta) => t >= desde && t < hasta;

  // --- cámara (una por toma) ----------------------------------------------------------------------
  const toma1 = { x: 470, y: 1300, zoom: 1.6 }; // ronda 2: más cerca, como la referencia
  cam.corte(tl, C.t1, toma1);
  cam.empuje(tl, C.t1, C.t2, toma1, { porSegundo: 0.06 });
  cam.corte(tl, C.t2, { x: 580, y: 1060, zoom: 1.2 });
  cam.corte(tl, C.t3, { x: 500, y: 1280, zoom: 1.4 });
  const arcoAbierto = { x: 540, y: 1250, zoom: 1.0 };
  const caraArquero = { x: 520, y: 1150, zoom: 2.0 }; // el travesaño queda arriba de los subtítulos
  cam.corte(tl, C.t4, arcoAbierto);
  cam.golpe(tl, P("propio").desde, arcoAbierto, caraArquero, { duracion: 0.45, giro: 4 });
  cam.corte(tl, C.t5, { x: 570, y: 1260, zoom: 1.45 }); // el travesaño queda arriba de los subtítulos
  const abierto6 = { x: 540, y: 1170, zoom: 1.35 };
  cam.corte(tl, C.t6, abierto6);
  cam.empuje(tl, C.t6, DURACION - C.t6, abierto6, { porSegundo: 0.05 });

  // --- pelota: jueguito (tomas 1-2), al pie (3), el tiro (3-4) y adentro de la red ----------------
  const tPatada = F("rompe"); // el contacto, en la sílaba fuerte
  const tLlega = P("arco").desde + 0.12; // pega arriba, al lado del travesaño
  const pegaX = 330, pegaY = 900;
  const tiro = crearTiro(capa, {
    t0: C.t4, t1: tLlega, desde: [1180, 2080], hasta: [pegaX, pegaY], alto: 40, r0: 74, r1: 24,
    despues: (dt) => { const y = Math.min(1630, pegaY + 2600 * dt * dt); return [pegaX + 30 * dt, y, 24]; },
    oculta: (t) => t < C.t4 || t >= C.t5,
  });
  const ballPie = crearTiro(capa, { t0: 999, t1: 1000, desde: [0, 0], hasta: [0, 0], r0: 30, r1: 30, oculta: (t) => t >= C.t4 });
  // el tiro de costado (toma 3): sale del pie y se va por la derecha con estela
  const tiroCostado = crearTiro(capa, { t0: tPatada, t1: tPatada + 0.22, desde: [470, 1770], hasta: [1320, 1430], alto: 60, r0: 30, r1: 30, oculta: (t) => t < tPatada || t >= C.t4 });
  arco.inflar(tLlega, pegaX, pegaY);
  arco.romper(tLlega, pegaX);
  fxMundo.emitir("chispa", { t: tLlega, x: pegaX, y: 810, radio: 70, n: 4 });

  // --- gráficos --------------------------------------------------------------------------------------
  kit.insignia({ palabra: "87", x: 820, y: 1180, lado: 220, numero: "87'", etiqueta: "MINUTO", hasta: C.t2 - 0.14 });
  const COLORES = { b: BARBADOS, g: GRANADA };
  kit.marcador({ palabra: "ganando", x: 540, y: 660, w: 460, tam: 1.3, titulo: "MINUTO 87'", filas: [["BARBADOS", "", COLORES.b], ["GRANADA", "", COLORES.g]],
    cambios: [{ fila: 0, valor: 2, palabra: "2" }, { fila: 1, valor: 1, palabra: "1," }], hasta: C.t3 - 0.14 });
  kit.led({ palabra: "gol", x: 540, y: 600, w: 420, h: 170, lineas: [{ texto: "¡GOL!", color: "#FFD21A" }, { texto: "EN CONTRA", color: "#FF4A2A" }], hasta: P("contra.").desde + 0.1 });
  const cae = kit.cae({ t: F("contra."), dibujo: astilla, tam: 1.5, x: 340, y: 905, desdeX: pegaX, desdeY: 800, giro: 200, padre: capa, hasta: C.t6 - 0.14 }); // toca en la sílaba fuerte: así el golpe se ve antes del corte
  fxMundo.emitir("chispa", { t: cae.t, x: 340, y: 890, radio: 60, n: 4 });
  const marc = kit.marcador({ t: C.t6 + 3 / 30, x: 540, y: 610, w: 460, tam: 1.1, titulo: "MINUTO 87'", filas: [["BARBADOS", 2, COLORES.b], ["GRANADA", 1, COLORES.g]],
    cambios: [{ fila: 0, valor: 2, palabra: "2", vez: 2 }, { fila: 1, valor: 2, palabra: "2." }] });
  const tEmpate = marc.cambios[1];
  fx.emitir("papelitos", { t: tEmpate, x: 540, y: 480, ancho: 1000, n: 34, colores: [GRANADA[0], GRANADA[1], "#F4F2EA"] });
  fx.emitir("chispa", { t: tEmpate + 2 / 30, x: 730, y: 690, radio: 70, n: 4 });

  // --- caras (cada reacción escala en una sola dirección) --------------------------------------------
  def.caras([[0, "sonrisa"], [C.t3, "normal"], [P("defensor").desde, "canchero"], [C.t5, "canchero"]]);
  gra.caras([[0, "normal"], [C.t2, "canchero"], [tPatada + 0.07, "sorpresa"], [C.t6, "normal"], [tEmpate, "risa"]]);
  arq.caras([[0, "normal"], [C.t4, "sonrisa"], [tLlega - 0.1, "sorpresa"], [F("arquero."), "furia"], [cae.t + 0.07, "llanto"]]);

  // --- poses por toma (todo sale de t) -------------------------------------------------------------
  const periodo = 0.56; // un toque cada 0,56 s
  function jueguito(t) {
    // la pelota sube y baja del pie derecho a la rodilla; la pierna se levanta en cada toque
    const fase = (t % periodo) / periodo;
    const alto = 4 * fase * (1 - fase);
    const toque = Math.max(0, 1 - Math.abs(fase - 0.0) * 6) + Math.max(0, 1 - Math.abs(fase - 1) * 6);
    return { alto, toque };
  }

  const BASE = { hombroIzq: 14, codoIzq: -12, hombroDer: 14, codoDer: -12, caderaIzq: 3, rodillaIzq: -2, caderaDer: 3, rodillaDer: -2, cabeza: 0, sentado: 0, izqAtras: 0, derAtras: 0, paso: 1.7, tresCuartos: 0 };
  function posar(t) {
    for (const m of [def, gra, arq]) Object.assign(m.pose, BASE);
    // ---------------- defensor ----------------
    const D = def.pose;
    Object.assign(D, { escala: 1.1, vista: 0, mira: 1, caminar: 0, salto: 0, cuerpo: 0, tresCuartos: 0, mirX: 0, mirY: 0 });
    if (t < C.t3) {
      const enT2 = t >= C.t2;
      D.x = enT2 ? 400 : 470; D.y = 1800;
      const { alto, toque } = jueguito(t);
      const controla = enT2 ? pista(t, [[C.t2, 0], [C.t2 + 0.5, 1]]) : 0; // en la toma 2 la baja al pie
      D.caderaDer = 3 + (32 * toque) * (1 - controla);
      D.rodillaDer = -2 - 30 * toque * (1 - controla);
      D.hombroIzq = 26 + 10 * alto; D.hombroDer = 22 + 8 * alto;
      D.codoIzq = -30; D.codoDer = -26;
      D.mirY = 0.6 * (1 - controla) * alto + 0.2; D.mirX = 0.2;
      D.cabeza = -6 * alto * (1 - controla);
      const px = D.x + 44 * D.escala, py = D.y - 26 - alto * 300 * (1 - controla);
      ballPie.g.style.display = "";
      ballPie.pos = () => [px, py, 30];
      ballPie.fija = [px, py];
    } else if (t < C.t4) {
      // toma 3: de perfil hacia su arco (la derecha), amague y patada
      D.vista = 2; D.mira = 1; D.x = 360; D.y = 1800;
      const d0 = P("defensor").desde;
      D.x = pista(t, [[C.t3, 360], [d0, 360], [d0 + 0.18, 330], [d0 + 0.4, 392], [d0 + 0.55, 360]]);
      D.cuerpo = pista(t, [[C.t3, 0], [d0, 0], [d0 + 0.18, -12], [d0 + 0.4, 11], [d0 + 0.55, 3], [tPatada - 0.25, 6], [tPatada, -8], [tPatada + 0.2, -4]]);
      D.caderaDer = pista(t, [[C.t3, 3], [tPatada - 0.3, 3], [tPatada - 0.1, -45], [tPatada, 40, "lineal"], [tPatada + 0.12, 78, "out"], [tPatada + 0.5, 20]]);
      D.rodillaDer = pista(t, [[C.t3, -2], [tPatada - 0.3, -2], [tPatada - 0.1, -70], [tPatada, -10, "lineal"], [tPatada + 0.12, 0]]);
      D.caderaIzq = pista(t, [[C.t3, 3], [tPatada - 0.1, 10], [tPatada + 0.1, -8]]);
      D.hombroIzq = pista(t, [[C.t3, 20], [tPatada - 0.1, 70], [tPatada + 0.1, 30]]);
      D.hombroDer = pista(t, [[C.t3, 20], [tPatada - 0.1, 40], [tPatada + 0.1, 80]]);
      D.salto = pista(t, [[tPatada, 0], [tPatada + 0.08, -16], [tPatada + 0.25, 0]]);
      const pieX = D.x + 110, pieY = 1772;
      const arrastre = pista(t, [[d0, 0], [d0 + 0.18, -30], [d0 + 0.4, 36], [d0 + 0.55, 0]]);
      ballPie.g.style.display = t < tPatada ? "" : "none";
      ballPie.fija = [pieX + arrastre, pieY];
    } else if (t >= C.t5) {
      // tomas 5 y 6: canchero, abre las manos ("y bueno")
      D.x = t < C.t6 ? 800 : 540; D.y = t < C.t6 ? 1700 : 1760; D.escala = t < C.t6 ? 0.95 : 1;
      const abre = pista(t, [[C.t5, 0.2], [P("Sí,").desde + 0.2, 1], [P("contra.").hasta, 1], [C.t6, 0.12, "salto"]]);
      // "y bueno": codos pegados y antebrazos afuera, palmas arriba
      D.hombroIzq = 14 + 16 * abre; D.hombroDer = 14 + 16 * abre;
      D.codoIzq = -12 + 82 * abre; D.codoDer = -12 + 82 * abre;
      D.cabeza = 6 * abre; D.mirX = t < C.t6 ? -0.5 : 0.3;
      D.caderaIzq = 3; D.caderaDer = 3; D.rodillaIzq = -2; D.rodillaDer = -2;
    }
    def.el.style.display = enToma(t, C.t4, C.t5) ? "none" : "";

    // ---------------- Granada ----------------
    const G = gra.pose;
    Object.assign(G, { escala: 1.1, y: 1800, vista: 2, mira: -1, caminar: 0, salto: 0, cuerpo: 0, mirX: 0, mirY: 0, hombroIzq: 16, hombroDer: 16, codoIzq: -14, codoDer: -14, caderaIzq: 3, caderaDer: 3, rodillaIzq: -2, rodillaDer: -2 });
    if (t < C.t2) {
      G.x = pista(t, [[0, 1100], [1.5, 1100], [2.55, 790, "lineal"]]);
      G.caminar = t > 1.5 && t < 2.55 ? 1 : 0;
      G.paso = 2.2;
    } else if (t < C.t3) {
      G.x = 790; G.cuerpo = -6; G.hombroIzq = 30; G.codoIzq = -50;
    } else if (t < C.t4) {
      // toma 3: lo corre desde atrás (izquierda) y se frena sorprendido
      G.mira = 1; G.x = pista(t, [[C.t3, 60], [tPatada, 110, "lineal"], [tPatada + 0.3, 125, "out"]]);
      G.caminar = t < tPatada ? 1 : 0; G.paso = 2.4;
      G.cuerpo = t > tPatada ? -8 : 4;
      G.hombroIzq = t > tPatada ? 70 : 20; G.hombroDer = t > tPatada ? 60 : 20; G.codoIzq = -60; G.codoDer = -50;
    } else if (t >= C.t6) {
      G.vista = 0; G.mira = 1; G.x = 830; G.y = 1760; G.escala = 1;
      const salta = pista(t, [[tEmpate - 0.05, 0], [tEmpate + 0.05, 1, "back"]]);
      G.hombroIzq = 16 + 150 * salta; G.hombroDer = 16 + 150 * salta; G.codoIzq = -14 + 30 * salta; G.codoDer = -14 + 30 * salta;
      const s = t - tEmpate;
      G.salto = s > 0 && s < 0.45 ? -150 * 4 * (s / 0.45) * (1 - s / 0.45) : 0;
      G.caderaIzq = 3 + (s > 0 && s < 0.45 ? 14 : 0); G.rodillaIzq = -2 - (s > 0 && s < 0.45 ? 30 : 0);
      G.mirX = -0.3;
    }
    gra.el.style.display = enToma(t, C.t4, C.t6) ? "none" : "";

    // ---------------- arquero ----------------
    const A = arq.pose;
    Object.assign(A, { escala: 0.95, vista: 0, mira: 1, caminar: 0, salto: 0, cuerpo: 0, mirX: 0, mirY: 0, caderaIzq: 10, caderaDer: 10, rodillaIzq: -8, rodillaDer: -8 });
    if (t >= C.t4 && t < C.t5) {
      A.x = 560; A.y = 1650;
      // pide la pelota con los brazos abiertos; la pelota le pasa al lado y se tira tarde
      const tarde = pista(t, [[tLlega - 0.05, 0], [tLlega + 0.25, 1, "out"]]);
      A.hombroIzq = 70 + 60 * tarde; A.hombroDer = 70 - 40 * tarde; A.codoIzq = -20; A.codoDer = -20;
      A.cuerpo = -14 * tarde; A.x = 560 - 50 * tarde;
      A.salto = t > tLlega && t < tLlega + 0.4 ? -90 * 4 * ((t - tLlega) / 0.4) * (1 - (t - tLlega) / 0.4) : 0;
      A.mirX = pista(t, [[tLlega - 0.25, 0.3], [tLlega - 0.05, -1]]); A.mirY = pista(t, [[tLlega - 0.25, 0.4], [tLlega, -0.5]]);
      // ya en el primer plano: furioso, se agarra la cabeza
      const agarra = pista(t, [[F("arquero.") - 0.1, 0], [F("arquero.") + 0.15, 1, "back"]]);
      if (agarra > 0) { A.hombroIzq = 150 * agarra + A.hombroIzq * (1 - agarra); A.hombroDer = 150 * agarra + A.hombroDer * (1 - agarra); A.codoIzq = -20 - 100 * agarra; A.codoDer = -20 - 100 * agarra; A.mirX = -0.2 * agarra - 1 * (1 - agarra); A.mirY = 0; }
    } else if (t >= C.t5) {
      A.x = t < C.t6 ? 340 : 250; A.y = t < C.t6 ? 1700 : 1760; A.escala = t < C.t6 ? 0.95 : 0.9;
      const golpe = cae.t;
      A.hombroIzq = 40; A.hombroDer = 40; A.codoIzq = -80; A.codoDer = -80; A.cuerpo = 4;
      A.mirX = 0.6;
      // el pedazo de travesaño le pega: se achica, después llora con las manos en la cara
      const s = t - golpe;
      A.salto = s > 0 && s < 0.2 ? 18 * Math.sin((Math.PI * s) / 0.2) : 0;
      // después llora: los brazos caídos, la cabeza gacha y los hombros que se sacuden con el llanto
      if (s > 0.1) { const k = pista(t, [[golpe + 0.1, 0], [golpe + 0.35, 1]]); const hipo = 4 * Math.abs(Math.sin(t * 9)); A.hombroIzq = 40 - 32 * k + hipo; A.hombroDer = 40 - 32 * k + hipo; A.codoIzq = -80 + 70 * k; A.codoDer = -80 + 70 * k; A.mirX = 0; A.mirY = 0.5 * k; A.cabeza = 10 * k; A.cuerpo = 4 + 3 * k; }
    }
    arq.el.style.display = t >= C.t4 ? "" : "none";
    arco.g.style.display = enToma(t, C.t4, C.t6) ? "" : "none";
  }

  // el pie de la pelota en las tomas 1-3: una pelota quieta que sigue al pie (sin estela)
  const pelotaPie = (t) => {
    const g = ballPie.g;
    if (t >= C.t4 || (t >= C.t3 && t >= tPatada)) { g.style.display = "none"; return; }
    g.style.display = "";
    const [x, y] = ballPie.fija;
    const bola = g.lastChild;
    bola.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${((t * 400) % 360).toFixed(1)}) scale(30)`);
    g.firstChild.style.display = "none";
  };

  window.__kitAvisos = kit.avisos;
  alCuadro(tl, (t) => {
    est.actualizar(t);
    cam.aplicar();
    posar(t);
    for (const m of [arq, gra, def]) m.actualizar(t);
    arco.actualizar(t);
    tiro.actualizar(t);
    tiroCostado.actualizar(t);
    pelotaPie(t);
    kit.actualizar(t);
    fx.actualizar(t);
    fxMundo.actualizar(t);
    subs.actualizar(t);
  }, DURACION);
}
