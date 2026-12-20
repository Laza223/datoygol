// PILOTO DEL ESTILO 2 (manual/animacion.md): el arranque del gol en contra de Barbados, ~5 s.
// Voz: el tramo 5,17 s – 10,45 s de videos/001-barbados/voz/voz-1.04.mp3 ("su defensor le rompe el arco
// a su propio arquero. Sí, gol en contra."). Los tiempos de abajo son los de tiempos.json menos 5,17.
//
// Motor liviano: materiales planos, sin sombras reales ni revelado; cancha de atardecer liviana; efectos de
// historieta en 2D encima (motor/2d/comic.js); subtítulos abajo (motor/letras.js, montarSubtitulos).
//
// Tomas (cortes secos):
//   A 0.00–1.10  la corrida y el zapatazo (de costado, la cámara acompaña). Acción desde el cuadro 0.
//   B1 1.10–1.80 la pelota cruza volando con líneas de velocidad y revienta la red; el arquero ni se mueve.
//   B2 1.80–3.45 el arquero se tira TARDE (la pelota ya está adentro), vuela estirado y se estrola.
//   C 3.45–5.28  remate "Sí, gol en contra.": la red le devuelve la pelota a la cabeza (ojos desorbitados),
//                el defensor llega con la gota y el arquero se incorpora rojo de bronca (líneas de foco).

import * as THREE from "three";
import { crearMotorLiviano, montar } from "./motor/nucleo.js";
import { crearCanchaLiviana } from "./motor/lugar/cancha.js";
import { crearPersonaje, estadoEn, posePatada, poseCorrida, poseEstirada, resorte } from "./motor/personaje.js";
import { crearPelota3D } from "./motor/pelota.js";
import { crearRecorrido } from "./motor/camara.js";
import { bordeDesdeSol } from "./motor/plano.js";
import { montarComic, destello, impacto, sacudon, lineasVelocidad, lineasFoco, polvo } from "./motor/2d/comic.js";
import { clamp, mezcla, suave } from "./motor/azar.js";

// ---------- tiempos (voz) ----------
export const DUR = 5.28;
const GOLPE = 28 / 30; // el botín toca la pelota ("ROM-pe"): cae justo en un cuadro, que se ve
const CONTACTO = GOLPE + 1 / 30; // el cuadro en que el botín está sobre la pelota: ahí va la marca de impacto
const SALE = GOLPE + 1.5 / 30; // la pelota sale disparada recién después de ese cuadro
const C_B1 = 1.14; // corte: la pelota volando (antes se la ve salir del pie unos cuadros)
const GOL = 1.65; // la pelota revienta la red ("ar-CO")
const C_B2 = 1.72; // corte: el arquero, con la red todavía inflándose detrás
const SALTO = 1.98; // el arquero se tira (tarde)
const VUELO = 0.42;
const CAE = SALTO + VUELO; // se estrola contra el piso
const C_B3 = 2.56; // corte seco a plano medio en "ar-QUE-ro"
const PUNOS = [2.62, 2.8, 2.98]; // berrinche: estrola los dos puños contra el piso tres veces y patalea
const PUNO = PUNOS[0];
const DUDA = 3.14; // levanta la cabeza: "¿qué pasó?"
const C_C = 3.45; // corte seco al remate ("Sí,")
const BONK = 3.7; // la pelota le pega en la cabeza
const LLEGA = 3.86; // el defensor entra corriendo
const FRENA = 4.08;
const LEVANTA = 4.12; // "gol": se incorpora rojo
const FOCO = 4.64; // "contra.": el arquero salta parado y le grita; el defensor salta del susto

