(function(){var n=document.createElement("script");n.type="application/json";n.id="interact-data";n.textContent="{\"v\":1,\"map\":{\"c1s2-02\":[{\"beat\":0,\"t\":\"param\",\"title\":\"拖 Q 和 W，看 ΔU 什么时候过零\",\"hint\":\"本课程约定 ΔU = Q + W：吸热 Q > 0，环境对系统作功 W > 0。先把 W 定住，再拉横轴上的 Q——过零那一点就是 Q = −W。\",\"x\":{\"id\":\"Q\",\"label\":\"热量 Q（吸热为正）\",\"min\":-100,\"max\":100,\"step\":1,\"def\":-15,\"unit\":\"kJ\"},\"sliders\":[{\"id\":\"W\",\"label\":\"功 W（环境对系统作功为正）\",\"min\":-100,\"max\":100,\"step\":1,\"def\":20,\"unit\":\"kJ\"}],\"series\":[{\"id\":\"dU\",\"label\":\"内能变化 ΔU = Q + W\",\"expr\":\"Q + W\",\"unit\":\"kJ\"}],\"marks\":[{\"expr\":\"0 - W\",\"label\":\"ΔU = 0 处\",\"unit\":\" kJ\"}],\"readout\":[{\"label\":\"此刻的 ΔU = Q + W\",\"expr\":\"Q + W\",\"unit\":\"kJ\"},{\"label\":\"要使 ΔU = 0，Q 该取\",\"expr\":\"0 - W\",\"unit\":\"kJ\"}],\"warn\":[{\"when\":\"W < 0\",\"text\":\"W < 0 表示系统对环境作功，不是环境对系统作功。这一步的方向最容易写反：系统对外作功 40 kJ，要记 W = −40，不是 +40。\"},{\"when\":\"Q*W < 0\",\"text\":\"Q 与 W 异号：一个在吸热、一个在放功，两者互相抵消，别只看其中一个就下「内能变大」的结论。\"}],\"quiz\":[{\"q\":\"取 W = +20 kJ、Q = −15 kJ，ΔU 是多少 kJ？\",\"a\":\"5\",\"tol\":0.5},{\"q\":\"保持 W = +20 kJ，要使 ΔU = 0，Q 应取多少 kJ？\",\"a\":\"-20\",\"tol\":0.5}]}],\"c1s3-02\":[{\"beat\":0,\"t\":\"param\",\"title\":\"拖三个滑块，看 ΔG 什么时候翻符号\",\"hint\":\"先定 ΔH 与 ΔS 的符号，再用 T 去撞 T转。注意 ΔH 的单位是 kJ，代入时要先乘 1000。\",\"x\":{\"id\":\"T\",\"label\":\"温度 T\",\"min\":200,\"max\":900,\"step\":10,\"def\":298,\"unit\":\"K\"},\"sliders\":[{\"id\":\"dh\",\"label\":\"ΔH\",\"min\":-100,\"max\":100,\"step\":1,\"def\":50,\"unit\":\"kJ·mol⁻¹\"},{\"id\":\"ds\",\"label\":\"ΔS\",\"min\":-300,\"max\":300,\"step\":5,\"def\":100,\"unit\":\"J·mol⁻¹·K⁻¹\"}],\"series\":[{\"id\":\"g\",\"label\":\"ΔG\",\"expr\":\"dh*1000 - x*ds\",\"unit\":\"J·mol⁻¹\"}],\"marks\":[{\"expr\":\"dh*1000/ds\",\"label\":\"T转\",\"unit\":\" K\"}],\"readout\":[{\"label\":\"此刻 ΔG\",\"expr\":\"dh*1000 - x*ds\",\"unit\":\"J·mol⁻¹\"},{\"label\":\"T转 = ΔH/ΔS\",\"expr\":\"dh*1000/ds\",\"unit\":\"K\"}],\"warn\":[{\"when\":\"ds == 0\",\"text\":\"ΔS = 0：ΔG 与温度无关，不存在转变温度，别去算 ΔH/ΔS。\"},{\"when\":\"dh*1000/ds < 0\",\"text\":\"T转 < 0：这个组合在正温区方向不变，算出来的负温度没有物理意义。\"},{\"when\":\"dh > 0 && ds < 0\",\"text\":\"ΔH>0 且 ΔS<0：任何温度都不自发，曲线整体在 ΔG=0 之上。\"}],\"quiz\":[{\"q\":\"取 ΔH = +50 kJ·mol⁻¹、ΔS = +100 J·mol⁻¹·K⁻¹，T转 等于多少 K？（直接填数字）\",\"a\":\"500\",\"tol\":2},{\"q\":\"同一组参数，T = 400 K 时 ΔG 的符号是？（填 + 或 −）\",\"a\":\"+\"}]}]}}";document.body.appendChild(n);})();
(function (global) {
"use strict";
var FUNCS = {
abs: Math.abs, sqrt: Math.sqrt, round: Math.round,
floor: Math.floor, ceil: Math.ceil, exp: Math.exp, ln: Math.log
};
function tok(src) {
var i = 0, n = src.length, out = [], c, buf, two;
while (i < n) {
c = src.charAt(i);
if (c === " " || c === "\t" || c === "\n" || c === "\r") { i++; continue; }
if ((c >= "0" && c <= "9") || c === ".") {
buf = "";
while (i < n && ((src.charAt(i) >= "0" && src.charAt(i) <= "9") || src.charAt(i) === ".")) {
buf += src.charAt(i); i++;
}
out.push({ t: "num", v: parseFloat(buf) });
continue;
}
if (/[A-Za-z_]/.test(c)) {
buf = "";
while (i < n && /[A-Za-z0-9_]/.test(src.charAt(i))) { buf += src.charAt(i); i++; }
out.push({ t: "id", v: buf });
continue;
}
two = src.substr(i, 2);
if (two === "==" || two === "!=" || two === "<=" || two === ">=" || two === "&&" || two === "||") {
out.push({ t: "op", v: two }); i += 2; continue;
}
if ("+-*/^<>()".indexOf(c) >= 0) { out.push({ t: "op", v: c }); i++; continue; }
throw new Error("表达式里有不认识的字符：" + c + "（位置 " + i + "）");
}
return out;
}
function precOf(op) {
if (op === "||") return 1;
if (op === "&&") return 2;
if (op === "==" || op === "!=") return 3;
if (op === "<" || op === "<=" || op === ">" || op === ">=") return 4;
if (op === "+" || op === "-") return 5;
if (op === "*" || op === "/") return 6;
if (op === "^") return 7;
if (op === "neg") return 8;
return 0;
}
function toRPN(list) {
var out = [], ops = [], i, tk, top, expectVal = true;
for (i = 0; i < list.length; i++) {
tk = list[i];
if (tk.t === "num") { out.push(tk); expectVal = false; continue; }
if (tk.t === "id") {
if (FUNCS[tk.v] && list[i + 1] && list[i + 1].t === "op" && list[i + 1].v === "(") {
ops.push({ t: "fn", v: tk.v });
} else {
out.push({ t: "var", v: tk.v });
}
expectVal = false; continue;
}
if (tk.v === "(") { ops.push(tk); expectVal = true; continue; }
if (tk.v === ")") {
while (ops.length && ops[ops.length - 1].v !== "(") { out.push(ops.pop()); }
if (!ops.length) throw new Error("括号不配对");
ops.pop();
if (ops.length && ops[ops.length - 1].t === "fn") { out.push(ops.pop()); }
expectVal = false; continue;
}
if ((tk.v === "-" || tk.v === "+") && expectVal) {
if (tk.v === "-") { ops.push({ t: "op", v: "neg" }); }
continue;
}
while (ops.length) {
top = ops[ops.length - 1];
if (top.t === "fn") break;
if (top.v === "(") break;
if (precOf(top.v) > precOf(tk.v) || (precOf(top.v) === precOf(tk.v) && tk.v !== "^")) {
out.push(ops.pop());
} else { break; }
}
ops.push(tk);
expectVal = true;
}
while (ops.length) {
top = ops.pop();
if (top.v === "(") throw new Error("括号不配对");
out.push(top);
}
return out;
}
function evalRPN(rpn, vars) {
var st = [], i, it, b, a, f;
for (i = 0; i < rpn.length; i++) {
it = rpn[i];
if (it.t === "num") { st.push(it.v); continue; }
if (it.t === "var") {
if (vars && Object.prototype.hasOwnProperty.call(vars, it.v)) { st.push(Number(vars[it.v])); }
else { throw new Error("表达式里有未知量：" + it.v); }
continue;
}
if (it.t === "fn") {
a = st.pop(); f = FUNCS[it.v];
st.push(f(Number(a)));
continue;
}
if (it.v === "neg") { st.push(-Number(st.pop())); continue; }
b = st.pop(); a = st.pop();
switch (it.v) {
case "+": st.push(Number(a) + Number(b)); break;
case "-": st.push(Number(a) - Number(b)); break;
case "*": st.push(Number(a) * Number(b)); break;
case "/": st.push(Number(a) / Number(b)); break;
case "^": st.push(Math.pow(Number(a), Number(b))); break;
case "<": st.push(Number(a) < Number(b) ? 1 : 0); break;
case "<=": st.push(Number(a) <= Number(b) ? 1 : 0); break;
case ">": st.push(Number(a) > Number(b) ? 1 : 0); break;
case ">=": st.push(Number(a) >= Number(b) ? 1 : 0); break;
case "==": st.push(Number(a) === Number(b) ? 1 : 0); break;
case "!=": st.push(Number(a) !== Number(b) ? 1 : 0); break;
case "&&": st.push((Number(a) && Number(b)) ? 1 : 0); break;
case "||": st.push((Number(a) || Number(b)) ? 1 : 0); break;
default: throw new Error("不认识的运算符：" + it.v);
}
}
if (st.length !== 1) throw new Error("表达式结构不完整");
return st[0];
}
var compileCache = {};
function compile(src) {
if (compileCache[src]) return compileCache[src];
var rpn = toRPN(tok(String(src)));
var fn = function (vars) { return evalRPN(rpn, vars); };
compileCache[src] = fn;
return fn;
}
function el(t, cls) {
var e = document.createElement(t);
if (cls) e.className = cls;
return e;
}
function txt(t, cls, s) {
var e = el(t, cls);
e.appendChild(document.createTextNode(String(s)));
return e;
}
function fmt(v, digits) {
if (typeof v !== "number" || !isFinite(v)) return "—";
var d = (typeof digits === "number") ? digits : (Math.abs(v) >= 1000 ? 0 : (Math.abs(v) >= 10 ? 1 : 2));
var s = v.toFixed(d);
if (s.indexOf(".") >= 0) { s = s.replace(/0+$/, "").replace(/\.$/, ""); }
return s;
}
function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function palette(host) {
var cs = null, k;
try { cs = global.getComputedStyle(host); } catch (e) { cs = null; }
function g(name, dft) {
if (!cs) return dft;
var v = cs.getPropertyValue(name);
v = (v || "").replace(/^\s+|\s+$/g, "");
return v || dft;
}
return {
card: g("--card", "#FFFDF8"), ink: g("--ink", "#2B2B2B"), ink2: g("--ink2", "#5A554C"),
line: g("--line", "#DDD8CC"), line2: g("--line2", "#C9C3B4"),
accent: g("--accent", "#33604F"), warn: g("--warn", "#A9762F"),
chip: g("--chip", "#EFEAE0")
};
}
function mountWarn(spec, host) {
var wrap = el("div", "ix-warn-wrap");
host.appendChild(wrap);
function refresh(vars) {
wrap.innerHTML = "";
(spec.warn || []).forEach(function (wn) {
var hit = 1;
if (wn.when) {
try { hit = compile(wn.when)(vars); } catch (e) { hit = 0; }
}
if (hit) { wrap.appendChild(txt("div", "ix-warn", "⚠ " + wn.text)); }
});
}
refresh({});
return { refresh: refresh };
}
function mountQuiz(spec, host) {
var wrap = el("div", "ix-quiz-wrap");
host.appendChild(wrap);
(spec.quiz || []).forEach(function (qz) {
var card = el("div", "ix-q");
card.appendChild(txt("div", "ix-q-t", "练一下：" + qz.q));
var row = el("div", "ix-q-row");
var inp = el("input", "ix-input");
inp.type = "text";
inp.setAttribute("placeholder", "填答案");
var btn = txt("button", "ix-btn ix-btn-go", "判定");
btn.type = "button";
var res = el("span", "ix-q-r");
row.appendChild(inp); row.appendChild(btn); row.appendChild(res);
card.appendChild(row);
wrap.appendChild(card);
btn.addEventListener("click", function () {
var got = String(inp.value).replace(/\s|，|,/g, "");
var want = String(qz.a).replace(/\s/g, "");
var ok;
if (typeof qz.tol === "number") {
ok = Math.abs(parseFloat(got) - parseFloat(want)) <= qz.tol;
} else {
ok = got === want || got.replace(/－|−/g, "-") === want.replace(/－|−/g, "-");
}
res.textContent = ok ? "✓ 对" : "✗ 不对。先看图上那个点在哪一侧，再回读一遍公式的代入值。";
res.className = "ix-q-r " + (ok ? "is-ok" : "is-no");
card.setAttribute("data-done", ok ? "1" : "0");
});
});
}
function renderParam(spec, host) {
var box = el("div", "ix ix-param");
var vars = {};
var xs = spec.x || { id: "x", min: 0, max: 10, step: 0.1, def: 1, unit: "" };
var sliders = spec.sliders || [];
var i, s;
vars.x = (typeof xs.def === "number") ? xs.def : xs.min;
if (xs.id && xs.id !== "x") { vars[xs.id] = vars.x; }
var readWrap = el("div", "ix-read");
var readCells = [];
(spec.readout || []).forEach(function (r) {
var c = el("div", "ix-cell");
c.appendChild(txt("span", "ix-cell-l", r.label));
var v = txt("b", "ix-cell-v", "—");
c.appendChild(v);
if (r.unit) c.appendChild(txt("span", "ix-cell-u", r.unit));
readWrap.appendChild(c);
readCells.push({ spec: r, node: v });
});
if (readCells.length) box.appendChild(readWrap);
var cv = el("canvas", "ix-canvas");
box.appendChild(cv);
var ctrl = el("div", "ix-ctrl");
function addSlider(cfg, isX) {
var key = isX ? "x" : cfg.id;
if (vars[key] === undefined) { vars[key] = cfg.def; }
var cur = vars[key];
var row = el("div", "ix-row");
var head = el("div", "ix-row-h");
head.appendChild(txt("span", "ix-lb", cfg.label));
var val = txt("b", "ix-vv", fmt(cur) + (cfg.unit ? " " + cfg.unit : ""));
head.appendChild(val);
row.appendChild(head);
var r = el("input", "ix-range");
r.type = "range";
r.min = String(cfg.min); r.max = String(cfg.max); r.step = String(cfg.step);
r.value = String(cur);
r.setAttribute("aria-label", cfg.label);
r.addEventListener("input", function () {
var v = parseFloat(r.value);
vars[key] = v;
if (isX && xs.id && xs.id !== "x") { vars[xs.id] = v; }
val.textContent = fmt(v) + (cfg.unit ? " " + cfg.unit : "");
paint();
});
row.appendChild(r);
ctrl.appendChild(row);
return r;
}
sliders.forEach(function (cfg) { addSlider(cfg, false); });
addSlider(xs, true);
var bar = el("div", "ix-bar");
var btnR = txt("button", "ix-btn", "重置");
btnR.type = "button";
bar.appendChild(btnR);
ctrl.appendChild(bar);
box.appendChild(ctrl);
var warnInst = mountWarn(spec, box);
mountQuiz(spec, box);
var dpr = global.devicePixelRatio || 1;
var H = 230;
function sizeCanvas() {
var w = cv.parentNode.clientWidth || 520;
cv.width = Math.round(w * dpr);
cv.height = Math.round(H * dpr);
cv.style.width = w + "px";
cv.style.height = H + "px";
return w;
}
function seriesPoints(w) {
var padL = 52, padR = 16, padT = 14, padB = 30;
var plotW = Math.max(40, w - padL - padR);
var plotH = H - padT - padB;
var f = (spec.series || [])[0];
if (!f) return null;
var fn = compile(f.expr);
var N = 96, pts = [], k, xv, yv;
var keep = vars.x;
var keepId = (xs.id && xs.id !== "x") ? vars[xs.id] : null;
for (k = 0; k <= N; k++) {
xv = xs.min + (xs.max - xs.min) * k / N;
vars.x = xv;
if (xs.id && xs.id !== "x") { vars[xs.id] = xv; }
try { yv = fn(vars); } catch (e) { yv = NaN; }
pts.push({ x: xv, y: yv });
}
vars.x = keep;
if (keepId !== null) { vars[xs.id] = keepId; }
return { pts: pts, padL: padL, padR: padR, padT: padT, padB: padB, plotW: plotW, plotH: plotH, f: f };
}
function paint() {
var curX = vars.x;
var curId = (xs.id && xs.id !== "x") ? vars[xs.id] : null;
var pal = palette(box);
var w = sizeCanvas();
var ctx = cv.getContext("2d");
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.clearRect(0, 0, w, H);
var sp = seriesPoints(w);
vars.x = curX;
if (curId !== null) { vars[xs.id] = curId; }
if (!sp) return;
var lo = Infinity, hi = -Infinity, k, v;
for (k = 0; k < sp.pts.length; k++) {
v = sp.pts[k].y;
if (!isFinite(v)) continue;
if (v < lo) lo = v;
if (v > hi) hi = v;
}
if (!isFinite(lo) || !isFinite(hi)) { lo = -1; hi = 1; }
lo = Math.min(lo, 0); hi = Math.max(hi, 0);
if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
var padY = (hi - lo) * 0.08; lo -= padY; hi += padY;
function X(xv) { return sp.padL + (xv - xs.min) / (xs.max - xs.min) * sp.plotW; }
function Y(yv) { return sp.padT + (hi - yv) / (hi - lo) * sp.plotH; }
ctx.font = "11px -apple-system, 'Segoe UI', 'Microsoft YaHei', sans-serif";
ctx.textAlign = "right"; ctx.textBaseline = "middle";
var span = hi - lo, rawStep = span / 4;
var mag = Math.pow(10, Math.floor(Math.log(rawStep) / Math.LN10));
var norm = rawStep / mag;
var step = (norm < 1.5 ? 1 : (norm < 3 ? 2 : (norm < 7 ? 5 : 10))) * mag;
var first = Math.ceil(lo / step) * step, yv2;
for (yv2 = first; yv2 <= hi + step * 0.001; yv2 += step) {
if (Math.abs(yv2) < step * 0.001) { continue; }
ctx.beginPath();
ctx.strokeStyle = pal.line;
ctx.lineWidth = 1;
ctx.moveTo(sp.padL, Y(yv2)); ctx.lineTo(sp.padL + sp.plotW, Y(yv2));
ctx.stroke();
ctx.fillStyle = pal.ink2;
ctx.fillText(fmt(yv2), sp.padL - 8, Y(yv2));
}
if (lo < 0 && hi > 0) {
ctx.beginPath();
ctx.strokeStyle = pal.ink2;
ctx.lineWidth = 1.6;
ctx.moveTo(sp.padL, Y(0)); ctx.lineTo(sp.padL + sp.plotW, Y(0));
ctx.stroke();
ctx.fillStyle = pal.ink2;
ctx.fillText("0", sp.padL - 8, Y(0));
ctx.textAlign = "right";
ctx.fillStyle = pal.ink2;
ctx.fillText(spec.zeroLabel || "ΔG = 0", sp.padL + sp.plotW - 4, Y(0) - 9);
}
ctx.textAlign = "right"; ctx.textBaseline = "top";
ctx.fillStyle = pal.accent;
ctx.fillText(sp.f.label + (sp.f.unit ? "（" + sp.f.unit + "）" : ""), sp.padL + sp.plotW - 6, sp.padT + 2);
ctx.beginPath();
ctx.strokeStyle = pal.accent;
ctx.lineWidth = 2.2;
var started = false;
for (k = 0; k < sp.pts.length; k++) {
v = sp.pts[k].y;
if (!isFinite(v)) { started = false; continue; }
if (!started) { ctx.moveTo(X(sp.pts[k].x), Y(v)); started = true; }
else { ctx.lineTo(X(sp.pts[k].x), Y(v)); }
}
ctx.stroke();
(spec.marks || []).forEach(function (m, mi) {
var mv;
try { mv = compile(m.expr)(vars); } catch (e) { mv = NaN; }
if (!isFinite(mv) || mv < xs.min || mv > xs.max) return;
var px = X(mv);
ctx.save();
ctx.setLineDash([4, 4]);
ctx.beginPath();
ctx.strokeStyle = pal.warn;
ctx.lineWidth = 1.6;
ctx.moveTo(px, sp.padT); ctx.lineTo(px, sp.padT + sp.plotH);
ctx.stroke();
ctx.restore();
var lab = m.label + " " + fmt(mv) + (m.unit ? m.unit : "");
var lx = clamp(px, sp.padL + 38, sp.padL + sp.plotW - 38);
var ly = sp.padT + sp.plotH - 26 - mi * 21;
ctx.textAlign = "center"; ctx.textBaseline = "middle";
var tw = ctx.measureText(lab).width;
ctx.fillStyle = pal.card;
ctx.fillRect(lx - tw / 2 - 5, ly - 9, tw + 10, 18);
ctx.strokeStyle = pal.line;
ctx.lineWidth = 1;
ctx.strokeRect(lx - tw / 2 - 5, ly - 9, tw + 10, 18);
ctx.fillStyle = pal.warn;
ctx.fillText(lab, lx, ly);
});
var curY;
try { curY = compile(sp.f.expr)(vars); } catch (e) { curY = NaN; }
if (isFinite(curY)) {
var cx = X(curX), cy = Y(curY);
ctx.beginPath();
ctx.strokeStyle = "rgba(51,96,79,.28)";
ctx.lineWidth = 1;
ctx.moveTo(cx, sp.padT); ctx.lineTo(cx, sp.padT + sp.plotH);
ctx.stroke();
ctx.beginPath();
ctx.fillStyle = curY < 0 ? pal.accent : pal.warn;
ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = pal.card;
ctx.beginPath(); ctx.arc(cx, cy, 1.6, 0, Math.PI * 2); ctx.fill();
}
ctx.fillStyle = pal.ink2;
ctx.textBaseline = "top";
ctx.textAlign = "left";
ctx.fillText(String(xs.min), sp.padL, sp.padT + sp.plotH + 8);
ctx.textAlign = "right";
ctx.fillText(String(xs.max), sp.padL + sp.plotW, sp.padT + sp.plotH + 8);
ctx.textAlign = "center";
ctx.fillText(xs.label + (xs.unit ? "（" + xs.unit + "）" : ""), sp.padL + sp.plotW / 2, sp.padT + sp.plotH + 8);
for (k = 0; k < readCells.length; k++) {
var rc = readCells[k], rv;
try { rv = compile(rc.spec.expr)(vars); } catch (e) { rv = NaN; }
rc.node.textContent = fmt(rv);
if (isFinite(rv)) {
rc.node.className = "ix-cell-v " + (rv < 0 ? "is-neg" : (rv > 0 ? "is-pos" : "is-zero"));
} else {
rc.node.className = "ix-cell-v";
}
}
warnInst.refresh(vars);
}
btnR.addEventListener("click", function () {
vars.x = (typeof xs.def === "number") ? xs.def : xs.min;
if (xs.id && xs.id !== "x") { vars[xs.id] = vars.x; }
var rs = ctrl.querySelectorAll("input.ix-range");
var j = 0;
sliders.forEach(function (cfg) {
vars[cfg.id] = cfg.def;
rs[j].value = String(cfg.def);
rs[j].parentNode.querySelector(".ix-vv").textContent = fmt(cfg.def) + (cfg.unit ? " " + cfg.unit : "");
j++;
});
rs[j].value = String(vars.x);
rs[j].parentNode.querySelector(".ix-vv").textContent = fmt(vars.x) + (xs.unit ? " " + xs.unit : "");
paint();
});
host.appendChild(box);
paint();
var onResize = function () { paint(); };
global.addEventListener("resize", onResize);
return {
destroy: function () {
global.removeEventListener("resize", onResize);
if (box.parentNode) box.parentNode.removeChild(box);
},
setInput: function (id, v) { vars[id] = v; paint(); },
getState: function () { return vars; }
};
}
function renderParticles(spec, host) {
var box = el("div", "ix ix-particles");
var cv = el("canvas", "ix-canvas");
box.appendChild(cv);
var ctrl = el("div", "ix-ctrl");
var N = spec.n || 160;
var state = {
barrier: (typeof spec.barrier === "number") ? spec.barrier : 50,
temp: (typeof spec.temp === "number") ? spec.temp : 1,
open: false,
parts: [],
raf: 0,
running: false
};
function reset() {
state.parts = [];
var k, side;
for (k = 0; k < N; k++) {
side = k < N / 2 ? 0 : 1;
state.parts.push({
x: side === 0 ? 0.02 + Math.random() * 0.44 : 0.54 + Math.random() * 0.44,
y: 0.05 + Math.random() * 0.90,
a: Math.random() * Math.PI * 2,
side: side
});
}
}
reset();
function sliderRow(label, id, min, max, step, val, fmtFn) {
var row = el("div", "ix-row");
var head = el("div", "ix-row-h");
head.appendChild(txt("span", "ix-lb", label));
var vv = txt("b", "ix-vv", fmtFn(val));
head.appendChild(vv);
row.appendChild(head);
var r = el("input", "ix-range");
r.type = "range"; r.min = String(min); r.max = String(max); r.step = String(step); r.value = String(val);
r.setAttribute("aria-label", label);
r.id = "ixp-" + id;
r.addEventListener("input", function () {
var v = parseFloat(r.value);
if (id === "barrier") { state.barrier = v; state.open = v > 0; }
if (id === "temp") { state.temp = v; }
vv.textContent = fmtFn(v);
});
row.appendChild(r);
ctrl.appendChild(row);
return r;
}
sliderRow("挡板开口", "barrier", 0, 100, 1, state.barrier, function (v) { return v + "%"; });
sliderRow("温度", "temp", 0.3, 3, 0.1, state.temp, function (v) { return v.toFixed(1) + "×"; });
var bar = el("div", "ix-bar");
var btnPlay = txt("button", "ix-btn ix-btn-go", "▶ 播放");
btnPlay.type = "button";
var btnReset = txt("button", "ix-btn", "重置");
btnReset.type = "button";
bar.appendChild(btnPlay); bar.appendChild(btnReset);
ctrl.appendChild(bar);
box.appendChild(ctrl);
var counter = el("div", "ix-count");
box.appendChild(counter);
var warnInst = mountWarn(spec, box);
mountQuiz(spec, box);
var dpr = global.devicePixelRatio || 1;
var H = 240;
function sizeCanvas() {
var w = cv.parentNode.clientWidth || 520;
cv.width = Math.round(w * dpr);
cv.height = Math.round(H * dpr);
cv.style.width = w + "px";
cv.style.height = H + "px";
return w;
}
function paint() {
var w = sizeCanvas();
var ctx = cv.getContext("2d");
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.clearRect(0, 0, w, H);
var pal = palette(box);
ctx.fillStyle = pal.card;
ctx.strokeStyle = pal.line;
ctx.lineWidth = 1;
ctx.fillRect(8, 8, w - 16, H - 16);
ctx.strokeRect(8, 8, w - 16, H - 16);
var gap = state.barrier / 100;
var bx = w / 2;
var halfGap = (H - 16) * 0.5 * gap;
ctx.strokeStyle = pal.line2;
ctx.lineWidth = 3;
ctx.beginPath();
ctx.moveTo(bx, 8); ctx.lineTo(bx, H / 2 - halfGap);
ctx.moveTo(bx, H / 2 + halfGap); ctx.lineTo(bx, H - 8);
ctx.stroke();
var k, p, px, py;
var left = 0;
for (k = 0; k < state.parts.length; k++) {
p = state.parts[k];
px = 8 + p.x * (w - 16);
py = 8 + p.y * (H - 16);
ctx.beginPath();
ctx.fillStyle = p.side === 0 ? "#C0705A" : "#6E97BE";
ctx.arc(px, py, 2.6, 0, Math.PI * 2);
ctx.fill();
if (p.x < 0.5) left++;
}
counter.innerHTML = "";
counter.appendChild(txt("span", "ix-count-c is-l", "左室 " + left));
counter.appendChild(txt("span", "ix-count-c is-r", "右室 " + (state.parts.length - left)));
if (left > N * 0.42 && left < N * 0.58 && state.open) {
if (!counter.querySelector(".ix-count-hint")) {
counter.appendChild(txt("span", "ix-count-hint", "两边接近各半 → 浓度差消失，净迁移停止"));
}
}
warnInst.refresh({
barrier: state.barrier, temp: state.temp,
left: left, right: state.parts.length - left, n: N
});
}
function tick() {
var k, p, sp, nx, ny, halfGap, crossed;
sp = 0.0016 * state.temp;
halfGap = 0.5 * (state.barrier / 100);
for (k = 0; k < state.parts.length; k++) {
p = state.parts[k];
p.a += (Math.random() - 0.5) * 0.6 * state.temp;
nx = p.x + Math.cos(p.a) * sp * 15;
ny = p.y + Math.sin(p.a) * sp * 15;
if (nx < 0.01) { nx = 0.01; p.a = Math.PI - p.a; }
if (nx > 0.99) { nx = 0.99; p.a = Math.PI - p.a; }
if (ny < 0.02) { ny = 0.02; p.a = -p.a; }
if (ny > 0.98) { ny = 0.98; p.a = -p.a; }
crossed = (p.x < 0.5 && nx >= 0.5) || (p.x > 0.5 && nx <= 0.5);
if (crossed && Math.abs(ny - 0.5) > halfGap) {
nx = p.x; p.a = Math.PI - p.a;
}
p.x = nx; p.y = ny;
p.side = p.x < 0.5 ? 0 : 1;
}
paint();
state.raf = global.requestAnimationFrame(tick);
}
function play() {
if (state.running) {
state.running = false;
global.cancelAnimationFrame(state.raf);
btnPlay.textContent = "▶ 播放";
} else {
state.running = true;
btnPlay.textContent = "⏸ 暂停";
state.raf = global.requestAnimationFrame(tick);
}
}
btnPlay.addEventListener("click", play);
btnReset.addEventListener("click", function () {
if (state.running) { play(); }
reset();
paint();
});
function onVis() {
if (document.hidden && state.running) { play(); }
}
document.addEventListener("visibilitychange", onVis);
host.appendChild(box);
paint();
var onResize = function () { paint(); };
global.addEventListener("resize", onResize);
return {
destroy: function () {
if (state.running) { global.cancelAnimationFrame(state.raf); }
global.removeEventListener("resize", onResize);
document.removeEventListener("visibilitychange", onVis);
if (box.parentNode) box.parentNode.removeChild(box);
},
setInput: function (id, v) {
if (id === "barrier") { state.barrier = v; state.open = v > 0; document.getElementById("ixp-barrier").value = v; }
if (id === "temp") { state.temp = v; document.getElementById("ixp-temp").value = v; }
paint();
},
getState: function () { return { barrier: state.barrier, temp: state.temp, open: state.open }; }
};
}
var TYPES = { param: renderParam, particles: renderParticles };
function render(spec, host) {
if (!spec || !spec.t) throw new Error("图元规格缺少 t 字段");
var fn = TYPES[spec.t];
if (!fn) throw new Error("还不支持这种图元：" + spec.t);
return fn(spec, host);
}
global.IX = {
version: "0.1.0",
compile: compile,
render: render,
types: function () { return Object.keys(TYPES); },
_eval: function (src, vars) { return compile(src)(vars); }
};
})(typeof window !== "undefined" ? window : this);
