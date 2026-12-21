// Prueba del kit del estilo 3 (paso 2 de /personaje-y-motor, parte 3): subtítulos de punta a punta y
// cada pieza del kit disparada por su palabra, con el elenco aprobado en el estadio de día.
// Tiempos INVENTADOS (tiempos.mjs, 2,8 palabras por segundo): no hay voz.
//
// Zonas (manual, sección 1): subtítulos en y 320–500; caras en y ≈ 850–1.100; gráficos en la franja
// libre de arriba de las cabezas (y 540–830) o al costado/debajo de la cara, nunca sobre una; nada
// que leer debajo de y = 1.380 ni a la derecha de x = 950 entre y 1.000 y 1.800.

import { crearMarioneta } from "./motor/estilo3/marioneta.js";
import { crearEstadio, EQUIPOS } from "./motor/estilo3/escenario.js";
import { crearCamara } from "./motor/estilo3/camara.js";
import { crearKit } from "./motor/estilo3/graficos.js";
import { crearParticulas } from "./motor/estilo3/particulas.js";
import { crearSubtitulos } from "./motor/estilo3/subtitulos.js";
import { alCuadro } from "./motor/estilo3/reloj.js";
import tiempos from "./tiempos.js";

const DURACION = 22;
const NS = "http://www.w3.org/2000/svg";
const ELENCO = {
  toto: { variante: "A", piel: "trigueña", pelo: { tipo: "corto", color: "negro" }, camiseta: EQUIPOS.barrio[0], detalle: EQUIPOS.barrio[1], short: "#F4F2EA", medias: "#F4F2EA", numero: 10, semilla: 11 },
  cinco: { variante: "A", piel: "oscura", pelo: { tipo: "rulos", color: "negro" }, barba: "corta", camiseta: EQUIPOS.visita[0], detalle: EQUIPOS.visita[1], short: EQUIPOS.visita[0], medias: EQUIPOS.visita[1], numero: 5, semilla: 4 },
  dirigente: { variante: "A", piel: "clara", pelo: { tipo: "jopo", color: "canoso" }, anteojos: true, ropa: "traje", saco: "#3A3F4B", corbata: "#B8312E", semilla: 23 },
};
const ESCALA = 1.25, PIES = 1800;

