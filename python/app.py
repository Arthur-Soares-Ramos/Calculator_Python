import math
import os

from flask import Flask, jsonify, render_template, request

import calculos

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONT_DIR = os.path.abspath(os.path.join(BASE_DIR, '..', 'front'))

app = Flask(
    __name__,
    template_folder=FRONT_DIR,
    static_folder=FRONT_DIR,
    static_url_path='/static'
)

BINARIAS = {
    "somar": calculos.somar,
    "subtrair": calculos.subtrair,
    "multiplicar": calculos.multiplicar,
    "dividir": calculos.dividir,
    "potencia": calculos.potencia,
    "porcentagem": calculos.porcentagem,
}

# operações com um número
UNARIAS = {
    "quadrado": calculos.quadrado,
    "raiz": calculos.raiz_quadrada,
}


@app.route("/")
def index():
    return render_template("index.html")


@app.post("/api/calcular")
def calcular():
    dados = request.get_json(silent=True) or {}
    operacao = dados.get("operacao")

    try:
        a = float(dados.get("a"))
        b = float(dados.get("b")) if operacao in BINARIAS else None
    except (TypeError, ValueError):
        return jsonify(erro="Entrada inválida"), 400

    try:
        if operacao in UNARIAS:
            resultado = UNARIAS[operacao](a)
        elif operacao in BINARIAS:
            resultado = BINARIAS[operacao](a, b)
        else:
            return jsonify(erro="Operação inválida"), 400
    except ValueError as e:
        return jsonify(erro=str(e)), 400
    except OverflowError:
        return jsonify(erro="Resultado muito grande"), 400

    # potência com base negativa e expoente fracionário vira número complexo
    if isinstance(resultado, complex) or not math.isfinite(resultado):
        return jsonify(erro="Resultado inválido"), 400

    # evita 0.1 + 0.2 = 0.30000000000000004
    return jsonify(resultado=float(f"{resultado:.15g}"))


if __name__ == "__main__":
    app.run(debug=True)
