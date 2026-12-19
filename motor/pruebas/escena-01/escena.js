// Escena de prueba 01 (15 s): Barbados se hace un gol en contra a propósito.
// Texto PROVISORIO (no es el guion). La versión "pelota" suma a la narradora en dos momentos.
// Todo sale del tiempo t: el mismo cuadro da siempre la misma imagen.

import * as THREE from "three";
import { crearMotor, montar } from "./motor/nucleo.js";
import { crearLuz } from "./motor/luz.js";
import { crearEstadio } from "./motor/lugar/estadio.js";
import { crearPersonaje, estadoEn } from "./motor/personaje.js";
import { crearPelota3D, crearNarradora } from "./motor/pelota.js";
import { crearRecorrido } from "./motor/camara.js";
import { clamp, mezcla, suave } from "./motor/azar.js";

// ---------- el guion de la escena, en segundos ----------
const PATADA = 3.6; // contacto con la pelota
const GOL = 4.25; // la pelota toca la red
const CORTE_ARQUERO = 5.3;
const CORTE_MARCADOR = 7.15;
const CAMBIO_MARCADOR = 7.75;
const LUCES = 8.6;
const CORTE_HINCHA = 9.6;

// dónde está cada uno
const ARCO = new THREE.Vector3(-50, 0, 0);
const PROTA0 = new THREE.Vector3(-33.6, 0, 6.2);
const PROTA1 = new THREE.Vector3(-35.2, 0, 6.0);
const IMPACTO = new THREE.Vector3(-50.75, 1.05, 1.55);
const ARQUERO = new THREE.Vector3(-49.25, 0, -0.55);
const HINCHA_FILA = 3;
const HINCHA_Z = 3.0;