// ---------- lugares ----------
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PATEA = v3(14.6, 0, 3.0); // donde planta el pie
const ARQ0 = v3(-0.35, 0, 0.4); // el arquero parado
const ARQ1 = v3(-0.35, 0, -1.5); // donde cae (se tira hacia -z)
const RED = v3(-1.32, 1.0, -1.75); // centro de la pelota cuando toca la red del fondo (la red está en x ≈ -1,54)
const FIN = v3(-1.45, 0.22, -1.95); // donde queda la pelota, adentro del arco
const LLEGA0 = v3(2.1, 0, -5.2); // de donde entra el defensor en el remate (derecha de la pantalla)
const LLEGA1 = v3(0.36, 0, -2.73); // donde frena, al lado de la cabeza del arquero

// Encuadres (manual/animacion.md): pies por encima de ~1.250 px (los subtítulos van de 1.250 a 1.450),
// planos abiertos con torso y fondo; nada de primerísimos planos.
const tomas = [
  // de costado, la cámara acompaña; en el zapatazo el defensor queda a la derecha y la pelota sale por la izquierda
  { id: "A", desde: 0, hasta: C_B1, mov: "dolly", fov: 42, arranca: 0, frena: 0.55,
    desdePos: [19.2, 1.2, 10.8], hastaPos: [13.9, 1.2, 10.8], desdeMira: [19.0, 0.62, 3.0], hastaMira: [13.7, 0.62, 3.0] },
  // de atrás del que pateó: la pelota se va hacia el arco (lente largo: el arquero se lee de lejos)
  { id: "B1", desde: C_B1, hasta: C_B2, mov: "dolly", fov: 24.5, arranca: 0, frena: 0.6,
    desdePos: [17.6, 1.7, 6.3], hastaPos: [17.2, 1.68, 6.1], desdeMira: [0.0, 1.05, -1.2], hastaMira: [0.0, 1.05, -1.2] },
  { id: "B2", desde: C_B2, hasta: C_C, mov: "dolly", fov: 42, arranca: 0.25, frena: 0.5,
    desdePos: [6.5, 1.35, 5.2], hastaPos: [6.2, 1.33, 4.9], desdeMira: [-0.5, 0.88, -1.15], hastaMira: [-0.5, 0.86, -1.2] },
  // corte seco en "arquero": plano medio del berrinche (torso, red y tribuna atrás)
  { id: "B3", desde: C_B3, hasta: C_C, mov: "dolly", fov: 40, arranca: 0, frena: 0.6,
    desdePos: [5.0, 1.35, 2.95], hastaPos: [4.75, 1.33, 2.73], desdeMira: [-0.36, 0.22, -1.8], hastaMira: [-0.36, 0.22, -1.8] },
  { id: "C", desde: C_C, hasta: DUR + 0.1, mov: "dolly", fov: 42, arranca: 0.2, frena: 0.5,
    desdePos: [5.7, 1.32, 2.15], hastaPos: [5.45, 1.32, 1.95], desdeMira: [-0.15, 0.52, -2.2], hastaMira: [-0.15, 0.52, -2.2] },
];
const tomaEn = (t) => { let e = tomas[0]; for (const tm of tomas) if (t >= tm.desde) e = tm; return e; };

// ---------- personajes ----------
const vestB = { camiseta: { base: "#1b4fd8", detalle: "#ffd21a", diseno: "costados" }, short: "#ffd21a", medias: "#1b4fd8", rayaMedia: "#ffd21a" };

