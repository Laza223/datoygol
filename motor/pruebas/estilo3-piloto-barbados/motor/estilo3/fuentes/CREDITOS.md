# Tipografías del estilo 3

Regla 8 de `CLAUDE.md`: solo con licencia que permita videos monetizados, anotando de dónde sale cada una y con permiso de Lazar antes de bajarla.

| Tipografía | Archivos | Para qué | Licencia | De dónde | Permiso |
|---|---|---|---|---|---|
| **Baloo 2** (Ek Type) | `Baloo2-ExtraBold.woff2` (peso 800), `Baloo2-Bold.woff2` (peso 700) | Subtítulos del estilo 3 (800) y textos chicos de los gráficos (700) | SIL Open Font License 1.1 (`OFL.txt`): uso comercial libre, incluido en videos | Repositorio oficial de Google Fonts: `github.com/google/fonts/tree/main/ofl/baloo2` (archivo variable `Baloo2[wght].ttf`), bajado el 2026-12-20 | Lazar, 2026-12-20 ("Sí, obvio") |
| **Montserrat** | embebida en `herramientas/exportar-fuentes.css` | Letras del estilo 2 (archivado) | SIL Open Font License 1.1 | Ya estaba en el motor | — |

- Los `.woff2` son cortes fijos (800 y 700) del archivo variable, hechos con `fontTools`. Tienen la ñ, los acentos y los signos de apertura (¿ ¡).
- Se eligió Baloo 2 contra Fredoka (también OFL) porque es la más parecida a la letra de los subtítulos de la referencia: la "a" de dos pisos, la "M" y el grosor. **Lazar la eligió mirando las dos lado a lado (2026-12-21).** Fredoka se probó en los pilotos del 2026-12-20 y se descartó; ya no está en el motor.
- También salen en Baloo 2 (700) los números de las camisetas y los carteles. Montserrat nunca estuvo instalada en el estilo 3.
- En HyperFrames, una tipografía que no es de las que trae tiene que ir con `@font-face` apuntando al `.woff2` copiado adentro de la carpeta del video; si no, el render usa otra letra sin avisar.
