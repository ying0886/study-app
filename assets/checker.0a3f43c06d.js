(function(){var n=document.createElement("script");n.type="application/json";n.id="checker-data";n.textContent="{\"v\":1,\"types\":[\"计算/符号\",\"概念/公式\",\"漏条件\",\"漏讨论/端点\",\"单位/量纲\",\"逻辑漏洞\"],\"items\":[{\"id\":1,\"sub\":\"高数\",\"topic\":\"重要极限\",\"stem\":\"求极限：lim(x→0) sin3x / x。\",\"steps\":[\"由重要极限：lim(x→0) sinx/x = 1。\",\"把 sin3x 看成 sin u，其中 u = 3x；当 x→0 时 u→0。\",\"于是 lim(x→0) sin3x/x = lim(u→0) sin u / x。\",\"由重要极限，sin u / x → 1，所以原极限等于 1。\"],\"err\":3,\"type\":1,\"why\":\"第③步换元时只换了分子：分母仍是 x，而 u = 3x，分母应当跟着换成 u（即 3x）。漏掉系数 3 后答案差了 3 倍。整个思路「套重要极限」很顺，眼熟让你觉得每步都对。\",\"right\":\"sin3x/x = 3 · sin3x/(3x)，而 sin3x/(3x)→1，故原极限 = 3。\",\"signal\":\"凡用重要极限或等价无穷小替换，检查一句话：分子里的「角度」和分母是不是一模一样？sin3x 必须配 3x。\"},{\"id\":2,\"sub\":\"高数\",\"topic\":\"重要极限\",\"stem\":\"求极限：lim(x→∞) (1 + 2/x)^x。\",\"steps\":[\"回忆重要极限：lim(n→∞) (1 + 1/n)^n = e。\",\"本题底数是 1 + 2/x，当 x→∞ 时底数趋于 1。\",\"对照重要极限的形式，极限为 e。\"],\"err\":2,\"type\":1,\"why\":\"重要极限要求「底数里的 1/n 和指数 n 完全配套」。这里是 2/x 配 x，相当于 1/(x/2) 配 x = 2·(x/2)，指数多出系数 2，结果应是 e 的平方，不是 e。\",\"right\":\"令 t = x/2，原式 = (1 + 1/t)^(2t) = [(1+1/t)^t]² → e²。\",\"signal\":\"见到 (1 + a/x)^(bx) 型，先化成 [(1 + 1/(x/a))^(x/a)]^(ab)，极限 = e^(ab)。检查动作：指数与底数的系数是否配套。\"},{\"id\":3,\"sub\":\"高数\",\"topic\":\"连续性与因式分解\",\"stem\":\"设 f(x) = (x² − 1)/(x − 1)（x ≠ 1）。要使 f 在 x = 1 处连续，应补充定义 f(1) = ?\",\"steps\":[\"连续要求：lim(x→1) f(x) 存在，且补充定义 f(1) 等于这个极限。\",\"因式分解：x² − 1 = (x − 1)²。\",\"于是 f(x) = (x − 1)²/(x − 1) = x − 1（x ≠ 1）。\",\"lim(x→1) (x − 1) = 0，所以补充 f(1) = 0。\"],\"err\":1,\"type\":0,\"why\":\"x² − 1 是平方差，应分解为 (x−1)(x+1)，不是 (x−1)²。分解错导致极限算成 0，正确极限是 2。\",\"right\":\"(x²−1)/(x−1) = x + 1，lim(x→1) = 2，应补充 f(1) = 2。\",\"signal\":\"因式分解完，代一个数回验：x=2 时原式 = 3；若按分解式算出别的数，立刻暴露。\"},{\"id\":4,\"sub\":\"高数\",\"topic\":\"洛必达法则\",\"stem\":\"求极限：lim(x→∞) (x + sin x)/x。\",\"steps\":[\"这是 ∞/∞ 型未定式，尝试洛必达法则。\",\"分子分母分别求导：lim(x→∞) (1 + cos x)/1。\",\"cos x 在 −1 和 1 之间振荡，(1 + cos x) 的极限不存在。\",\"由洛必达法则，原极限不存在。\"],\"err\":3,\"type\":5,\"why\":\"洛必达法则的前提是「求导后的极限存在或为无穷」。第③步发现求导后极限不存在，只能说明法则在这里失效，不能反推原极限不存在——这是逻辑方向错误，也是洛必达最常见的误用。\",\"right\":\"(x + sin x)/x = 1 + sin x/x，而 sinx/x → 0，故极限 = 1。\",\"signal\":\"凡洛必达算出「不存在」，先停一下：是趋于无穷（法则可下结论）还是振荡不存在（法则失效，须换拆项、夹逼等方法）。\"},{\"id\":5,\"sub\":\"高数\",\"topic\":\"导数与单调性\",\"stem\":\"求 f(x) = x³ − 3x 的单调区间。\",\"steps\":[\"求导：f′(x) = 3x² − 3。\",\"令 f′(x) = 0，解得 x = 1。\",\"x < 1 时 f′(x) < 0，f 递减；x > 1 时 f′(x) > 0，f 递增。\",\"所以 f 在 (−∞, 1) 上递减，在 (1, +∞) 上递增。\"],\"err\":1,\"type\":3,\"why\":\"3x² = 3 即 x² = 1，解是 x = ±1，漏了 x = −1。单调区间和极值全跟着错。\",\"right\":\"驻点 x = ±1：递增区间 (−∞,−1) 与 (1,+∞)，递减区间 (−1,1)；x=−1 处极大值 2，x=1 处极小值 −2。\",\"signal\":\"解平方项方程时数解的个数：x² = 正数必有两个解，只写出一个就停下来查。\"},{\"id\":6,\"sub\":\"高数\",\"topic\":\"链式法则求导\",\"stem\":\"求 y = ln(2x) 的导数。\",\"steps\":[\"y = ln(2x) 是复合函数：外层 ln u，内层 u = 2x。\",\"外层求导得 1/u，即 1/(2x)。\",\"所以 y′ = 1/(2x)。\"],\"err\":2,\"type\":1,\"why\":\"链式法则漏了最后一环：还要乘内层导数 u′ = 2。正确导数是 y′ = 1/(2x) × 2 = 1/x。\",\"right\":\"y′ = 1/x。\",\"signal\":\"复合函数求导后数环节数：n 层复合要有 n 次相乘。也可以用性质验算：ln(2x) = ln2 + lnx，常数导数为 0，导数应与 (lnx)′ = 1/x 相同。\"},{\"id\":7,\"sub\":\"高数\",\"topic\":\"闭区间最值\",\"stem\":\"求 f(x) = x³ − 3x 在闭区间 [0, 2] 上的最大值。\",\"steps\":[\"f′(x) = 3x² − 3 = 0，驻点为 x = −1 和 x = 1。\",\"计算驻点值：f(−1) = 2，f(1) = −2。\",\"比较各值，最大值为 2。\"],\"err\":1,\"type\":2,\"why\":\"题目区间是 [0, 2]，x = −1 不在区间内，不能参与比较；且闭区间求最值必须比较两个端点 f(0) = 0、f(2) = 2。漏看区间 + 漏端点，双错。\",\"right\":\"区间内驻点只有 x=1，f(1)=−2；端点 f(0)=0，f(2)=2。最大值 2，在端点 x=2 取得。\",\"signal\":\"闭区间求最值，检查三件事：驻点是否都落在区间内？端点值算了没有？答案有没有注明在哪一点取得？\"},{\"id\":8,\"sub\":\"高数\",\"topic\":\"导数定义\",\"stem\":\"讨论 f(x) = |x| 在 x = 0 处是否可导。\",\"steps\":[\"按导数定义：f′(0) = lim(h→0) (|h| − 0)/h = lim(h→0) |h|/h。\",\"当 h > 0 时，|h|/h = 1。\",\"所以 f′(0) = 1，f(x) = |x| 在 x = 0 处可导。\"],\"err\":2,\"type\":3,\"why\":\"只算了 h 从正数趋近 0 这一侧；h < 0 时 |h|/h = −1。左右极限不相等，极限不存在，故不可导。\",\"right\":\"右极限 1、左极限 −1，不相等，lim(h→0) |h|/h 不存在，f 在 x=0 处不可导（图像在原点是个「尖角」）。\",\"signal\":\"极限式里出现 |h|、根号或分段点时，左右两侧必须分开算再比较；只算一侧就下结论之前，先自查。\"},{\"id\":9,\"sub\":\"化学\",\"topic\":\"热化学方程式\",\"stem\":\"已知 1 mol H₂(g) 完全燃烧生成 H₂O(l) 放出 285.8 kJ 热量。写出对应的热化学方程式。\",\"steps\":[\"按燃烧热的定义写出计量数：H₂(g) + ½O₂(g) = H₂O(l)。\",\"燃烧是放热反应，ΔH 需要带符号标注。\",\"热化学方程式：H₂(g) + ½O₂(g) = H₂O(l)  ΔH = +285.8 kJ/mol。\"],\"err\":2,\"type\":0,\"why\":\"放热反应 ΔH 必须为负：ΔH = −285.8 kJ/mol。「+」表示吸热，符号写反意思完全相反。\",\"right\":\"H₂(g) + ½O₂(g) = H₂O(l)  ΔH = −285.8 kJ/mol。\",\"signal\":\"写完 ΔH 先问一句：这个反应吸热还是放热？燃烧、中和、大多数化合反应都是放热，ΔH 为负。\"},{\"id\":10,\"sub\":\"化学\",\"topic\":\"反应速率计算\",\"stem\":\"某反应中，c(A) 前 2 min 由 2.0 mol/L 降到 1.6 mol/L；随后 60 s 又下降了 0.2 mol/L。比较两个阶段的反应快慢。\",\"steps\":[\"阶段一：v = (2.0 − 1.6) mol/L ÷ 2 min = 0.2 mol/(L·min)。\",\"阶段二：浓度降 0.2 mol/L 用时 60，v = 0.2 ÷ 60 ≈ 0.003 mol/(L·min)。\",\"因为 0.2 大于 0.003，阶段一比阶段二快得多。\"],\"err\":1,\"type\":4,\"why\":\"60 是秒数，直接除以 60 得到的单位是 mol/(L·s)，却标成了 mol/(L·min)。先把 60 s 换算成 1 min 再除：v = 0.2 mol/(L·min)，两个阶段其实一样快。\",\"right\":\"阶段一 0.2 mol/(L·min)，阶段二 0.2 mol/(L·min)，两阶段速率相同。\",\"signal\":\"比较速率前，把所有时间统一成同一单位；算完核对结果的单位角标与分子分母是否对应。\"},{\"id\":11,\"sub\":\"化学\",\"topic\":\"电极反应式配平\",\"stem\":\"写出酸性条件下 MnO₄⁻ 被还原为 Mn²⁺ 的电极反应式。\",\"steps\":[\"写出骨架：MnO₄⁻ → Mn²⁺。\",\"酸性环境：用 H₂O 配平氧、H⁺ 配平氢，得 MnO₄⁻ + 8H⁺ → Mn²⁺ + 4H₂O。\",\"配平电荷：左边 −1 + 8 = +7，右边 +2，左边加 4e⁻，得 MnO₄⁻ + 8H⁺ + 4e⁻ = Mn²⁺ + 4H₂O。\"],\"err\":2,\"type\":0,\"why\":\"加 4e⁻ 后左边电荷 = −1 + 8 − 4 = +3，右边 = +2，两边不等，电荷不守恒。应加 5e⁻（+7 − 5 = +2）。\",\"right\":\"MnO₄⁻ + 8H⁺ + 5e⁻ = Mn²⁺ + 4H₂O（两边电荷都是 +2）。\",\"signal\":\"电极反应式写完必查电荷守恒：两边电荷总数逐一相加核对。这是「验算」动作，不是「看一眼」。\"},{\"id\":12,\"sub\":\"化学\",\"topic\":\"化学平衡移动\",\"stem\":\"某放热反应已达平衡。仅升高温度，平衡如何移动？平衡常数 K 如何变化？\",\"steps\":[\"升高温度，正、逆反应速率都增大。\",\"该反应正方向放热，升温平衡向放热的正方向移动。\",\"平衡正向移动，生成物浓度增大，平衡常数 K 增大。\"],\"err\":1,\"type\":1,\"why\":\"升温平衡总是向吸热方向移动。放热反应的正方向放热，所以升温平衡向逆方向移动；且 K 只随温度改变，放热反应升温 K 减小。\",\"right\":\"升温平衡逆向移动，K 减小。\",\"signal\":\"温度移动平衡只认一句话：升温向吸热方向。再补一句：K 只随温度变，放热反应升温 K 一定减小。\"},{\"id\":13,\"sub\":\"化学\",\"topic\":\"气体摩尔体积\",\"stem\":\"判断这句话是否正确并说明理由：「标准状况下，1 mol H₂O 的体积约为 22.4 L。」\",\"steps\":[\"22.4 L/mol 是标准状况（0 ℃、101 kPa）下的气体摩尔体积。\",\"标准状况指 0 ℃、101 kPa。\",\"所以 1 mol 任何物质在标准状况下体积都约为 22.4 L，这句话正确。\"],\"err\":2,\"type\":2,\"why\":\"22.4 L/mol 只适用于气体，而标准状况下 H₂O 是液态，1 mol 水的体积约 18 mL，差一千多倍。漏了「气体」这个适用条件。\",\"right\":\"这句话错误。22.4 L/mol 只对气体成立；标况下 H₂O 是液体，1 mol 约为 18 mL。\",\"signal\":\"用 22.4 之前查两个条件：这个物质在所给条件下是气体吗？条件是标况吗？两个都满足才能用。\"}]}";document.body.appendChild(n);})();
var CK = {
on: false, tab: "quiz", filter: "全部",
data: null, pool: [], pos: 0,
cur: null, pred: -1, tries: 0, solved: false,
round: { total: 0, caught: 0, predHit: 0 },
recs: [], logs: []
};
var CK_CIRC = ["①", "②", "③", "④", "⑤", "⑥"];
var CK_K_TRAIN = "review.checker.v1";
var CK_K_LOG = "review.checkerlog.v1";
function ckLS(key, def) {
try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : def; }
catch (e) { return def; }
}
function ckSave(key, v) {
try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
}
function ckG(id) { return document.getElementById(id); }
function ckEl(tag, cls, text) {
var e = document.createElement(tag);
if (cls) e.className = cls;
if (text !== undefined && text !== null) e.textContent = text;
return e;
}
function ckShuffle(a) {
var r = a.slice(), i, j, t;
for (i = r.length - 1; i > 0; i--) {
j = Math.floor(Math.random() * (i + 1));
t = r[i]; r[i] = r[j]; r[j] = t;
}
return r;
}
function ckTypes() { return (CK.data && CK.data.types) || []; }
function ckOpen() {
CK.on = true;
CK.recs = ckLS(CK_K_TRAIN, []);
CK.logs = ckLS(CK_K_LOG, []);
ckG("checkerView").hidden = false;
ckTab("quiz");
}
function ckClose() {
if (!CK.on) return;
CK.on = false;
document.body.className = document.body.className.replace(/\s*mode-checker/g, "");
ckG("checkerView").hidden = true;
}
try {
new MutationObserver(function () {
if (!CK.on) return;
var cn = document.body.className || "";
if (/mode-(quiz|learn|lect|formula)/.test(cn)) ckClose();
}).observe(document.body, { attributes: true, attributeFilter: ["class"] });
} catch (e) {}
function ckTab(name) {
CK.tab = name;
var tabs = ["Quiz", "Log", "Manual"], i, b;
for (i = 0; i < tabs.length; i++) {
b = ckG("ckTab" + tabs[i]);
if (b) {
b.className = "cktab" + (name === tabs[i].toLowerCase() ? " on" : "");
b.setAttribute("aria-selected", name === tabs[i].toLowerCase() ? "true" : "false");
}
}
var body = ckG("ckBody");
body.innerHTML = "";
if (name === "quiz") ckRenderQuiz(body);
else if (name === "log") ckRenderLog(body);
else ckRenderManual(body);
}
function ckRenderQuiz(box) {
var filterCard = ckEl("div", "ckcard");
filterCard.appendChild(ckEl("div", "ckhint", "练哪科？"));
var chips = ckEl("div", "ckchips");
var filters = ["全部", "高数", "化学"], i;
for (i = 0; i < filters.length; i++) {
(function (i) {
var c = ckEl("button", "ckchip" + (CK.filter === filters[i] ? " on" : ""), filters[i]);
c.onclick = function () {
CK.filter = filters[i];
var kids = chips.children, j;
for (j = 0; j < kids.length; j++)
kids[j].className = "ckchip" + (kids[j] === c ? " on" : "");
ckStartPool();
};
chips.appendChild(c);
})(i);
}
filterCard.appendChild(chips);
box.appendChild(filterCard);
var area = ckEl("div");
area.id = "ckQuizArea";
box.appendChild(area);
var statsCard = ckRenderStats();
statsCard.id = "ckStatsCard";
box.appendChild(statsCard);
ckStartPool();
}
function ckStartPool() {
var d = CK.data, list = [], i;
for (i = 0; i < d.items.length; i++)
if (CK.filter === "全部" || d.items[i].sub === CK.filter) list.push(d.items[i]);
CK.pool = ckShuffle(list);
CK.pos = 0;
CK.round = { total: 0, caught: 0, predHit: 0 };
ckShowNext();
}
function ckShowNext() {
var box = ckG("ckQuizArea");
if (!box) return;
box.innerHTML = "";
if (CK.pos >= CK.pool.length) { ckRenderFinished(box); return; }
CK.cur = CK.pool[CK.pos];
CK.pred = -1; CK.tries = 0; CK.solved = false;
var card = ckEl("div", "ckcard");
var meta = ckEl("div", "ckmeta");
meta.appendChild(ckEl("b", null, CK.cur.sub + " · " + CK.cur.topic));
meta.appendChild(document.createTextNode("　第 " + (CK.pos + 1) + " / " + CK.pool.length + " 题"));
card.appendChild(meta);
card.appendChild(ckEl("div", "ckstem", CK.cur.stem));
card.appendChild(ckEl("div", "ckhint", "第一关·预判：先别看解答。如果这题有错，你猜错在哪类？（先攻击，再验证）"));
var chips = ckEl("div", "ckchips"), t;
for (t = 0; t < ckTypes().length; t++) {
(function (t) {
var c = ckEl("button", "ckchip", ckTypes()[t]);
c.onclick = function () { ckPickPred(t, chips); };
chips.appendChild(c);
})(t);
}
card.appendChild(chips);
var stepsBox = ckEl("div");
stepsBox.id = "ckStepsBox";
card.appendChild(stepsBox);
box.appendChild(card);
}
function ckPickPred(t, chips) {
CK.pred = t;
var i;
for (i = 0; i < chips.children.length; i++)
chips.children[i].className = "ckchip" + (i === t ? " on" : "");
ckRenderSteps();
}
function ckRenderSteps() {
var box = ckG("ckStepsBox");
if (!box) return;
box.innerHTML = "";
box.appendChild(ckEl("div", "ckhint", "第二关·找茬：下面解答里埋了一处错误。点出你认为是错的那一步（点错 2 次算没抓到）。"));
var list = ckEl("div"), i;
for (i = 0; i < CK.cur.steps.length; i++) {
(function (i) {
var row = ckEl("button", "ckstep");
row.type = "button";
row.setAttribute("aria-label", "第 " + (i + 1) + " 步：" + CK.cur.steps[i]);
row.appendChild(ckEl("span", "ckno", CK_CIRC[i]));
row.appendChild(ckEl("span", null, CK.cur.steps[i]));
row.onclick = function () { ckGuess(i, row); };
list.appendChild(row);
})(i);
}
box.appendChild(list);
var giveUp = ckEl("button", "cklink", "实在找不到，直接看答案（计为没抓到）");
giveUp.onclick = function () { ckRecord(false); ckReveal(false, null); };
box.appendChild(giveUp);
}
function ckGuess(i, row) {
if (CK.solved) return;
if (i === CK.cur.err) { ckRecord(true); ckReveal(true, row); return; }
CK.tries++;
row.className = "ckstep nope";
if (CK.tries >= 2) { ckRecord(false); ckReveal(false, null); }
}
function ckRecord(caught) {
CK.recs.push({ qid: CK.cur.id, type: CK.cur.type, predHit: CK.pred === CK.cur.type,
caught: caught, tries: CK.tries, ts: Date.now() });
ckSave(CK_K_TRAIN, CK.recs);
CK.round.total++;
if (caught) CK.round.caught++;
if (CK.pred === CK.cur.type) CK.round.predHit++;
var sc = ckG("ckStatsCard");
if (sc) {
var fresh = ckRenderStats();
fresh.id = "ckStatsCard";
sc.parentNode.replaceChild(fresh, sc);
}
}
function ckReveal(caught, hitRow) {
CK.solved = true;
var box = ckG("ckStepsBox");
if (!box) return;
var rows = box.querySelectorAll(".ckstep"), i;
for (i = 0; i < rows.length; i++) {
rows[i].onclick = null;
rows[i].disabled = true;
rows[i].style.cursor = "default";
if (!caught && i === CK.cur.err) rows[i].className = "ckstep bad";
}
if (caught && hitRow) hitRow.className = "ckstep bad";
var g = box.querySelector(".cklink");
if (g) g.parentNode.removeChild(g);
var res = ckEl("div", "ckres");
res.appendChild(ckEl("h3", null,
caught ? "抓到了" + (CK.tries ? "（点错 " + CK.tries + " 次后命中）" : "（一眼命中）")
: "没抓到——错误在 " + CK_CIRC[CK.cur.err] + " 这一步"));
var k1 = ckEl("div", "ckkv");
k1.appendChild(ckEl("div", "ckk", "预判"));
k1.appendChild(ckEl("div", "ckv",
(CK.pred === CK.cur.type ? "命中 ✓　" : "未命中　") + "实际类型：" + ckTypes()[CK.cur.type]));
res.appendChild(k1);
var k2 = ckEl("div", "ckkv");
k2.appendChild(ckEl("div", "ckk", "错在哪"));
k2.appendChild(ckEl("div", "ckv", CK.cur.why));
res.appendChild(k2);
var k3 = ckEl("div", "ckkv");
k3.appendChild(ckEl("div", "ckk", "正确做法"));
k3.appendChild(ckEl("div", "ckv", CK.cur.right));
res.appendChild(k3);
var k4 = ckEl("div", "cksig");
k4.appendChild(ckEl("div", "ckk", "下次的检查触发信号"));
k4.appendChild(ckEl("div", "ckv", CK.cur.signal));
res.appendChild(k4);
var rest = CK.pool.length - CK.pos - 1;
var btn = ckEl("button", "btn", rest > 0 ? "下一题（还剩 " + rest + " 题）" : "本轮刷完，看总结");
btn.style.marginTop = "14px";
btn.onclick = function () { CK.pos++; ckShowNext(); };
res.appendChild(btn);
box.appendChild(res);
}
function ckRenderFinished(box) {
var h = ckEl("h3", null, "本轮刷完");
h.style.margin = "4px 0 10px";
box.appendChild(h);
var s = ckEl("div", null, "本轮 " + CK.round.total + " 题：抓到 " + CK.round.caught +
" 题，预判命中 " + CK.round.predHit + " 题。战绩已存档，下方「漏检热点」可看你的固定盲区。");
s.style.marginBottom = "14px";
box.appendChild(s);
var b = ckEl("button", "btn", "再来一轮（重新洗牌）");
b.onclick = function () { ckStartPool(); };
box.appendChild(b);
if (CK.round.total > 0 && CK.round.caught < CK.round.total)
box.appendChild(ckEl("div", "ckhint",
"提示：没抓到的那几题是什么错因类型？真实刷题里同类错误也去「漏检日志」记一条。"));
}
function ckRenderStats() {
var card = ckEl("div", "ckcard");
card.appendChild(ckEl("div", "ckmeta", "漏检热点——按错误类型统计抓漏战绩，抓漏率最低的类型 = 你的检查盲区"));
var types = ckTypes(), t, i, n, c;
var any = CK.recs.length > 0;
for (t = 0; t < types.length; t++) {
n = 0; c = 0;
for (i = 0; i < CK.recs.length; i++)
if (CK.recs[i].type === t) { n++; if (CK.recs[i].caught) c++; }
var row = ckEl("div", "ckbar-row");
row.appendChild(ckEl("span", "cklbl", types[t]));
var track = ckEl("div", "cktrack");
var fill = ckEl("div", "ckfill");
fill.style.width = (n ? Math.round(c / n * 100) : 0) + "%";
track.appendChild(fill);
row.appendChild(track);
row.appendChild(ckEl("span", "cknum", n ? c + "/" + n + " 题" : "暂无记录"));
card.appendChild(row);
}
var total = CK.recs.length, caughtAll = 0;
for (i = 0; i < CK.recs.length; i++) if (CK.recs[i].caught) caughtAll++;
card.appendChild(ckEl("div", "ckhint", any
? "累计训练 " + total + " 题，总体抓漏率 " + Math.round(caughtAll / total * 100) + "%。"
: "还没有战绩记录。开刷几题，这里就会长出你的盲区画像。"));
return card;
}
function ckRenderLog(box) {
var formCard = ckEl("div", "ckcard");
formCard.appendChild(ckEl("div", "ckmeta",
"记一条漏检——刷题或考试里，凡是「检查时没查出来」的错都值得记。两周后回看，漏检是有固定模式的。"));
var form = ckEl("div", "ckform");
var lab1 = ckEl("label", null, "科目");
var selSub = ckEl("select"); selSub.id = "ckFSub";
var subs = ["高数", "化学", "其他"], si;
for (si = 0; si < subs.length; si++) {
var so = document.createElement("option");
so.value = subs[si]; so.textContent = subs[si];
selSub.appendChild(so);
}
var lab2 = ckEl("label", null, "错因类型");
var selType = ckEl("select"); selType.id = "ckFType";
var ti;
for (ti = 0; ti < ckTypes().length; ti++) {
var to = document.createElement("option");
to.value = String(ti); to.textContent = ckTypes()[ti];
selType.appendChild(to);
}
var lab3 = ckEl("label", null, "错在哪里（一句话）");
var inWhat = ckEl("textarea"); inWhat.id = "ckFWhat";
inWhat.placeholder = "例：把 3x²−3=0 解成只有 x=1，漏了 −1";
var lab4 = ckEl("label", null, "当时为什么没查出来");
var inWhy = ckEl("textarea"); inWhy.id = "ckFWhy";
inWhy.placeholder = "例：检查时顺着原思路又看了一遍，觉得挺顺，没逐个解验根";
var lab5 = ckEl("label", null, "下次的触发信号（什么情况要停下重点查）");
var inSig = ckEl("input"); inSig.id = "ckFSig";
inSig.placeholder = "例：解平方项方程时，数解的个数，2 个才放行";
form.appendChild(lab1); form.appendChild(selSub);
form.appendChild(lab2); form.appendChild(selType);
form.appendChild(lab3); form.appendChild(inWhat);
form.appendChild(lab4); form.appendChild(inWhy);
form.appendChild(lab5); form.appendChild(inSig);
var saveBtn = ckEl("button", "btn", "记下来");
saveBtn.style.marginTop = "14px";
saveBtn.onclick = function () {
var what = inWhat.value.replace(/^\s+|\s+$/g, "");
if (!what) { window.alert("先写一句「错在哪里」"); return; }
CK.logs.unshift({ ts: Date.now(), sub: selSub.value, type: Number(selType.value),
what: what, why: inWhy.value, sig: inSig.value });
ckSave(CK_K_LOG, CK.logs);
ckTab("log");
};
form.appendChild(saveBtn);
formCard.appendChild(form);
box.appendChild(formCard);
var listCard = ckEl("div", "ckcard");
listCard.appendChild(ckEl("div", "ckmeta", "日志（共 " + CK.logs.length + " 条）"));
if (!CK.logs.length) {
listCard.appendChild(ckEl("div", "ckempty", "还没有记录。下次检查没查出错、事后发现时，来记一条。"));
} else {
var i;
for (i = 0; i < CK.logs.length; i++) {
(function (i) {
var it = ckEl("div", "cklog");
var head = ckEl("div");
head.appendChild(ckEl("span", "cktag s", ckTypes()[CK.logs[i].type] || "?"));
head.appendChild(ckEl("span", "cktag", CK.logs[i].sub));
var d = new Date(CK.logs[i].ts);
var del = ckEl("button", "cklink", "删除 " + (d.getMonth() + 1) + "月" + d.getDate() + "日");
del.style.cssText = "float:right";
del.onclick = function () {
if (!window.confirm("删掉这条日志？")) return;
CK.logs.splice(i, 1);
ckSave(CK_K_LOG, CK.logs);
ckTab("log");
};
head.appendChild(del);
it.appendChild(head);
it.appendChild(ckEl("p", null, CK.logs[i].what));
if (CK.logs[i].why) it.appendChild(ckEl("p", "ckdim", "当时为什么没查出来：" + CK.logs[i].why));
if (CK.logs[i].sig) it.appendChild(ckEl("p", "ckdim", "触发信号：" + CK.logs[i].sig));
listCard.appendChild(it);
})(i);
}
}
box.appendChild(listCard);
}
function ckManualSec(parent, title, open, build) {
var det = document.createElement("details");
if (open) det.open = true;
var sum = ckEl("summary", null, title);
det.appendChild(sum);
var body = ckEl("div", "ckbody");
build(body);
det.appendChild(body);
parent.appendChild(det);
}
function ckManualP(body, html0, strong, html1) {
var p = ckEl("p");
p.appendChild(document.createTextNode(html0));
if (strong) p.appendChild(ckEl("b", null, strong));
if (html1) p.appendChild(document.createTextNode(html1));
body.appendChild(p);
}
function ckRenderManual(box) {
var wrap = ckEl("div", "ckmanual");
ckManualSec(wrap, "为什么你查不出自己的错", true, function (body) {
ckManualP(body,
"第一次做错后，大脑已经形成了一条错误路径。回头检查时你很容易顺着原思路再看一遍，",
"「这题我做过、挺眼熟」的感觉被误当成「这题我做对了」",
"。这就是熟悉感冒充正确感。");
ckManualP(body,
"所以检查的关键不是「我要仔细」，而是",
"把检查从「再看一遍」改成「重新验证」",
"：不看原过程，只盯着答案找茬。这个模块练的就是这个动作。");
});
ckManualSec(wrap, "考场上照做的 5 分钟检查流程", false, function (body) {
var ol = ckEl("ol");
var items = [
["查漏题漏问", "：翻一遍卷子，有没有整题没做、小问漏答。"],
["查审题关键词", "：条件用完了吗？区间范围？「至少/至多」「正确/错误」看反了吗？"],
["查计算与符号", "：重算关键步骤，别顺着看。"],
["查答案合理性", "：单位对吗？数量级离谱吗？代个特殊值试试？"],
["优先复查标记题", "：做题时标记的不确定题先查，不要从第一题平均用力到最后一题。"]
];
var i;
for (i = 0; i < items.length; i++) {
var li = ckEl("li");
li.appendChild(ckEl("b", null, items[i][0]));
li.appendChild(document.createTextNode(items[i][1]));
ol.appendChild(li);
}
body.appendChild(ol);
});
ckManualSec(wrap, "六类高危点（和找茬训练的分类一一对应）", false, function (body) {
var ol = ckEl("ol");
var items = [
["计算/符号", "：正负号、去括号、因式分解、方程漏解。"],
["概念/公式", "：公式记岔、系数漏乘、法则条件不满足。"],
["漏条件", "：题目区间、适用前提、「标况」「气体」这类限定词。"],
["漏讨论/端点", "：分类讨论少一类、左右极限只算一侧、闭区间忘比较端点。"],
["单位/量纲", "：分钟和秒混用、单位角标没核对。"],
["逻辑漏洞", "：法则失效不能反推结论、必要条件当充分条件用。"]
];
var i;
for (i = 0; i < items.length; i++) {
var li = ckEl("li");
li.appendChild(ckEl("b", null, items[i][0]));
li.appendChild(document.createTextNode(items[i][1]));
ol.appendChild(li);
}
body.appendChild(ol);
});
ckManualSec(wrap, "三条检查原则", false, function (body) {
ckManualP(body, "", "找茬，不确认。", "别问「我做对了吗」，要问「这题如果错，最可能错在哪一行？」主动攻击自己的答案。");
ckManualP(body, "", "先高危，后平均。", "先查标记的不确定题和最可能出错的环节，再扫其余。");
ckManualP(body, "", "延迟检查。", "做完先停 30 秒，换页或看别的题再回来查，打破思维惯性后更容易发现不对劲。");
});
ckManualSec(wrap, "怎么用（建议节奏）", false, function (body) {
ckManualP(body, "① 每天 5～10 题「找茬训练」：先预判错误类型（练攻击意识），再点出错误的那一步。点错会扣机会，两次没点中就计为「没抓到」。");
ckManualP(body, "② 真实刷题中每漏检一个错，就来「漏检日志」记一条。重点写", "当时为什么觉得它对", "。");
ckManualP(body, "③ 一两周后看「漏检热点」：抓漏率最低的类型就是你的固定盲区，之后每次检查优先扫那类。");
});
box.appendChild(wrap);
box.appendChild(ckEl("div", "cknote",
"数据只存本机浏览器（review.checker.v1 / review.checkerlog.v1），不进同步快照；清浏览器数据会清空战绩与日志。"));
}
try { CK.data = JSON.parse(ckG("checker-data").textContent); }
catch (e) { CK.data = { v: 1, types: ["计算/符号"], items: [] }; }
(function ckWire() {
var q = ckG("ckTabQuiz"), l = ckG("ckTabLog"), m = ckG("ckTabManual"), quit = ckG("ckQuit");
if (q) q.addEventListener("click", function () { ckTab("quiz"); });
if (l) l.addEventListener("click", function () { ckTab("log"); });
if (m) m.addEventListener("click", function () { ckTab("manual"); });
if (quit) quit.addEventListener("click", function () { ckClose(); });
})();