// ---------- cámara ----------
// Como un camarógrafo: un movimiento suave por toma, lente fijo, y corte cuando hay que ir a otro lado.
// Las tomas duran 0,7 a 2,9 s (Ricks Clips corta cada 1 a 2 s). Medido con recorrido.fisica().
const CORTE_MARCADOR_21 = 1.6;
const CORTE_PATADA = 2.85;
const CORTE_GOL = 3.75;
const CORTE_RED = 6.45;
const CORTE_HINCHA_CERCA = 10.85;
const CORTE_FINAL = 12.1;
const tomas = [
  {
    // el estadio de día, el 2-1 en el marcador; la grúa baja apenas
    id: "general", desde: 0, hasta: CORTE_MARCADOR_21, mov: "dolly", fov: 44, arranca: 0.3, frena: 0.5,
    desdePos: [-2, 24, 30], hastaPos: [-7, 21.5, 27], desdeMira: [-79, 12.5, -1], hastaMira: [-79, 12.3, -1],
  },
  {
    // el marcador más cerca: riel lateral lento
    id: "marcador-2-1", desde: CORTE_MARCADOR_21, hasta: CORTE_PATADA, mov: "dolly", fov: 50,
    desdePos: [-41, 13.5, 9.5], hastaPos: [-41, 13.8, 6.8], desdeMira: [-79, 13.4, 0.4], hastaMira: [-79, 13.4, -0.4],
  },
  {
    // el de Barbados con la pelota: la cámara lo acompaña de costado y corta apenas patea
    id: "patada", desde: CORTE_PATADA, hasta: CORTE_GOL, mov: "dolly", fov: 44, arranca: 0, frena: 0,
    desdePos: [-31.6, 1.45, 10.4], hastaPos: [-32.3, 1.4, 10.1], desdeMira: [-35.6, 1.0, 5.7], hastaMira: [-36.3, 1.0, 5.5],
  },
  {
    // la pelota entra en su propio arco; la cámara ya viene andando y frena
    id: "gol", desde: CORTE_GOL, hasta: CORTE_ARQUERO, mov: "dolly", fov: 44, arranca: 0, frena: 0.5,
    desdePos: [-43.4, 1.45, 8.2], hastaPos: [-44.4, 1.35, 7.3], desdeMira: [-50.4, 1.1, 1.4], hastaMira: [-50.3, 1.0, 1.0],
  },
  {
    // el arquero, de los muslos para arriba con el arco atrás (no más cerca que eso)
    id: "arquero", desde: CORTE_ARQUERO, hasta: CORTE_RED, mov: "dolly", fov: 38, arranca: 0.45, frena: 0.55,
    desdePos: [-45.39, 1.66, 1.05], hastaPos: [-45.66, 1.65, 0.93], desdeMira: [-49.25, 1.35, -0.55], hastaMira: [-49.25, 1.35, -0.55],
  },
  {
    // la pelota en la red: inserto corto, casi quieto
    id: "red", desde: CORTE_RED, hasta: CORTE_MARCADOR, mov: "fija", fov: 40,
    desdePos: [-47.25, 1.15, 1.95], desdeMira: [-51.15, 0.55, 1.35],
  },
  {
    // contrapicado: el arco adelante, el marcador pasa a 2-2 y se prenden las torres
    id: "marcador", desde: CORTE_MARCADOR, hasta: CORTE_HINCHA, mov: "dolly", fov: 58, giro: 0.02, arranca: 0.4, frena: 0.4,
    desdePos: [-43.2, 0.55, 6.2], hastaPos: [-42.5, 0.7, 5.2], desdeMira: [-79, 12.5, -0.5], hastaMira: [-79, 13.2, -0.3],
  },
  {
    // el hincha entero entre la gente
    id: "hincha", desde: CORTE_HINCHA, hasta: CORTE_HINCHA_CERCA, mov: "dolly", fov: 40,
    desdePos: [-62.82, 4.3, 1.2], hastaPos: [-63.3, 4.27, 1.35], desdeMira: [-68.52, 4.0, 3.0], hastaMira: [-68.52, 4.0, 3.0],
  },
  {
    // corte a más cerca (de las rodillas para arriba): lo más cerrado del video
    id: "hincha-cerca", desde: CORTE_HINCHA_CERCA, hasta: CORTE_FINAL, mov: "dolly", fov: 38,
    desdePos: [-64.45, 4.54, 2.08], hastaPos: [-64.74, 4.51, 2.14], desdeMira: [-68.52, 4.2, 3.0], hastaMira: [-68.52, 4.2, 3.0],
  },
  {
    // final: grúa que sube y se abre para mostrar el estadio entero de noche con el 2-2
    id: "final", desde: CORTE_FINAL, hasta: 15, mov: "grua", revela: true, fov: 50, arranca: 0.4, frena: 0.45,
    desdePos: [2, 14, 24], via: [10, 24, 34], hastaPos: [20, 32, 40], desdeMira: [-58, 6, -2], hastaMira: [-55, 5, -3],
  },
];

// hora del día y focos según el tiempo
function luzEn(t) {
  const hora = t < CORTE_ARQUERO ? mezcla(0, 0.18, t / CORTE_ARQUERO)
    : t < CORTE_MARCADOR ? mezcla(0.22, 0.32, (t - CORTE_ARQUERO) / (CORTE_MARCADOR - CORTE_ARQUERO))
      : t < CORTE_HINCHA ? mezcla(0.48, 0.82, (t - CORTE_MARCADOR) / (CORTE_HINCHA - CORTE_MARCADOR))
        : mezcla(0.9, 1.0, (t - CORTE_HINCHA) / (15 - CORTE_HINCHA));
  // se prenden las torres de a una, con un parpadeo
  let focos = 0;
  if (t > LUCES) {
    const d = t - LUCES;
    const parpadeo = d < 0.5 ? (Math.floor(d * 20) % 3 === 0 ? 0.25 : 1) : 1;
    focos = clamp(d / 1.5) * parpadeo;
  }
  return { hora, focos };
}