// el defensor: corre, patea, (fuera de cuadro) y en el remate llega con la gota
function defensorEn(t) {
  if (t < C_B1 + 0.2) {
    const e = posePatada(t, GOLPE, { corrida: { pasos: 2.9 } });
    // avanza a velocidad de corrida, planta el pie y sigue de largo un pasito por la inercia
    const vel = 7.8;
    const tPlanta = GOLPE - 0.36;
    let x;
    if (t < tPlanta) x = PATEA.x + 0.55 + vel * (tPlanta - t);
    else if (t < GOLPE) x = PATEA.x + 0.55 * (1 - suave(tPlanta, GOLPE, t)) ;
    else x = PATEA.x - 0.35 * (1 - Math.exp(-(t - GOLPE) * 6));
    // la cara cambia de golpe al amague: sonrisa canchera (todavía no sabe para dónde patea)
    const caras = estadoEn(t, [[0, { cara: "normal" }], [tPlanta, { cara: "risa" }]]);
    return { pos: v3(x, 0, PATEA.z), estado: { ...e, cara: caras.cara, mirar: [-1, 0.25], squash: (e.squash || 0) + (caras.squash || 0) } };
  }
  // remate: entra corriendo de la derecha, frena con rebote y se encoge de hombros
  if (t < LLEGA) return null;
  if (t < FRENA) {
    const k = suave(LLEGA, FRENA, t);
    const p = LLEGA0.clone().lerp(LLEGA1, 1 - Math.pow(1 - k, 2));
    return { pos: p, estado: { ...poseCorrida(t, { pasos: 3.2 }), cara: "sudor", mirar: [-1, 0.2] } };
  }
  const d = t - FRENA;
  const p = LLEGA1.clone().add(v3(-0.18 * (1 - Math.exp(-d * 9)), 0, 0));
  if (t < FOCO) {
    return {
      pos: p,
      estado: {
        vista: "frente", cara: "sudor", mirar: [-0.9, 0.35], habla: true, vida: 1.2,
        brazos: [1.25, 1.25], codo: 1.05, abrir: 0.04, // se encoge de hombros: "¿qué hice?"
        squash: 0.14 * resorte(d, 20, 7), inclinar: 0.05 * resorte(d, 14, 6),
      },
    };
  }
  // "contra.": el arquero se le para enfrente gritando y él salta del susto (y se aleja un paso)
  const f = t - FOCO;
  const amague = f < 0.06 ? f / 0.06 : 0;
  const vuela = f >= 0.06 && f < 0.46 ? Math.sin(((f - 0.06) / 0.4) * Math.PI) : 0;
  const atras = 1 - Math.exp(-Math.max(0, f - 0.06) * 6);
  const aleteo = Math.floor(t * 12) % 2 ? 0.25 : -0.25;
  return {
    pos: p.clone().add(v3(0.1 * atras, 0, -0.2 * atras)),
    estado: {
      vista: "frente", cara: "desorbitados", mirar: [-1, 0], habla: f > 0.6, vida: 1.2,
      brazos: [2.6 + aleteo * vuela, 2.6 - aleteo * vuela], codo: 0.3, abrir: 0.1 * vuela,
      salto: vuela * 230, squash: 0.12 * amague - 0.14 * vuela + 0.16 * resorte(f - 0.46, 20, 7),
    },
  };
}

