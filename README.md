# Calculadora Python + Front-end

Calculadora com visual inspirado na calculadora do Windows. Toda a parte de cálculo é feita em **Python (Flask)**. O HTML, CSS e JavaScript só cuidam da tela e enviam as contas para o Python.

# Comandos para rodar
   pip install -r requirements.txt              #instala o Flask, utilizado para integrar o Python com o Front
   python python/app.py                         #inicia o servidor python
   Abra no navegador: `http://127.0.0.1:5000`   #abra no navegador para rodar

## Funcionalidades

- Soma, subtração, multiplicação e divisão
- Potência (x elevado a y, com o expoente escolhido pela pessoa)
- Quadrado, raiz quadrada e porcentagem
- Troca de sinal (+/−), CE, C e apagar
- Uso pelo mouse ou pelo teclado
- Mensagens de erro vindas do Python (divisão por zero, raiz de número negativo etc.)

## Estrutura do projeto

Os nomes das pastas precisam ser exatamente estes:

```
calculadora_python/
├── requirements.txt    # dependências
├── README.md
├── python/
├── ├── app.py          # servidor Flask (liga o Python à página)
├── └── calculos.py     # funções de cálculo
└── front/
    ├── style.css       # visual
    ├── script.js       # interface (chama o Python)
    └── index.html      # página
```
## Como rodar no computador

1. Instale o [Python](https://www.python.org/downloads/) (3.9 ou mais novo).
2. Abra o terminal dentro da pasta `calculadora_python`.
3. Instale o Flask:
   ```
   pip install -r requirements.txt
   ```
4. Inicie o servidor:
   ```
   python app.py
   ```
5. Abra no navegador: `http://127.0.0.1:5000`

> A página **não funciona** abrindo o `index.html` com duplo clique. O servidor Python precisa estar rodando.


```
__pycache__/
venv/
.venv/
```

## Problemas comuns

| Problema | Solução |
|---|---|
| O CSS ou o JS não carrega | Confira se `style.css` e `script.js` estão dentro da pasta `front`, e se você acessou por `http://127.0.0.1:5000` |
| `ModuleNotFoundError: flask` | Rode `pip install -r requirements.txt` |
| Página com estilo antigo | Aperte `Ctrl + F5` |
| "Servidor Python indisponível" no display | O `python python/app.py` não está rodando ou foi fechado |