export function iniciar({ narrador = false } = {}) {
  const canvas = document.getElementById("gl");
  return montar("escena-01", async () => {
    await Promise.all([
      document.fonts.load('900 80px "Archivo Black"'),
      document.fonts.load("900 80px Montserrat"),
    ]).catch(() => {});

    const motor = crearMotor({ canvas, fps: 30 });
    const { escena, camara } = motor;

    // el hincha va en la cabecera oeste; se le hace lugar en la hinchada
    const est0 = { x: -65.5 - (HINCHA_FILA * 0.85 + 0.47), y: 1.4 + HINCHA_FILA * 0.5 };
    // solo su lugar (y en la versión con narradora, el de al lado): sin butacas vacías alrededor
    const huecos = [[est0.x, HINCHA_Z, 0.45]];
    if (narrador) huecos.push([est0.x, HINCHA_Z - 1.1, 0.5]);
    const estadio = crearEstadio({ local: "BARBADOS", visita: "GRANADA", huecos });
    escena.add(estadio.grupo);
    const luz = crearLuz(escena, { torres: estadio.torres });

    // ---------- elenco ----------
    const barbados = { base: "#1b4fd8", detalle: "#ffd21a", diseno: "costados" };
    const prota = crearPersonaje({ camiseta: barbados, short: "#ffd21a", medias: "#1b4fd8", rayaMedia: "#ffd21a", piel: "#7a4a2e", pelo: "rulos", alto: 1.85, res: 1024, sal: 1 });
    const arquero = crearPersonaje({
      camiseta: { base: "#22a35a", detalle: "#111111", diseno: "pecho", mangas: "#22a35a" }, short: "#151515", medias: "#22a35a", rayaMedia: "#111111",
      piel: "#5e3a26", pelo: "rapado", arquero: true, guantes: "#f2f2f2", alto: 1.92, res: 1280, sal: 2,
    });
    const granada = { base: "#d8262b", detalle: "#ffd21a", diseno: "banda" };
    const extras = [
      { p: crearPersonaje({ camiseta: granada, short: "#0b8a4a", medias: "#d8262b", rayaMedia: "#ffd21a", piel: "#4a2c1c", pelo: "rapado", alto: 1.8, res: 512, sal: 3 }), en: [-29.5, 0, 2.5], cara: "normal", mirar: [-1, 0] },
      { p: crearPersonaje({ camiseta: granada, short: "#0b8a4a", medias: "#d8262b", rayaMedia: "#ffd21a", piel: "#6a4028", pelo: "afro", colorPelo: "#120c08", alto: 1.78, res: 512, sal: 4 }), en: [-27, 0, 13.5], cara: "normal", mirar: [-1, 0] },
      { p: crearPersonaje({ camiseta: barbados, short: "#ffd21a", medias: "#1b4fd8", piel: "#3f2618", pelo: "vincha", colorVincha: "#ffffff", alto: 1.82, res: 512, sal: 5 }), en: [-41.5, 0, 12.5], cara: "sorpresa", mirar: [-1, 0] },
      { p: crearPersonaje({ camiseta: { base: "#151515", detalle: "#ffffff", diseno: "lisa" }, short: "#151515", medias: "#151515", rayaMedia: "#ffffff", piel: "#d9a074", pelo: "rapado", colorPelo: "#2b2b2b", bigote: true, alto: 1.75, res: 512, sal: 6 }), en: [-24, 0, 7.5], cara: "normal", mirar: [-1, 0] },
    ];
    // fotógrafos al costado del arco (disparan cuando entra la pelota)
    const fotografos = [[-53.0, 5.6, 0], [-53.2, 7.2, 1], [-53.0, -6.0, 2]].map(([fx, fz, i]) => {
      const f = crearPersonaje({
        camiseta: { base: ["#c9b38a", "#7a8a9a", "#d8d2c0"][i], detalle: "#4a4a4a", diseno: "lisa" }, short: "#3a3a44", medias: "#e8e8e8", rayaMedia: "#3a3a44",
        piel: ["#d9a074", "#6a4028", "#b98258"][i], pelo: ["rapado", "afro", "rulos"][i], fotografo: true, destellos: [GOL + 0.05 + i * 0.13, GOL + 0.42 + i * 0.09, GOL + 0.9 + i * 0.2],
        alto: 1.72, res: 512, sal: 20 + i,
      });
      f.objeto.position.set(fx, 0, fz);
      escena.add(f.objeto);
      return f;
    });
    const hincha = crearPersonaje({
      camiseta: { base: "#ffd21a", detalle: "#1b4fd8", diseno: "pecho" }, short: "#1b4fd8", medias: "#ffffff", piel: "#8a5a3c", pelo: "rulos", colorPelo: "#1a110b",
      bigote: true, sombrero: "piluso", colorSombrero: "#ffd21a", colorCinta: "#1b4fd8", bandera: ["#1b4fd8", "#ffd21a"], alto: 1.75, res: 1280, sal: 7,
    });
    escena.add(prota.objeto, arquero.objeto, hincha.objeto);
    extras.forEach((e) => { e.p.objeto.position.set(...e.en); escena.add(e.p.objeto); });
    arquero.objeto.position.copy(ARQUERO);
    const posHincha = estadio.tribunas.oeste.filaEnMundo(HINCHA_FILA, -HINCHA_Z);
    hincha.objeto.position.set(posHincha.x, posHincha.y, HINCHA_Z);

    const pelota = crearPelota3D({ radio: 0.22 });
    escena.add(pelota.objeto);
    const narradora = narrador ? crearNarradora({ tamano: 0.95 }) : null;
    if (narradora) escena.add(narradora.objeto);

    // revisión de cámara: ningún cuadro dentro de un obstáculo (lo deja anotado para el informe)
    const recorrido = crearRecorrido(tomas);
    const obst = [...estadio.obstaculos];
    const problemas = recorrido.verificar(obst);
    const fisica = recorrido.fisica();
    window.__motor = { problemasCamara: problemas, fisicaCamara: fisica, escena, estadio, luz, motor, THREE };
    if (fisica.some((f) => !f.ok)) console.warn("[motor] tomas que se mueven de más:", JSON.stringify(fisica.filter((f) => !f.ok)));
    if (problemas.length) console.warn("[motor] la cámara toca obstáculos:", JSON.stringify(problemas.slice(0, 12)));

    const tinte = new THREE.Color();
    const tinteH = new THREE.Color();
    // luz sobre los cartones: los planos se ven oscuros bajo el revelado, por eso pasan de 1
    const tSol = new THREE.Color(1.32, 1.2, 1.08), tCrep = new THREE.Color(1.05, 0.95, 1.2), tNoche = new THREE.Color(0.6, 0.66, 1.0), tFocos = new THREE.Color(1.02, 1.02, 1.18);

    // ---------- animación de cada uno ----------
    function protaEn(t) {
      // posición: trote corto hacia su arco y patada
      const k = suave(2.4, PATADA, t);
      const p = PROTA0.clone().lerp(PROTA1, k);
      const e = { vista: "perfil", cara: "normal", mirar: [-1, 0.1], brazos: [0.2, 0.2], piernas: {} };
      if (t < 2.4) {
        e.piernas = { cadera1: 0.05, cadera2: -0.05, rodilla1: 0.05, rodilla2: 0.05 };
        e.brazos = [0.15 + Math.sin(t * 2) * 0.03, -0.1];
      } else if (t < PATADA - 0.32) {
        const w = (t - 2.4) * Math.PI * 2 * 2.3;
        e.piernas = { cadera1: Math.sin(w) * 0.55, cadera2: -Math.sin(w) * 0.55, rodilla1: 0.4 + Math.max(0, -Math.sin(w)) * 0.9, rodilla2: 0.4 + Math.max(0, Math.sin(w)) * 0.9 };
        e.brazos = [-Math.sin(w) * 0.6, Math.sin(w) * 0.6];
        e.salto = Math.abs(Math.sin(w)) * 14;
        e.inclinar = -0.08;
      } else if (t < PATADA) {
        const u = suave(PATADA - 0.32, PATADA - 0.06, t);
        e.piernas = { cadera1: mezcla(0.2, -0.85, u), rodilla1: mezcla(0.4, 1.5, u), cadera2: 0.12, rodilla2: 0.1 };
        e.brazos = [mezcla(0, -0.9, u), mezcla(0, 1.1, u)];
        e.inclinar = mezcla(-0.08, 0.06, u);
        if (t > PATADA - 0.06) {
          const v = (t - (PATADA - 0.06)) / 0.06;
          e.piernas.cadera1 = mezcla(-0.85, 1.15, v); e.piernas.rodilla1 = mezcla(1.5, 0.1, v);
        }
      } else {
        const d = t - PATADA;
        const u = Math.exp(-d * 4);
        e.piernas = { cadera1: mezcla(0.15, 1.25, u), rodilla1: mezcla(0.05, 0.15, u), cadera2: 0.1, rodilla2: 0.1 };
        e.brazos = [mezcla(0.15, -0.9, u), mezcla(-0.1, 1.0, u)];
        e.inclinar = mezcla(0, -0.12, u);
        e.cara = t > GOL + 0.15 ? "sudor" : "normal";
        e.mirar = [-1, 0];
      }
      return { pos: p, estado: e };
    }

    const clavesArquero = [
      [0, { vista: "frente", cara: "normal", mirar: [0.6, 0.1], brazos: [0.35, 0.35], abrir: 0.06 }],
      [PATADA + 0.08, { cara: "sorpresa", mirar: [0.7, 0], brazos: [0.9, 0.9] }],
      [GOL + 0.2, { mirar: [-0.9, 0.2], brazos: [0.55, 0.55] }],
      [CORTE_ARQUERO + 0.7, { mirar: [-0.3, 0.05] }],
    ];
    const clavesHincha = [
      [0, { vista: "frente", cara: "normal", mirar: [0, 0], brazos: [0.25, 0.1] }],
      [CORTE_HINCHA + 0.3, { cara: "duda", mirar: [0.5, -0.1], brazos: [0.15, 0.1] }],
      [CORTE_HINCHA + 1.4, { mirar: [-0.6, 0.0] }],
      [12.3, { mirar: [0.2, -0.3] }],
    ];

    function pelotaEn(t) {
      if (t < PATADA) {
        // la lleva al pie
        const { pos } = protaEn(t);
        return { pos: new THREE.Vector3(pos.x - 0.55, 0.22, pos.z + 0.15), giro: -(PROTA0.x - pos.x) / 0.22 };
      }
      if (t < GOL) {
        const u = (t - PATADA) / (GOL - PATADA);
        const a = new THREE.Vector3(PROTA1.x - 0.55, 0.22, PROTA1.z + 0.15);
        const p = a.clone().lerp(IMPACTO, u);
        p.y = mezcla(a.y, IMPACTO.y, u) + Math.sin(u * Math.PI) * 1.1;
        return { pos: p, giro: -u * 40 };
      }
      // cae adentro del arco y rueda un poco
      const d = t - GOL;
      const fin = new THREE.Vector3(-51.25, 0.22, 1.25);
      const u = 1 - Math.exp(-d * 3.2);
      const p = IMPACTO.clone().lerp(fin, u);
      p.y = Math.max(0.22, IMPACTO.y - d * d * 9 * 0.5 * 1.6) ;
      if (p.y <= 0.22) p.y = 0.22 + Math.abs(Math.sin(d * 9)) * 0.25 * Math.exp(-d * 4);
      return { pos: p, giro: -40 - u * 6 };
    }

    // la narradora: aparece en la red (ceja levantada) y después al lado del hincha (harta)
    function narradoraEn(t) {
      if (t >= CORTE_ARQUERO && t < CORTE_MARCADOR) {
        const e = estadoEn(t, [[CORTE_ARQUERO, { cara: "seca" }], [6.5, { cara: "ceja" }]]);
        return { visible: true, pos: new THREE.Vector3(-50.55, 0.47, 1.6), estado: e };
      }
      if (t >= CORTE_HINCHA + 0.55) {
        // entra rebotando desde arriba y se queda en la butaca de al lado
        const d = t - (CORTE_HINCHA + 0.55);
        // en el respaldo de la fila de adelante, a la derecha del hincha (dentro del cuadro)
        const destino = new THREE.Vector3(posHincha.x + 0.55, posHincha.y + 0.32, HINCHA_Z - 0.42);
        const caida = Math.max(0, 1.6 - d * 4.2);
        const rebote = d > 0.38 ? Math.abs(Math.sin((d - 0.38) * 9)) * 0.28 * Math.exp(-(d - 0.38) * 5) : 0;
        const e = estadoEn(t, [[0, { cara: "seca" }], [CORTE_HINCHA + 1.25, { cara: "harta" }]]);
        if (d < 0.45) e.squash = d > 0.36 ? 0.18 : -0.08;
        return { visible: true, pos: destino.clone().setY(destino.y + caida * caida * 0.9 + rebote), estado: e };
      }
      return { visible: false };
    }

    // ---------- un cuadro ----------
    return function dibujarEn(t) {
      const cam = recorrido.en(t);
      const { hora, focos } = luzEn(t);
      const dist = cam.pos.distanceTo(cam.mira);
      const foco = cam.mira.clone().setY(0);
      luz.aplicar({ hora, focos, foco, radioSombra: clamp(dist * 0.9, 9, 75), tiempo: t });

      // color de la luz sobre los cartones (personajes y gente)
      tinte.copy(tSol).lerp(tCrep, clamp(hora / 0.5)).lerp(tNoche, clamp((hora - 0.5) / 0.5)).lerp(tFocos, focos * 0.75);
      tinteH.copy(tinte).multiplyScalar(0.9);
      estadio.actualizar(t, { focos, tinteHinchada: tinteH, agite: t > CORTE_HINCHA ? 0.08 : 0.35, noche: clamp((hora - 0.55) / 0.4) });
      estadio.marcador.poner(2, t < CAMBIO_MARCADOR ? 1 : 2, t > CAMBIO_MARCADOR - 0.5 && t < CAMBIO_MARCADOR + 0.6 ? Math.floor(t * 14) % 2 : 1);

      // red del arco
      const dg = t - GOL;
      estadio.arcos.oeste.golpe(dg > 0 ? 0.42 * Math.sin(Math.min(dg * 11, Math.PI / 2)) * Math.exp(-dg * 2.6) : 0, IMPACTO.z, IMPACTO.y);

      // cámara de Three (para que los cartones la miren)
      camara.position.copy(cam.pos);
      const { pos: pp, estado: ep } = protaEn(t);
      prota.objeto.position.copy(pp);
      prota.actualizar(t, ep, camara, tinte);
      arquero.actualizar(t, estadoEn(t, clavesArquero), camara, tinte);
      extras.forEach((e, i) => {
        const mira = t > GOL ? [-1, 0.1] : [i % 2 ? -0.8 : -0.4, 0];
        e.p.actualizar(t, { vista: "frente", cara: t > GOL + 0.2 && i !== 3 ? (i === 2 ? "sudor" : "sorpresa") : e.cara, mirar: mira, brazos: t > GOL + 0.2 && i < 2 ? [1.1, 1.1] : [0.2, 0.2] }, camara, tinte);
      });
      hincha.actualizar(t, estadoEn(t, clavesHincha), camara, tinte);
      fotografos.forEach((f) => f.actualizar(t, { vista: "frente", cara: "normal", brazos: [-2.85, -2.85], codo: 0.6 }, camara, tinte));

      const pb = pelotaEn(t);
      pelota.objeto.position.copy(pb.pos);
      pelota.bola.rotation.set(0, 0, pb.giro);
      const verNarr = narradora ? narradoraEn(t) : { visible: false };
      pelota.objeto.visible = !(verNarr.visible && t < CORTE_MARCADOR);
      if (narradora) {
        narradora.objeto.visible = verNarr.visible;
        if (verNarr.visible) {
          narradora.objeto.position.copy(verNarr.pos);
          narradora.actualizar(t, verNarr.estado, camara, tinte);
        }
      }

      motor.dibujar(t, (tt) => recorrido.en(tt));
    };
  });
}