// el arquero: atento, ve pasar la pelota, se tira tarde, se estrola; en el remate se incorpora rojo
const lateral = ARQ1.clone().sub(ARQ0); // hacia dónde se tira (mundo)
function arqueroEn(t) {
  const caras = estadoEn(t, [
    [0, { cara: "normal", mirar: [0.8, 0.1] }],
    [GOL + 0.02, { cara: "sorpresa", mirar: [-0.6, 0.1] }],
    [C_B3, { cara: "furia", mirar: [0, -0.3] }],
    [DUDA, { cara: "duda", mirar: [-0.2, -0.6] }],
    [BONK, { cara: "desorbitados", mirar: [0, 0] }],
    [LEVANTA, { cara: "roja", mirar: [1, 0.1] }],
  ]);
  let e = poseEstirada(t, SALTO, { lado: 1, vuelo: VUELO, largo: 1.0, alto: 0.6 });
  // el corrimiento lo hacemos en el mundo (a lo largo de la línea del arco), no en el plano del cartón:
  // así el arquero cae en el mismo lugar visto desde cualquier toma
  const k = clamp((e.desliz || 0) / 1.3);
  const pos = ARQ0.clone().addScaledVector(lateral, k);
  e = { ...e, desliz: 0 };
  if (t >= C_B3 && t < C_C) {
    // "arquero": berrinche. Estrola los dos puños contra el piso tres veces (el cuerpo rebota con cada
    // golpe) y patalea; después levanta la cabeza con cara de "¿qué pasó?"
    let tb = -1, prox = PUNOS[0];
    for (const g of PUNOS) { if (t >= g) tb = g; else { prox = g; break; } }
    if (tb === PUNOS[PUNOS.length - 1]) prox = 99;
    // acostado, el brazo de arriba va de "por encima de la cabeza" (ARRIBA) a "palmada contra el piso,
    // al costado del cuerpo" (ABAJO)
    const ARRIBA = 2.7, ABAJO = -0.15;
    let ang;
    if (tb < 0) ang = mezcla(1.6, ARRIBA, clamp((t - C_B3) / (prox - C_B3))); // los levanta
    else {
      const d = t - tb;
      if (d < 1 / 30) ang = ABAJO; // golpe: de un cuadro al otro
      else if (t < DUDA) ang = mezcla(ABAJO, ARRIBA, clamp((d - 1 / 30) / Math.max(0.06, prox - tb - 0.06)));
      else ang = mezcla(ABAJO + 0.2, 1.2, clamp((t - DUDA) / 0.12));
    }
    const d = tb < 0 ? -1 : t - tb;
    const golpeado = d >= 0 && d < 0.16 && t < DUDA;
    const pataleo = t < DUDA ? (Math.floor(t * 15) % 2 ? 0.7 : -0.5) : 0;
    e = {
      ...e, brazos: [ang, ang], codo: 0.15,
      piernas: { cadera1: 0.05 + pataleo, rodilla1: pataleo > 0 ? 0.9 : 0.2, cadera2: 0.1 - pataleo, rodilla2: pataleo > 0 ? 0.2 : 0.9 },
      salto: golpeado ? 70 * Math.sin((d / 0.16) * Math.PI) : (t >= DUDA ? 40 * Math.max(0, Math.sin(((t - DUDA) / 0.14) * Math.PI)) * (t - DUDA < 0.14 ? 1 : 0) : 0),
      squash: (e.squash || 0) + (d >= 0 && d < 0.2 ? 0.16 * resorte(d, 26, 8) : 0),
      cabeza: t >= DUDA ? -0.32 - 0.06 * resorte(t - DUDA, 14, 5) : 0,
      habla: true, vida: 0.8,
    };
  }
  if (t >= LEVANTA) {
    // se incorpora apoyado en un codo, con rebote
    const d = t - LEVANTA;
    const u = clamp(d / 0.22);
    const sube = 1 + 0.12 * Math.sin(Math.min(1, u) * Math.PI) * (u < 1 ? 1 : 0) - 0.1 * resorte(d, 16, 7);
    const giro = mezcla(-1.42, -0.78, 1 - Math.pow(1 - u, 3)) * sube;
    const alzar = Math.cos(giro) * 0.95 - 0.95 + 0.08;
    e = { vista: "frente", giro, alzar, brazos: [0.4, -2.3], codo: 1.2, abrir: 0.05, piernas: { cadera1: -0.05, rodilla1: 0, cadera2: 0.25, rodilla2: 0.5 }, habla: true, vida: 1.3, squash: 0.1 * resorte(d, 18, 6) };
  }
  if (t >= FOCO) {
    // "contra.": se para de un salto con los puños arriba, gritándole al defensor
    const f = t - FOCO;
    const u = clamp(f / 0.16);
    const k = 1 - Math.pow(1 - u, 3);
    const giro = mezcla(-0.78, 0, k) + 0.12 * resorte(f - 0.16, 16, 6);
    const alzar = mezcla(Math.cos(-0.78) * 0.95 - 0.95 + 0.08, 0, k) + (f < 0.3 ? Math.sin((f / 0.3) * Math.PI) * 0.18 : 0);
    const sacude = Math.floor(t * 12) % 2 ? 0.18 : -0.18;
    e = {
      vista: "frente", giro, alzar, brazos: [2.45 + sacude, 2.45 - sacude], codo: -0.9, abrir: 0.14,
      piernas: { cadera1: -0.12, rodilla1: 0, cadera2: 0.12, rodilla2: 0 }, habla: true, vida: 1.5,
      squash: -0.14 * (u < 1 ? Math.sin(u * Math.PI) : 0) + 0.12 * resorte(f - 0.16, 20, 7), inclinar: 0.08,
    };
  }
  return { pos, estado: { ...e, cara: caras.cara, mirar: caras.mirar, squash: (e.squash || 0) + (caras.squash || 0) } };
}

