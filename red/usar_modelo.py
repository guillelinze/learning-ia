"""Charla con el modelo entrenado en Learning IA. Solo necesita Python 3, sin instalar nada.

Uso:
    python usar_modelo.py              (abre un chat; escribe "salir" para terminar)
    python usar_modelo.py "el gato"    (continúa ese comienzo cinco veces)

Pon este archivo en la misma carpeta que learning_ia_modelo.json.
"""
import json
import math
import random
import re
import sys
import unicodedata
from pathlib import Path

m = json.loads((Path(__file__).parent / "learning_ia_modelo.json").read_text(encoding="utf-8"))
if m.get("formato") != "learning-ia-1":
    sys.exit("Este modelo es de una versión anterior de Learning IA. Descarga una copia nueva desde la página.")
palabras = m["palabras"]
indice = {p: i for i, p in enumerate(palabras)}
D, T = m["config"]["D"], m["config"]["T"]
FIN, RESPUESTA, DESCONOCIDA = 0, 1, 2
MAYUS = m.get("mayus", {})
UNIDADES = ("cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince "
            "dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro "
            "veinticinco veintiseis veintisiete veintiocho veintinueve").split()
DECENAS = "treinta cuarenta cincuenta sesenta setenta ochenta noventa".split()


def numero(n):
    if n < 30:
        return UNIDADES[n]
    if n == 100:
        return "cien"
    if n > 100:
        return str(n)
    return DECENAS[n // 10 - 3] + (" y " + UNIDADES[n % 10] if n % 10 else "")


def matriz(nombre):
    datos, columnas = m["pesos"][nombre], m["formas"][nombre][1]
    return [datos[i:i + columnas] for i in range(0, len(datos), columnas)]


def girar(M):
    return [list(c) for c in zip(*M)]


E, P = matriz("E"), matriz("P")
Q, K, A, W1, W2, U = (girar(matriz(n)) for n in ("Q", "K", "A", "W1", "W2", "U"))
b1, b2 = m["pesos"]["b1"], m["pesos"]["b2"]


def por(v, M):
    return [sum(map(float.__mul__, v, columna)) for columna in M]


def suma(a, b):
    return [x + y for x, y in zip(a, b)]


def softmax(v):
    tope = max(v)
    e = [math.exp(x - tope) for x in v]
    total = sum(e)
    return [x / total for x in e]


E, P, Q, K, A, W1, W2, U = ([[float(x) for x in f] for f in M] for M in (E, P, Q, K, A, W1, W2, U))


def siguiente(frase):
    """Probabilidad de cada palabra del vocabulario como continuación."""
    x = [suma(E[t], P[i]) for i, t in enumerate(frase)]
    q = por(x[-1], Q)
    atencion = softmax([sum(map(float.__mul__, q, por(v, K))) / math.sqrt(D) for v in x])
    h = x[-1]
    for peso, v in zip(atencion, x):
        h = suma(h, [peso * c for c in por(v, A)])
    oculta = [max(0.0, c) for c in suma(por(h, W1), b1)]
    h = suma(h, por(oculta, W2))
    return softmax(suma(por(h, U), b2))


def escribe(frase, creatividad, tope=T):
    frase = list(frase)
    while len(frase) < tope:
        p = siguiente(frase)
        elegida = random.choices(range(len(p)), [x ** (1 / creatividad) for x in p])[0]
        if elegida == FIN:
            break
        frase.append(elegida)
    return frase


def sin_acentos(s):
    s = unicodedata.normalize("NFD", s.lower().replace("ñ", "\x01"))
    s = "".join(c for c in s if not unicodedata.combining(c)).replace("\x01", "ñ")
    return re.sub(r"[^a-z0-9ñ ]", " ", s).split()


def contesta(texto):
    texto = re.sub(r"(\d)\s*[x*×]\s*(?=\d)", r"\1 por ", texto, flags=re.I).replace("+", " más ")
    texto = re.sub(r"(\d)\s*-\s*(?=\d)", r"\1 menos ", texto)
    texto = re.sub(r"(?<!\w)\d+(?!\w)", lambda d: f" {numero(int(d[0]))} ", texto)
    pregunta = [indice.get(p, DESCONOCIDA) for p in sin_acentos(texto)[:12]]
    if not pregunta:
        return "Escríbeme con palabras, por favor."
    salida = escribe(pregunta + [RESPUESTA], 0.4)[len(pregunta) + 1:]
    s = " ".join(MAYUS.get(palabras[i], palabras[i]) for i in salida).replace(" ;", ".")
    s = re.sub(r" ([,:?!])", r"\1", s)
    s = re.sub(r"([¿¡]) ", r"\1", s)
    s = re.sub(r"(^|[.?!] )([¿¡]?)(\w)", lambda g: g[1] + g[2] + g[3].upper(), s)
    return s if s.endswith(("?", "!")) else s + "."


if __name__ == "__main__":
    if len(sys.argv) > 1:
        inicio = sys.argv[1].lower().split()
        raras = [p for p in inicio if p not in indice]
        if raras or not inicio:
            sys.exit("No conozco: " + (", ".join(raras) or "(vacío)"))
        for _ in range(5):
            print(" ".join(palabras[i] for i in escribe([indice[p] for p in inicio], 0.9, 9)))
        sys.exit()
    print('Learning IA: Hola. Escribe "salir" para terminar.')
    while True:
        try:
            texto = input("Tú: ").strip()
        except (EOFError, KeyboardInterrupt):
            break
        if texto.lower() == "salir":
            break
        if texto:
            print("Learning IA:", contesta(texto))
