"""Convierte subtitulos .vtt automaticos de YouTube en un guion limpio con tiempos.
Uso: python vtt_a_texto.py carpeta_con_vtt carpeta_salida
"""
import re, sys, pathlib, json

def parse(path):
    words = []  # (t, palabra)
    cue_start = 0.0
    for line in path.read_text(encoding="utf-8").splitlines():
        m = re.match(r"(\d\d):(\d\d):(\d\d\.\d+) --> ", line)
        if m:
            cue_start = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])
            continue
        if "<c>" not in line:
            continue
        # primera palabra sin marca + resto con <hh:mm:ss.mmm><c> palabra</c>
        first = re.match(r"^([^<]+)<", line)
        if first and first[1].strip():
            words.append((cue_start, first[1].strip()))
        for ts, w in re.findall(r"<(\d\d:\d\d:\d\d\.\d+)><c>([^<]*)</c>", line):
            h, mi, s = ts.split(":")
            words.append((int(h) * 3600 + int(mi) * 60 + float(s), w.strip()))
    return words

def main(src, dst):
    src, dst = pathlib.Path(src), pathlib.Path(dst)
    dst.mkdir(parents=True, exist_ok=True)
    resumen = []
    for vtt in sorted(src.glob("*.vtt")):
        words = parse(vtt)
        if not words:
            continue
        vid = vtt.name.split(".")[0]
        out, cur, t0 = [], [], words[0][0]
        for t, w in words:
            if not cur:
                t0 = t
            cur.append(w)
            if re.search(r"[.?!]$", w) or len(cur) >= 14:
                out.append(f"[{t0:05.1f}] " + " ".join(cur))
                cur = []
        if cur:
            out.append(f"[{t0:05.1f}] " + " ".join(cur))
        dur = words[-1][0] - words[0][0]
        n = len(words)
        (dst / f"{vid}.txt").write_text(
            f"# {vid}\n# palabras: {n} · de {words[0][0]:.1f}s a {words[-1][0]:.1f}s · {n/dur:.2f} palabras/seg\n\n" + "\n".join(out) + "\n",
            encoding="utf-8")
        resumen.append({"id": vid, "palabras": n, "primera_palabra_seg": round(words[0][0], 2), "ultima_palabra_seg": round(words[-1][0], 2), "palabras_por_seg": round(n / dur, 2)})
    (dst / "_resumen.json").write_text(json.dumps(resumen, indent=1), encoding="utf-8")
    for r in resumen:
        print(r)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