// ---------- la red ----------
// cuánto se hunde el fondo de la red (metros): se infla rápido con la pelota y rebota como un resorte
function redK(t) {
  const dg = t - GOL;
  if (dg <= 0) return 0;
  if (dg < 0.12) return 1.0 * Math.sin((dg / 0.12) * (Math.PI / 2));
  const e = dg - 0.12;
  return 1.0 * Math.exp(-e * 2.6) * Math.cos(e * 12);
}

// ---------- la pelota ----------
function pelotaEn(t, cabeza) {
  // pegada al pie del defensor mientras corre (toques cada dos pasos)
  if (t < GOLPE) {
    // al plantar el pie, la pelota queda justo delante del botín
    const d = defensorEn(t);
    const toque = (t * 1.45) % 1;
    const delante = mezcla(0.5 + Math.sin(toque * Math.PI) * 0.3, 0.3, suave(GOLPE - 0.45, GOLPE - 0.05, t));
    return { pos: v3(d.pos.x - delante, 0.22, d.pos.z + 0.18), giro: t * 22 };
  }
  // un cuadro pegada al botín
  const desde = v3(PATEA.x - 0.3, 0.22, PATEA.z + 0.18);
  if (t < SALE) return { pos: desde.clone(), giro: 0 };
  // del botín a la red: casi recta, con un poquito de comba hacia arriba
  if (t < GOL) {
    const u = (t - SALE) / (GOL - SALE);
    const p = desde.clone().lerp(RED, u);
    p.y += Math.sin(u * Math.PI) * 0.55;
    return { pos: p, giro: -u * 60 };
  }
  // adentro: hunde la red (viaja con el bolsón), la red la devuelve un poco y cae adentro del arco
  const dg = t - GOL;
  if (dg < 0.12) {
    const p = RED.clone().add(v3(-redK(t), -dg * 0.4, 0));
    return { pos: p, giro: -60 - dg * 20 };
  }
  if (t < C_C) {
    const e = dg - 0.12;
    const hondo = RED.clone().add(v3(-1.0, -0.05, 0));
    const u = 1 - Math.exp(-e * 9);
    const p = hondo.clone().lerp(FIN, u);
    const caida = hondo.y - e * e * 10;
    p.y = Math.max(FIN.y, caida);
    if (caida < FIN.y) { const tc = e - Math.sqrt((hondo.y - FIN.y) / 10); p.y = FIN.y + Math.abs(Math.sin(tc * 11)) * 0.22 * Math.exp(-tc * 4); }
    return { pos: p, giro: -63 - u * 8 };
  }
  // remate: la red la escupe, le pega en la cabeza y sale picando hacia la cámara
  if (t < BONK) {
    const u = (t - C_C) / (BONK - C_C);
    const p = FIN.clone().lerp(cabeza, u);
    p.y = mezcla(FIN.y, cabeza.y, u) + Math.sin(u * Math.PI) * 0.9;
    return { pos: p, giro: -68 + u * 12 };
  }
  const d = t - BONK;
  const p = cabeza.clone().add(v3(d * 0.8, 0, d * 2.8));
  p.y = Math.max(0.22, cabeza.y + d * 4.2 - d * d * 14);
  if (p.y <= 0.22) p.y = 0.22 + Math.abs(Math.sin((d - 0.4) * 9)) * 0.35 * Math.exp(-d * 2);
  return { pos: p, giro: -56 + d * 30 };
}

