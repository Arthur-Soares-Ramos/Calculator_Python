
(function () {
  const SYM = { "+": "+", "-": "−", "*": "×", "/": "÷", "^": "^" };
  const OPERACAO = { "+": "somar", "-": "subtrair", "*": "multiplicar", "/": "dividir", "^": "potencia" };

  let cur = "0", prev = null, op = null, fresh = false, err = false, expr = "";
  const elV = document.getElementById("value");
  const elE = document.getElementById("expr");

  async function calc(operacao, a, b) {
    try {
      const r = await fetch("/api/calcular", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operacao, a, b })
      });
      return await r.json();
    } catch (e) {
      return { erro: "Servidor Python indisponível" };
    }
  }

  let fila = Promise.resolve();
  const run = (fn) => { fila = fila.then(fn).catch(() => {}); };

  // ---------- exibição ----------
  function fmt(n) {
    n = parseFloat(n);
    return isFinite(n) ? n.toLocaleString("pt-BR", { maximumFractionDigits: 12 }) : "0";
  }
  function fmtCur() {
    if (err) return cur;
    const neg = cur[0] === "-", s = neg ? cur.slice(1) : cur;
    const parts = s.split(".");
    let out = parseFloat(parts[0]).toLocaleString("pt-BR", { maximumFractionDigits: 0 });
    if (parts.length > 1) out += "," + parts[1];
    return (neg ? "-" : "") + out;
  }
  function render() {
    const t = fmtCur();
    elV.textContent = t;
    let size = t.length > 22 ? 22 : t.length > 16 ? 28 : t.length > 12 ? 36 : t.length > 8 ? 44 : 52;
    if (err) size = 20;
    elV.style.fontSize = size + "px";
    elE.textContent = expr;
  }
  function fail(msg) { err = true; cur = msg; prev = null; op = null; expr = ""; render(); }
  function resetErr() { if (err) { err = false; cur = "0"; fresh = false; expr = ""; } }
  function setResult(resp) {
    if (resp.erro) { fail(resp.erro); return false; }
    cur = String(resp.resultado);
    return true;
  }

  function digit(d) {
    resetErr();
    if (fresh) { cur = d; fresh = false; }
    else if (cur === "0") cur = d;
    else if (cur.replace(/[-.]/g, "").length < 16) cur += d;
    render();
  }
  function dot() {
    resetErr();
    if (fresh) { cur = "0."; fresh = false; }
    else if (cur.indexOf(".") === -1) cur += ".";
    render();
  }
  function back() {
    if (err) { resetErr(); return render(); }
    if (fresh) return;
    cur = cur.length > 1 && !(cur.length === 2 && cur[0] === "-") ? cur.slice(0, -1) : "0";
    render();
  }
  function ce() { err = false; cur = "0"; fresh = false; render(); }
  function clearAll() { err = false; cur = "0"; prev = null; op = null; fresh = false; expr = ""; render(); }

  // ---------- operações (cálculo feito no Python) ----------
  async function operator(o) {
    resetErr();
    if (op && !fresh) {
      if (!setResult(await calc(OPERACAO[op], prev, parseFloat(cur)))) return;
    }
    prev = parseFloat(cur); op = o; fresh = true;
    expr = fmt(prev) + " " + SYM[o];
    render();
  }
  async function equals() {
    if (err) return;
    if (!op) { expr = fmt(cur) + " ="; fresh = true; render(); return; }
    const a = prev, b = parseFloat(cur), o = op;
    const texto = fmt(a) + " " + SYM[o] + " " + fmt(b) + " =";
    if (!setResult(await calc(OPERACAO[o], a, b))) return;
    prev = null; op = null; fresh = true; expr = texto; render();
  }
  async function unary(tipo) {
    resetErr();
    const x = parseFloat(cur);
    const label = tipo === "quadrado" ? "sqr(" + fmt(x) + ")" : "√(" + fmt(x) + ")";
    if (setResult(await calc(tipo, x))) { fresh = true; expr = label; render(); }
  }
  async function percent() {
    resetErr();
    const x = parseFloat(cur);
    const base = op ? prev : 0;
    if (!setResult(await calc("porcentagem", base, x))) return;
    fresh = true;
    expr = (op ? fmt(prev) + " " + SYM[op] + " " : "") + fmt(cur);
    render();
  }
  async function neg() {
    resetErr();
    if (cur === "0") return;
    if (setResult(await calc("multiplicar", parseFloat(cur), -1))) render();
  }

  const acoes = {
    percent, ce, c: clearAll, back, neg, dot, eq: equals,
    square: () => unary("quadrado"),
    sqrt: () => unary("raiz")
  };

  document.querySelector(".calc").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (b.dataset.d) run(() => digit(b.dataset.d));
    else if (b.dataset.op) run(() => operator(b.dataset.op));
    else if (b.dataset.act) run(acoes[b.dataset.act]);
  });

  document.addEventListener("keydown", (e) => {
    const k = e.key;
    if (/^[0-9]$/.test(k)) run(() => digit(k));
    else if (k === "," || k === ".") run(dot);
    else if ("+-*/^".includes(k)) run(() => operator(k));
    else if (k === "x" || k === "X") run(() => operator("*"));
    else if (k === "Enter" || k === "=") { e.preventDefault(); run(equals); }
    else if (k === "Backspace") run(back);
    else if (k === "Escape") run(clearAll);
    else if (k === "Delete") run(ce);
    else if (k === "%") run(percent);
  });

  render();
})();