export function iniciar(tl) {
  const svg = document.getElementById("svg-escena");
  const mundo = document.createElementNS(NS, "g"); // se sacude con el sello
  svg.appendChild(mundo);
  const est = crearEstadio(mundo, { hora: "dia", cartel: "TORNEO DEL BARRIO · 2026", semilla: 7 });
  const cam = crearCamara(est.lista);
  cam.corte(tl, 0, { x: 540, y: 960, zoom: 1 });

  // detrás de los personajes (el panel sube desde atrás de Toto)
  const detras = document.createElementNS(NS, "g");
  est.capas.personajes.appendChild(detras);
  const poner = (datos, x) => {
    const m = crearMarioneta(datos);
    est.capas.personajes.appendChild(m.el);
    Object.assign(m.pose, { escala: ESCALA, y: PIES, x });
    return m;
  };
  const toto = poner(ELENCO.toto, 270), cinco = poner(ELENCO.cinco, 540), dir = poner(ELENCO.dirigente, 810);

  const fx = crearParticulas(mundo, { semilla: 5 });
  const fxMundo = crearParticulas(est.capas.personajes, { semilla: 9 });
  const kit = crearKit(svg, { palabras: tiempos.frases, particulas: fx });
  const subs = crearSubtitulos(document.getElementById("subs"), tiempos.frases);
  const P = (txt, vez) => kit.palabra(txt, vez);

  // 1. "Toto tiene 17 años." → insignia en la cintura; los otros dos, grises para comparar
  kit.insignia({ palabra: "17", x: 270, y: 1290, numero: "17", etiqueta: "años", hasta: P("En").desde + 0.4 });
  kit.insignia({ palabra: "años", x: 540, y: 1290, numero: "29", etiqueta: "años", gris: true, hasta: P("En").desde + 0.4 });
  kit.insignia({ t: kit.fuerte("años") + 4 / 30, x: 810, y: 1290, numero: "61", etiqueta: "años", gris: true, hasta: P("En").desde + 0.4 });

  // 2. "En el torneo jugó 0 minutos." → panel que sube desde atrás de Toto
  kit.panel({ palabra: "0", x: 300, y: 690, titulo: "MINUTOS JUGADOS", numero: "0", padre: detras, hasta: P("Se").desde + 0.1 });

  // 3. "Se comió 7 partidos de suplente." → tablero de 7 casilleros, una pelota cada 5 cuadros
  kit.tablero({ palabra: "7", x: 540, y: 690, w: 900, h: 230, titulo: "PARTIDOS DE SUPLENTE", cant: 7, hasta: P("En", 2).desde + 0.1 });

  // 4. "En la final metió 3 goles." → marcador con "final"; contador 1-2-3 con "3", el 3 dorado y festejo
  kit.marcador({ palabra: "final", x: 790, y: 690, titulo: "FINAL", filas: [["BARRIO", 3, "#D8392B"], ["VISITA", 2, "#1F3A93"]], hasta: P("Es").desde + 0.1 });
  const t3 = kit.fuerte("3");
  const cont = kit.contador({ x: 320, y: 690, tam: 240, valores: [{ valor: 1, t: t3 }, { valor: 2, t: t3 + 5 / 30 }, { valor: 3, t: t3 + 10 / 30 }], hasta: P("Es").desde + 0.1 });
  fx.emitir("rayos", { t: cont.ultimo, hasta: P("Es").desde, x: 320, y: 690, radio: 300 });
  fx.emitir("flash", { t: cont.ultimo, cuadros: 1, fuerza: 0.6 });
  fx.emitir("confeti", { t: cont.ultimo, x: 320, y: 760, colores: ["#D8392B", "#F4F2EA", "#FFD21A"] });
  fx.emitir("chispa", { t: cont.ultimo + 2 / 30, x: 320, y: 690, radio: 130, n: 5 });

  // 5. "Es verdad: lo dicen los diarios." → sello DATO ✓ con golpe (sacude la escena 2 cuadros)
  kit.sello({ palabra: "verdad", x: 540, y: 690, sacudir: mundo, hasta: P("Ahora").desde + 0.1 });

  // 6. "Ahora le dicen pie de ladrillo." → golpe de zoom a Toto entero (la cara queda en y 615–850, debajo
  //    de los subtítulos); flechas sobre su pie; el ladrillo (casi del tamaño de una cabeza) entra cayendo
  //    desde la derecha por debajo de las caras y toca el pie al terminar "ladrillo". Todo en la capa de los personajes,
  //    así se acerca con la cámara.
  const abierto = { x: 540, y: 960, zoom: 1 };
  const cerca = { x: 330, y: 1185, zoom: 1.45 };
  cam.golpe(tl, P("Ahora").desde, abierto, cerca, { duracion: 0.45, giro: 3 });
  cam.corte(tl, P("¿Tiene").desde, abierto);
  const lad = P("ladrillo.");
  const enMundo = est.capas.personajes;
  kit.flechas({ palabra: "pie", x: 330, y: 1660, padre: enMundo, hasta: lad.hasta - 0.05 });
  const cayo = kit.cae({ palabra: "ladrillo.", dibujo: "ladrillo", tam: 1.55, x: 335, y: 1714, desdeX: 760, desdeY: 1150, padre: enMundo, hasta: P("¿Tiene").desde });
  fxMundo.emitir("barro", { t: cayo.t, x: 335, y: 1770, n: 16 });

  // 7. "¿Tiene que ser titular? Comentá sí o no." → cartel de LED con "titular"; SÍ y NO con sus palabras
  kit.led({ palabra: "titular?", x: 540, y: 690, lineas: [{ texto: "¡ENTRA!", color: "#FF6A3A" }, { texto: "TOTO", color: "#3EE07A" }], hasta: P("Comentá").desde + 0.1 });
  kit.botones({ palabra: "sí", si: { x: 330, y: 700 }, no: { x: 750, y: 700, palabra: "no." }, hasta: P("La").desde + 0.1 });

  // 8. "La tribuna opina:" → papelitos desde arriba y burbujas alternadas
  fx.emitir("papelitos", { t: P("tribuna").desde, x: 540, y: 520, ancho: 1000, n: 36 });
  kit.burbujas({ palabra: "opina:", lista: [
    { texto: "¡Que juegue Toto!", x: 330, y: 590, color: "#D8392B", tam: 44 },
    { texto: "¡Al banco!", x: 740, y: 690, color: "#2F6FD6", tam: 44 },
    { texto: "¡Es un crack!", x: 310, y: 790, color: "#3EA752", tam: 44 },
  ], hasta: P("Si").desde + 0.55 });

  // 9. "Si te gustó, dale like." → corazón que espera y se prende con "like"
  kit.corazon({ palabra: "like.", x: 540, y: 1250, aparece: P("Si").desde + 0.4 });

  // caras: reaccionan a lo que se dice
  toto.caras([[0, "sonrisa"], [P("0").desde, "sorpresa"], [P("suplente.").desde, "sudor"], [P("3").desde, "risa"], [P("verdad:").desde, "canchero"], [P("ladrillo.").desde, "sorpresa"], [cayo.t + 0.07, "llanto"], [P("titular?").desde, "sorpresa"], [P("opina:").desde, "sonrisa"], [P("like.").desde, "risa"]]);
  cinco.caras([[0, "normal"], [P("0").desde + 0.1, "risa"], [P("final").desde, "sorpresa"], [P("ladrillo.").desde + 0.1, "risa"], [P("Comentá").desde, "canchero"]]);
  dir.caras([[0, "canchero"], [P("7").desde + 0.1, "sudor"], [P("3").desde + 0.1, "sonrisa"], [P("verdad:").desde + 0.1, "normal"], [P("ladrillo.").desde + 0.1, "sorpresa"], [P("like.").desde + 0.1, "sonrisa"]]);
  // Toto festeja el tercer gol
  tl.to(toto.pose, { hombroDer: 130, codoDer: 70, duration: 0.2, ease: "back.out(2)" }, cont.ultimo);
  tl.to(toto.pose, { hombroDer: 14, codoDer: -12, duration: 0.3, ease: "power2.inOut" }, P("Es").desde);

  window.__kitAvisos = kit.avisos;
  alCuadro(tl, (t) => {
    est.actualizar(t);
    cam.aplicar();
    for (const m of [toto, cinco, dir]) m.actualizar(t);
    kit.actualizar(t);
    fx.actualizar(t);
    fxMundo.actualizar(t);
    subs.actualizar(t);
  }, DURACION);
}