// ---------- armado ----------
export function iniciar(tl) {
  const canvas = document.getElementById("gl");
  return montar("piloto-gol", async () => {
    await Promise.all([
      document.fonts.load('900 80px "Archivo Black"'),
      document.fonts.load("900 80px Montserrat"),
    ]).catch(() => {});

    const motor = crearMotorLiviano({ canvas, fps: 30 });
    const { escena, camara } = motor;
    const cancha = crearCanchaLiviana(escena);

    const defensor = crearPersonaje({ ...vestB, piel: "#7a4a2e", pelo: "rulos", alto: 1.85, res: 1024, sal: 1 });
    const arquero = crearPersonaje({
      camiseta: { base: "#22a35a", detalle: "#111111", diseno: "pecho", mangas: "#22a35a" }, short: "#151515", medias: "#22a35a", rayaMedia: "#111111",
      piel: "#5e3a26", pelo: "rapado", arquero: true, guantes: "#f2f2f2", alto: 1.92, res: 1024, sal: 2,
    });
    for (const p of [defensor, arquero]) escena.add(p.objeto);
    const pelota = crearPelota3D({ radio: 0.22, plana: true });
    escena.add(pelota.objeto, pelota.sombra);

    const recorrido = crearRecorrido(tomas);
    const fisica = recorrido.fisica();
    window.__motor = { escena, motor, THREE, fisica, problemas: recorrido.verificar(cancha.obstaculos) };

    // la cabeza del arquero acostado (para tirarle la pelota): se mide una vez con la toma C
    const camC = camara.clone();
    motor.ponerCamara(camC, recorrido.en(BONK));
    arquero.objeto.position.copy(arqueroEn(BONK).pos);
    arquero.actualizar(BONK, arqueroEn(BONK - 0.001).estado, camC);
    const cabeza = arquero.punto(380, 260);

    // ---------- un cuadro ----------
    function poner(t) {
      const tm = tomaEn(t);
      const cam = recorrido.en(t);
      motor.ponerCamara(camara, cam);
      cancha.actualizar(t, camara, { agite: t > GOL ? 1.6 : 0.8 });
      const borde = bordeDesdeSol(camara);

      const d = defensorEn(t);
      defensor.objeto.visible = !!d && tm.id !== "B2" && tm.id !== "B3";
      if (defensor.objeto.visible) {
        defensor.objeto.position.copy(d.pos);
        defensor.ponerBorde(borde);
        defensor.actualizar(t, d.estado, camara);
      }
      const a = arqueroEn(t);
      arquero.objeto.visible = tm.id !== "A";
      if (arquero.objeto.visible) {
        arquero.objeto.position.copy(a.pos);
        arquero.ponerBorde(borde);
        arquero.actualizar(t, a.estado, camara);
      }
      const pb = pelotaEn(t, cabeza);
      pelota.objeto.visible = true;
      pelota.ubicar(pb.pos, pb.giro);
      // la red: se infla con el gol, tiembla, y escupe la pelota en el remate
      const dg = t - GOL;
      let k = redK(t);
      const de = t - C_C;
      if (de > 0) k += -0.35 * Math.sin(Math.min(de * 14, Math.PI)) * Math.exp(-de * 4);
      const onda = dg > 0 && de < 0 ? { a: 0.2 * Math.exp(-dg * 2.0), fase: dg * 24 } : null;
      cancha.arco.golpe(k, RED.z, RED.y, onda);
      return cam;
    }

    // ---------- historieta 2D (en la línea de tiempo) ----------
    const capa = montarComic(document.getElementById("comic"));
    const plano = document.getElementById("plano");
    const enPantalla = (t, punto) => { poner(t); return motor.aPantalla(punto); };
    // zapatazo
    const desdePelota = v3(PATEA.x - 0.3, 0.22, PATEA.z + 0.18);
    destello(tl, capa, CONTACTO, { cuadros: 1, fuerza: 0.4 }); // suave: que se siga viendo el botín en la pelota
    // marca de impacto chica justo donde el botín toca la pelota (un cuadro pegados) y se corta con la toma
    const pC0 = enPantalla(CONTACTO, desdePelota);
    impacto(tl, capa, CONTACTO, { x: pC0.x, y: Math.min(pC0.y, 1240 - 200 * 0.82), tam: 200, rot: 0.2, dura: C_B1 - CONTACTO });
    sacudon(tl, plano, CONTACTO, { fuerza: 28, dura: 0.26, sal: 3 });
    // la pelota volando (las líneas siguen a la pelota en pantalla)
    const pelotaPantalla = (t) => enPantalla(t, pelotaEn(t, cabeza).pos);
    lineasVelocidad(tl, capa, { desde: SALE, hasta: C_B1, punto: pelotaPantalla, largo: 1.2, sal: 5 });
    lineasVelocidad(tl, capa, { desde: C_B1, hasta: GOL, punto: pelotaPantalla, largo: 1.0, sal: 8 });
    // la red revienta
    const pR = enPantalla(GOL, RED);
    destello(tl, capa, GOL, { cuadros: 1, color: "#ffe2b0", fuerza: 0.55 });
    // estrella chica y corta: lo que tiene que leerse es la red hundiéndose
    impacto(tl, capa, GOL, { x: pR.x, y: pR.y, tam: 150, color: "#ffffff", rot: 0.5, dura: 0.07 });
    sacudon(tl, plano, GOL, { fuerza: 14, dura: 0.2, sal: 9 });
    // el arquero se estrola
    const pC = enPantalla(CAE, ARQ1.clone().add(v3(0, 0.1, 0)));
    polvo(tl, capa, CAE, { x: pC.x, y: Math.min(pC.y - 20, 1150), tam: 0.85, dura: C_B3 - CAE });
    // "arquero": cada golpe de puños, estrella y sacudón
    PUNOS.forEach((g, n) => {
      poner(g);
      const pP = motor.aPantalla(arquero.punto(380, 800));
      impacto(tl, capa, g, { x: pP.x, y: Math.min(pP.y + 30, 1240 - 210 * 0.82), tam: 210, rot: 0.4 + n, dura: 0.14, sal: 30 + n });
      sacudon(tl, plano, g, { fuerza: 14, dura: 0.12, sal: 40 + n });
    });
    sacudon(tl, plano, CAE, { fuerza: 16, dura: 0.2, sal: 13 });
    // remate: la pelota en la cabeza
    const pB = enPantalla(BONK, cabeza);
    impacto(tl, capa, BONK, { x: pB.x, y: pB.y - 40, tam: 240, rot: 0.9, dura: 0.28 });
    sacudon(tl, plano, BONK, { fuerza: 10, dura: 0.15, sal: 17 });
    // "contra.": líneas de foco sobre la cara roja y un sacudón
    poner(FOCO + 0.2);
    const caraA = motor.aPantalla(arquero.punto(380, 300)), caraD = motor.aPantalla(defensor.punto(380, 300));
    lineasFoco(tl, capa, FOCO, { dura: DUR - FOCO, x: (caraA.x + caraD.x) / 2, y: (caraA.y + caraD.y) / 2, hueco: 460, n: 40 });
    sacudon(tl, plano, FOCO + 0.04, { fuerza: 20, dura: 0.24, sal: 21 });

    return (t) => {
      const cam = poner(t);
      motor.dibujar(t, () => cam);
    };
  });
}
