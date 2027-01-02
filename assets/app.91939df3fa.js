window.__studyBoot = function () {
(function () {
"use strict";
var APP_VERSION = "4.83.1";
var DATA_VERSION = "2026-11-25";
var APP_NAME = "学习软件";
var LEVEL_ORDER = ["A", "B", "C"];
var LEVEL_NAME = { A: "A 级 · 基础必守", B: "B 级 · 常考主力", C: "C 级 · 拔高覆盖" };
var LEVEL_NAME_USER = { A: "A 级 · 基础", B: "B 级 · 主干", C: "C 级 · 拓展" };
var FORM_ORDER = ["选择", "判断", "填空", "简答", "计算", "论述"];
var SOURCE_ORDER = ["已确认", "高频推断", "补充覆盖", "通用框架"];
var LS_THEME = "review.theme.v1";
var LS_SKIN = "review.skin.v1";
var SKIN_KIMETSU = "kimetsu";
var LS_USER = "review.user.subjects.v1";
var LS_HINT = "review.hint.v1";
var LS_ACTIVE = "review-active-subject.v1";
var LS_SEEN = "review-seen-subjects.v1";
var LS_MIGRATED = "review-migrated.v2";
var LS_LEGACY = "review.mastered.v1";
var MKEY = "review-mastery:";
window.__studyErrors = [];
function studyErr(kind, msg, src, line, col) {
try {
var list = window.__studyErrors;
list.push({ t: Date.now(), kind: kind, msg: String(msg || "").slice(0, 300),
src: String(src || "").slice(0, 120), line: line || 0, col: col || 0 });
if (list.length > 20) list.splice(0, list.length - 20);
} catch (e) {   }
}
window.onerror = function (msg, src, line, col) {
studyErr("error", msg, src, line, col);
return false;
};
window.onunhandledrejection = function (ev) {
var r = ev && ev.reason;
studyErr("promise", (r && (r.message || r)) || "unhandled rejection", "", 0, 0);
};
function byId(id) { return document.getElementById(id); }
function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }
function txt(tag, cls, s) { var n = el(tag, cls); n.textContent = s; return n; }
function srSay(msg) {
var n = byId("srLive");
if (!n || !msg) return;
n.textContent = "";
setTimeout(function () { n.textContent = String(msg); }, 30);
}
function syncDrawerLock() {
var nodes = document.querySelectorAll(".drawer,.pathov"), locked = false;
for (var i = 0; i < nodes.length; i++) {
if (!nodes[i].hidden) { locked = true; break; }
}
document.body.classList.toggle("drawerOpen", locked);
}
var SAFE_TAG = /<\/?(?:br|b|p|span|em|strong|i|u|sub|sup|small|code)(?:\s+class="[a-zA-Z0-9 _-]+")?\s*\/?>/gi;
function escText(t) {
return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function safeHtml(s) {
s = String(s == null ? "" : s);
var out = "", last = 0, m;
SAFE_TAG.lastIndex = 0;
while ((m = SAFE_TAG.exec(s))) {
out += escText(s.slice(last, m.index)) + m[0];
last = SAFE_TAG.lastIndex;
}
return out + escText(s.slice(last));
}
var CODE_KW = /^(?:for|while|if|elif|else|def|class|import|from|return|break|continue|pass|try|except|finally|with|lambda|print|input|len|range|int|str|float|list|dict|set|tuple|open|sorted|sum|abs|round|type|enumerate|zip)\b/;
var CODE_ASSIGN = /^[A-Za-z_][A-Za-z0-9_\[\]\.]*\s*(?:=|\+=|-=|\*=|\/=|%=|==)\s*\S/;
var CODE_CALL = /^[A-Za-z_][A-Za-z0-9_\.]*\s*\([^()]*\)\s*[:)]?$/;
var CODE_EXPR = /^[\[\(\{].*[\]\)\}]\s*$/;
var CODE_HEAD = /^(?:for|while|if|elif|else|def|class|try|except|finally|with)\b.*:\s*$/;
function codeIndentOf(line) {
var m = /^[\s\u3000]*/.exec(line), seg = m ? m[0] : "", i, sp = 0, usp = 0;
for (i = 0; i < seg.length; i++) {
if (seg.charAt(i) === "\u3000") usp++; else sp++;
}
return { sp: sp, usp: usp, w: seg.length };
}
function codeBodyOf(line) { return line.replace(/^[\s\u3000]+/, ""); }
function codeIsLatex(s) { return /\\[\(\[]/.test(s) || /\\[a-zA-Z]{2,}/.test(s); }
function codeIsStrong(line) {
var b = codeBodyOf(line);
if (!b) return false;
if (codeIsLatex(line)) return false;
if (/^[①②③④⑤⑥⑦⑧⑨⑩]/.test(b)) return false;
if (/^#/.test(b)) return true;
if (CODE_HEAD.test(b) || CODE_KW.test(b) || CODE_ASSIGN.test(b) || CODE_CALL.test(b) || CODE_EXPR.test(b)) return true;
return false;
}
function codeIsCandidate(line) {
var b = codeBodyOf(line);
if (!b) return false;
if (codeIsLatex(line)) return false;
if (/^[①②③④⑤⑥⑦⑧⑨⑩]/.test(b)) return false;
if (/^_{2,}$/.test(b)) return true;
var ind = codeIndentOf(line);
if (ind.sp > 0) return true;
if (ind.usp > 0) return true;
return codeIsStrong(line);
}
function codeGcd(a, b) {
var t;
while (b) { t = a % b; a = b; b = t; }
return a;
}
function codeBlockHtml(items) {
var widths = [], i, ind, g = 0, out = [], body, lv, pad, q;
for (i = 0; i < items.length; i++) {
body = codeBodyOf(items[i].raw);
if (!body) continue;
ind = codeIndentOf(items[i].raw);
if (ind.w > 0) widths.push(ind.w);
}
for (i = 0; i < widths.length; i++) g = codeGcd(g, widths[i]);
if (!g) g = 1;
for (i = 0; i < items.length; i++) {
body = codeBodyOf(items[i].raw);
if (!body) { out.push(""); continue; }
ind = codeIndentOf(items[i].raw);
lv = Math.min(8, Math.round(ind.w / g));
pad = "";
for (q = 0; q < lv * 4; q++) pad += " ";
out.push(pad + body);
}
return '<pre class="qcode"><code>' + escText(out.join("\n")) + "</code></pre>";
}
function codeAwareHtml(text) {
var raw = String(text == null ? "" : text);
var src = raw.replace(/<br\s*\/?>/gi, "\n");
if (src.indexOf("\n") < 0) return safeHtml(raw);
var lines = src.split("\n"), n = lines.length, i, cut;
var runs = [], cur = null, body, strong;
for (i = 0; i < n; i++) {
body = codeBodyOf(lines[i]);
if (body && codeIsCandidate(lines[i])) {
cut = lines[i].indexOf("</p>");
if (cut >= 0 && lines[i].slice(cut + 4).replace(/^\s+|\s+$/g, "") !== "") {
lines.splice(i + 1, 0, lines[i].slice(cut + 4));
lines[i] = lines[i].slice(0, cut);
n = lines.length;
body = codeBodyOf(lines[i]);
}
}
if (!body) continue;
strong = codeIsStrong(lines[i]);
var isCode = codeIsCandidate(lines[i]);
if (!cur || cur.code !== isCode) {
cur = { code: isCode, items: [] };
runs.push(cur);
}
cur.items.push({ raw: lines[i], strong: strong });
}
var html = "", r, j, hasStrong;
for (r = 0; r < runs.length; r++) {
if (!runs[r].code) {
var ps = [];
for (j = 0; j < runs[r].items.length; j++) ps.push(runs[r].items[j].raw);
html += safeHtml(ps.join("<br>"));
continue;
}
hasStrong = false;
for (j = 0; j < runs[r].items.length; j++) if (runs[r].items[j].strong) { hasStrong = true; break; }
if (!hasStrong) {
var ps2 = [];
for (j = 0; j < runs[r].items.length; j++) ps2.push(runs[r].items[j].raw);
html += safeHtml(ps2.join("<br>"));
continue;
}
html += codeBlockHtml(runs[r].items);
}
return html;
}
function lsGet(k, dft) {
try { var r = window.localStorage.getItem(k); return r === null ? dft : JSON.parse(r); }
catch (e) { return dft; }
}
function lsSet(k, v) {
try { window.localStorage.setItem(k, JSON.stringify(v)); return true; }
catch (e) { return false; }
}
function lsRaw(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
var LS_WARNED = {};
function lsWarn(op, k, e) {
var sig = op + ":" + (e && e.name) + ":" + k;
if (LS_WARNED[sig]) return;
LS_WARNED[sig] = 1;
try { console.warn("[storage] " + op + " 失败：" + k + "（" + (e && e.name) + "）"); } catch (e2) {}
studyErr("storage", op + " 失败：" + k + "（" + (e && e.name) + "）", "", 0, 0);
}
function lsPut(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { lsWarn("setItem", k, e); } }
function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) { lsWarn("removeItem", k, e); } }
var DATA = null;
try { DATA = JSON.parse(byId("review-data").textContent); } catch (e) { DATA = null; }
function formatBad() {
var n = byId("notice");
if (n) { n.hidden = false; }
}
var okData = DATA && DATA.version === 1 && Array.isArray(DATA.subjects) && DATA.subjects.length > 0;
if (okData) {
okData = DATA.subjects.every(function (s) {
return s && typeof s.id === "string" && s.id && Array.isArray(s.knowledgePoints);
});
}
if (!okData) { formatBad(); return; }
var seenIds = {};
DATA.subjects.forEach(function (s) {
if (seenIds[s.id]) { console.warn("重复的科目 id：" + s.id); }
seenIds[s.id] = true;
});
var SPLIT = !!(window.__STUDY_SPLIT && typeof window.__studyNeed === "function");
var SPLIT_BOOTED = false;
var SPLIT_QUIZ_FULL = false;
var SPLIT_MATH_Q = [], SPLIT_MATH_ASKED = false;
function splitHas(name) {
if (!SPLIT) return true;
return typeof window.__studyHas === "function" ? !!window.__studyHas(name) : false;
}
function splitBusy(text) {
var el = document.getElementById("splitBusy");
if (!text) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
if (!el) {
el = document.createElement("div");
el.id = "splitBusy";
el.className = "splitbusy";
el.setAttribute("role", "status");
document.body.appendChild(el);
}
el.textContent = text;
}
function splitNeed(name, cb) { window.__studyNeed(name, function (ok) { cb(!!ok); }); }
function subjectLoaded(s) {
if (!s) return false;
if (s.user) return true;
if (s.id === "college-english") return !SPLIT || !!ENG_D;
if (s.id === CAD_SID || s.id === AUTO_SID) return true;
return !s.kpPending || !!s.kpLoaded;
}
function splitAllSubjectsReady() {
for (var i = 0; i < DATA.subjects.length; i++) if (!subjectLoaded(DATA.subjects[i])) return false;
return true;
}
function splitInvalidate() {
QZIDX = null; QZITEM = null; KPMAP = null; KG_REV = null; KG_PATH = null; KG_HUB = null;
navIdx.sid = null; navIdx.list = null;
}
function applyReviewChunk(sid, obj) {
var s = subjectById(sid), i;
if (!s || !obj || !Array.isArray(obj.knowledgePoints)) return false;
for (i in obj) if (has0(obj, i) && i !== "knowledgePoints") s[i] = obj[i];
s.knowledgePoints = obj.knowledgePoints;
s.kpLoaded = true;
delete s.kpPending;
splitInvalidate();
if (QZ_READY) qzMigrateAllKeys();
return true;
}
function splitSubjectChunk(sid) { return sid === "college-english" ? "eng" : "review:" + sid; }
function needSubject(sid, cb) {
var s = subjectById(sid);
if (!s || subjectLoaded(s)) { cb(true); return; }
splitBusy("正在加载「" + (s.name || "科目") + "」…");
splitNeed(splitSubjectChunk(sid), function (ok) {
splitBusy("");
cb(!!ok && subjectLoaded(subjectById(sid)));
});
}
function needQuizFull(cb) {
if (!SPLIT || SPLIT_QUIZ_FULL) { cb(true); return; }
splitBusy("正在加载题库…");
splitNeed("quizFull", function (ok) {
splitBusy("");
if (!ok && typeof showToast === "function") showToast("题库加载失败，请检查网络后重试");
cb(!!ok);
});
}
function needAllSubjects(cb) {
if (!SPLIT || splitAllSubjectsReady()) { cb(true); return; }
splitBusy("正在加载全部科目…");
splitNeed("allSubjects", function (ok) {
splitBusy("");
if (!ok && typeof showToast === "function") showToast("还有科目没加载出来，请检查网络后重试");
cb(!!ok && splitAllSubjectsReady());
});
}
function needFeature(name, busyText, cb) {
if (!SPLIT || splitHas(name)) { cb(true); return; }
if (busyText) splitBusy(busyText);
splitNeed(name, function (ok) {
if (busyText) splitBusy("");
if (!ok && typeof showToast === "function") showToast("资料加载失败，请检查网络后重试");
cb(!!ok);
});
}
function splitPutJsonNode(id, raw) {
var n = document.getElementById(id);
if (!n) {
n = document.createElement("script");
n.type = "application/json";
n.id = id;
document.body.appendChild(n);
}
n.textContent = raw;
}
function splitParsePath() {
var node = byId("path-data");
if (!node) return { v: 0, subjects: [] };
try {
var o = JSON.parse(node.textContent || "{}");
if (!o || !o.subjects) return { v: 0, subjects: [] };
return o;
} catch (e) { return { v: 0, subjects: [] }; }
}
function splitParseFormula() {
var node = byId("formula-data");
if (!node) return { v: 0, items: [] };
try {
var o = JSON.parse(node.textContent || "{}");
if (!o || !Array.isArray(o.items)) return { v: 0, items: [] };
return o;
} catch (e) { return { v: 0, items: [] }; }
}
window.__studyApply = function (name, obj, raw) {
if (!SPLIT) return false;
if (name.indexOf("review:") === 0) {
var sid = name.slice(7);
if (!applyReviewChunk(sid, obj)) return false;
if (SPLIT_BOOTED) {
if (sid === SID && !(typeof QZ !== "undefined" && QZ && QZ.on) && !LN.on && !LEC.on) renderAll();
else if (!ovPanel.hidden) renderOverview();
if (!everDrawer.hidden) renderEverDrawer();
}
return true;
}
if (name === "concepts") { DATA.concepts = Array.isArray(obj) ? obj : []; return true; }
if (name === "quizFull") {
var rows = (obj && obj.rows) || [], qi, it, r;
if (!QQUIZ || !QQUIZ.items || rows.length !== QQUIZ.items.length) return false;
for (qi = 0; qi < rows.length; qi++) {
r = rows[qi];
if (!r) continue;
it = QQUIZ.items[qi];
if (r[0] !== undefined) it.q = r[0];
if (r[1] !== undefined) it.o = r[1];
}
SPLIT_QUIZ_FULL = true;
return true;
}
if (name === "path") {
splitPutJsonNode("path-data", raw);
PATH = splitParsePath();
KG_PATH = null;
if (window.__reviewPath) window.__reviewPath.PATH = PATH;
if (SPLIT_BOOTED && subjectLoaded(cur()) && !(typeof QZ !== "undefined" && QZ && QZ.on) && !LN.on && !LEC.on) renderToday();
return true;
}
if (name === "formula") {
splitPutJsonNode("formula-data", raw);
FORMULA = splitParseFormula();
if (window.__reviewFormula) window.__reviewFormula.FORMULA = FORMULA;
navIdx.sid = null; navIdx.list = null;
return true;
}
if (name === "exam") {
splitPutJsonNode("exam-data", raw);
RE_DATA = null;
try {
if (SPLIT_BOOTED && QZ.on && byId("qStart") && !byId("qStart").hidden) qzRenderSetup();
} catch (e) {}
return true;
}
if (name === "lecture") { splitPutJsonNode("lecture-data", raw); LEC_SRC = null; navIdx.sid = null; navIdx.list = null; return true; }
if (name === "eng") {
splitPutJsonNode("eng-data", raw);
try { ENG_D = JSON.parse(raw); } catch (e) { ENG_D = null; }
navIdx.sid = null; navIdx.list = null;
return !!ENG_D;
}
if (name === "ix") { IXD = null; return true; }
if (name === "katex" || name === "skin" || name === "checker") return true;
return false;
};
function switchSubjectThen(sid, after) {
var s = subjectById(sid);
if (!s) { if (after) after(); return; }
if (sid === SID && subjectLoaded(s)) { if (after) after(); return; }
needSubject(sid, function (ok) {
if (!ok) return;
if (sid !== SID) {
SID = sid;
lsSet(LS_ACTIVE, SID);
resetFilters();
renderAll();
}
if (after) after();
});
}
function splitPrefetch() {
if (!SPLIT) return;
var jobs = [], s, i, curS = cur();
jobs.push("path");
if (curS && curS.hasMath) jobs.push("katex");
jobs.push("quizFull");
for (i = 0; i < DATA.subjects.length; i++) {
s = DATA.subjects[i];
if (!s || s.user || !s.kpPending || s.id === SID) continue;
if (!archivedOf(s.id)) jobs.push("review:" + s.id);
}
jobs.push("formula");
if (!(curS && curS.hasMath)) jobs.push("katex");
for (i = 0; i < DATA.subjects.length; i++) {
s = DATA.subjects[i];
if (!s || s.user || !s.kpPending || s.id === SID) continue;
if (archivedOf(s.id)) jobs.push("review:" + s.id);
}
jobs.push("concepts", "eng", "exam", "lecture", "ix", "checker");
var skip = {}, k = 0;
function step() {
while (k < jobs.length && (splitHas(jobs[k]) || skip[jobs[k]])) k++;
if (k >= jobs.length) return;
var name = jobs[k++];
splitNeed(name, function (ok) {
if (!ok) skip[name] = 1;
setTimeout(step, 60);
});
}
setTimeout(step, 900);
}
(function engMount() {
var d = null;
try { d = JSON.parse(byId("eng-data").textContent); } catch (e) { d = null; }
if ((!d || !d.cards || !d.cards.length) && !SPLIT) return;
var has = false, i;
for (i = 0; i < DATA.subjects.length; i++) if (DATA.subjects[i].id === "college-english") has = true;
if (has) return;
DATA.subjects.push({
id: "college-english",
name: "大学英语",
kind: "eng",
examScope: "校内期末 + CET-4 双卷面",
knowledgePoints: []
});
})();
var CAD_SID = "cad-self";
(function cadMount() {
var has = false, i;
for (i = 0; i < DATA.subjects.length; i++) if (DATA.subjects[i].id === CAD_SID) has = true;
if (has) return;
DATA.subjects.push({
id: CAD_SID,
name: "CAD 自学",
kind: "cad",
examScope: "8 章 · 每章一张图 · 自学课程",
knowledgePoints: []
});
})();
var AUTO_SID = "auto-theory";
(function autoMount() {
var has = false, i;
for (i = 0; i < DATA.subjects.length; i++) if (DATA.subjects[i].id === AUTO_SID) has = true;
if (has) return;
DATA.subjects.push({
id: AUTO_SID,
name: "汽车理论",
kind: "auto",
examScope: "7 章 · 115 题 · 自学题库",
knowledgePoints: []
});
})();
applyUserSubjects();
var SID = null;
var filters = { level: "全部", form: "全部", source: "全部", notes: "全部", mastery: "全部",
ever: "全部" };
var filterOpen = false;
function cur() {
for (var i = 0; i < DATA.subjects.length; i++) {
if (DATA.subjects[i].id === SID) return DATA.subjects[i];
}
return DATA.subjects[0];
}
function pts() { return cur().knowledgePoints || []; }
function findPoint(id) {
var list = pts();
for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
return null;
}
function mkeyOf(sid, kid) { return MKEY + sid + ":" + kid; }
function isDone(kid) {
var e = entryOf(snap().mastery, SID, kid);
return !!(e && e.on === 1);
}
function markDone(kid, on) {
var s = snap(), t = nowMs();
if (!s.mastery[SID]) s.mastery[SID] = {};
s.mastery[SID][kid] = { on: on ? 1 : 0, t: t };
commitSnap(t);
if (on) lsPut(mkeyOf(SID, kid), "1"); else lsDel(mkeyOf(SID, kid));
syncMarkDirty();
}
function isMasteredOf(sid, kid) {
if (QZ_READY) {
var mt = qzMasteryOf(sid, kid);
if (mt && mt.total) return mt.tier.key === "master";
}
var e = entryOf(snap().mastery, sid, kid);
return !!(e && e.on === 1);
}
function isMastered(kid) { return isMasteredOf(SID, kid); }
function isCountedDoneOf(sid, kid) {
if (isMasteredOf(sid, kid)) return true;
var e = entryOf(snap().mastery, sid, kid);
return !!(e && e.on === 1);
}
function isCountedDone(kid) { return isCountedDoneOf(SID, kid); }
function countDone(sub) {
var list = sub.knowledgePoints || [], c = 0;
for (var i = 0; i < list.length; i++) if (isCountedDoneOf(sub.id, list[i].id)) c++;
return c;
}
var LS_MIGRATED_V3 = "review-migrated.v3";
var OLD2NEW = {
"new-university-chemistry": {
"A01": ["c1s2-01"],
"A02": ["c1s2-02"],
"A03": ["c1s2-03"],
"A04": ["c1s2-04"],
"A05": ["c1s2-05"],
"A06": ["c1s3-01"],
"A07": ["c1s3-02","c1s4-02"],
"A08": ["c1s3-02"],
"A09": ["c1s4-01"],
"A10": ["c1s4-03"],
"A11": ["c1s4-03"],
"A12": ["c1s4-04"],
"A13": ["c1s5-02"],
"A14": ["c1s5-01"],
"A15": ["c1s5-03"],
"A16": ["c1s5-03"],
"A17": ["c2s4-01"],
"A18": ["c2s3-01","c2s3-02"],
"B01": ["c2s4-04"],
"B02": ["c2s2-01","c2s2-02","c2s2-03"],
"B03": ["c1s1-01"],
"B04": ["c1s3-02"],
"B05": ["c1s2-04"],
"B06": ["c1s4-01"],
"B07": ["c1s5-03"],
"B08": ["c1s5-03"],
"B09": ["c1s5-04"],
"B10": ["c1s4-04"],
"B11": ["c1s4-05"],
"B12": ["c1s5-01"],
"B13": ["c1s2-03"],
"B14": ["c1s3-03"],
"C01": ["c1s1-01"],
"C02": ["c2s2-03"],
"C03": ["c1s2-05"],
"C04": ["c1s3-02"],
"C05": ["c2s3-02"],
"C06": ["c2s4-04"],
"C07": ["c1s5-02"],
"C08": ["c1s5-03"],
"C09": ["c1s5-03"],
"C10": ["c2s1-01"]
},
"advanced-math": {
"A01": ["m1s4-01"],
"A02": ["m1s5-02"],
"A03": ["m1s4-01"],
"A04": ["m1s5-02"],
"A05": ["m1s5-01"],
"A06": ["m1s3-01"],
"A07": ["m1s2-01"],
"A08": ["m1s2-03"],
"A09": ["m1s6-01"],
"A10": ["m1s6-02"],
"A11": ["m1s7-01"],
"A12": ["m2s2-01"],
"A13": ["m2s2-02"],
"A14": ["m2s5-01"],
"A15": ["m2s5-02"],
"A16": ["m2s3-01"],
"A17": ["m2s4-01"],
"A18": ["m2s6-01"],
"B01": ["m2s8-01"],
"B02": ["m2s8-02"],
"B03": ["m2s2-02"],
"B04": ["m1s3-01"],
"B05": ["m2s1-02","m2s2-01"],
"B06": ["m2s3-01"],
"B07": ["m2s7-01"],
"B08": ["m1s7-01"],
"B11": ["m2s6-01"],
"B12": ["m2s6-02"],
"B13": ["m1s6-01","m2s1-02"],
"B14": ["m1s3-02"],
"C01": ["m1s2-02"],
"C02": ["m1s4-02"],
"C03": ["m2s6-03"],
"C04": ["m2s7-02"],
"C07": ["m1s1-02"],
"C08": ["m2s5-01"],
"C09": ["m2s8-02","m2s7-02"],
"C10": ["m1s5-02"]
}
};
function migrateMasteryV3() {
if (lsRaw(LS_MIGRATED_V3)) return 0;
var moved = 0;
Object.keys(OLD2NEW).forEach(function (sid) {
var map = OLD2NEW[sid];
Object.keys(map).forEach(function (old) {
var key = MKEY + sid + ":" + old;
if (lsRaw(key) !== "1") return;
map[old].forEach(function (kid) {
if (lsRaw(mkeyOf(sid, kid)) !== "1") lsPut(mkeyOf(sid, kid), "1");
});
lsDel(key);
moved++;
});
});
var orphan = [];
try {
var L = window.localStorage;
for (var i = 0; i < L.length; i++) {
var kk = L.key(i);
if (/^review-mastery:(new-university-chemistry|advanced-math):[ABC]\d{2}$/.test(kk)) orphan.push(kk);
}
} catch (e) {}
orphan.forEach(function (kk) { lsDel(kk); });
lsPut(LS_MIGRATED_V3, "1");
return moved;
}
function migrateLegacy() {
if (lsRaw(LS_MIGRATED)) return;
var raw = lsRaw(LS_LEGACY);
if (raw) {
var map = {};
try { map = JSON.parse(raw) || {}; } catch (e) { map = {}; }
DATA.subjects.forEach(function (s) {
(s.knowledgePoints || []).forEach(function (k) {
if (!map[k.id]) return;
var key = mkeyOf(s.id, k.id);
if (lsRaw(key) === null) lsPut(key, "1");
});
});
}
lsPut(LS_MIGRATED, "1");
}
function defaultSubjectId() {
for (var i = 0; i < DATA.subjects.length; i++) {
if (DATA.subjects[i].defaultSubject === true) return DATA.subjects[i].id;
}
return DATA.subjects[0].id;
}
function pickSubject() {
var seen = lsGet(LS_SEEN, null);
var vis = visSubjects(), id;
if (seen === null || !Array.isArray(seen)) {
id = defaultSubjectId();
} else {
var unseen = vis.filter(function (s) { return seen.indexOf(s.id) === -1; });
if (unseen.length) {
id = unseen[unseen.length - 1].id;
} else {
var last = lsGet(LS_ACTIVE, null);
var hit = vis.some(function (s) { return s.id === last; });
id = hit ? last : defaultSubjectId();
}
}
if (archivedOf(id)) {
var dv = defaultSubjectId();
id = !archivedOf(dv) ? dv : (vis.length ? vis[0].id : id);
}
lsSet(LS_SEEN, DATA.subjects.map(function (s) { return s.id; }));
return id;
}
var themeBtn = byId("themeBtn");
function applyTheme(t) {
if (t) document.documentElement.setAttribute("data-theme", t);
else document.documentElement.removeAttribute("data-theme");
themeBtn.textContent = isDark() ? "浅色" : "深色";
}
function isDark() {
var t = document.documentElement.getAttribute("data-theme");
if (t) return t === "dark";
return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
}
themeBtn.addEventListener("click", function () {
var next = isDark() ? "light" : "dark";
applyTheme(next);
lsSet(LS_THEME, next);
var s = snap();
s.prefs.theme = next;
commitSnap();
syncMarkDirty();
});
var skinBtn = byId("skinBtn");
var SKIN_INTRO_T = 0;
function skinOf() {
return document.documentElement.getAttribute("data-skin") || "";
}
function applySkin(v) {
if (v === SKIN_KIMETSU) document.documentElement.setAttribute("data-skin", SKIN_KIMETSU);
else document.documentElement.removeAttribute("data-skin");
if (!skinBtn) return;
var on = v === SKIN_KIMETSU;
skinBtn.textContent = on ? "皮肤 · 鬼灭" : "皮肤 · 默认";
skinBtn.setAttribute("aria-pressed", on ? "true" : "false");
skinBtn.title = on ? "当前：鬼灭之刃 · 炭治郎（点一下换回默认）" : "换一套观感：鬼灭之刃 · 炭治郎";
}
if (skinBtn) skinBtn.addEventListener("click", function () {
var next = skinOf() === SKIN_KIMETSU ? "" : SKIN_KIMETSU;
applySkin(next);
lsSet(LS_SKIN, next || "default");
var s = snap();
s.prefs.skin = next || "default";
commitSnap();
syncMarkDirty();
var root = document.documentElement;
if (next) {
root.classList.add("sk-enter");
if (SKIN_INTRO_T) clearTimeout(SKIN_INTRO_T);
SKIN_INTRO_T = setTimeout(function () { root.classList.remove("sk-enter"); }, 2700);
} else if (root.classList.contains("sk-enter")) {
root.classList.remove("sk-enter");
}
if (typeof showToast === "function") {
showToast(next ? "已披上羽织 · 市松纹与炭火配色" : "已换回默认观感");
}
});
var recallBtn = byId("recallBtn");
function applyRecallBtn() {
if (!recallBtn) return;
var on = recallOn(SID);
recallBtn.textContent = on ? "回忆模式 · 开" : "回忆模式";
recallBtn.setAttribute("aria-pressed", on ? "true" : "false");
recallBtn.title = on ? "当前科目已开：点一下关闭" : "先自己回忆，点开才看内容；不记录、不计入统计";
}
recallBtn.addEventListener("click", function () {
var s = snap(), on;
if (!s.prefs || typeof s.prefs !== "object") s.prefs = {};
if (!s.prefs.rcl || typeof s.prefs.rcl !== "object") s.prefs.rcl = {};
on = !recallOn(SID);
s.prefs.rcl[SID] = on ? 1 : 0;
commitSnap();
syncMarkDirty();
applyRecallBtn();
renderGroups();
renderProgress();
qzToast(on ? "回忆模式已开：先自己想，再点开核对（不计入统计）" : "回忆模式已关");
});
var moreBtn = byId("moreBtn");
var moreMenu = byId("moreMenu");
function closeMore() { moreMenu.hidden = true; moreBtn.setAttribute("aria-expanded", "false"); }
moreBtn.addEventListener("click", function (e) {
e.stopPropagation();
var open = moreMenu.hidden;
moreMenu.hidden = !open;
moreBtn.setAttribute("aria-expanded", open ? "true" : "false");
});
document.addEventListener("click", function (e) {
if (moreMenu.hidden) return;
if (moreMenu.contains(e.target) || moreBtn.contains(e.target)) return;
closeMore();
});
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && !moreMenu.hidden) closeMore();
});
function readingOn() { return document.body.classList.contains("reading"); }
document.addEventListener("keydown", function (e) {
var isF = (e.key === "f" || e.key === "F");
var isEsc = (e.key === "Escape" || e.keyCode === 27);
if (!isF && !isEsc) return;
if (e.ctrlKey || e.metaKey || e.altKey) return;
var t = e.target;
if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" ||
t.isContentEditable)) return;
if (document.body.classList.contains("mode-quiz") ||
document.body.classList.contains("mode-learn") ||
document.body.classList.contains("drawerOpen")) return;
if (isEsc) {
if (!readingOn()) return;
e.preventDefault();
document.body.classList.remove("reading");
qzToast("已退出焦点阅读");
return;
}
e.preventDefault();
if (readingOn()) {
document.body.classList.remove("reading");
qzToast("已退出焦点阅读");
} else {
document.body.classList.add("reading");
qzToast("焦点阅读：只留卡片，按 F 或 Esc 恢复");
}
});
["themeBtn", "printBtn", "syncBtn", "recallBtn"].forEach(function (id) {
byId(id).addEventListener("click", closeMore);
});
var compactMq = window.matchMedia ? window.matchMedia("(max-width:560px)") : null;
var tightMq = window.matchMedia ? window.matchMedia("(max-width:480px)") : null;
function compactActs() {
var acts = document.querySelector(".acts");
if (!acts || !moreMenu) return;
var themeBtn = byId("themeBtn");
["tocBtn", "searchBtn", "favBtn"].forEach(function (id) {
var b = byId(id);
if (!b) return;
if (compactMq && compactMq.matches) {
if (b.parentNode !== moreMenu) moreMenu.insertBefore(b, themeBtn);
} else {
if (b.parentNode !== acts) acts.insertBefore(b, moreBtn);
}
});
["formulaBtn", "mapBtn"].forEach(function (id) {
var b = byId(id);
if (!b) return;
if (tightMq && tightMq.matches) {
if (b.parentNode !== moreMenu) moreMenu.insertBefore(b, themeBtn);
} else {
if (b.parentNode !== acts) acts.insertBefore(b, moreBtn);
}
});
var ovB = byId("ovBtn"), brandBox = document.querySelector(".brand"), ovP = byId("ovPanel");
if (ovB && brandBox) {
if (tightMq && tightMq.matches) {
if (ovB.parentNode !== moreMenu) moreMenu.insertBefore(ovB, themeBtn);
} else if (ovB.parentNode !== brandBox && ovP) {
brandBox.insertBefore(ovB, ovP);
}
}
closeMore();
updateSubjectsHint();
}
function updateSubjectsHint() {
if (!subjectsBox) return;
if (subjectsBox.scrollWidth > subjectsBox.clientWidth + 2) subjectsBox.classList.add("canscroll");
else subjectsBox.classList.remove("canscroll");
}
if (compactMq) {
if (compactMq.addEventListener) compactMq.addEventListener("change", compactActs);
else if (compactMq.addListener) compactMq.addListener(compactActs);
}
if (tightMq) {
if (tightMq.addEventListener) tightMq.addEventListener("change", compactActs);
else if (tightMq.addListener) tightMq.addListener(compactActs);
}
window.addEventListener("resize", function () { updateSubjectsHint(); });
compactActs();
var subjectsBox = byId("subjects");
var ovBtn = byId("ovBtn");
var ovPanel = byId("ovPanel");
var ovList = byId("ovList");
var examBar = byId("examBar");
var examSegs = byId("examSegs");
var examNeed = byId("examNeed");
function examFormatOf(sub) {
var f = sub && sub.examFormat;
return (f && f.items && f.items.length) ? f : null;
}
function examSplitOf(sub) {
var f = examFormatOf(sub);
if (!f) return false;
for (var i = 0; i < f.items.length; i++) if (f.items[i].type === "单选" || f.items[i].type === "多选") return true;
return false;
}
function examAnswerRaw(ex) {
var s = String((ex && ex.a) || "");
var m = s.match(/^<p><b>答案[：:]([\s\S]*?)<\/b>/);
if (!m) return null;
if (m[1].trim()) return m[1].trim();
var rest = s.slice(m.index + m[0].length).match(/^([^<]*)/);
return rest ? rest[1].trim() : "";
}
function examMultiEx(ex) {
var raw = examAnswerRaw(ex);
return raw !== null && /^[A-F]{2,6}$/.test(raw);
}
function examKeyOf(sub, row) {
var t = (row && row.ex && row.ex.type) || "";
if (t === "选择" && examSplitOf(sub)) return (row.it && row.it.ma && row.it.ma.length) ? "多选" : "单选";
return t;
}
function examKeyOfEx(sub, ex) {
var t = (ex && ex.type) || "";
if (t === "选择" && examSplitOf(sub)) return examMultiEx(ex) ? "多选" : "单选";
return t;
}
function examTypeHit(sub, row, want) {
if (!want || want === "全部") return true;
if (examKeyOf(sub, row) === want) return true;
return !!row && !!row.ex && row.ex.type === want;
}
function examScoreOf(sub, type) {
var f = examFormatOf(sub);
if (!f) return 0;
for (var i = 0; i < f.items.length; i++) if (f.items[i].type === type) return f.items[i].score || 0;
return 0;
}
function examCountOf(sub, type) {
var n = 0, list = (sub && sub.knowledgePoints) || [];
for (var i = 0; i < list.length; i++) {
var ex = list[i].examples || [];
for (var j = 0; j < ex.length; j++) if (examKeyOfEx(sub, ex[j]) === type) n++;
}
return n;
}
function examGapOf(sub, item, total) {
var n = examCountOf(sub, item.type);
var share = total ? (item.score || 0) / total : 0;
return (share >= 0.15 && n < 5) ? n : -1;
}
function renderExamBar() {
var sub = cur(), f = examFormatOf(sub);
if (!f) {
examBar.hidden = true;
examSegs.innerHTML = "";
examNeed.textContent = "";
examNeed.hidden = true;
return;
}
examBar.hidden = false;
examSegs.innerHTML = "";
var total = f.total || 0, i;
for (i = 0; i < f.items.length; i++) {
(function (item) {
var n = examCountOf(sub, item.type);
var share = total ? Math.round((item.score || 0) / total * 100) : 0;
var b = el("button", "examseg");
b.type = "button";
b.setAttribute("data-type", item.type);
b.setAttribute("data-score", String(item.score || 0));
b.appendChild(txt("span", "nm", item.label || item.type));
b.appendChild(txt("span", "sc", (item.score || 0) + " 分"));
if (examGapOf(sub, item, total) >= 0) b.appendChild(txt("span", "gap", "题少"));
b.title = (item.label || item.type) + " " + (item.score || 0) + " 分（占 " + share + "%）" +
(item.each ? " · 每题 " + item.each + " 分" : "") + " · 程序内 " +
n + " 道" + (item.hint ? "\n" + item.hint : "") + "\n点击只练这一题型";
b.addEventListener("click", function () { qzPracticeType(item.type, item.label || item.type); });
examSegs.appendChild(b);
})(f.items[i]);
}
if (total) examSegs.appendChild(txt("span", "examsum", "共 " + total + " 分"));
var need = [];
if (f.carry && f.carry.length) need.push("需带：" + f.carry.join("、"));
if (f.banned) need.push(f.banned);
examNeed.textContent = need.join("；");
examNeed.hidden = !need.length;
}
function qzPracticeType(type, label) {
if (!QZ_READY) { qzToast("题库未加载，无法按题型练习"); return; }
if (!QZ.on) qzEnter();
QZ.pool = qzPoolOf(SID);
QZ.cfg.sec = "全部";
QZ.cfg.type = type;
QZ.cfg.order = "seq";
var list = qzBuildList();
if (!list.length) {
qzRenderSetup();
qzShow("setup");
qzToast("「" + label + "」暂无可用题目");
return;
}
qzRenderSetup();
qzStartRun(list, label);
}
function renderSubjects() {
var s = cur();
byId("subject").textContent = s.name || APP_NAME;
document.title = APP_NAME + (s.name ? " · " + s.name : "");
var scope = byId("scope");
if (s.examScope) { scope.textContent = s.examScope; scope.hidden = false; }
else { scope.textContent = ""; scope.hidden = true; }
renderExamBar();
var vis = visSubjects();
var many = vis.length > 1;
subjectsBox.innerHTML = "";
subjectsBox.hidden = !many;
ovBtn.hidden = !many;
if (!many) { closeOverview(); return; }
vis.forEach(function (sub) {
var b = txt("button", "tab", sub.name || sub.id);
b.type = "button";
b.setAttribute("aria-selected", sub.id === SID ? "true" : "false");
b.addEventListener("click", function () {
if (sub.id === SID) return;
switchSubject(sub.id);
});
subjectsBox.appendChild(b);
});
updateSubjectsHint();
var selBtn = subjectsBox.querySelector('[aria-selected="true"]');
if (selBtn && subjectsBox.scrollWidth > subjectsBox.clientWidth + 2) {
var sl = subjectsBox.scrollLeft, vw = subjectsBox.clientWidth;
var l = selBtn.offsetLeft, r = l + selBtn.offsetWidth;
if (l < sl) subjectsBox.scrollLeft = Math.max(0, l - 8);
else if (r > sl + vw) subjectsBox.scrollLeft = r - vw + 8;
}
}
function renderOverview() {
var vis = visSubjects();
if (vis.length < 2) return;
ovList.innerHTML = "";
vis.forEach(function (sub) {
var row = el("button", "ovrow");
row.type = "button";
row.setAttribute("aria-current", sub.id === SID ? "true" : "false");
row.appendChild(txt("span", "", sub.name || sub.id));
row.appendChild(txt("span", "", countDone(sub) + " / " + (sub.knowledgePoints || []).length));
row.addEventListener("click", function () {
closeOverview();
if (sub.id === SID) { resetFilters(); renderAll(); return; }
switchSubject(sub.id);
});
ovList.appendChild(row);
});
}
function openOverview() {
if (SPLIT && !splitAllSubjectsReady()) { needAllSubjects(function (ok) { if (ok) openOverview(); }); return; }
renderOverview();
ovPanel.hidden = false;
ovBtn.setAttribute("aria-expanded", "true");
}
function closeOverview() {
ovPanel.hidden = true;
ovBtn.setAttribute("aria-expanded", "false");
}
ovBtn.addEventListener("click", function () {
if (ovPanel.hidden) openOverview(); else closeOverview();
});
document.addEventListener("click", function (e) {
if (ovPanel.hidden) return;
if (ovPanel.contains(e.target) || ovBtn.contains(e.target)) return;
closeOverview();
});
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && !ovPanel.hidden) closeOverview();
});
function resetFilters() {
filters.level = "全部";
filters.form = "全部";
filters.source = "全部";
filters.notes = "全部";
filters.mastery = "全部";
filters.ever = "全部";
}
function sourcesOf(list) {
var out = [];
SOURCE_ORDER.forEach(function (s) {
for (var i = 0; i < list.length; i++) {
if (list[i].source === s) { out.push(s); return; }
}
});
list.forEach(function (k) {
if (k.source && out.indexOf(k.source) === -1) out.push(k.source);
});
return out;
}
function activeFilterCount() {
var n = 0;
if (filters.level !== "全部") n++;
if (filters.form !== "全部") n++;
if (filters.source !== "全部") n++;
if (filters.notes !== "全部") n++;
if (filters.mastery !== "全部") n++;
if (filters.ever !== "全部") n++;
return n;
}
function refreshInlineProg() {
var ip = byId("inlineProg");
if (!ip) return;
var list = pts();
var done = list.filter(function (k) { return isCountedDone(k.id); }).length;
ip.textContent = "已完成 " + done + " / " + list.length;
}
function renderFilters() {
var box = byId("filters");
box.innerHTML = "";
var list = pts();
var bar = el("div", "filterbar");
var toggle = txt("button", "filterToggle", "筛选 ");
toggle.type = "button";
toggle.setAttribute("aria-expanded", filterOpen ? "true" : "false");
var cnt = txt("span", "filterCount", String(activeFilterCount()));
if (activeFilterCount() === 0) cnt.hidden = true;
toggle.appendChild(cnt);
toggle.appendChild(txt("span", "caret", "▸"));
toggle.addEventListener("click", function () {
filterOpen = !filterOpen;
var fb = box.querySelector(".facetbox");
if (fb) fb.hidden = !filterOpen;
toggle.setAttribute("aria-expanded", filterOpen ? "true" : "false");
});
bar.appendChild(toggle);
["全部"].concat(LEVEL_ORDER.filter(function (l) {
return list.some(function (k) { return k.level === l; });
})).forEach(function (lv) {
var q = txt("button", "chip", lv);
q.type = "button";
q.setAttribute("data-quick-level", lv);
q.setAttribute("aria-pressed", filters.level === lv ? "true" : "false");
q.addEventListener("click", function () {
filters.level = lv;
renderFilters();
renderGroups();
});
bar.appendChild(q);
});
var onlyUndone = txt("button", "chip", "只看未掌握");
onlyUndone.type = "button";
onlyUndone.id = "onlyUndone";
onlyUndone.setAttribute("data-toggle", "mastery");
onlyUndone.setAttribute("aria-pressed", filters.mastery === "未掌握" ? "true" : "false");
onlyUndone.addEventListener("click", function () {
filters.mastery = (filters.mastery === "未掌握") ? "全部" : "未掌握";
onlyUndone.setAttribute("aria-pressed", filters.mastery === "未掌握" ? "true" : "false");
var m = activeFilterCount();
cnt.textContent = String(m);
cnt.hidden = m === 0;
clear.hidden = m === 0;
renderGroups();
});
bar.appendChild(onlyUndone);
var everN = qzEverCount(SID);
var everTotal = qzEverTotal();
var everChip = txt("button", "chip chip-ever", "曾错过");
everChip.type = "button";
everChip.id = "everChip";
everChip.setAttribute("aria-pressed", filters.ever === "曾错过" ? "true" : "false");
everChip.setAttribute("data-empty", everN ? "false" : "true");
everChip.title = everN
? "只看有曾错题的知识点（本科目 " + everN + " 道题答错过，已改正的也算）"
: "本科目还没有答错过的题";
var everNum = txt("span", "evern", String(everN));
everNum.setAttribute("aria-hidden", "true");
everChip.appendChild(everNum);
everChip.addEventListener("click", function () {
if (!qzEverCount(SID)) { showToast("本科目还没有答错过的题——刷一组题，答错的会自动收进来", 2600); return; }
filters.ever = (filters.ever === "曾错过") ? "全部" : "曾错过";
renderFilters();
renderGroups();
});
bar.appendChild(everChip);
var everLink = txt("button", "everlink", "题目集 " + everTotal + " 道 ›");
everLink.type = "button";
everLink.id = "everOpen";
everLink.setAttribute("data-on", filters.ever === "曾错过" ? "true" : "false");
everLink.setAttribute("aria-haspopup", "dialog");
everLink.setAttribute("aria-expanded", "false");
everLink.title = "打开「曾错过题目集」：全部科目 " + everTotal + " 道答错过的题，按科目分组";
if (!everTotal) everLink.hidden = true;
everLink.addEventListener("click", function () { openEver(); });
bar.appendChild(everLink);
var inlineProg = txt("span", "inlineprog", "");
inlineProg.id = "inlineProg";
inlineProg.setAttribute("aria-live", "polite");
bar.appendChild(inlineProg);
var clear = txt("button", "filterClear", "清除筛选");
clear.type = "button";
if (activeFilterCount() === 0) clear.hidden = true;
clear.addEventListener("click", function () {
resetFilters();
renderFilters();
renderGroups();
});
bar.appendChild(clear);
box.appendChild(bar);
var fbox = el("div", "facetbox");
if (!filterOpen) fbox.hidden = true;
facet("级别", "level", ["全部"].concat(LEVEL_ORDER.filter(function (l) {
return list.some(function (k) { return k.level === l; });
})));
facet("考查形态", "form", ["全部"].concat(FORM_ORDER.filter(function (f) {
return list.some(function (k) { return (k.forms || []).indexOf(f) !== -1; });
})));
facet("来源层级", "source", ["全部"].concat(sourcesOf(list)));
facet("笔记", "notes", ["全部", "有笔记"]);
box.appendChild(fbox);
function facet(label, key, options) {
var row = el("div", "facet");
row.appendChild(txt("span", "flabel", label));
options.forEach(function (opt) {
var b = txt("button", "chip", opt);
b.type = "button";
b.setAttribute("aria-pressed", filters[key] === opt ? "true" : "false");
b.addEventListener("click", function () {
filters[key] = opt;
row.querySelectorAll(".chip").forEach(function (c) {
c.setAttribute("aria-pressed", c.textContent === opt ? "true" : "false");
});
var m = activeFilterCount();
cnt.textContent = String(m);
cnt.hidden = m === 0;
clear.hidden = m === 0;
renderGroups();
});
row.appendChild(b);
});
fbox.appendChild(row);
}
refreshInlineProg();
}
function recallOn(sid) {
var p = snap().prefs || {};
var m = p.rcl;
return !!(m && typeof m === "object" && m[sid] === 1);
}
function recallGate(f, label) {
f.classList.add("rlocked");
var b = el("button", "rgate");
b.type = "button";
b.textContent = "先回忆：" + label + "——说得出来再点开核对";
b.title = "回忆模式只影响显示：不记录对错，也不计入任何统计";
b.addEventListener("click", function () {
f.classList.remove("rlocked");
if (b.parentNode) b.parentNode.removeChild(b);
});
f.appendChild(b);
return f;
}
function ensureCardBody(card) {
if (!card || card.getAttribute("data-cbody") !== "0") return;
card.setAttribute("data-cbody", "1");
if (typeof card.__fillBody === "function") card.__fillBody();
}
function ensureAllCardBodies() {
var cards = document.querySelectorAll("#groups .card");
for (var i = 0; i < cards.length; i++) ensureCardBody(cards[i]);
}
function buildCard(k) {
var d = el("details", "card");
d.id = "k-" + k.id;
d.setAttribute("data-level", k.level);
d.setAttribute("data-forms", (k.forms || []).join(","));
d.setAttribute("data-source", k.source || "");
if (isCountedDone(k.id)) d.classList.add("done");
var sum = el("summary");
sum.appendChild(txt("span", "no", k.id));
var nm = txt("span", "nm", k.name);
nm.title = "点开看内容、易错点与最低拿分动作";
sum.appendChild(nm);
var tags = el("span", "tags");
tags.appendChild(txt("span", "badge lv", k.level));
var qzRate = qzRateBadge(k);
if (qzRate) tags.appendChild(qzRate);
if (k.section) tags.appendChild(txt("span", "badge sec", k.section));
if (k.source) tags.appendChild(txt("span", "badge src", k.source));
if (!cur().user) tags.appendChild(txt("span", k.refs ? "badge refs" : "badge none", k.refs ? k.refs : "试卷未出现"));
sum.appendChild(tags);
sum.appendChild(buildNoteBtn(k.id));
var mw = el("span", "mwrap");
var lab = el("label");
var cb = el("input");
cb.type = "checkbox";
cb.checked = isDone(k.id);
cb.id = "m-" + SID + "-" + k.id;
cb.setAttribute("aria-label", "标记已掌握：" + plainLabel(k.name));
lab.appendChild(cb);
lab.appendChild(el("span", "mbox"));
var usr = !!cur().user;
lab.appendChild(txt("span", "mtext", usr ? "学会" : "手动"));
lab.title = usr ? "学完就勾上：这是本科目唯一的完成口径"
: "手动标记为已掌握（只影响「只看未掌握」筛选与复习进度，不改变徽标的自动判定）";
cb.addEventListener("change", function () {
markDone(k.id, cb.checked);
d.classList.toggle("done", cb.checked);
mw.classList.remove("tick");
void mw.offsetWidth;
mw.classList.add("tick");
qzPaintConflict(k.id, qzMasteryOf(SID, k.id));
renderProgress();
renderStats();
if (!ovPanel.hidden) renderOverview();
});
mw.appendChild(lab);
if (isMastered(k.id)) mw.hidden = true;
sum.appendChild(mw);
d.appendChild(sum);
var body = el("div", "body");
d.appendChild(body);
if (SPLIT) {
d.setAttribute("data-cbody", "0");
d.__fillBody = function () { fillCardBody(k, d, body); };
d.addEventListener("toggle", function () {
if (!d.open) return;
ensureCardBody(d);
if (d.getAttribute("data-math") !== "1") { renderMath(d); d.setAttribute("data-math", "1"); }
});
} else {
fillCardBody(k, d, body);
d.addEventListener("toggle", function () {
if (d.open && d.getAttribute("data-math") !== "1") {
renderMath(d);
d.setAttribute("data-math", "1");
}
});
}
return d;
}
function fillCardBody(k, d, body) {
if (k.brief) body.appendChild(buildBrief(k));
var entryBar = buildEntryBar(k);
if (entryBar) body.appendChild(entryBar);
var sigRow = el("div", "bodytagrow");
if (k.signal) {
var sigTag = txt("span", "sigtag", "信号：" + k.signal);
sigTag.title = "题干特征提示（仅作阅读参考，不参与筛选）";
sigRow.appendChild(sigTag);
}
if (k.forms && k.forms.length) {
k.forms.forEach(function (f) { sigRow.appendChild(txt("span", "form", f)); });
}
if (sigRow.childNodes.length) body.appendChild(sigRow);
var rcl = recallOn(SID);
if (k.content) {
var cfield = kpTermField("内容", k.content, k.terms);
body.appendChild(rcl ? recallGate(cfield, "内容") : cfield);
}
if (k.trap) body.appendChild(rcl ? recallGate(field("易错点", k.trap, "warn"), "易错点") : field("易错点", k.trap, "warn"));
if (k.action) body.appendChild(rcl ? recallGate(field("最低拿分动作", k.action, "action"), "动作") : field("最低拿分动作", k.action, "action"));
if (k.methods && k.methods.length) body.appendChild(buildMethods(k));
if (k.links && k.links.length) {
var f = field("关联", "");
var p = f.querySelector("p");
p.className = "reflinks";
k.links.forEach(function (id) {
var target = findPoint(id);
if (!target) { p.appendChild(txt("span", "refchip-id", id)); return; }
p.appendChild(refChip(id, target.name));
});
body.appendChild(f);
}
if (k.network) {
var nbx = buildNetwork(k);
if (nbx) body.appendChild(nbx);
}
if (!rcl) {
var kbx = buildBacklinks(k);
if (kbx) body.appendChild(kbx);
}
var asbx = buildAssoc(k);
if (asbx) body.appendChild(asbx);
if (k.examPattern) body.appendChild(field("考法模式", k.examPattern));
if (k.note) {
var nf = field("强调度", "");
var np = nf.querySelector("p");
var sp = txt("span", "low", k.note);
np.appendChild(sp);
body.appendChild(nf);
}
var noteBoxKp = buildNoteBox(k.id);
body.appendChild(noteBoxKp);
if (hasNote(SID, noteKeyKp(k.id))) { d.classList.add("hasnote"); noteBoxKp.hidden = false; }
if (k.examples && k.examples.length) body.appendChild(buildExamples(k));
body.appendChild(buildEssBtn(k));
body.appendChild(buildPlainFb(k));
noteAutosizeAll(body);
}
function kpBarText(st) {
if (!st || !st.total) return "";
if (!st.done) return "还没练过 · 共 " + st.total + " 道";
var bad = st.wrong + (st.cons || 0);
return "已做 " + st.done + "/" + st.total + (bad ? " · 没改对 " + bad + " 道" : " · 全改对");
}
function kpPaintBar(box, kid) {
if (!box) return;
var st = qzKpStat(SID, kid);
if (!st || !st.total) return;
var n = box.querySelector("[data-qzp] .n"), h = box.querySelector(".qzbarHint");
if (n) n.textContent = st.total + " 题";
if (h) h.textContent = kpBarText(st);
}
function buildLearnBtn(k) {
var b = el("button", "qzbarBtn lzbtn");
b.type = "button";
b.appendChild(txt("span", "ico", "◐"));
b.appendChild(document.createTextNode("从零学"));
b.title = "讲解 → 完整示范 → 遮答案重做，约 " + (LN_BEATS * 2) + " 分钟；不判分、不改掌握度";
b.addEventListener("click", function () { lnOpen(k.id); });
return b;
}
function buildEntryBar(k) {
var st = qzKpStat(SID, k.id);
var hasT = lnHasTeach(SID, k.id);
if (!hasT && (!st || !st.total)) return null;
var box = el("div", "qzbar");
box.setAttribute("data-kp", k.id);
if (hasT) box.appendChild(buildLearnBtn(k));
if (st && st.total) buildKpPractice(k, box);
return box;
}
function buildKpPractice(k, box) {
var st = qzKpStat(SID, k.id);
if (!st || !st.total) return null;
var own = box || el("div", "qzbar");
own.setAttribute("data-kp", k.id);
var b = el("button", "qzbarBtn");
b.type = "button";
b.setAttribute("data-qzp", "1");
b.appendChild(txt("span", "ico", "▶"));
b.appendChild(document.createTextNode("练这个考点"));
b.appendChild(txt("span", "n", st.total + " 题"));
b.title = "只出「" + k.name + "」的 " + st.total + " 道题，直接开始";
b.addEventListener("click", function () { qzPracticeKp(k.id); });
own.appendChild(b);
own.appendChild(txt("span", "qzbarHint", kpBarText(st)));
return own;
}
function buildMethods(k) {
var f = el("div", "field");
f.appendChild(txt("span", "k", "解题方法"));
var box = el("div", "mthbox");
k.methods.forEach(function (m, i) {
if (!m) return;
var one = el("div", "mth");
var head = el("div", "mthhead");
head.appendChild(txt("span", "mthno", "方法" + (i + 1)));
if (m.name) head.appendChild(txt("span", "mthname", m.name));
if (m.source) head.appendChild(txt("span", "badge src", m.source));
one.appendChild(head);
var steps = m.steps || [];
if (steps.length) {
var ol = el("ol", "mthsteps");
steps.forEach(function (s) { if (s) ol.appendChild(txt("li", "", s)); });
one.appendChild(ol);
}
if (m.when) one.appendChild(txt("p", "mthwhen", "适用条件：" + m.when));
box.appendChild(one);
});
f.appendChild(box);
return f;
}
function refChip(id, name) {
var a = el("a", "refchip refjump");
a.href = "#k-" + id;
a.setAttribute("data-jump", id);
a.title = id + " " + (name || "");
a.appendChild(txt("span", "refchip-id", id));
a.appendChild(txt("span", "refchip-name", name || ""));
a.addEventListener("click", function (ev) {
ev.preventDefault();
jumpToPoint(id);
});
return a;
}
function pointLink(id) {
var target = findPoint(id);
if (!target) return document.createTextNode(id);
return refChip(id, target.name);
}
function buildNetwork(k) {
var f = el("div", "field");
f.appendChild(txt("span", "k", "知识网络"));
var box = el("div", "netbox");
var defs = [["prerequisite", "前置"], ["contrast", "对比"], ["next", "后续"]];
defs.forEach(function (pair) {
var ids = (k.network && k.network[pair[0]]) || [];
ids = ids.slice();
if (pair[0] === "contrast") {
var as = qzAssocOf(SID, k), seen = {}, ai;
for (ai = 0; ai < ids.length; ai++) seen[ids[ai]] = 1;
for (ai = 0; ai < as.length; ai++) {
if (as[ai].t && !seen[as[ai].t]) { seen[as[ai].t] = 1; ids.push(as[ai].t); }
}
}
if (!ids.length) return;
var line = el("div", "netline");
line.appendChild(txt("span", "netlab", pair[1] + "："));
ids.forEach(function (id) {
if (!id) return;
var target = findPoint(id);
if (!target) { line.appendChild(txt("span", "refchip-id", id)); return; }
line.appendChild(refChip(id, target.name));
});
box.appendChild(line);
});
if (!box.childNodes.length) return null;
f.appendChild(box);
return f;
}
function buildBacklinks(k) {
var list = kgBackOf(k.id), paths = kgPathRefs(k.id), i, one, target;
if (!list.length && !paths.length) return null;
var f = el("div", "field");
f.appendChild(txt("span", "k", "被引用 " + (list.length + paths.length) + " 处"));
var box = el("div", "netbox");
if (list.length) {
var line = el("div", "netline");
line.appendChild(txt("span", "netlab", "引用方："));
var ORDER = { "前置": 1, "后续": 2, "对比": 3, "关联": 4 };
var arr = list.slice();
arr.sort(function (a, b) {
var da = ORDER[a.kind] || 9, db = ORDER[b.kind] || 9;
if (da !== db) return da - db;
return a.kid < b.kid ? -1 : (a.kid > b.kid ? 1 : 0);
});
for (i = 0; i < arr.length; i++) {
target = findPointIn(arr[i].sid, arr[i].kid);
if (!target) continue;
one = refChip(arr[i].kid, target.name);
one.title = arr[i].kind + "：" + arr[i].kid + " " + target.name;
line.appendChild(one);
}
box.appendChild(line);
}
if (paths.length) {
var pline = el("div", "netline");
pline.appendChild(txt("span", "netlab", "学习路径："));
var seen = {}, shown = 0;
for (i = 0; i < paths.length && shown < 3; i++) {
var pk = paths[i].sid + "#" + (paths[i].no || "");
if (seen[pk]) continue;
seen[pk] = 1;
shown++;
pline.appendChild(txt("span", "refchip-name", "第 " + (paths[i].no || "?") + " 段「" + (paths[i].t || "") + "」"));
}
if (paths.length > shown) pline.appendChild(txt("span", "refchip-name", "等 " + paths.length + " 处"));
box.appendChild(pline);
}
f.appendChild(box);
return f;
}
function buildExamples(k) {
var box = el("div", "examples");
var head = el("div", "exhead");
head.appendChild(txt("span", "exlabel", "例题"));
head.appendChild(txt("span", "excount", qzExCountText(SID, k.id, k.examples.length)));
var toggleAll = txt("button", "extoggle", "全部展开");
toggleAll.type = "button";
toggleAll.setAttribute("data-ex-toggle", k.id);
toggleAll.addEventListener("click", function () {
var sols = box.querySelectorAll(".exsol");
var anyOpen = false;
for (var i = 0; i < sols.length; i++) if (sols[i].open) { anyOpen = true; break; }
for (var j = 0; j < sols.length; j++) sols[j].open = !anyOpen;
toggleAll.textContent = anyOpen ? "全部展开" : "全部收起";
});
head.appendChild(toggleAll);
box.appendChild(head);
k.examples.forEach(function (ex, i) {
var item = el("div", "ex");
item.setAttribute("data-exi", String(i));
var h = el("div", "exhead");
h.appendChild(txt("span", "extype", ex.type));
h.appendChild(txt("span", "exno", "第 " + (i + 1) + " 题"));
if (ex.from) h.appendChild(txt("span", "exfrom", ex.from));
var doneTag = txt("span", "exdone", "");
doneTag.hidden = true;
h.appendChild(doneTag);
h.appendChild(buildGuessBtn(k.id, i));
h.appendChild(buildFavBtn(k.id, i));
h.appendChild(buildNoteBtn(k.id, i));
item.appendChild(h);
var wrongLine = txt("p", "exwrong", "");
wrongLine.hidden = true;
item.appendChild(wrongLine);
var q = el("p", "exq");
q.innerHTML = codeAwareHtml(ex.q);
item.appendChild(q);
var sol = el("details", "exsol");
var sm = el("summary");
sm.appendChild(txt("span", "caret2", "▸"));
var label = txt("span", "exsol-text", "看解析");
sm.appendChild(label);
sol.addEventListener("toggle", function () {
label.textContent = sol.open ? "收起解析" : "看解析";
});
sol.appendChild(sm);
var a = el("div", "sol");
a.innerHTML = codeAwareHtml(ex.a);
sol.appendChild(a);
item.appendChild(sol);
item.appendChild(buildNoteBox(k.id, i));
qzPaintEx(item, k.id, i);
box.appendChild(item);
});
return box;
}
function buildGuessBtn(kid, i) {
var b = el("button", "exgzbtn");
b.type = "button";
b.setAttribute("data-exgz", kid + "|" + i);
b.setAttribute("aria-pressed", "false");
b.appendChild(txt("span", "exgzico", "蒙"));
b.appendChild(txt("span", "exgztext", "标一下"));
b.hidden = true;
b.addEventListener("click", function () {
var key = qzKeyAt(SID, kid, i);
if (!key || !qzToggleGuessByKey(SID, key)) return;
qzRefreshKp(kid);
qzToast(qzGuessOn(qzExRec(SID, kid, i)) ? "已标记为「蒙对」，可在设置页单独重练" : "已取消蒙对标记");
});
return b;
}
function field(label, text, variant) {
var f = el("div", "field" + (variant ? " field-" + variant : ""));
f.appendChild(txt("span", "k", label));
var p = el("p");
p.innerHTML = safeHtml(text);
f.appendChild(p);
return f;
}
function buildBrief(k) {
var box = el("div", "kbrief");
box.appendChild(txt("p", "", k.brief));
if (k.analogy) {
var a = el("p", "ana");
a.appendChild(txt("b", "", "打个比方："));
a.appendChild(document.createTextNode(k.analogy));
box.appendChild(a);
}
return box;
}
function kpMathSpan(src, i) {
if (src.charAt(i) !== "\\") return 0;
var c = src.charAt(i + 1), j;
if (c === "(") { j = src.indexOf("\\)", i + 2); if (j > 0) return j + 2 - i; }
if (c === "[") { j = src.indexOf("\\]", i + 2); if (j > 0) return j + 2 - i; }
return 0;
}
function kpWordChar(ch) { return ch ? /[A-Za-z0-9_]/.test(ch) : false; }
function kpTermHtml(text, terms) {
var src = String(text == null ? "" : text), keys = [], t, i;
if (terms) for (t in terms) if (has0(terms, t) && t) keys.push(t);
if (!keys.length) return safeHtml(src);
keys.sort(function (a, b) { return b.length - a.length; });
var used = {}, out = "", last = 0, n = src.length;
i = 0;
while (i < n) {
var span = kpMathSpan(src, i);
if (span) { i += span; continue; }
var hit = "", j, key;
for (j = 0; j < keys.length; j++) {
key = keys[j];
if (used[key]) continue;
if (src.substr(i, key.length) !== key) continue;
if (kpWordChar(key.charAt(0)) && i > 0 && kpWordChar(src.charAt(i - 1))) continue;
if (kpWordChar(key.charAt(key.length - 1)) && kpWordChar(src.charAt(i + key.length))) continue;
hit = key;
break;
}
if (!hit) { i++; continue; }
used[hit] = 1;
var end = i + hit.length, cut = end, close;
if (src.charAt(end) === "（") {
close = src.indexOf("）", end);
if (close > 0 && close - end <= 30) {
var seg = src.slice(end, close + 1), blocked = false, q;
for (q = 0; q < keys.length; q++) {
if (!used[keys[q]] && keys[q] !== hit && seg.indexOf(keys[q]) >= 0) { blocked = true; break; }
}
if (!blocked) {
cut = close + 1;
if (src.charAt(cut) === "。") cut++;
}
}
}
out += safeHtml(src.slice(last, i));
out += '<span class="trm" role="button" tabindex="0" aria-expanded="false" data-t="' +
escText(hit) + '">' + escText(hit) + '</span>';
out += safeHtml(src.slice(end, cut));
out += '<span class="trmdef" hidden><b>释义</b> ' + safeHtml(terms[hit]) + '</span>';
i = cut;
last = cut;
}
return out + safeHtml(src.slice(last));
}
function kpBindTerm(sp) {
var defOf = function () {
var d = sp.nextSibling;
while (d && !(d.nodeType === 1 && /(^|\s)trmdef(\s|$)/.test(d.className))) d = d.nextSibling;
return d;
};
var toggle = function (ev) {
if (ev) { ev.preventDefault(); ev.stopPropagation(); }
var d = defOf();
if (!d) return;
d.hidden = !d.hidden;
sp.setAttribute("aria-expanded", d.hidden ? "false" : "true");
};
sp.addEventListener("click", toggle);
sp.addEventListener("keydown", function (ev) {
var k = ev.key || "";
if (k === "Enter" || k === " " || k === "Spacebar") toggle(ev);
});
}
function kpTermField(label, text, terms) {
if (!terms) return field(label, text);
var f = el("div", "field");
f.appendChild(txt("span", "k", label));
var p = el("p");
p.innerHTML = kpTermHtml(text, terms);
var ts = p.querySelectorAll(".trm"), i;
for (i = 0; i < ts.length; i++) kpBindTerm(ts[i]);
f.appendChild(p);
return f;
}
function buildPlainFb(k) {
var row = el("div", "kpfoot");
var b = el("button", "plainfb");
b.type = "button";
var n = plainCount(SID, k.id);
b.textContent = n ? "还是没看懂（已记 " + n + " 次）" : "这段没看懂，记一下";
b.title = "只做记录：攒够次数我会先给这个考点补白话讲解；不影响掌握度、进度与三态";
b.addEventListener("click", function () {
var c = plainMark(SID, k.id);
b.textContent = "已记下（第 " + c + " 次）· 会优先补这一课";
b.disabled = true;
qzRenderPlain();
});
row.appendChild(b);
row.appendChild(txt("span", "fbhint", "看不懂就点一下，不会扣分"));
return row;
}
function matches(k, everKids) {
if (filters.mastery === "未掌握" && isCountedDone(k.id)) return false;
if (filters.mastery === "已掌握" && !isCountedDone(k.id)) return false;
if (filters.level !== "全部" && k.level !== filters.level) return false;
if (filters.form !== "全部" && (k.forms || []).indexOf(filters.form) === -1) return false;
if (filters.source !== "全部" && k.source !== filters.source) return false;
if (filters.notes === "有笔记" && !noteCardHas(k.id)) return false;
if (filters.ever === "曾错过" && !(everKids && everKids[k.id])) return false;
return true;
}
function renderGroups() {
var box = byId("groups");
box.innerHTML = "";
var everKids = (filters.ever === "曾错过") ? qzEverKids(SID) : null;
var list = pts().filter(function (k) { return matches(k, everKids); });
if (!pts().length) {
box.appendChild(txt("p", "empty", "该科目暂无知识点。"));
return;
}
if (!list.length) {
box.appendChild(txt("p", "empty", "当前筛选下没有知识点，换一个条件试试。"));
return;
}
var isUser = !!cur().user;
var gnames = isUser ? LEVEL_NAME_USER : LEVEL_NAME;
var hasA = false, ai;
for (ai = 0; ai < list.length; ai++) if (list[ai].level === "A") { hasA = true; break; }
var openedOne = false;
LEVEL_ORDER.forEach(function (lv) {
var inLevel = list.filter(function (k) { return k.level === lv; });
if (!inLevel.length) return;
var total = pts().filter(function (k) { return k.level === lv; }).length;
var done = pts().filter(function (k) { return k.level === lv && isCountedDone(k.id); }).length;
var g = el("details", "grp");
g.setAttribute("data-level", lv);
g.open = (lv === "A") || (!hasA && !openedOne);
if (g.open) openedOne = true;
var s = el("summary");
s.appendChild(el("span", "gbar"));
s.appendChild(txt("span", "gtitle", gnames[lv]));
s.appendChild(txt("span", "gcount", done + " / " + total));
var gprog = el("span", "gprog");
var gi = el("i");
gi.style.width = total ? ((done / total) * 100).toFixed(1) + "%" : "0%";
gprog.appendChild(gi);
s.appendChild(gprog);
s.appendChild(txt("span", "caret", "▸"));
g.appendChild(s);
inLevel.forEach(function (k) { g.appendChild(buildCard(k)); });
box.appendChild(g);
});
var cards = box.querySelectorAll(".card");
for (var ci = 0; ci < cards.length; ci++) {
var cd = cards[ci];
if (cd.open && cd.getAttribute("data-math") !== "1") {
renderMath(cd);
cd.setAttribute("data-math", "1");
}
}
noteAutosizeAll(box);
}
function paintGroupProgress() {
var box = byId("groups");
if (!box || !box.querySelectorAll) return;
var all = pts(), grps = box.querySelectorAll(".grp"), g, i, lv, total, done, cnt, bar;
for (g = 0; g < grps.length; g++) {
lv = grps[g].getAttribute("data-level");
total = 0; done = 0;
for (i = 0; i < all.length; i++) {
if (all[i].level !== lv) continue;
total++;
if (isCountedDone(all[i].id)) done++;
}
cnt = grps[g].querySelector(".gcount");
if (cnt) cnt.textContent = done + " / " + total;
bar = grps[g].querySelector(".gprog i");
if (bar) bar.style.width = total ? (done / total * 100).toFixed(1) + "%" : "0%";
}
}
function renderProgress() {
var list = pts();
var done = list.filter(function (k) { return isCountedDone(k.id); }).length;
var pt = byId("progText");
pt.textContent = "已完成 " + done + " / " + list.length;
if (!SPLIT) { pt.classList.remove("bump"); void pt.offsetWidth; pt.classList.add("bump"); }
var pct = list.length ? (done / list.length) * 100 : 0;
byId("progBar").style.width = pct.toFixed(1) + "%";
var ip = byId("inlineProg");
if (ip) ip.textContent = "已完成 " + done + " / " + list.length;
paintGroupProgress();
renderGrowth();
renderToday();
if (window.__reviewPath && window.__reviewPath.paint) window.__reviewPath.paint();
var pf = byId("printFooter");
if (pf) {
pf.textContent = APP_NAME + " · v" + APP_VERSION + " · 数据 " + DATA_VERSION +
" · 已掌握 " + done + " / " + list.length;
}
var ph = byId("printHead");
var s = cur();
ph.innerHTML = "";
ph.appendChild(txt("b", "", APP_NAME + (s.name ? " · " + s.name : "")));
var extra = [];
if (s.examScope) extra.push(s.examScope);
extra.push("已掌握 " + done + " / " + list.length);
ph.appendChild(document.createTextNode("　" + extra.join("　·　")));
}
function renderStats() {
var list = pts();
var box = byId("stats");
box.innerHTML = "";
var total = 0, doneAll = 0;
LEVEL_ORDER.forEach(function (lv) {
var inLevel = list.filter(function (k) { return k.level === lv; });
if (!inLevel.length) return;
var d = inLevel.filter(function (k) { return isCountedDone(k.id); }).length;
total += inLevel.length;
doneAll += d;
var wrap = el("span");
wrap.appendChild(document.createTextNode(lv + "："));
wrap.appendChild(txt("b", "", d + "/" + inLevel.length));
box.appendChild(wrap);
});
var sum = el("span");
sum.appendChild(document.createTextNode("合计："));
sum.appendChild(txt("b", "", doneAll + "/" + total));
box.appendChild(sum);
var ver = el("span", "ver");
ver.textContent = "v" + APP_VERSION + " · 数据 " + DATA_VERSION;
ver.title = "应用版本 " + APP_VERSION + "，数据版本 " + DATA_VERSION;
box.appendChild(ver);
}
function renderAll() {
if (SID !== CAD_SID) cadHide();
if (SID !== AUTO_SID) autoHide();
if (SID === ENG_SID) {
if (typeof QZ !== "undefined" && QZ && QZ.on && typeof qzExit === "function") qzExit();
renderSubjects();
engShow();
return;
}
engHide();
if (SID === CAD_SID) {
if (typeof QZ !== "undefined" && QZ && QZ.on && typeof qzExit === "function") qzExit();
renderSubjects();
cadShow();
return;
}
if (SID === AUTO_SID) {
if (typeof QZ !== "undefined" && QZ && QZ.on && typeof qzExit === "function") qzExit();
renderSubjects();
autoShow();
return;
}
if (QZ.on && QZ.sid !== SID) {
QZ.sid = SID;
QZ.pool = [];
QZ.done = {};
QZ.list = [];
qzRenderSetup();
qzShow("setup");
}
renderSubjects();
renderFilters();
renderGroups();
renderProgress();
renderStats();
if (!ovPanel.hidden) renderOverview();
renderFavBadge();
applyRecallBtn();
if (!favDrawer.hidden) renderFavDrawer();
if (everDrawer && !everDrawer.hidden) renderEverDrawer();
if (typeof qzEvRefresh === "function") qzEvRefresh();
if (navDrawer && !navDrawer.hidden) renderNav();
if (typeof kpGoHide === "function") kpGoHide();
}
var ENG_SID = "college-english";
var ENG_LS = "review.eng.v1";
var ENG_D = null;
try { ENG_D = JSON.parse(byId("eng-data").textContent); } catch (e) { ENG_D = null; }
var ENG_ST = { view: "map", paper: "campus", mode: "read", queue: [], pos: 0, done: false, pick: "", typed: null,
track: 0, tcase: 0, lcDone: false, lcPick: -1,
lisPos: 0, lisDone: false, lisPick: -1, lisResume: false,
lisTab: "play", audioName: "", audioUrl: "", sentIdx: 0,
jumpIdx: -1, jumpBase: 0, jumpAt: 0,
sentMode: true, hideText: true, rate: 1, adjOpen: false, posTxt: "",
sessionDone: false, sessionStats: null };
var ENG_AUDIO = null;
var ENG_TICK = null;
function engOkData() { return !!(ENG_D && ENG_D.cards && ENG_D.cards.length && ENG_D.papers); }
function engRecs() {
var o = null;
try { o = JSON.parse(lsRaw(ENG_LS) || "null"); } catch (e) { o = null; }
if (!o || typeof o !== "object") o = {};
if (!o.cards || typeof o.cards !== "object") o.cards = {};
if (!o.daily || typeof o.daily !== "object") o.daily = { d: "", n: 0 };
return o;
}
function engSave(o) { lsPut(ENG_LS, JSON.stringify(o)); }
function engDayKey() {
var d = new Date();
return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}
function engOf(id, recs) { var o = recs || engRecs(); return o.cards[id] || null; }
function engMark(id, ok) {
var o = engRecs(), e = o.cards[id] || { n: 0, ok: 0, streak: 0, t: 0 };
e.n = (e.n || 0) + 1;
e.t = nowMs();
if (ok) { e.ok = (e.ok || 0) + 1; e.streak = (e.streak || 0) + 1; }
else { e.streak = 0; }
o.cards[id] = e;
engDailyTouch(o, "c");
engSave(o);
var currentCard = engCardNow();
if (ENG_ST.view === "recite" && !ENG_ST.sessionDone && currentCard && currentCard.id === id) {
if (!ENG_ST.sessionStats) ENG_ST.sessionStats = { n: 0, ok: 0 };
ENG_ST.sessionStats.n++;
if (ok) ENG_ST.sessionStats.ok++;
}
}
function engRate(id, recs) {
var e = engOf(id, recs);
if (!e || !e.n) return 55;
return Math.round(e.ok / e.n * 100);
}
function engSum() {
var o = engRecs(), out = { all: 0, passed: 0, seen: 0, today: 0, rate: 0, ok: 0, n: 0 }, i, c, e;
for (i = 0; i < ENG_D.cards.length; i++) {
c = ENG_D.cards[i];
out.all++;
e = o.cards[c.id];
if (e && e.n) {
out.seen++;
out.n += e.n;
out.ok += e.ok || 0;
if ((e.streak || 0) >= 2) out.passed++;
}
}
out.today = o.daily.d === engDayKey() ? (o.daily.n || 0) : 0;
out.rate = out.n ? Math.round(out.ok / out.n * 100) : 0;
return out;
}
var ENG_GOAL = { c: 10, q: 5, s: 5 };
var ENG_PLAN_DAYS = 30;
var ENG_WHY = ["词不认识", "连读没听出", "同义替换没反应", "走神漏听"];
function engDayStr(t) {
var d = new Date(t);
return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}
function engDayNum(k) {
var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(k || ""));
if (!m) return null;
return new Date(+m[1], +m[2] - 1, +m[3]).getTime();
}
function engDayDiff(a, b) {
var x = engDayNum(a), y = engDayNum(b);
if (x == null || y == null) return 0;
return Math.round((y - x) / 86400000);
}
function engToday() {
var o = engRecs(), d = o.daily || {};
if (d.d !== engDayKey()) return { c: 0, q: 0, s: 0, n: 0 };
return { c: d.c || 0, q: d.q || 0, s: d.s || 0, n: d.n || 0 };
}
function engPlanOf(o) {
if (!o.plan || typeof o.plan !== "object") o.plan = {};
if (typeof o.plan.start !== "string") o.plan.start = "";
if (!o.plan.days || typeof o.plan.days !== "object") o.plan.days = {};
return o.plan;
}
function engPlanTouch(o, k) {
var p = engPlanOf(o), idx, d = o.daily || {};
if (!(d.c || d.q || d.s)) return;
if (!p.start) p.start = k;
idx = engDayDiff(p.start, k);
if (idx < 0 || idx >= ENG_PLAN_DAYS) return;
p.days[k] = { c: d.c || 0, q: d.q || 0, s: d.s || 0 };
}
function engDailyTouch(o, kind) {
var k = engDayKey(), d = o.daily;
if (!d || typeof d !== "object") d = o.daily = { d: k, n: 0, c: 0, q: 0, s: 0 };
if (d.d !== k) { d.d = k; d.n = 0; d.c = 0; d.q = 0; d.s = 0; }
if (d.c == null) d.c = 0;
if (d.q == null) d.q = 0;
if (d.s == null) d.s = 0;
d.n = (d.n || 0) + 1;
if (kind === "c" || kind === "q" || kind === "s") d[kind]++;
engPlanTouch(o, k);
}
function engPlanMet(rec) {
if (!rec) return 0;
var n = 0;
if ((rec.c || 0) >= ENG_GOAL.c) n++;
if ((rec.q || 0) >= ENG_GOAL.q) n++;
if ((rec.s || 0) >= ENG_GOAL.s) n++;
return n;
}
function engPlanStat(p, dk) {
var base = engDayNum(p.start), i, met, full = 0, run = 0;
var idx = p.start ? engDayDiff(p.start, dk) : 0;
if (idx < 0) idx = 0;
if (base == null) return { idx: 0, full: 0, run: 0 };
for (i = 0; i < ENG_PLAN_DAYS; i++) {
met = engPlanMet(p.days[engDayStr(base + i * 86400000)]);
if (met === 3) full++;
}
var from = Math.min(ENG_PLAN_DAYS - 1, idx);
for (i = from; i >= 0; i--) {
met = engPlanMet(p.days[engDayStr(base + i * 86400000)]);
if (met < 3) {
if (i === from) continue;
break;
}
run++;
}
return { idx: idx, full: full, run: run };
}
var ENG_PRE = [
"写作结束后剩下的 5 分钟，先把听力选项整体扫一遍。",
"名词双圈、动词单圈：名词几乎不会被替换，是最稳的定位词。",
"生词拆音节猜发音（com-ple-ment），听到时才对得上。",
"由选项里的关键词反推主题（white flowers → 植物学）。",
"播放报题号时立刻预读下一篇，不回头纠结刚做完的题。"
];
function engPreState() {
var o = engRecs(), d = engDayKey(), p = o.pre, n = 0, k;
if (!p || typeof p !== "object" || p.d !== d || !p.v || typeof p.v !== "object") return { n: 0, on: {} };
for (k in p.v) {
if (!Object.prototype.hasOwnProperty.call(p.v, k)) continue;
if (p.v[k]) n++;
}
return { n: n, on: p.v };
}
function engPreToggle(i) {
var o = engRecs(), d = engDayKey();
if (!o.pre || typeof o.pre !== "object" || o.pre.d !== d) o.pre = { d: d, v: {} };
if (!o.pre.v || typeof o.pre.v !== "object") o.pre.v = {};
if (o.pre.v[i]) delete o.pre.v[i]; else o.pre.v[i] = 1;
engSave(o);
return engPreState();
}
function engLisWhySet(id, idx) {
var o = engRecs(), k = "lis#" + id, e = o.lis && o.lis[k];
if (!e) return;
e.why = idx;
engSave(o);
}
function engLisWhyCount() {
var o = engRecs(), out = [0, 0, 0, 0], items = engLisItems(), i, e;
for (i = 0; i < items.length; i++) {
e = o.lis && o.lis["lis#" + items[i].id];
if (e && typeof e.why === "number" && out[e.why] != null) out[e.why]++;
}
return out;
}
function engGroupDone(g) {
var o = engRecs(), i, c, e, n = 0, all = 0;
for (i = 0; i < ENG_D.cards.length; i++) {
c = ENG_D.cards[i];
if (c.g !== g) continue;
all++;
e = o.cards[c.id];
if (e && (e.streak || 0) >= 2) n++;
}
return { n: n, all: all };
}
function engFine() {
try { return !(window.matchMedia && window.matchMedia("(pointer:coarse)").matches); } catch (e) { return true; }
}
function engAutoFocus() {
var h = byId("engBody");
if (!h) return;
try { if (window.matchMedia && window.matchMedia("(pointer:coarse)").matches) return; } catch (e) {}
var n = h.querySelector(".engin, .engta");
if (!n || n.disabled) return;
try { n.focus({ preventScroll: true }); } catch (e2) { try { n.focus(); } catch (e3) {} }
}
function engShuffle(a) {
for (var i = a.length - 1; i > 0; i--) {
var j = Math.floor(Math.random() * (i + 1));
var t = a[i]; a[i] = a[j]; a[j] = t;
}
return a;
}
function engPool(mode) {
var out = [], i, c, recs = engRecs();
for (i = 0; i < ENG_D.cards.length; i++) {
c = ENG_D.cards[i];
if (mode === "read" && c.type !== "term") continue;
if (mode === "blank" && !c.blank) continue;
if (mode === "write" && c.type !== "sentence") continue;
out.push(c);
}
out.sort(function (a, b) { return engRate(a.id, recs) - engRate(b.id, recs); });
return out;
}
function engModeCount(mode) {
var n = 0, i, c;
for (i = 0; i < ENG_D.cards.length; i++) {
c = ENG_D.cards[i];
if (mode === "read" && c.type !== "term") continue;
if (mode === "blank" && !c.blank) continue;
if (mode === "write" && c.type !== "sentence") continue;
n++;
}
return n;
}
function engBuild() {
ENG_ST.queue = engPool(ENG_ST.mode);
ENG_ST.pos = 0;
ENG_ST.done = false;
ENG_ST.pick = "";
ENG_ST.typed = null;
ENG_ST.sessionDone = false;
ENG_ST.sessionStats = { n: 0, ok: 0 };
}
function engCardNow() {
if (!ENG_ST.queue || !ENG_ST.queue.length) return null;
return ENG_ST.queue[ENG_ST.pos % ENG_ST.queue.length];
}
function engOptList(card) {
var pool = [], i, c;
for (i = 0; i < ENG_D.cards.length; i++) {
c = ENG_D.cards[i];
if (c.type === "term" && c.g === card.g && c.id !== card.id) pool.push(c.en);
}
pool = engShuffle(pool).slice(0, 3);
return engShuffle(pool.concat([card.en]));
}
function engSegs(card) {
var out = [], last = 0, re = /\{\{([^}]+)\}\}/g, m, src = card.blank || card.en;
while ((m = re.exec(src))) {
if (m.index > last) out.push({ t: "s", v: src.slice(last, m.index) });
out.push({ t: "k", v: m[1] });
last = m.index + m[0].length;
}
if (last < src.length) out.push({ t: "s", v: src.slice(last) });
return out;
}
function engKws(card) {
var out = [], re = /\{\{([^}]+)\}\}/g, m, src = card.blank || card.en;
while ((m = re.exec(src))) out.push(m[1]);
return out;
}
function engNorm(s) {
return String(s == null ? "" : s).toLowerCase().replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}
function engPaper(id) {
for (var i = 0; i < ENG_D.papers.length; i++) if (ENG_D.papers[i].id === id) return ENG_D.papers[i];
return ENG_D.papers[0];
}
function engStopAudio() {
if (ENG_AUDIO) { try { ENG_AUDIO.pause(); } catch (e) {} }
engTickStop();
}
function engRender() {
if (!engOkData()) return;
if (ENG_ST.view !== "listen" || ENG_ST.lisTab !== "play") engStopAudio();
var host = byId("engBody"), tabs = byId("engTabs");
if (!host || !tabs) return;
tabs.innerHTML = "";
var views = [["map", "题型地图"], ["lecture", "讲义精讲"], ["listen", "听力精听"], ["recite", "背诵检查"]], i;
for (i = 0; i < views.length; i++) {
(function (v) {
var b = txt("button", "engtab", v[1]);
b.type = "button";
b.setAttribute("aria-selected", ENG_ST.view === v[0] ? "true" : "false");
b.addEventListener("click", function () {
if (ENG_ST.view === v[0]) return;
ENG_ST.view = v[0];
if (v[0] === "recite" && !ENG_ST.queue.length) engBuild();
engRender();
});
tabs.appendChild(b);
})(views[i]);
}
host.innerHTML = "";
if (ENG_ST.view === "map") engViewMap(host);
else if (ENG_ST.view === "lecture") engViewLecture(host);
else if (ENG_ST.view === "listen") engViewListen(host);
else engViewRecite(host);
}
function engSub(el0, s) { el0.appendChild(txt("p", "engsub", s)); return el0; }
function engTodayCell(label, val, goal, unit, todo, fn) {
var done = val >= goal;
var cell = el("div", "engcell" + (done ? " done" : ""));
cell.appendChild(txt("span", "engclab", label));
var b = el("b");
b.appendChild(document.createTextNode(String(Math.min(val, goal))));
b.appendChild(txt("small", "", "/" + goal + " " + unit));
cell.appendChild(b);
var bar = el("i", "engcbar"), fill = el("em");
fill.style.width = Math.min(100, Math.round(val / goal * 100)) + "%";
bar.appendChild(fill);
cell.appendChild(bar);
var go = txt("button", "engcgo", done ? "再做一轮" : todo);
go.type = "button";
go.addEventListener("click", fn);
cell.appendChild(go);
return cell;
}
function engViewMap(host) {
var s = engSum(), t = engToday(), i;
var tb = el("div", "engbox");
tb.appendChild(txt("p", "engeyebrow", "今日三件事 · 约 1 小时"));
var trio = el("div", "engtrio");
trio.appendChild(engTodayCell("背诵", t.c, ENG_GOAL.c, "张", "背 " + Math.max(0, ENG_GOAL.c - t.c) + " 张", function () {
ENG_ST.view = "recite"; ENG_ST.mode = "read"; engBuild();
ENG_ST.queue = ENG_ST.queue.slice(0, ENG_GOAL.c); engRender();
}));
trio.appendChild(engTodayCell("复盘", t.q, ENG_GOAL.q, "题", "复盘 " + Math.max(0, ENG_GOAL.q - t.q) + " 题", function () {
ENG_ST.view = "listen"; ENG_ST.lisTab = "quiz"; engRender();
}));
trio.appendChild(engTodayCell("精听", t.s, ENG_GOAL.s, "句", "精听 " + Math.max(0, ENG_GOAL.s - t.s) + " 句", function () {
ENG_ST.view = "listen"; ENG_ST.lisTab = "play"; engRender();
}));
tb.appendChild(trio);
var left = (t.c >= ENG_GOAL.c ? 0 : 1) + (t.q >= ENG_GOAL.q ? 0 : 1) + (t.s >= ENG_GOAL.s ? 0 : 1);
var hint = el("p", "engsub");
hint.style.margin = "10px 0 0";
hint.textContent = left
? "还差 " + left + " 项。精听要先在「听力精听」里选一个 MP3；没有音频也能先做背诵和复盘。"
: "三件都做完了。今天就停在这——疲劳战只会让第二天一个字都听不进去。";
tb.appendChild(hint);
host.appendChild(tb);
var pb = el("div", "engbox");
var pl = engPlanOf(engRecs()), dk = engDayKey(), ps = engPlanStat(pl, dk);
var base = engDayNum(pl.start);
var head = el("div", "engplanhead");
head.appendChild(txt("p", "engeyebrow", "听力 30 天冲刺"));
head.appendChild(txt("span", "engplanstat",
!pl.start ? "还没起算"
: ps.idx >= ENG_PLAN_DAYS ? "30 天已跑完 · 完成 " + ps.full + " 天"
: "第 " + (ps.idx + 1) + " / 30 天 · 完成 " + ps.full + " 天 · 连续 " + ps.run + " 天"));
pb.appendChild(head);
var grid = el("div", "enggrid"), dayKeys = ["c", "q", "s"], dj;
var dayInfo = txt("p", "engsrc", "点任意一格，看那天背诵 / 复盘 / 精听各做了多少。");
dayInfo.style.margin = "6px 0 0";
for (i = 0; i < ENG_PLAN_DAYS; i++) {
(function (idx) {
var cell = el("div", "engday");
var k = base == null ? "" : engDayStr(base + idx * 86400000);
var rec = k ? pl.days[k] : null;
var dnum = 0;
if (rec) {
if ((rec.c || 0) >= ENG_GOAL.c) dnum++;
if ((rec.q || 0) >= ENG_GOAL.q) dnum++;
if ((rec.s || 0) >= ENG_GOAL.s) dnum++;
}
if (dnum === 3) cell.className += " full";
if (idx === ps.idx) cell.className += " today";
cell.appendChild(txt("span", "", String(idx + 1)));
var dots = el("div", "engdots");
for (dj = 0; dj < 3; dj++) {
var dt = el("em");
var v = rec ? (rec[dayKeys[dj]] || 0) : 0;
if (v >= ENG_GOAL[dayKeys[dj]]) dt.className = "on";
else if (v > 0) dt.className = "part";
dots.appendChild(dt);
}
cell.appendChild(dots);
cell.title = k
? (k + " · 背诵 " + (rec ? rec.c || 0 : 0) + " 张 · 复盘 " + (rec ? rec.q || 0 : 0) + " 题 · 精听 " + (rec ? rec.s || 0 : 0) + " 句")
: ("第 " + (idx + 1) + " 天");
cell.addEventListener("click", function () {
dayInfo.textContent = !k ? ("第 " + (idx + 1) + " 天还没到")
: !rec ? (k + " · 这天没有记录")
: (k + " · 背诵 " + (rec.c || 0) + " 张 · 复盘 " + (rec.q || 0) + " 题 · 精听 " + (rec.s || 0) + " 句");
});
grid.appendChild(cell);
})(i);
}
pb.appendChild(grid);
pb.appendChild(dayInfo);
pb.appendChild(txt("p", "engsrc", "每格三个点，从左到右是背诵 / 复盘 / 精听：灰色＝没做，半透明＝做了一部分，实色＝达标；三项都达标，整格变绿。"));
var pfoot = el("div", "engprhint");
pfoot.appendChild(txt("span", "", pl.start ? "起算日 " + pl.start + " · 按自然日排，断一天不顺延" : "做完今天任意一项就自动起算"));
if (pl.start) {
var rs = txt("button", "btn small", "重新起算");
rs.type = "button";
rs.title = "只清 30 天板的打卡，不动背诵、复盘与精听记录";
rs.addEventListener("click", function () {
if (!window.confirm("重新起算只清空 30 天板的打卡，背诵与复盘记录都保留。继续？")) return;
var o = engRecs();
delete o.plan;
engSave(o);
engRender();
});
pfoot.appendChild(rs);
}
pb.appendChild(pfoot);
var det = el("details");
det.appendChild(txt("summary", "", "这 30 天为什么这么排？"));
var rl = el("ul", "engrules");
var rules = [
["预读", "两次机会：写作结束后剩的 5 分钟，和录音报题号的那几秒。名词双圈、动词单圈——名词几乎不会被替换，是最稳的定位词；生词拆音节猜发音，再由选项关键词反推主题。"],
["所听即所选", "选项里的名词或动词被原文直接念到，就选它，不再额外推导；反过来说，没听到的不要硬蒙，每个答案都要有原文依据。"],
["顺序原则", "题号和录音顺序严格同步。第 2 题没跟上、第 3 题已经开始念了，就弃掉第 2 题，立刻预读第 4 题——别为一题拖垮三题。"],
["概率原则", "统计已做题里 A、B、C、D 各出现几次，来不及的题全选出现最少的那个。它只是兜底：四六级答案只是近似均衡，不要当策略。"]
];
for (i = 0; i < rules.length; i++) {
var li = el("li");
li.appendChild(txt("b", "", rules[i][0] + "："));
li.appendChild(document.createTextNode(rules[i][1]));
rl.appendChild(li);
}
det.appendChild(rl);
det.appendChild(txt("p", "engsrc",
"每天 1 小时的原始配比是「真题 15 分钟 + 错题分析 10 分钟 + 精听模仿 35 分钟」，"
+ "这里换成背诵 / 复盘 / 精听三件事，因为题库里没有成套真题音频。"
+ "方法整理自公开视频笔记，属经验方法，不是官方考纲。"));
pb.appendChild(det);
host.appendChild(pb);
var sw = el("div", "engpapers");
for (i = 0; i < ENG_D.papers.length; i++) {
(function (pp) {
var b = txt("button", "engpaper", pp.name);
b.type = "button";
b.setAttribute("aria-pressed", pp.id === ENG_ST.paper ? "true" : "false");
b.addEventListener("click", function () {
ENG_ST.paper = pp.id;
engRender();
});
sw.appendChild(b);
})(ENG_D.papers[i]);
}
host.appendChild(sw);
var p = engPaper(ENG_ST.paper);
var box = el("div", "engbox");
box.appendChild(txt("h3", "", p.name + " · 分都在哪"));
engSub(box, p.sub);
var bar = el("div", "engbar");
for (i = 0; i < p.parts.length; i++) {
(function (x, idx) {
var seg = el("i");
seg.style.width = x.score + "%";
seg.style.background = "var(--accent)";
seg.style.opacity = String(0.9 - idx * 0.19);
if (idx < p.parts.length - 1) seg.style.borderRight = "2px solid var(--card)";
seg.title = x.name + " " + x.score + "%";
bar.appendChild(seg);
})(p.parts[i], i);
}
box.appendChild(bar);
var ul = el("ul", "engparts");
for (i = 0; i < p.parts.length; i++) {
(function (x) {
var li = el("li");
li.appendChild(txt("span", "pno", "Part " + x.no));
li.appendChild(txt("span", "pnm", x.name));
li.appendChild(txt("span", "psc", x.score + "%"));
li.appendChild(txt("span", "pdt", x.detail));
ul.appendChild(li);
})(p.parts[i]);
}
box.appendChild(ul);
host.appendChild(box);
var tb2 = el("div", "engbox");
tb2.appendChild(txt("h3", "", "三条最该记住的"));
var tl = el("ul", "englist warn");
for (i = 0; i < p.traps.length; i++) tl.appendChild(txt("li", "", p.traps[i]));
tb2.appendChild(tl);
var kv = el("p", "engkv");
kv.appendChild(txt("b", "", "做题顺序："));
kv.appendChild(document.createTextNode(p.order));
tb2.appendChild(kv);
var kv2 = el("p", "engkv");
kv2.appendChild(txt("b", "", "时间："));
kv2.appendChild(document.createTextNode(p.time));
tb2.appendChild(kv2);
var kv3 = el("p", "engkv");
kv3.appendChild(txt("b", "", "已过关："));
kv3.appendChild(document.createTextNode(s.passed + " / " + s.all + " 张 · 今天练了 " + s.today + " 张 · 总正确率 " + (s.n ? s.rate + "%" : "—")));
tb2.appendChild(kv3);
host.appendChild(tb2);
}
function engStatNode(v, label) {
var sp = el("span");
sp.appendChild(txt("b", "", String(v)));
sp.appendChild(txt("small", "", label));
return sp;
}
function engTracks() { return (ENG_D && ENG_D.tracks) || []; }
function engLecKey(tid, ci) { return tid + "#" + ci; }
function engLecMark(tid, ci, ok) {
var o = engRecs();
if (!o.lec) o.lec = {};
var k = engLecKey(tid, ci), e = o.lec[k] || { n: 0, ok: 0, t: 0 };
e.n++;
e.t = nowMs();
if (ok) e.ok = (e.ok || 0) + 1;
o.lec[k] = e;
engDailyTouch(o, "");
engSave(o);
}
function engLecSum() {
var o = engRecs(), tracks = engTracks(), all = 0, done = 0, ok = 0, i, j;
for (i = 0; i < tracks.length; i++) {
for (j = 0; j < tracks[i].cases.length; j++) {
all++;
var e = o.lec && o.lec[engLecKey(tracks[i].id, j)];
if (e && e.n) { done++; ok += e.ok || 0; }
}
}
return { all: all, done: done, ok: ok };
}
function engBold(s) {
var frag = document.createDocumentFragment(), parts = String(s).split("**"), i;
for (i = 0; i < parts.length; i++) {
if (!parts[i]) continue;
if (i % 2 === 1) frag.appendChild(txt("b", "", parts[i]));
else frag.appendChild(document.createTextNode(parts[i]));
}
return frag;
}
function engPassPara(text, loc) {
var p = el("p");
var at = (loc && loc.trim()) ? text.indexOf(loc) : -1;
if (at < 0) { p.appendChild(document.createTextNode(text)); return p; }
if (at > 0) p.appendChild(document.createTextNode(text.slice(0, at)));
p.appendChild(txt("mark", "engmark", loc));
if (at + loc.length < text.length) p.appendChild(document.createTextNode(text.slice(at + loc.length)));
return p;
}
function engViewLecture(host) {
var tracks = engTracks(), i;
if (!tracks.length) { host.appendChild(txt("p", "engsub", "讲义数据未注入。")); return; }
var bar = el("div", "engtracks");
var lrec = engRecs(), ldone = [], j, dn;
for (i = 0; i < tracks.length; i++) {
dn = 0;
for (j = 0; j < tracks[i].cases.length; j++) {
var le0 = lrec.lec && lrec.lec[engLecKey(tracks[i].id, j)];
if (le0 && le0.n) dn++;
}
ldone.push(dn);
}
for (i = 0; i < tracks.length; i++) {
(function (t, idx) {
var b = txt("button", "engtrack", (idx < 9 ? "0" : "") + (idx + 1) + " " + t.short);
b.type = "button";
b.appendChild(txt("span", "engtgd", ldone[idx] + "/" + t.cases.length));
b.setAttribute("aria-pressed", idx === ENG_ST.track ? "true" : "false");
b.addEventListener("click", function () {
if (ENG_ST.track === idx) return;
ENG_ST.track = idx;
ENG_ST.tcase = 0;
ENG_ST.lcDone = false;
ENG_ST.lcPick = -1;
engRender();
});
bar.appendChild(b);
})(tracks[i], i);
}
host.appendChild(bar);
var ls = engLecSum();
var st = el("div", "engstat");
st.appendChild(engStatNode(ls.done + " / " + ls.all, "讲义已做"));
st.appendChild(engStatNode(ls.ok, "答对"));
host.appendChild(st);
var tr = tracks[ENG_ST.track] || tracks[0];
var box = el("div", "engbox");
box.appendChild(txt("h3", "", tr.title));
box.appendChild(txt("p", "engsub", tr.score));
var core = el("p", "engkv");
core.appendChild(engBold(tr.core));
box.appendChild(core);
var ol = el("ol", "engsteps");
for (i = 0; i < tr.steps.length; i++) ol.appendChild(txt("li", "", tr.steps[i]));
box.appendChild(ol);
var tl = el("ul", "englist warn");
tl.appendChild(txt("li", "", tr.trap));
box.appendChild(tl);
host.appendChild(box);
var cs = tr.cases, ci = ENG_ST.tcase % cs.length, c = cs[ci];
var cb = el("div", "engcard");
var head = "案例 " + (ci + 1) + " / " + cs.length + " · ";
head += ENG_ST.lcDone ? (ENG_ST.lcPick === c.a ? "答对了" : (ENG_ST.lcPick >= 0 ? "答错了" : "已看答案")) : "点选项作答";
cb.appendChild(txt("p", "engtip", head));
var done = ENG_ST.lcDone, pick = ENG_ST.lcPick;
var pb = el("div", "engpass"), paras = c.passage.split("\n\n");
for (i = 0; i < paras.length; i++) pb.appendChild(engPassPara(paras[i], done ? c.loc : ""));
cb.appendChild(pb);
cb.appendChild(txt("p", "engq", c.q));
for (i = 0; i < c.opts.length; i++) {
(function (idx) {
var b = txt("button", "engopt", String.fromCharCode(65 + idx) + ". " + c.opts[idx]);
b.type = "button";
if (done) {
b.disabled = true;
if (idx === c.a) b.setAttribute("data-st", "ok");
else if (idx === pick) b.setAttribute("data-st", "no");
} else {
b.addEventListener("click", function () {
ENG_ST.lcDone = true;
ENG_ST.lcPick = idx;
engLecMark(tr.id, ci, idx === c.a);
engRender();
});
}
cb.appendChild(b);
})(i);
}
if (done) {
var ok = pick === c.a;
var fb = el("div", "engfb" + (ok ? "" : " bad"));
fb.appendChild(txt("p", "en", ok ? "对：答案 " + String.fromCharCode(65 + c.a)
: "应为 " + String.fromCharCode(65 + c.a) +
(pick >= 0 ? "，你选了 " + String.fromCharCode(65 + pick) : "")));
if (c.swap && c.swap.length) {
var sw = el("div", "engswaps");
for (i = 0; i < c.swap.length; i++) {
var chip = el("span", "engswap");
chip.appendChild(txt("b", "", c.swap[i][0]));
chip.appendChild(document.createTextNode(" → " + c.swap[i][1]));
sw.appendChild(chip);
}
fb.appendChild(sw);
}
var ul = el("ul", "engwhy");
for (i = 0; i < c.why.length; i++) {
(function (idx) {
var li = el("li", idx === c.a ? "good" : "");
li.appendChild(txt("b", "", String.fromCharCode(65 + idx)));
li.appendChild(document.createTextNode(c.why[idx]));
ul.appendChild(li);
})(i);
}
fb.appendChild(ul);
if (c.note) fb.appendChild(txt("p", "note", c.note));
cb.appendChild(fb);
cb.appendChild(engActs([engBtn("下一题", "primary", function () {
ENG_ST.tcase++;
ENG_ST.lcDone = false;
ENG_ST.lcPick = -1;
engRender();
})]));
} else {
cb.appendChild(engActs([engBtn("看答案", "small", function () {
ENG_ST.lcDone = true;
ENG_ST.lcPick = -1;
engLecMark(tr.id, ci, false);
engRender();
})]));
}
host.appendChild(cb);
}
function engLis() { return (ENG_D && ENG_D.listening) || null; }
function engLisItems() { var L = engLis(); return (L && L.items) || []; }
function engLisTypes() { var L = engLis(); return (L && L.types) || []; }
function engLisMark(id, ok) {
var o = engRecs();
if (!o.lis) o.lis = {};
var k = "lis#" + id, e = o.lis[k] || { n: 0, ok: 0, t: 0 };
e.n++;
e.t = nowMs();
if (ok) e.ok = (e.ok || 0) + 1;
o.lis[k] = e;
engDailyTouch(o, "q");
engSave(o);
}
function engLisSum() {
var o = engRecs(), items = engLisItems(), done = 0, ok = 0, i;
for (i = 0; i < items.length; i++) {
var e = o.lis && o.lis["lis#" + items[i].id];
if (e && e.n) { done++; ok += e.ok || 0; }
}
return { all: items.length, done: done, ok: ok };
}
function engLisResumePos() {
var o = engRecs(), items = engLisItems(), i, e;
for (i = 0; i < items.length; i++) {
e = o.lis && o.lis["lis#" + items[i].id];
if (!e || !e.n) return i;
}
return 0;
}
function engLisPrevBtn() {
return engBtn("上一题", "small", function () {
var n = engLisItems().length;
if (!n || ENG_ST.lisPos <= 0) return;
ENG_ST.lisPos = (ENG_ST.lisPos - 1 + n) % n;
ENG_ST.lisDone = false;
ENG_ST.lisPick = -1;
ENG_ST.lisResume = true;
engRender();
});
}
function engLisOpts(it) {
var types = engLisTypes(), i, pool = [], seed = 0;
for (i = 0; i < types.length; i++) if (i !== it.type) pool.push(i);
for (i = 0; i < it.id.length; i++) seed = (seed * 33 + it.id.charCodeAt(i)) % 99991;
var off = seed % pool.length;
var arr = [pool[off % pool.length], pool[(off + 1) % pool.length], pool[(off + 2) % pool.length], it.type];
for (i = arr.length - 1; i > 0; i--) {
seed = (seed * 1103515245 + 12345) % 2147483648;
var j = seed % (i + 1), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
}
return arr;
}
function engMMSS(sec) {
var whole = Math.max(0, Math.round(Number(sec) || 0));
var m = Math.floor(whole / 60), s = whole % 60;
return m + ":" + (s < 10 ? "0" : "") + s;
}
var ENG_SUB = null;
var ENG_SUB_LS = "review.eng.sub.v1";
try {
var _engSub = JSON.parse(lsRaw(ENG_SUB_LS) || "null");
if (_engSub && _engSub.sents && _engSub.sents.length) ENG_SUB = _engSub;
} catch (e) { ENG_SUB = null; }
function engSubBuiltin() { var L = engLis(); return (L && L.sentences) || []; }
function engSubPresets() {
var ps = [], L = engLis();
ps.push({ name: "第一套", sents: (L && L.sentences) || [] });
var alt = (ENG_D && ENG_D.listeningAlt) || [];
for (var i = 0; i < alt.length; i++) {
if (!alt[i] || !alt[i].sentences || !alt[i].sentences.length) continue;
ps.push({ name: alt[i].name || ("第" + (i + 2) + "套"), sents: alt[i].sentences });
}
return ps;
}
function engSubPick(idx) {
var ps = engSubPresets();
if (idx <= 0 || !ps[idx]) { engSubReset(); return; }
ENG_SUB = { name: ps[idx].name, sents: ps[idx].sents, preset: true };
try { lsPut(ENG_SUB_LS, JSON.stringify(ENG_SUB)); } catch (e) {}
engSubDropAdj();
engRender();
}
function engSents() {
if (ENG_SUB && ENG_SUB.sents && ENG_SUB.sents.length) return ENG_SUB.sents;
return engSubBuiltin();
}
function engSubName() {
if (ENG_SUB) return ENG_SUB.name;
var L = engLis(), an = (L && L.audio) || "";
return "内置" + (an ? "（" + an.replace(/\.mp3$/i, "") + "）" : "");
}
function engSubDecode(buf) {
var txt = "";
try { txt = new TextDecoder("utf-8").decode(buf); } catch (e) { txt = ""; }
var bad = (txt.match(/\uFFFD/g) || []).length;
if (bad > 0) {
try {
var g = new TextDecoder("gbk").decode(buf);
if ((g.match(/\uFFFD/g) || []).length < bad) txt = g;
} catch (e2) {}
}
return txt;
}
function engParseSub(text) {
var lines = String(text || "").replace(/\r/g, "").split("\n");
var out = [], cur = null, i;
var reCue = /(\d{1,2}):(\d{2}):(\d{2})[.,](\d{1,3})\s*-->\s*(\d{1,2}):(\d{2}):(\d{2})[.,](\d{1,3})/;
var reLrc = /^\s*\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]\s*(.*)$/;
var clean = function (s) { return String(s).replace(/<[^>]+>/g, "").replace(/\{[^}]*\}/g, "").trim(); };
for (i = 0; i < lines.length; i++) {
var ln = lines[i], m = reCue.exec(ln);
if (m) {
cur = { start: (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4]) / 1000,
end: (+m[5]) * 3600 + (+m[6]) * 60 + (+m[7]) + (+m[8]) / 1000, text: "" };
out.push(cur);
continue;
}
var l = reLrc.exec(ln);
if (l) {
var frac = l[3] ? (+l[3]) / Math.pow(10, String(l[3]).length) : 0;
cur = { start: (+l[1]) * 60 + (+l[2]) + frac, end: 0, text: clean(l[4]) };
out.push(cur);
continue;
}
if (!cur) continue;
var tx = clean(ln);
if (!tx) { cur = null; continue; }
if (/^\d+$/.test(tx) && !cur.text) continue;
cur.text = cur.text ? cur.text + " " + tx : tx;
}
var res = [], k;
for (k = 0; k < out.length; k++) if (out[k].text) res.push(out[k]);
res.sort(function (a, b) { return a.start - b.start; });
for (k = 0; k < res.length; k++) {
var nx = k < res.length - 1 ? res[k + 1].start : 0;
if (!(res[k].end > res[k].start)) res[k].end = nx > res[k].start ? nx - 0.02 : res[k].start + 0.8;
else if (nx > res[k].start && res[k].end > nx - 0.02) res[k].end = nx - 0.02;
if (!(res[k].end > res[k].start)) res[k].end = res[k].start + 0.8;
res[k].id = k;
res[k].start = Math.round(res[k].start * 1000) / 1000;
res[k].end = Math.round(res[k].end * 1000) / 1000;
}
return res;
}
function engSubDropAdj() {
var o = engRecs();
if (o.lisAdj && typeof o.lisAdj === "object") { delete o.lisAdj; engSave(o); }
ENG_ST.sentIdx = 0;
ENG_ST.jumpIdx = -1;
}
function engSubLoad(file, done) {
var fr = new FileReader();
fr.onload = function () {
var sents = [];
try { sents = engParseSub(engSubDecode(fr.result)); } catch (e) { sents = []; }
if (sents.length < 2) { done("没能从这份文件里读出带时间轴的字幕。支持 .srt / .vtt / .lrc（每句要有时间）。"); return; }
ENG_SUB = { name: file.name, sents: sents };
try { lsPut(ENG_SUB_LS, JSON.stringify(ENG_SUB)); } catch (e) {}
engSubDropAdj();
done("");
engRender();
};
fr.onerror = function () { done("读文件失败，换一份试试。"); };
fr.readAsArrayBuffer(file);
}
function engSubReset() {
ENG_SUB = null;
try { lsDel(ENG_SUB_LS); } catch (e) {}
engSubDropAdj();
engRender();
}
function engFmt(sec) {
if (!isFinite(sec) || sec < 0) sec = 0;
var m = Math.floor(sec / 60), s2 = Math.floor(sec % 60);
return m + ":" + (s2 < 10 ? "0" : "") + s2;
}
var ENG_SEEK_LEAD = 0.12;
function engSentAt(t) {
var ss = engSents(), lo = 0, hi = ss.length - 1, ans = 0;
while (lo <= hi) {
var mid = (lo + hi) >> 1;
if (ss[mid].start - ENG_SEEK_LEAD <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
}
return ans;
}
var ENG_JUMP_TIMEOUT = 1500;
function engJumpQuiet() {
if (ENG_ST.jumpIdx < 0) return false;
var a = ENG_AUDIO;
if (!a) return false;
if (Date.now() - ENG_ST.jumpAt > ENG_JUMP_TIMEOUT) return false;
if (engSentAt(a.currentTime) === ENG_ST.jumpIdx) return false;
return true;
}
function engCurIdx() {
var a = ENG_AUDIO;
if (!a) return 0;
if (engJumpQuiet()) return ENG_ST.jumpIdx;
return engSentAt(a.currentTime);
}
function engCurPos() {
var a = ENG_AUDIO;
if (!a) return 0;
if (engJumpQuiet()) return ENG_ST.jumpBase;
return a.currentTime;
}
function engAudio() {
if (ENG_AUDIO) return ENG_AUDIO;
var host = byId("engAudioHost");
if (!host) return null;
var a = document.createElement("audio");
a.setAttribute("preload", "auto");
host.appendChild(a);
a.addEventListener("loadedmetadata", function () { engPaintNow(); });
a.addEventListener("play", engTickStart);
a.addEventListener("pause", function () { engTickStop(); engPaintNow(); });
a.addEventListener("timeupdate", function () { if (document.hidden) engTick(); });
a.addEventListener("seeked", function () { engPaintNow(); });
ENG_AUDIO = a;
return a;
}
function engHasAudio() {
var a = engAudio();
return !!(a && a.src);
}
function engTickStart() {
if (ENG_TICK) return;
var loop = function () {
ENG_TICK = window.requestAnimationFrame(loop);
engTick();
};
ENG_TICK = window.requestAnimationFrame(loop);
}
function engTickStop() {
if (ENG_TICK) { window.cancelAnimationFrame(ENG_TICK); ENG_TICK = null; }
}
function engAdjOf(i) {
var o = engRecs(), m = o.lisAdj;
if (!m || typeof m !== "object") return { s: 0, e: 0 };
var v = m[i];
if (!v || typeof v !== "object") return { s: 0, e: 0 };
var s = Number(v.s) || 0, e = Number(v.e) || 0;
return { s: Math.max(-1.5, Math.min(1.5, s)), e: Math.max(-1.5, Math.min(1.5, e)) };
}
function engStartOf(i) {
var ss = engSents();
if (!ss[i]) return 0;
var st = ss[i].start + engAdjOf(i).s;
if (i > 0) st = Math.max(st, ss[i - 1].end + 0.02);
return Math.max(0, st);
}
function engEndOf(i) {
var ss = engSents();
if (!ss[i]) return 0;
var en = ss[i].end + engAdjOf(i).e;
if (i < ss.length - 1) en = Math.min(en, ss[i + 1].start - 0.02);
return Math.max(en, engStartOf(i) + 0.3);
}
function engJump(i, play, noCount) {
var a = ENG_AUDIO, ss = engSents();
if (!a || !ss.length) return;
var prevIdx = ENG_ST.sentIdx;
if (i < 0) i = 0;
if (i > ss.length - 1) i = ss.length - 1;
var prevEn = i > 0 ? engEndOf(i - 1) : 0;
var st = Math.max(prevEn, engStartOf(i) - 0.12);
st = Math.max(0, st);
ENG_ST.jumpIdx = i;
ENG_ST.jumpBase = st;
ENG_ST.jumpAt = Date.now();
try { a.currentTime = st; } catch (e) {}
ENG_ST.sentIdx = i;
if (play && !noCount && i !== prevIdx) {
var ro = engRecs();
engDailyTouch(ro, "s");
engSave(ro);
}
if (play) { var p = a.play(); if (p && p.catch) p.catch(function () {}); }
engPaintNow();
}
function engAdjBump(kind, delta) {
var a = ENG_AUDIO;
var i = a ? engCurIdx() : 0;
var o = engRecs();
if (!o.lisAdj || typeof o.lisAdj !== "object") o.lisAdj = {};
var cur = o.lisAdj[i];
if (!cur || typeof cur !== "object") cur = { s: 0, e: 0 };
var v = (Number(cur[kind]) || 0) + delta;
v = Math.max(-1.5, Math.min(1.5, Math.round(v * 100) / 100));
cur[kind] = v;
if (!cur.s && !cur.e) delete o.lisAdj[i];
else o.lisAdj[i] = cur;
engSave(o);
engPaintAdj();
engJump(i, true, true);
}
function engAdjReset() {
var a = ENG_AUDIO;
var i = a ? engCurIdx() : 0;
var o = engRecs();
if (o.lisAdj && typeof o.lisAdj === "object" && o.lisAdj[i]) {
delete o.lisAdj[i];
engSave(o);
}
engPaintAdj();
engJump(i, true, true);
}
function engPaintAdj() {
var a = ENG_AUDIO;
if (!a) return;
var i = engCurIdx(), adj = engAdjOf(i);
var fmt = function (v) { return (v > 0 ? "+" : "") + v.toFixed(1) + "″"; };
var bs = byId("engAdjValS"), be = byId("engAdjValE");
if (bs) bs.textContent = adj.s ? fmt(adj.s) : "未调";
if (be) be.textContent = adj.e ? fmt(adj.e) : "未调";
}
function engTick() {
var a = ENG_AUDIO;
if (!a || !a.src) return;
var ss = engSents();
if (!ss.length) return;
var quiet = engJumpQuiet();
var i = quiet ? ENG_ST.jumpIdx : engSentAt(a.currentTime);
if (i !== ENG_ST.sentIdx) { ENG_ST.sentIdx = i; engPaintNow(); }
if (!quiet && ENG_ST.sentMode && !a.paused && a.currentTime >= engEndOf(i)) {
a.pause();
engPaintNow();
}
var pos = byId("engPos");
if (pos) {
var t = engFmt(a.currentTime) + " / " + engFmt(a.duration || 0);
if (t !== ENG_ST.posTxt) { ENG_ST.posTxt = t; pos.textContent = t; }
}
}
function engPaintNow() {
var a = ENG_AUDIO, ss = engSents();
if (!a || !ss.length) return;
var box = byId("engNowText");
var info = byId("engSentInfo");
var i = engCurIdx();
if (!ss[i]) i = 0;
ENG_ST.sentIdx = i;
if (box) {
box.className = ENG_ST.hideText ? "masked" : "";
box.textContent = ss[i].text;
}
if (info) info.textContent = "第 " + (i + 1) + " / " + ss.length + " 句";
var pos = byId("engPos");
if (pos) {
var pt = engFmt(a.currentTime) + " / " + engFmt(a.duration || 0);
ENG_ST.posTxt = pt;
pos.textContent = pt;
}
var pb = byId("engPlay");
if (pb) pb.textContent = a.paused ? "▶ 播放" : "❚❚ 暂停";
var mb = byId("engMode");
if (mb) mb.textContent = "逐句：" + (ENG_ST.sentMode ? "开" : "关");
var hb = byId("engHide");
if (hb) hb.textContent = ENG_ST.hideText ? "显示原文" : "遮住原文";
var rb = byId("engRate");
if (rb) rb.textContent = ENG_ST.rate + "x";
engPaintAdj();
engPaintWarn();
}
function engPaintWarn() {
var wb = byId("engSubWarn");
if (!wb) return;
var a = ENG_AUDIO, ss = engSents();
var total = ss.length ? ss[ss.length - 1].end : 0;
var d = a ? a.duration : 0;
var msg = "";
var am = /第\s*([一二三四五六七八九十\d]+)\s*套/.exec(ENG_ST.audioName || "");
var isFileSub = !!(ENG_SUB && !ENG_SUB.preset);
if (am && !isFileSub) {
var cur = engSubName();
if (cur.indexOf("第" + am[1] + "套") < 0) {
msg = "注意：你选的是「第" + am[1] + "套」的音频，当前原文却是" + cur
+ "。点下面「内置套数」切到对应那套（或导入它的字幕），原文才会对上。";
}
}
if (!msg && d && isFinite(d) && total > 0 && Math.abs(d - total) / total > 0.12) {
msg = "注意：当前原文是" + engSubName() + "，时间轴到 " + engFmt(total) + "；和这份 " + engFmt(d)
+ " 的音频对不上，逐句位置会越走越偏。请换回配套音频，或导入这套题自己的字幕。";
}
if (msg) {
if (wb.hidden || wb.textContent !== msg) { wb.textContent = msg; wb.hidden = false; }
} else if (!wb.hidden) wb.hidden = true;
}
function engListenPlayer(host) {
var L = engLis(), ss = engSents(), a = engAudio();
if (!a || !ss.length) { host.appendChild(txt("p", "engsub", "播放器数据缺失。")); return; }
var pre = engPreState();
var pbox = el("div", "engbox");
var phead = el("div", "engplanhead");
phead.appendChild(txt("p", "engeyebrow", "听之前 · 5 分钟预读"));
var pcnt = txt("span", "engplanstat", pre.n + " / " + ENG_PRE.length);
phead.appendChild(pcnt);
pbox.appendChild(phead);
var plist = el("ul", "engpre"), pi;
for (pi = 0; pi < ENG_PRE.length; pi++) {
(function (idx) {
var li = el("li");
var b = el("button", "engpreb");
b.type = "button";
b.setAttribute("aria-pressed", pre.on[idx] ? "true" : "false");
b.appendChild(el("i"));
b.appendChild(txt("span", "", ENG_PRE[idx]));
b.addEventListener("click", function () {
var nx = engPreToggle(idx);
b.setAttribute("aria-pressed", nx.on[idx] ? "true" : "false");
pcnt.textContent = nx.n + " / " + ENG_PRE.length;
phint.textContent = nx.n >= ENG_PRE.length
? "预读做完，开始听——第一遍别暂停，先按考试节奏走一遍。"
: "勾完再听。前 15 天先把这一步练成习惯，考场才抢得到那 5 分钟。";
});
li.appendChild(b);
plist.appendChild(li);
})(pi);
}
pbox.appendChild(plist);
var phint = txt("p", "engsub", pre.n >= ENG_PRE.length
? "预读做完，开始听——第一遍别暂停，先按考试节奏走一遍。"
: "勾完再听。前 15 天先把这一步练成习惯，考场才抢得到那 5 分钟。");
phint.style.margin = "8px 0 0";
pbox.appendChild(phint);
pbox.appendChild(txt("p", "engsrc", "考场四原则（预读 / 所听即所选 / 顺序 / 概率）在「题型地图」的 30 天板里，展开就能看。"));
host.appendChild(pbox);
var box = el("div", "engbox");
box.appendChild(txt("h3", "", "在这一页直接听"));
box.appendChild(txt("p", "engsub",
"选一个 MP3 就能逐句精听：播一句停一句，没听清点「上一句开头」。文件只留在这个浏览器里，不上传、不进仓库。"));
var inp = el("input", "engfile");
inp.type = "file";
inp.setAttribute("accept", "audio/*");
inp.setAttribute("aria-label", "选择音频文件");
inp.addEventListener("change", function () {
var f = inp.files && inp.files[0];
if (!f) return;
if (ENG_ST.audioUrl) { try { URL.revokeObjectURL(ENG_ST.audioUrl); } catch (e) {} }
ENG_ST.audioUrl = URL.createObjectURL(f);
ENG_ST.audioName = f.name;
a.src = ENG_ST.audioUrl;
a.load();
ENG_ST.sentIdx = 0;
engRender();
});
if (engHasAudio()) inp.hidden = true;
box.appendChild(inp);
if (engHasAudio()) {
var chgRow = el("div", "engrow");
var chgTxt = el("span", "engmeta");
chgTxt.textContent = "已选：" + ENG_ST.audioName;
chgTxt.style.flex = "1 1 auto";
chgRow.appendChild(chgTxt);
var chg = txt("button", "btn small", "换一个音频");
chg.type = "button";
chg.addEventListener("click", function () { inp.click(); });
chgRow.appendChild(chg);
box.appendChild(chgRow);
}
var subWrap = el("div", "");
var subInp = el("input", "engfile");
subInp.type = "file";
subInp.id = "engSubFile";
subInp.setAttribute("accept", ".srt,.vtt,.lrc,text/plain");
subInp.setAttribute("aria-label", "导入字幕文件");
subInp.hidden = true;
subWrap.appendChild(subInp);
var subRow = el("div", "engrow");
var subLab = el("span", "engmeta");
subLab.id = "engSubLab";
subLab.style.flex = "1 1 auto";
subLab.textContent = "字幕：" + engSubName() + " · " + ss.length + " 句";
subRow.appendChild(subLab);
var subBtn = txt("button", "btn small", ENG_SUB ? "换一份" : "导入字幕");
subBtn.type = "button";
subBtn.id = "engSubBtn";
subBtn.style.flex = "0 0 auto";
subBtn.title = "支持 SRT / VTT / LRC；原文和每句起止都从这份字幕来";
subBtn.addEventListener("click", function () { subInp.click(); });
subRow.appendChild(subBtn);
if (ENG_SUB) {
var subRst = txt("button", "btn small", "恢复内置");
subRst.type = "button";
subRst.id = "engSubReset";
subRst.style.flex = "0 0 auto";
subRst.addEventListener("click", function () { engSubReset(); });
subRow.appendChild(subRst);
}
subWrap.appendChild(subRow);
var presets = engSubPresets();
if (presets.length > 1) {
var pickWrap = el("div", "engrow");
var pickLab = el("span", "engmeta");
pickLab.textContent = "内置套数";
pickLab.style.flex = "1 1 100%";
pickWrap.appendChild(pickLab);
var mkPick = function (idx) {
var on = idx === 0 ? !ENG_SUB : !!(ENG_SUB && ENG_SUB.name === presets[idx].name);
var b = txt("button", "btn small", presets[idx].name);
b.type = "button";
b.setAttribute("data-sub-idx", String(idx));
b.setAttribute("aria-pressed", on ? "true" : "false");
b.addEventListener("click", function () { engSubPick(idx); });
pickWrap.appendChild(b);
};
for (var pi = 0; pi < presets.length; pi++) mkPick(pi);
subWrap.appendChild(pickWrap);
}
var subMsg = el("p", "engsub");
subMsg.id = "engSubMsg";
subMsg.hidden = true;
subWrap.appendChild(subMsg);
subInp.addEventListener("change", function () {
var f = subInp.files && subInp.files[0];
if (!f) return;
engSubLoad(f, function (err) {
if (!err) return;
var m = byId("engSubMsg");
if (m) { m.textContent = err; m.hidden = false; }
});
});
var subTip = el("details", "");
subTip.appendChild(txt("summary", "", "换了音频，为什么原文没变？"));
subTip.appendChild(txt("p", "engsub",
"原文和每句的起止时间不是从 mp3 里识别出来的，而是跟着「字幕」走的。页面里只内置了「24年12月四级听力第一套」这一份，"
+ "换成第二套的音频，声音换了、原文仍是第一套，逐句位置自然对不上。"
+ "要配那套题自己的字幕（.srt / .vtt / .lrc，每句带时间），原文与逐句边界才会一起换。"));
subWrap.appendChild(subTip);
box.appendChild(subWrap);
var det2 = el("details", "");
det2.appendChild(txt("summary", "", "音频怎么弄到手机上？"));
det2.appendChild(txt("p", "engsub",
"电脑上那份「24年12月四级第一套.mp3」（22MB）用微信文件传输助手发给自己最快；下载后在这里选一次就行。"
+ "刷新页面后要重选，音频本身不会上传、也不会进仓库。没有音频也能用「复盘 20 题」，那部分不需要声音。"));
box.appendChild(det2);
host.appendChild(box);
if (!engHasAudio()) return;
var p2 = el("div", "engcard");
p2.appendChild(txt("p", "engtip", ENG_ST.audioName + " · " + ss.length + " 句 · 已选好"));
var warnEl = el("p", "engwarn");
warnEl.id = "engSubWarn";
warnEl.hidden = true;
p2.appendChild(warnEl);
var pos = el("p", "engmeta");
pos.id = "engPos";
pos.textContent = engFmt(a.currentTime) + " / " + engFmt(a.duration || 0);
p2.appendChild(pos);
var big = txt("button", "engbig", "← 上一句开头");
big.type = "button";
big.addEventListener("click", function () {
var i = engCurIdx(), ct = engCurPos();
var j = (ct - engStartOf(i) < 0.6) ? Math.max(0, i - 1) : i;
engJump(j, true);
});
p2.appendChild(big);
var row1 = el("div", "engrow");
var play = txt("button", "btn", "▶ 播放");
play.type = "button";
play.id = "engPlay";
play.addEventListener("click", function () {
if (!a.paused) { a.pause(); return; }
var i = engCurIdx(), ct = engCurPos();
if (ENG_ST.sentMode) {
if (ct >= engEndOf(i) - 0.05) { engJump(i + 1, true); return; }
if (ct < engStartOf(i) - 0.05) { engJump(i, true); return; }
}
var p = a.play(); if (p && p.catch) p.catch(function () {});
engPaintNow();
});
row1.appendChild(play);
var rep = txt("button", "btn", "重播本句");
rep.type = "button";
rep.addEventListener("click", function () {
engJump(engCurIdx(), true);
});
row1.appendChild(rep);
var nx = txt("button", "btn", "下一句 ▸");
nx.type = "button";
nx.addEventListener("click", function () {
engJump(engCurIdx() + 1, true);
});
row1.appendChild(nx);
p2.appendChild(row1);
var row2 = el("div", "engrow");
var rate = txt("button", "btn small engrate", ENG_ST.rate + "x");
rate.type = "button";
rate.id = "engRate";
rate.setAttribute("aria-pressed", ENG_ST.rate < 1 ? "true" : "false");
rate.title = "在 1x 与 0.75x 之间切换";
rate.addEventListener("click", function () {
ENG_ST.rate = ENG_ST.rate === 1 ? 0.75 : 1;
a.playbackRate = ENG_ST.rate;
rate.setAttribute("aria-pressed", ENG_ST.rate < 1 ? "true" : "false");
engPaintNow();
});
row2.appendChild(rate);
var mode = txt("button", "btn small", "逐句：" + (ENG_ST.sentMode ? "开" : "关"));
mode.type = "button";
mode.id = "engMode";
mode.title = "开着时，每句播完自动停";
mode.addEventListener("click", function () {
ENG_ST.sentMode = !ENG_ST.sentMode;
engPaintNow();
});
row2.appendChild(mode);
var hide = txt("button", "btn small", ENG_ST.hideText ? "显示原文" : "遮住原文");
hide.type = "button";
hide.id = "engHide";
hide.addEventListener("click", function () {
ENG_ST.hideText = !ENG_ST.hideText;
engPaintNow();
});
row2.appendChild(hide);
p2.appendChild(row2);
var now = el("div", "engnow");
var nowT = el("span", ENG_ST.hideText ? "masked" : "");
nowT.id = "engNowText";
nowT.textContent = ss[engCurIdx()].text;
nowT.addEventListener("click", function () {
if (!ENG_ST.hideText) return;
ENG_ST.hideText = false;
engPaintNow();
});
now.appendChild(nowT);
now.appendChild(txt("span", "hint", "先自己听写，再点句子看原文"));
p2.appendChild(now);
var inRow = el("div", "enginforow");
var info = el("span", "engmeta");
info.id = "engSentInfo";
info.textContent = "第 " + (engCurIdx() + 1) + " / " + ss.length + " 句";
inRow.appendChild(info);
var adjBtn = txt("button", "btn small", "边界微调");
adjBtn.type = "button";
adjBtn.id = "engAdjBtn";
adjBtn.setAttribute("aria-expanded", ENG_ST.adjOpen ? "true" : "false");
adjBtn.title = "这句开头或结尾没切准？点这里微调，只影响这一句";
adjBtn.addEventListener("click", function () {
ENG_ST.adjOpen = !ENG_ST.adjOpen;
engRender();
});
inRow.appendChild(adjBtn);
p2.appendChild(inRow);
var adjBox = el("div", "engadj");
adjBox.id = "engAdjBox";
adjBox.hidden = !ENG_ST.adjOpen;
if (ENG_ST.adjOpen) {
var mkRow = function (label, kind) {
var row = el("div", "engadjrow");
row.appendChild(txt("span", "engadjlab", label));
var b1 = txt("button", "btn small", "早 0.1″");
b1.type = "button";
b1.addEventListener("click", function () { engAdjBump(kind, -0.1); });
var b2 = txt("button", "btn small", "晚 0.1″");
b2.type = "button";
b2.addEventListener("click", function () { engAdjBump(kind, 0.1); });
row.appendChild(b1);
row.appendChild(b2);
var v = el("span", "engadjval");
v.id = "engAdjVal" + kind;
row.appendChild(v);
return row;
};
adjBox.appendChild(mkRow("句首", "s"));
adjBox.appendChild(mkRow("句尾", "e"));
var r3 = el("div", "engadjrow");
var rz = txt("button", "btn small", "复位这句");
rz.type = "button";
rz.addEventListener("click", function () { engAdjReset(); });
r3.appendChild(rz);
r3.appendChild(txt("span", "engadjval", "点完会自动重播"));
adjBox.appendChild(r3);
}
p2.appendChild(adjBox);
engPaintAdj();
engPaintWarn();
host.appendChild(p2);
var det = el("details", "engbox");
var sm = el("summary", "");
sm.textContent = "页内精听说明";
det.appendChild(sm);
det.appendChild(txt("p", "engsub", "导入音频后即可逐句循环、调倍速、隐藏原文和微调句界；无需安装外部训练器，也不依赖固定磁盘路径。切换页面会自动暂停。"));
host.appendChild(det);
}
function engListenQuiz(host) {
var L = engLis(), items = engLisItems(), i;
if (!L || !items.length) { host.appendChild(txt("p", "engsub", "听力数据未注入。")); return; }
host.appendChild(txt("p", "engsub", "复盘只看一件事：这句话凭什么被出题。答完会告诉你信号词、考点类型和它在音频里的位置。"));
var posNow = ENG_ST.lisPos % items.length;
if (posNow > 0) {
var rw = el("div", "engacts");
rw.appendChild(txt("span", "engsrc", "已从第 " + (posNow + 1) + " 题继续（前面 " + posNow + " 题都复盘过）"));
rw.appendChild(engBtn("从第 1 题重来", "small", function () {
ENG_ST.lisPos = 0; ENG_ST.lisDone = false; ENG_ST.lisPick = -1;
ENG_ST.lisResume = true;
engRender();
}));
host.appendChild(rw);
}
var wc = engLisWhyCount(), wt = 0, wi, tp = 0;
for (i = 0; i < wc.length; i++) wt += wc[i];
if (wt) {
var wbx = el("div", "engwhybox");
wbx.appendChild(txt("p", "engeyebrow", "我的失分在哪 · 已归因 " + wt + " 次"));
for (i = 0; i < wc.length; i++) {
var wrow = el("div", "engwhyrow");
wrow.appendChild(txt("em", "", ENG_WHY[i]));
var wbar = el("i", "engwhybar"), wfill = el("i");
wfill.style.width = Math.round(wc[i] / wt * 100) + "%";
wbar.appendChild(wfill);
wrow.appendChild(wbar);
wrow.appendChild(txt("b", "", String(wc[i])));
wbx.appendChild(wrow);
}
for (i = 1; i < wc.length; i++) if (wc[i] > wc[tp]) tp = i;
wbx.appendChild(txt("p", "engsub",
"最多的是「" + ENG_WHY[tp] + "」："
+ (tp === 0 ? "先把这几句里不认识的词挑出来背，比反复听同一段有效。"
: tp === 1 ? "问题在语音层，用逐句模式跟读，把连读处慢放拆开。"
: tp === 2 ? "原文换了说法你没认出来，复盘时把原文词 → 选项词那组抄一遍。"
: "不是听不懂，是注意力断了——每段控制在 3 分钟内，别一口气听半小时。")));
host.appendChild(wbx);
}
var it = items[ENG_ST.lisPos % items.length];
var done = ENG_ST.lisDone, pick = ENG_ST.lisPick;
var cb = el("div", "engcard");
cb.appendChild(txt("p", "engtip", it.part + " · 音频第 " + engMMSS(it.ts) + " · 第 " + ((ENG_ST.lisPos % items.length) + 1) + " / " + items.length + " 题"));
var line = el("p", "engline");
if (done && it.text.indexOf(it.sig) >= 0) {
var at = it.text.indexOf(it.sig);
if (at > 0) line.appendChild(document.createTextNode(it.text.slice(0, at)));
line.appendChild(txt("mark", "engmark", it.sig));
if (at + it.sig.length < it.text.length) line.appendChild(document.createTextNode(it.text.slice(at + it.sig.length)));
} else {
line.appendChild(document.createTextNode(it.text));
}
cb.appendChild(line);
cb.appendChild(txt("p", "engq", "这句最可能被问成哪类题？"));
var opts = engLisOpts(it), types = engLisTypes();
for (i = 0; i < opts.length; i++) {
(function (ti) {
var b = txt("button", "engopt", types[ti]);
b.type = "button";
if (done) {
b.disabled = true;
if (ti === it.type) b.setAttribute("data-st", "ok");
else if (ti === pick) b.setAttribute("data-st", "no");
} else {
b.addEventListener("click", function () {
ENG_ST.lisDone = true;
ENG_ST.lisPick = ti;
engLisMark(it.id, ti === it.type);
engRender();
});
}
cb.appendChild(b);
})(opts[i]);
}
if (done) {
var ok = pick === it.type;
var fb = el("div", "engfb" + (ok ? "" : " bad"));
fb.appendChild(txt("p", "en", ok ? "对：" + types[it.type] : "应为：" + types[it.type]));
fb.appendChild(txt("p", "note", "信号词：" + it.sig + "　·　在音频第 " + engMMSS(it.ts) + " 附近"));
fb.appendChild(txt("p", "note", it.why));
cb.appendChild(fb);
if (!ok && pick >= 0) {
var lrec0 = engRecs().lis || {}, e0 = lrec0["lis#" + it.id];
var curWhy = e0 && typeof e0.why === "number" ? e0.why : -1;
var sel = el("div", "engwhysel");
sel.appendChild(txt("span", "lab", "错在哪："));
for (i = 0; i < ENG_WHY.length; i++) {
(function (idx) {
var chip = txt("button", "engwhychip", ENG_WHY[idx]);
chip.type = "button";
chip.setAttribute("aria-pressed", curWhy === idx ? "true" : "false");
chip.addEventListener("click", function () {
engLisWhySet(it.id, idx);
engRender();
});
sel.appendChild(chip);
})(i);
}
cb.appendChild(sel);
cb.appendChild(txt("p", "engsrc", "标一下错因，这页顶部会汇总你最常错在哪一类。"));
}
cb.appendChild(engActs([
engLisPrevBtn(),
engBtn(posNow === items.length - 1 ? "回到第 1 题" : "下一题", "primary", function () {
ENG_ST.lisPos = (ENG_ST.lisPos + 1) % items.length;
ENG_ST.lisDone = false;
ENG_ST.lisPick = -1;
ENG_ST.lisResume = true;
engRender();
})
]));
} else {
cb.appendChild(engActs([
engBtn("看答案", "small", function () {
ENG_ST.lisDone = true;
ENG_ST.lisPick = -1;
engLisMark(it.id, false);
engRender();
}),
engLisPrevBtn()
]));
}
host.appendChild(cb);
}
function engViewListen(host) {
if (!engLis()) { host.appendChild(txt("p", "engsub", "听力数据未注入。")); return; }
var seg = el("div", "engseg"), i;
var subs = [["play", "精听播放器"], ["quiz", "复盘 20 题"]];
for (i = 0; i < subs.length; i++) {
(function (s2) {
var b = txt("button", "engpaper", s2[1]);
b.type = "button";
b.setAttribute("aria-pressed", ENG_ST.lisTab === s2[0] ? "true" : "false");
b.addEventListener("click", function () {
if (ENG_ST.lisTab === s2[0]) return;
ENG_ST.lisTab = s2[0];
engRender();
});
seg.appendChild(b);
})(subs[i]);
}
host.appendChild(seg);
var ls = engLisSum();
var st = el("div", "engstat");
st.appendChild(engStatNode(ls.done + " / " + ls.all, "已复盘"));
st.appendChild(engStatNode(ls.ok, "答对"));
host.appendChild(st);
if (ENG_ST.lisTab === "quiz") {
if (!ENG_ST.lisResume) {
ENG_ST.lisResume = true;
ENG_ST.lisPos = engLisResumePos();
ENG_ST.lisDone = false;
ENG_ST.lisPick = -1;
}
engListenQuiz(host);
} else engListenPlayer(host);
}
function engViewRecite(host) {
var modes = [["read", "认读"], ["blank", "填空"], ["write", "默写"]], i;
var seg = el("div", "engseg");
for (i = 0; i < modes.length; i++) {
(function (m) {
var b = txt("button", "engpaper", m[1] + " · " + engModeCount(m[0]));
b.type = "button";
b.setAttribute("aria-pressed", ENG_ST.mode === m[0] ? "true" : "false");
b.addEventListener("click", function () {
if (ENG_ST.mode === m[0]) return;
ENG_ST.mode = m[0];
engBuild();
engRender();
});
seg.appendChild(b);
})(modes[i]);
}
host.appendChild(seg);
var s = engSum();
var st = el("div", "engstat");
st.appendChild(engStatNode(s.passed + " / " + s.all, "已过关"));
st.appendChild(engStatNode(s.seen, "张练过"));
st.appendChild(engStatNode(s.today, "今天"));
st.appendChild(engStatNode(s.n ? s.rate + "%" : "—", "总正确率"));
host.appendChild(st);
var tip = ENG_ST.mode === "read" ? "选一个译名，选完立刻看错在哪。"
: ENG_ST.mode === "blank" ? "补全挖掉的关键词，全部填对才算过。"
: "只给中文，整句默写；关键词命中 80% 以上算过。";
host.appendChild(txt("p", "engsub", tip + "　连续两次通过才算「过关」。"));
if (ENG_ST.sessionDone) engSessionSummary(host);
else engViewCard(host);
}
function engSessionSummary(host) {
var st = ENG_ST.sessionStats || { n: 0, ok: 0 };
var box = el("div", "engcard eng-session");
box.appendChild(txt("h3", "", "这一轮完成"));
box.appendChild(txt("p", "engcn", "共 " + st.n + " 张 · 通过 " + st.ok + " 张 · 待巩固 " + Math.max(0, st.n - st.ok) + " 张"));
box.appendChild(txt("p", "engsub", st.n ? "本轮通过率 " + Math.round(st.ok / st.n * 100) + "%。下一轮会优先安排错误较多和尚未练过的卡片。" : "这一轮还没有作答记录。"));
box.appendChild(engActs([
engBtn("再练一轮", "primary", function () { engBuild(); engRender(); }),
engBtn("回英语地图", "", function () { ENG_ST.view = "map"; engRender(); })
]));
host.appendChild(box);
}
function engViewCard(host) {
var c = engCardNow();
if (!c) { host.appendChild(txt("p", "engsub", "这组没有卡片。")); return; }
var box = el("div", "engcard");
var gd = engGroupDone(c.g);
box.appendChild(txt("p", "engtip", "第 " + (ENG_ST.pos + 1) + " / " + ENG_ST.queue.length
+ " 张 · " + c.g + " · 组内 " + gd.n + "/" + gd.all + " 过关"));
box.appendChild(txt("p", "engcn", c.cn));
if (ENG_ST.mode === "read") engPaintRead(box, c);
else if (ENG_ST.mode === "blank") engPaintBlank(box, c);
else engPaintWrite(box, c);
if (engFine() && !ENG_ST.done) {
box.appendChild(txt("p", "engsrc", ENG_ST.mode === "read" ? "按 1–4 选，答完按 Enter 进下一张"
: ENG_ST.mode === "blank" ? "填完按 Enter 交卷" : "写完按 Ctrl + Enter 交卷"));
}
host.appendChild(box);
if (!ENG_ST.done) engAutoFocus();
}
function engBtn(label, cls, fn) {
var b = txt("button", "btn" + (cls ? " " + cls : ""), label);
b.type = "button";
b.addEventListener("click", fn);
return b;
}
function engActs(nodes) {
var d = el("div", "engacts"), i;
for (i = 0; i < nodes.length; i++) d.appendChild(nodes[i]);
return d;
}
function engNextBtn() {
var last = ENG_ST.pos >= ENG_ST.queue.length - 1;
var b = engBtn(last ? "看本轮小结" : "下一张", "primary", function () {
ENG_ST.pos++;
ENG_ST.done = false;
ENG_ST.pick = "";
ENG_ST.typed = null;
if (ENG_ST.pos >= ENG_ST.queue.length) {
ENG_ST.pos = Math.max(0, ENG_ST.queue.length - 1);
ENG_ST.sessionDone = true;
}
engRender();
});
b.setAttribute("data-eng-next", "1");
return b;
}
function engGiveUp(card) {
return engBtn("不会，直接看答案", "small", function () {
engMark(card.id, false);
ENG_ST.done = true;
ENG_ST.pick = "";
engRender();
});
}
var engLastOpts = [];
function engPaintRead(box, c) {
var opts = engOptList(c), i, done = ENG_ST.done, pick = ENG_ST.pick;
if (done && pick) {
opts = [c.en];
for (i = 0; i < engLastOpts.length; i++) if (engLastOpts[i] !== c.en) opts.push(engLastOpts[i]);
}
for (i = 0; i < opts.length; i++) {
(function (en, nn) {
var b = txt("button", "engopt", String.fromCharCode(65 + nn) + ". " + en);
b.type = "button";
if (done) {
b.disabled = true;
if (en === c.en) b.setAttribute("data-st", "ok");
else if (pick && en === pick) b.setAttribute("data-st", "no");
} else {
b.addEventListener("click", function () {
engLastOpts = opts.slice(0);
ENG_ST.done = true;
ENG_ST.pick = en;
engMark(c.id, en === c.en);
engRender();
});
}
box.appendChild(b);
})(opts[i], i);
}
if (done) {
var good = pick && pick === c.en;
var fb = el("div", "engfb" + (good ? "" : " bad"));
fb.appendChild(txt("p", "en", good ? "对：" + c.en : "应为：" + c.en));
if (!good && pick) fb.appendChild(txt("p", "note", "你选的是 " + pick));
if (c.note) fb.appendChild(txt("p", "note", c.note));
box.appendChild(fb);
box.appendChild(engActs([engNextBtn()]));
} else {
box.appendChild(engActs([engGiveUp(c)]));
}
}
function engPaintBlank(box, c) {
var done = ENG_ST.done, i;
var textOnly = c.blank.replace(/\{\{[^}]+\}\}/g, "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
var spell = c.type === "term" || textOnly.length < 14;
var inputs = [];
if (spell) {
var one = el("input", "engin wide");
one.type = "text";
one.setAttribute("autocomplete", "off");
one.setAttribute("spellcheck", "false");
one.setAttribute("placeholder", "写出英文译名，大小写不敏感");
one.setAttribute("aria-label", "英文答案");
if (done && ENG_ST.typed) one.value = ENG_ST.typed[0] || "";
if (done) {
one.disabled = true;
one.setAttribute("data-st", engNorm(one.value) === engNorm(c.en) ? "ok" : "no");
}
inputs.push(one);
box.appendChild(one);
} else {
var line = el("p", "engline"), segs = engSegs(c);
for (i = 0; i < segs.length; i++) {
if (segs[i].t === "s") line.appendChild(document.createTextNode(segs[i].v));
else {
(function (kw, idx) {
var inp = el("input", "engin");
inp.type = "text";
inp.setAttribute("autocomplete", "off");
inp.setAttribute("spellcheck", "false");
inp.setAttribute("aria-label", "第 " + (idx + 1) + " 空");
inp.style.width = Math.max(90, kw.length * 11 + 22) + "px";
if (done && ENG_ST.typed && ENG_ST.typed[idx] != null) inp.value = ENG_ST.typed[idx];
if (done) {
inp.disabled = true;
inp.setAttribute("data-st", engNorm(inp.value) === engNorm(kw) ? "ok" : "no");
}
inputs.push(inp);
line.appendChild(inp);
})(segs[i].v, inputs.length);
}
}
box.appendChild(line);
}
if (done) {
var hits = 0, total = spell ? 1 : inputs.length;
if (spell) hits = engNorm(inputs[0].value) === engNorm(c.en) ? 1 : 0;
else for (i = 0; i < inputs.length; i++) if (inputs[i].getAttribute("data-st") === "ok") hits++;
var allOk = hits === total;
var fb = el("div", "engfb" + (allOk ? "" : " bad"));
fb.appendChild(txt("p", "en", allOk ? (spell ? "对。" : "全对。")
: (spell ? "应为：" + c.en : "对 " + hits + " / " + total + " 空。")));
if (!allOk) fb.appendChild(txt("p", "note", "完整答案：" + c.en));
if (c.note) fb.appendChild(txt("p", "note", c.note));
box.appendChild(fb);
box.appendChild(engActs([engNextBtn()]));
} else {
var okBtn = engBtn("对答案", "primary", function () {
var vals = [], j, hit = 0, kws = engKws(c);
for (j = 0; j < inputs.length; j++) vals.push(inputs[j].value);
ENG_ST.typed = vals;
ENG_ST.done = true;
if (spell) hit = engNorm(vals[0]) === engNorm(c.en) ? 1 : 0;
else for (j = 0; j < inputs.length; j++) if (engNorm(vals[j]) === engNorm(kws[j])) hit++;
engMark(c.id, hit === (spell ? 1 : inputs.length));
engRender();
});
okBtn.setAttribute("data-eng-submit", "1");
box.appendChild(engActs([okBtn, engGiveUp(c)]));
}
}
function engPaintWrite(box, c) {
var ta = el("textarea", "engta");
ta.setAttribute("placeholder", "凭记忆写出英文，写完再对答案");
ta.setAttribute("spellcheck", "false");
var done = ENG_ST.done, kws = engKws(c), i, hit = 0, rate = 0;
if (done && ENG_ST.typed && ENG_ST.typed[0] != null) ta.value = ENG_ST.typed[0];
if (done) ta.disabled = true;
box.appendChild(ta);
if (done) {
var val = engNorm(ta.value);
for (i = 0; i < kws.length; i++) if (kws[i] && val.indexOf(engNorm(kws[i])) >= 0) hit++;
rate = kws.length ? Math.round(hit / kws.length * 100) : 0;
var fb = el("div", "engfb" + (rate >= 80 ? "" : " bad"));
fb.appendChild(txt("p", "en", rate >= 80 ? "过关（关键词命中 " + hit + " / " + kws.length + "）"
: "没背下来（关键词命中 " + hit + " / " + kws.length + "）"));
fb.appendChild(txt("p", "note", "参考：" + c.en));
if (c.note) fb.appendChild(txt("p", "note", c.note));
box.appendChild(fb);
box.appendChild(engActs([engNextBtn()]));
} else {
var okBtn = engBtn("对答案", "primary", function () {
var v = engNorm(ta.value), h = 0, j;
for (j = 0; j < kws.length; j++) if (kws[j] && v.indexOf(engNorm(kws[j])) >= 0) h++;
ENG_ST.typed = [ta.value];
ENG_ST.done = true;
engMark(c.id, kws.length > 0 && h / kws.length >= 0.8);
engRender();
});
okBtn.setAttribute("data-eng-submit", "1");
box.appendChild(engActs([okBtn, engGiveUp(c)]));
}
}
function engShow() {
var v = byId("engView");
if (!v) return;
document.body.classList.add("engmode");
v.hidden = false;
if (!engOkData()) {
var h = byId("engBody");
if (h) { h.innerHTML = ""; h.appendChild(txt("p", "engsub", "英语数据块缺失，先跑 node _build/build-english.mjs。")); }
return;
}
if (!ENG_ST.queue.length) engBuild();
engRender();
}
function engHide() {
engStopAudio();
var v = byId("engView");
if (v) v.hidden = true;
document.body.classList.remove("engmode");
}
function engKeydown(e) {
if (SID !== ENG_SID || !ENG_ST || ENG_ST.view !== "recite" || ENG_ST.sessionDone) return;
var body = byId("engBody");
if (!body) return;
var tag = (e.target && e.target.tagName ? e.target.tagName : "").toLowerCase();
if (e.key === "Enter") {
var nx = body.querySelector("[data-eng-next]");
if (nx && !nx.disabled) { e.preventDefault(); nx.click(); return; }
if (ENG_ST.mode === "write" && tag === "textarea" && !e.ctrlKey) return;
var sub = body.querySelector("[data-eng-submit]");
if (sub && !sub.disabled) { e.preventDefault(); sub.click(); }
return;
}
if (e.ctrlKey || e.metaKey || e.altKey) return;
if (ENG_ST.mode !== "read") return;
if (tag === "input" || tag === "textarea") return;
if (e.key >= "1" && e.key <= "4") {
var opts = body.querySelectorAll(".engopt");
var idx = Number(e.key) - 1;
if (opts[idx] && !opts[idx].disabled) { e.preventDefault(); opts[idx].click(); }
}
}
document.addEventListener("keydown", engKeydown);
var CAD_LS = "cad.course.v1";
var CAD_CH = [
["界面、坐标系、直线", "01-阶梯剖面.dwg", 5],
["圆、圆弧、多段线、多边形", "02-圆形徽标.dwg", 5],
["移动/复制/拉伸/旋转/镜像/缩放", "03-窗格立面.dwg", 5],
["修剪、延伸、圆角倒角", "04-开口扳手.dwg", 5],
["阵列与参数化", "05-散热板.dwg", 7],
["图层、线型、块、样板", "06-A3图框.dwt", 7],
["标注、文字、填充、打印", "07-扳手-A3.pdf", 5],
["三视图与综合大作业", "08-制动盘零件图.dwg", 5]
];
function cadProg() {
var st = {}, per = [], done = 0, all = 0, i, j, hit, c;
try { st = lsGet(CAD_LS, null) || {}; } catch (e) { st = {}; }
if (typeof st !== "object") st = {};
for (i = 0; i < CAD_CH.length; i++) {
c = CAD_CH[i];
hit = 0;
for (j = 0; j < c[2]; j++) { if (st["c" + (i + 1) + String.fromCharCode(97 + j)]) hit++; }
per.push(hit);
done += hit;
all += c[2];
}
return { per: per, done: done, all: all, started: done > 0 || st.__seen === 1 };
}
function cadRender() {
var p = cadProg(), box = byId("cadChapters"), bar = byId("cadBar"), info = byId("cadInfo");
var i, row, name, del, cnt;
if (bar) bar.style.width = (p.all ? (p.done / p.all * 100) : 0) + "%";
if (info) {
info.textContent = "验收清单 " + p.done + " / " + p.all +
(p.done ? "，已交 " + (function () { var n = 0, k; for (k = 0; k < p.per.length; k++) if (p.per[k] >= CAD_CH[k][2]) n++; return n; })() + " 张图" : " · 第 1 章只要 20 分钟");
}
if (!box) return;
box.innerHTML = "";
box.appendChild(txt("h3", "", "八章与交付物"));
box.appendChild(txt("p", "cadsub", "读取课程页共享的勾选记录；若浏览器隔离 file 页面存储，请以课程页显示为准，并用完整备份迁移本页可读记录。"));
for (i = 0; i < CAD_CH.length; i++) {
name = CAD_CH[i][0];
del = CAD_CH[i][1];
cnt = p.per[i];
row = el("div", "cadrow" + (cnt >= CAD_CH[i][2] ? " done" : ""));
row.appendChild(txt("b", "", String(i + 1)));
row.appendChild(txt("span", "", name + " → " + del));
row.appendChild(txt("em", "", cnt + "/" + CAD_CH[i][2]));
box.appendChild(row);
}
}
function cadShow() {
var v = byId("cadView"), go = byId("cadGo");
if (!v) return;
document.body.classList.add("cadmode");
v.hidden = false;
if (go) {
go.href = (location.protocol === "file:")
? "CAD自学/CAD自学路线.html"
: "cad-course.html";
}
cadRender();
}
function cadHide() {
var v = byId("cadView");
if (v) v.hidden = true;
document.body.classList.remove("cadmode");
}
var AUTO_CH = [
["动力性", "1–7 讲", 23, "三指标、驱动力-阻力平衡图、附着率"],
["燃油经济性", "8–11 讲", 14, "等速油耗为什么 U 形、燃油消耗率 b_e、循环工况"],
["动力装置参数选定", "12–15 讲", 12, "功率取三者最大、最小/最大传动比与附着校核"],
["制动性", "16–23 讲", 20, "I 曲线、β 线、同步附着系数 φ0"],
["操纵稳定性", "24–38 讲", 22, "侧偏刚度、稳定性因数 K、过多转向为何危险"],
["平顺性", "39–47 讲", 14, "路面谱换算、4–12.5 Hz 敏感区"],
["通过性", "48 讲", 10, "挂钩牵引力、几何参数、四驱的边界"]
];
function autoTotal() {
var n = 0, i;
for (i = 0; i < AUTO_CH.length; i++) n += AUTO_CH[i][2];
return n;
}
function autoRender() {
var box = byId("autoChapters"), info = byId("autoInfo"), tot = byId("autoTotal");
var i, row, c;
if (tot) tot.textContent = String(autoTotal());
if (info) {
info.textContent = "七章共 " + autoTotal() + " 题，含 12 道小计算（笔算后自己判分）。" +
"题库页自带公式速查与 21 张名词卡，答错当场出解析。";
}
if (!box) return;
box.innerHTML = "";
box.appendChild(txt("h3", "", "七章与对应讲次"));
box.appendChild(txt("p", "cadsub", "讲次按 48 集分集列表；每章后面是该章最好能自己说清的一句话。"));
for (i = 0; i < AUTO_CH.length; i++) {
c = AUTO_CH[i];
row = el("div", "cadrow");
row.appendChild(txt("b", "", String(i + 1)));
row.appendChild(txt("span", "", c[0] + "（" + c[1] + "）→ " + c[3]));
row.appendChild(txt("em", "", c[2] + " 题"));
box.appendChild(row);
}
}
function autoShow() {
var v = byId("autoView"), go = byId("autoGo");
if (!v) return;
document.body.classList.add("automode");
v.hidden = false;
if (go) {
go.href = (location.protocol === "file:")
? "汽车理论/汽车理论-理论基础题库.html"
: "auto-theory.html";
}
autoRender();
}
function autoHide() {
var v = byId("autoView");
if (v) v.hidden = true;
document.body.classList.remove("automode");
}
window.__reviewAuto = {
sid: function () { return AUTO_SID; },
chapters: function () { return AUTO_CH; },
total: autoTotal,
render: autoRender,
show: autoShow,
hide: autoHide
};
window.__reviewCad = {
sid: function () { return CAD_SID; },
prog: cadProg,
render: cadRender,
show: cadShow,
hide: cadHide,
keys: CAD_LS
};
window.__reviewEng = {
sid: function () { return ENG_SID; },
data: function () { return ENG_D; },
state: function () { return ENG_ST; },
recs: engRecs, sum: engSum, build: engBuild, render: engRender,
sents: function () { return engSents(); },
sub: function () { return ENG_SUB; },
subName: engSubName,
subReset: engSubReset,
parseSub: engParseSub,
sentAt: function (t) { return engSentAt(t); },
startOf: function (i) { return engStartOf(i); },
endOf: function (i) { return engEndOf(i); },
jump: function (i, p) { engJump(i, p); },
adjOf: function (i) { return engAdjOf(i); },
audio: function () { return ENG_AUDIO; },
lisTab: function (v) { ENG_ST.lisTab = v; ENG_ST.view = "listen"; engRender(); },
mode: function (m) { ENG_ST.mode = m; engBuild(); engRender(); },
today: engToday,
goal: function () { return ENG_GOAL; },
plan: function () { return engPlanOf(engRecs()); },
planStat: function () { return engPlanStat(engPlanOf(engRecs()), engDayKey()); },
pre: engPreState,
preToggle: function (i) { return engPreToggle(i); },
why: engLisWhyCount,
whySet: function (id, i) { engLisWhySet(id, i); engRender(); },
view: function (v) { ENG_ST.view = v; if (v === "recite" && !ENG_ST.queue.length) engBuild(); engRender(); },
card: function () { return engCardNow(); },
track: function (i, ci) {
ENG_ST.track = i || 0; ENG_ST.tcase = ci || 0;
ENG_ST.view = "lecture"; ENG_ST.lcDone = false; ENG_ST.lcPick = -1;
engRender();
},
lec: engLecSum,
lis: engLisSum,
listen: function (i) {
ENG_ST.view = "listen"; ENG_ST.lisPos = i || 0;
ENG_ST.lisDone = false; ENG_ST.lisPick = -1;
ENG_ST.lisResume = true;
engRender();
},
lisResumePos: engLisResumePos,
lisItems: engLisItems,
reset: function () { lsDel(ENG_LS); engBuild(); engRender(); }
};
var LS_FAV = "review.favs.v1:";
var favBtn = byId("favBtn");
var favDrawer = byId("favDrawer");
var favScrim = byId("favScrim");
var favBody = byId("favBody");
var favTitle = byId("favTitle");
var favHint = byId("favHint");
var favCount = byId("favCount");
var favCache = { sid: null, map: null };
function favKeyOf(kid, i) { return kid + "_" + i; }
function favList(sid) {
var m = snap().favs[sid] || {}, out = [];
for (var k in m) {
if (!Object.prototype.hasOwnProperty.call(m, k)) continue;
var e = m[k];
if (e && e.on === 1) out.push(k);
}
return out;
}
function pointInSubject(sid, kid) {
for (var i = 0; i < DATA.subjects.length; i++) {
var s = DATA.subjects[i];
if (s.id !== sid) continue;
var list = s.knowledgePoints || [];
for (var j = 0; j < list.length; j++) if (list[j].id === kid) return list[j];
}
return null;
}
function favRefs(sid) {
var out = [], arr = favList(sid);
for (var i = 0; i < arr.length; i++) {
var key = arr[i], p = key.lastIndexOf("_");
if (p <= 0) continue;
var kid = key.slice(0, p), idx = parseInt(key.slice(p + 1), 10);
if (!(idx >= 0)) continue;
var k = pointInSubject(sid, kid);
if (!k || !k.examples || !k.examples[idx]) continue;
out.push({ key: key, kid: kid, index: idx, point: k, ex: k.examples[idx] });
}
return out;
}
function favMap() {
if (favCache.sid === SID && favCache.map) return favCache.map;
var m = {}, arr = favList(SID);
for (var i = 0; i < arr.length; i++) m[arr[i]] = true;
favCache.sid = SID;
favCache.map = m;
return m;
}
function isFav(kid, i) { return !!favMap()[favKeyOf(kid, i)]; }
function buildFavBtn(kid, i) {
var b = el("button", "favbtn");
b.type = "button";
b.setAttribute("data-fav", favKeyOf(kid, i));
b.setAttribute("aria-pressed", isFav(kid, i) ? "true" : "false");
b.setAttribute("aria-label", "收藏 " + kid + " 第 " + (i + 1) + " 题");
b.title = isFav(kid, i) ? "取消收藏这道例题" : "收藏这道例题";
b.appendChild(txt("span", "staroff", "☆"));
b.appendChild(txt("span", "staron", "★"));
b.addEventListener("click", function () { toggleFav(kid, i); });
return b;
}
function syncFavBtn(key, on) {
var list = document.querySelectorAll('[data-fav="' + key + '"]');
for (var i = 0; i < list.length; i++) {
list[i].setAttribute("aria-pressed", on ? "true" : "false");
list[i].title = on ? "取消收藏这道例题" : "收藏这道例题";
}
}
function setFav(kid, i, on) {
var key = favKeyOf(kid, i), s = snap(), t = nowMs();
if (!s.favs[SID]) s.favs[SID] = {};
s.favs[SID][key] = { on: on ? 1 : 0, t: t };
commitSnap(t);
var arr = lsGet(LS_FAV + SID, null);
if (!Array.isArray(arr)) arr = [];
var at = arr.indexOf(key);
if (on && at === -1) arr.push(key);
if (!on && at !== -1) arr.splice(at, 1);
lsSet(LS_FAV + SID, arr);
favCache.sid = null;
favCache.map = null;
syncFavBtn(key, on);
renderFavBadge();
if (!favDrawer.hidden) renderFavDrawer();
}
function toggleFav(kid, i) { setFav(kid, i, !isFav(kid, i)); }
function renderFavBadge() {
var n = favRefs(SID).length;
if (favCount) { favCount.textContent = String(n); favCount.hidden = n === 0; }
if (favBtn) favBtn.title = "我的收藏 · 当前科目 " + n + " 道例题";
if (favHint) favHint.textContent = n ? "共 " + n + " 道" : "";
if (favTitle) favTitle.textContent = "我的收藏 · " + (cur().name || "");
}
function favItemNode(ref) {
var box = el("div", "favitem");
var head = el("div", "favkp");
head.appendChild(txt("span", "fid", ref.kid));
head.appendChild(txt("span", "", (ref.ex.type || "") + " · 第 " + (ref.index + 1) + " 题"));
head.appendChild(txt("span", "fname", ref.point.name || ""));
box.appendChild(head);
var q = el("p", "favq");
q.innerHTML = codeAwareHtml(ref.ex.q);
box.appendChild(q);
var sol = el("details", "exsol");
var sm = el("summary");
sm.appendChild(txt("span", "caret2", "▸"));
sm.appendChild(txt("span", "", "看解析"));
sol.appendChild(sm);
var a = el("div", "sol");
a.innerHTML = codeAwareHtml(ref.ex.a);
sol.appendChild(a);
box.appendChild(sol);
var acts = el("div", "favacts");
var go = el("button", "favgo");
go.type = "button";
go.textContent = "定位到卡片";
go.addEventListener("click", function () { closeFav(true); gotoCard(ref.kid, ref.index); });
acts.appendChild(go);
var del = el("button", "favdel");
del.type = "button";
del.textContent = "取消收藏";
del.addEventListener("click", function () { setFav(ref.kid, ref.index, false); });
acts.appendChild(del);
box.appendChild(acts);
return box;
}
function renderFavDrawer() {
favBody.innerHTML = "";
renderFavBadge();
var refs = favRefs(SID);
if (!refs.length) {
favBody.appendChild(txt("p", "favempty",
"当前科目还没有收藏的例题。点每道例题右上角的 ☆，收藏的题目会集中出现在这里，解析可以展开看。"));
return;
}
refs.forEach(function (ref) { favBody.appendChild(favItemNode(ref)); });
renderMath(favBody);
}
function openFav() {
closeOverview();
renderFavDrawer();
favScrim.hidden = false;
favDrawer.hidden = false;
document.body.classList.add("drawerOpen");
favBtn.setAttribute("aria-expanded", "true");
byId("favClose").focus();
}
function closeFav(keepFocus) {
if (favDrawer.hidden) return;
favDrawer.hidden = true;
favScrim.hidden = true;
syncDrawerLock();
favBtn.setAttribute("aria-expanded", "false");
if (!keepFocus) favBtn.focus();
}
function gotoCard(kid, i, opts) {
var card = byId("k-" + kid);
if (!card) { resetFilters(); renderAll(); card = byId("k-" + kid); }
if (!card) return;
card.open = true;
ensureCardBody(card);
if (card.getAttribute("data-math") !== "1") { renderMath(card); card.setAttribute("data-math", "1"); }
var exs = card.querySelectorAll(".ex");
var target = exs[i] || card;
if (exs[i]) {
var d = target.querySelector(".exsol");
if (d) d.open = true;
}
if (opts && opts.block === "start") {
var bar = document.querySelector(".topbar");
var off = (bar ? bar.offsetHeight : 0) + 12;
var y = target.getBoundingClientRect().top +
(window.pageYOffset || document.documentElement.scrollTop || 0) - off;
window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
} else {
target.scrollIntoView({ block: "center", behavior: "smooth" });
}
flashCard(card);
}
favBtn.addEventListener("click", function () {
if (favDrawer.hidden) openFav(); else closeFav();
});
byId("favClose").addEventListener("click", function () { closeFav(); });
favScrim.addEventListener("click", function () { closeFav(); });
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && !favDrawer.hidden) closeFav();
});
var everDrawer = byId("everDrawer");
var everScrim = byId("everScrim");
var everBody = byId("everBody");
var everHint = byId("everHint");
var everCloseBtn = byId("everClose");
var EVER_LIMIT = 6;
var EVER_OPEN = {};
var EVER_FILTER = { st: "all", why: "all" };
var EVER_STS = [
{ k: "all", label: "全部" }, { k: "open", label: "未改正" },
{ k: "cons", label: "巩固中" }, { k: "fixed", label: "已改正" }
];
function qzEverRec(rec) {
if (!rec) return false;
if (qzNum(rec.w) > 0) return true;
return typeof rec.wa === "string" && !!normT(rec.wt);
}
function qzEverList(sid) {
var idx = qzIdx()[sid], sub = qzSubject(sid), out = [];
if (!idx || !sub) return out;
for (var kid in idx) {
if (!has0(idx, kid)) continue;
var kp = qzKpOf(sub, kid), m = idx[kid];
if (!kp || !m) continue;
for (var i in m) {
if (!has0(m, i)) continue;
var rec = qzRecOf(sid, m[i]);
if (!qzEverRec(rec)) continue;
var it = qzItem(sid, kid, i);
var ex = kp.examples && kp.examples[parseInt(i, 10)];
if (!it || !ex) continue;
var st = qzCleared(rec) ? 2 : (rec.r === 1 ? 1 : 0);
var whys = [], wi;
for (wi = 0; wi < WHY_CODES.length; wi++) {
if (qzWhyOn(rec, WHY_CODES[wi].k)) whys.push(WHY_CODES[wi].k);
}
out.push({
sid: sid, kid: kid, i: parseInt(i, 10), key: m[i],
it: it, ex: ex, kp: kp,
n: qzNum(rec.w),
open: rec.r === 1 ? 0 : 1,
state: st,
cons: st === 1 ? 1 : 0,
fix: qzFixOf(rec),
whys: whys,
ts: qzNum(rec.t)
});
}
}
out.sort(function (a, b) {
if (a.state !== b.state) return a.state - b.state;
if (b.n !== a.n) return b.n - a.n;
return b.ts - a.ts;
});
return out;
}
function qzEverCount(sid) { return qzEverList(sid).length; }
function qzEverKids(sid) {
var list = qzEverList(sid), set = {};
for (var i = 0; i < list.length; i++) set[list[i].kid] = 1;
return set;
}
function qzEverTotal() {
var total = 0, subs = DATA.subjects || [];
for (var s = 0; s < subs.length; s++) total += qzEverCount(subs[s].id);
return total;
}
function qzRefreshEver() {
var chip = byId("everChip"), link = byId("everOpen");
if (!chip) return;
var n = qzEverCount(SID), total = qzEverTotal();
var num = chip.querySelector(".evern");
if (num) num.textContent = String(n);
chip.setAttribute("data-empty", n ? "false" : "true");
chip.title = n
? "只看有曾错题的知识点（本科目 " + n + " 道题答错过，已改正的也算）"
: "本科目还没有答错过的题";
if (link) {
link.textContent = "题目集 " + total + " 道 ›";
link.hidden = !total;
link.setAttribute("data-on", filters.ever === "曾错过" ? "true" : "false");
link.title = "打开「曾错过题目集」：全部科目 " + total + " 道答错过的题，按科目分组";
}
if (everDrawer && !everDrawer.hidden) renderEverDrawer();
}
function switchSubject(sid) {
if (!sid || sid === SID) return;
if (SPLIT && !subjectLoaded(subjectById(sid))) { switchSubjectThen(sid, null); return; }
SID = sid;
lsSet(LS_ACTIVE, SID);
resetFilters();
renderAll();
}
function qzEverItem(g) {
var box = el("div", "favitem");
var ttag, tcls;
if (g.state === 0) { ttag = "未改正"; tcls = ""; }
else if (g.state === 1) { ttag = "巩固中 " + g.fix + "/" + QZ_FIX_STREAK; tcls = " cons"; }
else { ttag = "已改正"; tcls = " fixed"; }
var head = el("div", "favkp");
head.appendChild(txt("span", "fid", g.kid));
head.appendChild(txt("span", "", (g.ex.type || "") + " · 第 " + (g.i + 1) + " 题"));
head.appendChild(txt("span", "evtag" + tcls, ttag));
head.appendChild(txt("span", "fname", g.kp.name || ""));
box.appendChild(head);
var q = el("p", "favq");
q.innerHTML = codeAwareHtml(g.it.q || g.ex.q || "");
box.appendChild(q);
var meta = el("p", "evmeta");
var em = txt("b", g.state === 2 ? "ok" : "", "错 " + g.n + " 次");
meta.appendChild(em);
meta.appendChild(txt("span", "", " · 最近 " + qzWhen(g.ts) +
(g.state === 2 ? " · 已改对" : (g.state === 1 ? " · 还差 " + (QZ_FIX_STREAK - g.fix) + " 次连对" : ""))));
if (g.whys && g.whys.length) {
var wl = [], wj, wc;
for (wj = 0; wj < g.whys.length; wj++) {
wc = qzWhyCode(g.whys[wj]);
if (wc) wl.push(wc.label);
}
if (wl.length) meta.appendChild(txt("span", "", " · 错因：" + wl.join(" / ")));
}
box.appendChild(meta);
var acts = el("div", "evacts");
var go = txt("button", "evgo", "练这道");
go.type = "button";
go.title = "只重练这一道（进入刷题模式）";
go.addEventListener("click", function () { everPractice(g); });
acts.appendChild(go);
var jump = txt("button", "", "看卡片");
jump.type = "button";
jump.title = "跳到「" + (g.kp.name || g.kid) + "」的知识点卡片，定位到这道例题";
jump.addEventListener("click", function () { everGoto(g); });
acts.appendChild(jump);
box.appendChild(acts);
var sol = el("details", "exsol");
var sm = el("summary");
sm.appendChild(txt("span", "caret2", "▸"));
sm.appendChild(txt("span", "", "看解析"));
sol.appendChild(sm);
var a = el("div", "sol");
a.innerHTML = codeAwareHtml(g.ex.a || "");
sol.appendChild(a);
box.appendChild(sol);
return box;
}
function everPractice(g) {
closeEver(true);
switchSubjectThen(g.sid, function () {
qzEnter();
qzStartRun([{ it: g.it, kp: g.kp, ex: g.ex, key: g.key }], "曾错过的题");
});
}
function everGoto(g) {
closeEver(true);
switchSubjectThen(g.sid, function () { gotoCard(g.kid, g.i); });
}
function qzEverPass(g, st, why) {
if (st === "open" && g.state !== 0) return false;
if (st === "cons" && g.state !== 1) return false;
if (st === "fixed" && g.state !== 2) return false;
if (why !== "all" && g.whys.indexOf(why) < 0) return false;
return true;
}
function qzEverStLabel(k) {
for (var i = 0; i < EVER_STS.length; i++) if (EVER_STS[i].k === k) return EVER_STS[i].label;
return "";
}
function renderEverDrawer() {
everBody.innerHTML = "";
var subs = DATA.subjects || [], blocks = [], total = 0, i, j;
var stf = EVER_FILTER.st, whyf = EVER_FILTER.why;
var filtered = (stf !== "all" || whyf !== "all");
var allItems = [], bySid = {}, list0;
for (i = 0; i < subs.length; i++) {
list0 = qzEverList(subs[i].id);
if (!list0.length) continue;
bySid[subs[i].id] = list0;
for (j = 0; j < list0.length; j++) allItems.push(list0[j]);
}
total = allItems.length;
var stCnt = { all: 0, open: 0, cons: 0, fixed: 0 }, whyCnt = { all: 0 }, whyHas = {};
var totOpen = 0, totCons = 0, totFixed = 0, shown = 0, wi, g0;
for (i = 0; i < WHY_CODES.length; i++) whyCnt[WHY_CODES[i].k] = 0;
for (i = 0; i < allItems.length; i++) {
g0 = allItems[i];
if (g0.state === 0) totOpen++; else if (g0.state === 1) totCons++; else totFixed++;
if (whyf === "all" || g0.whys.indexOf(whyf) >= 0) {
stCnt.all++;
if (g0.state === 0) stCnt.open++;
else if (g0.state === 1) stCnt.cons++;
else stCnt.fixed++;
}
if (qzEverPass(g0, stf, "all")) {
whyCnt.all++;
for (wi = 0; wi < g0.whys.length; wi++) whyCnt[g0.whys[wi]]++;
}
if (g0.whys.length) whyHas.all = 1;
for (wi = 0; wi < g0.whys.length; wi++) whyHas[g0.whys[wi]] = 1;
if (qzEverPass(g0, stf, whyf)) shown++;
}
everHint.textContent = total
? "全部科目 · 共 " + total + " 道 · 未改正 " + totOpen + " 道 · 巩固中 " + totCons + " 道 · 已改正 " + totFixed + " 道" +
(filtered ? " · 当前筛出 " + shown + " 道" : "")
: "暂无";
if (!total) {
everBody.appendChild(txt("p", "favempty",
"还没有答错过的题。刷题时答错的题会自动收进这里——已改正的也留着，方便回头再看一遍。" +
"换个科目看看，或者先去刷一组题。"));
return;
}
var fbox = el("div", "evfbox");
var rowSt = el("div", "evf");
rowSt.appendChild(txt("span", "evflab", "状态"));
for (i = 0; i < EVER_STS.length; i++) {
(function (opt) {
var n = stCnt[opt.k], b = txt("button", "evfchip", opt.label + " " + n);
b.type = "button";
b.setAttribute("data-evst", opt.k);
b.setAttribute("aria-pressed", stf === opt.k ? "true" : "false");
if (!n && stf !== opt.k) { b.disabled = true; b.title = "当前没有「" + opt.label + "」的题"; }
else b.title = "只看「" + opt.label + "」的曾错题（" + n + " 道）；再点一次回到全部";
b.addEventListener("click", function () {
EVER_FILTER.st = (opt.k !== "all" && EVER_FILTER.st === opt.k) ? "all" : opt.k;
renderEverDrawer();
});
rowSt.appendChild(b);
})(EVER_STS[i]);
}
fbox.appendChild(rowSt);
if (whyHas.all) {
var rowWhy = el("div", "evf");
rowWhy.appendChild(txt("span", "evflab", "错因"));
(function () {
var b = txt("button", "evfchip", "全部 " + whyCnt.all);
b.type = "button";
b.setAttribute("data-evwhy", "all");
b.setAttribute("aria-pressed", whyf === "all" ? "true" : "false");
b.title = "不按错因筛（" + whyCnt.all + " 道）";
b.addEventListener("click", function () { EVER_FILTER.why = "all"; renderEverDrawer(); });
rowWhy.appendChild(b);
})();
for (i = 0; i < WHY_CODES.length; i++) {
(function (cd) {
if (!whyHas[cd.k] && whyf !== cd.k) return;
var n = whyCnt[cd.k] || 0, b = txt("button", "evfchip", cd.label + " " + n);
b.type = "button";
b.setAttribute("data-evwhy", cd.k);
b.setAttribute("aria-pressed", whyf === cd.k ? "true" : "false");
if (!n && whyf !== cd.k) { b.disabled = true; b.title = "当前筛选下没有标「" + cd.label + "」的题"; }
else b.title = "只看标了「" + cd.label + "」的题（" + n + " 道）；再点一次取消";
b.addEventListener("click", function () {
EVER_FILTER.why = (EVER_FILTER.why === cd.k) ? "all" : cd.k;
renderEverDrawer();
});
rowWhy.appendChild(b);
})(WHY_CODES[i]);
}
fbox.appendChild(rowWhy);
}
everBody.appendChild(fbox);
everBody.appendChild(txt("p", "qwhint",
"这里汇总全部科目里「答错过至少一次」的题，已改正的也在——按「未改正 → 巩固中 → 已改正」再按错得多、最近错过的排。" +
"同一道题要连续答对 " + QZ_FIX_STREAK + " 次才算改对（中间错一次清零）。上方可按状态和错因筛，筛完「练这些」只练筛出来的。"));
var jj, flist, opens, conss;
for (i = 0; i < subs.length; i++) {
list0 = bySid[subs[i].id];
if (!list0) continue;
flist = [];
for (jj = 0; jj < list0.length; jj++) if (qzEverPass(list0[jj], stf, whyf)) flist.push(list0[jj]);
if (!flist.length) continue;
opens = 0; conss = 0;
for (jj = 0; jj < flist.length; jj++) {
if (flist[jj].state === 0) opens++; else if (flist[jj].state === 1) conss++;
}
blocks.push({ sub: subs[i], list: flist, fullN: list0.length, opens: opens, cons: conss });
}
if (filtered && !blocks.length) {
everBody.appendChild(txt("p", "favempty",
"当前筛选下没有题（状态：" + qzEverStLabel(stf) +
(whyf !== "all" ? " · 错因：" + (qzWhyCode(whyf) ? qzWhyCode(whyf).label : whyf) : "") +
"）。换个筛选，或者清空筛选看全部 " + total + " 道。"));
var clr = txt("button", "evfclear", "清空筛选");
clr.type = "button";
clr.addEventListener("click", function () {
EVER_FILTER.st = "all"; EVER_FILTER.why = "all"; renderEverDrawer();
});
everBody.appendChild(clr);
return;
}
for (i = 0; i < blocks.length; i++) appendEverBlock(blocks[i]);
renderMath(everBody);
}
function appendEverBlock(blk) {
var head = el("div", "evsub");
head.appendChild(txt("span", "evsname", blk.sub.name || blk.sub.id));
head.appendChild(txt("span", "evsn", blk.list.length + (blk.fullN > blk.list.length ? " / " + blk.fullN : "") + " 道"));
head.appendChild(txt("span", "evsfix",
(blk.opens || blk.cons)
? (blk.opens ? "未改正 " + blk.opens : "") + (blk.opens && blk.cons ? " · " : "") + (blk.cons ? "巩固中 " + blk.cons : "")
: "全部已改对"));
var all = txt("button", "evsgo", "练这些");
all.type = "button";
all.title = "把这 " + blk.list.length + " 道题重练一遍（切到该科目）";
all.addEventListener("click", function () {
closeEver(true);
switchSubjectThen(blk.sub.id, function () {
qzEnter();
qzStartRun(blk.list.slice(), "曾错过的题");
});
});
head.appendChild(all);
everBody.appendChild(head);
var expanded = !!EVER_OPEN[blk.sub.id];
var show = expanded ? blk.list.length : Math.min(blk.list.length, EVER_LIMIT);
for (var k = 0; k < show; k++) everBody.appendChild(qzEverItem(blk.list[k]));
if (blk.list.length > EVER_LIMIT) {
var more = txt("button", "qwmore",
expanded ? "收起，只看前 " + EVER_LIMIT + " 道" : "展开全部 " + blk.list.length + " 道");
more.type = "button";
more.addEventListener("click", function () {
EVER_OPEN[blk.sub.id] = !EVER_OPEN[blk.sub.id];
renderEverDrawer();
});
everBody.appendChild(more);
}
}
function openEver() {
if (SPLIT && (!SPLIT_QUIZ_FULL || !splitAllSubjectsReady())) {
needQuizFull(function (ok) {
if (!ok) return;
needAllSubjects(function (ok2) { if (ok2) openEver(); });
});
return;
}
closeOverview();
closeFav(true);
EVER_FILTER.st = "all";
EVER_FILTER.why = "all";
renderEverDrawer();
everScrim.hidden = false;
everDrawer.hidden = false;
document.body.classList.add("drawerOpen");
var link = byId("everOpen");
if (link) link.setAttribute("aria-expanded", "true");
everCloseBtn.focus();
}
function closeEver(keepFocus) {
if (everDrawer.hidden) return;
everDrawer.hidden = true;
everScrim.hidden = true;
syncDrawerLock();
var link = byId("everOpen");
if (link) link.setAttribute("aria-expanded", "false");
if (!keepFocus && link) link.focus();
}
everCloseBtn.addEventListener("click", function () { closeEver(); });
everScrim.addEventListener("click", function () { closeEver(); });
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && !everDrawer.hidden) closeEver();
});
var LS_SNAP = "review.sync.snapshot.v1";
var LS_DEVICE = "review.sync.device.v1";
var LS_SYNCCFG = "review.sync.cfg.v1";
var LS_SYNCMETA = "review.sync.meta.v1";
var SNAP = null;
var CLOCK_FLOOR = normT(syncMeta().clockFloor);
function nowMs() {
var wall = (new Date()).getTime();
CLOCK_FLOOR = CLOCK_FLOOR > wall ? CLOCK_FLOOR + 1 : wall;
return CLOCK_FLOOR;
}
function observeSnapClock(o) {
var t = normT(o && o.updatedAt);
if (t > CLOCK_FLOOR) CLOCK_FLOOR = t;
var m = syncMeta();
if (t > (new Date()).getTime() + 5000 && t > normT(m.clockFloor)) {
syncSetMeta({ clockFloor: t, clockSkew: true });
}
}
function uuid() {
var s = "", i;
try {
if (window.crypto && window.crypto.getRandomValues) {
var a = new Uint8Array(16);
window.crypto.getRandomValues(a);
a[6] = (a[6] & 15) | 64;
a[8] = (a[8] & 63) | 128;
for (i = 0; i < 16; i++) {
if (i === 4 || i === 6 || i === 8 || i === 10) s += "-";
s += (a[i] + 256).toString(16).slice(1);
}
return s;
}
} catch (e) {}
var hex = "0123456789abcdef";
for (i = 0; i < 32; i++) s += hex.charAt(Math.floor(Math.random() * 16));
return s.slice(0, 8) + "-" + s.slice(8, 12) + "-4" + s.slice(13, 16) + "-a" + s.slice(17, 20) + "-" + s.slice(20, 32);
}
function guessDeviceName() {
var ua = navigator.userAgent || "", os = "设备", br = "";
if (/iPhone/.test(ua)) os = "iPhone";
else if (/iPad/.test(ua)) os = "iPad";
else if (/Android/.test(ua)) os = "Android";
else if (/Windows/.test(ua)) os = "Windows";
else if (/Mac OS X/.test(ua)) os = "Mac";
else if (/Linux/.test(ua)) os = "Linux";
if (/Edg\//.test(ua)) br = "Edge";
else if (/Firefox\//.test(ua)) br = "Firefox";
else if (/Chrome\//.test(ua)) br = "Chrome";
else if (/Safari\//.test(ua)) br = "Safari";
return br ? os + "-" + br : os;
}
function deviceInfo() {
var d = lsGet(LS_DEVICE, null);
if (d && typeof d === "object" && typeof d.id === "string" && d.id) {
if (!d.name) d.name = guessDeviceName();
return d;
}
d = { id: uuid(), name: guessDeviceName() };
lsSet(LS_DEVICE, d);
return d;
}
var QZ_DEDUP_V = 2;
var QZ_DEDUP = [
{ sid: "morality-and-law", kid: "e1s1-01", oldN: 12 },
{ sid: "morality-and-law", kid: "e1s2-02", oldN: 10 }
];
function qzDedupShift(qmap) {
if (!qmap || typeof qmap !== "object") return 0;
var moved = 0, i, j, row, m, src, dst;
for (i = 0; i < QZ_DEDUP.length; i++) {
row = QZ_DEDUP[i];
m = qmap[row.sid];
if (!m || typeof m !== "object") continue;
if (m[row.kid + "#2"]) {
dst = row.kid + "#0";
m[dst] = m[dst] ? pickQuizEntry(m[dst], m[row.kid + "#2"]) : m[row.kid + "#2"];
delete m[row.kid + "#2"];
moved++;
}
for (j = 3; j < row.oldN; j++) {
src = row.kid + "#" + j;
if (!m[src]) continue;
dst = row.kid + "#" + (j - 1);
m[dst] = m[dst] ? pickQuizEntry(m[dst], m[src]) : m[src];
delete m[src];
moved++;
}
}
return moved;
}
function qzDedupSnap(o) {
if (!o || typeof o !== "object") return false;
if (o.quizKeyV === QZ_DEDUP_V) return false;
qzDedupShift(o.quiz);
o.quizKeyV = QZ_DEDUP_V;
return true;
}
function validSnap(o) {
return !!(o && typeof o === "object" &&
o.schema === 2 &&
typeof o.updatedAt === "number" && isFinite(o.updatedAt) &&
o.mastery && typeof o.mastery === "object" && !Array.isArray(o.mastery) &&
o.favs && typeof o.favs === "object" && !Array.isArray(o.favs) &&
o.prefs && typeof o.prefs === "object" && !Array.isArray(o.prefs));
}
function cloneSnap(o) { return JSON.parse(JSON.stringify(o)); }
function emptySnap() {
return { schema: 2, quizKeyV: QZ_DEDUP_V, deviceId: deviceInfo().id, updatedAt: nowMs(), mastery: {}, favs: {}, prefs: {}, notes: {}, quiz: {}, quizReset: {}, calib: {}, teach: {}, plain: {} };
}
function snapFillQuiz(o) {
if (!o || typeof o !== "object") return o;
if (!o.quiz || typeof o.quiz !== "object" || Object.prototype.toString.call(o.quiz) === "[object Array]") o.quiz = {};
return o;
}
function snapFillCalib(o) {
if (!o || typeof o !== "object") return o;
if (!o.calib || typeof o.calib !== "object" || Object.prototype.toString.call(o.calib) === "[object Array]") o.calib = {};
return o;
}
function snapFillTeach(o) {
if (!o || typeof o !== "object") return o;
if (!o.teach || typeof o.teach !== "object" || Object.prototype.toString.call(o.teach) === "[object Array]") o.teach = {};
return o;
}
function snapFillPlain(o) {
if (!o || typeof o !== "object") return o;
if (!o.plain || typeof o.plain !== "object" || Object.prototype.toString.call(o.plain) === "[object Array]") o.plain = {};
return o;
}
function plainEntry(sid, kid) { return entryOf(snap().plain, sid, kid); }
function plainCount(sid, kid) { var e = plainEntry(sid, kid); return e ? qzNum(e.n) : 0; }
function plainMark(sid, kid) {
var s = snap(), t = nowMs();
if (!s.plain[sid]) s.plain[sid] = {};
var e = s.plain[sid][kid] || { n: 0, t: 0 };
e.n = qzNum(e.n) + 1;
e.t = t;
s.plain[sid][kid] = e;
commitSnap(t);
syncMarkDirty();
return e.n;
}
function entryOf(map, sid, kid) { var m = map && map[sid]; return m && m[kid] ? m[kid] : null; }
function snapFromLegacy() {
var s = emptySnap(), t = nowMs();
DATA.subjects.forEach(function (sub) {
var m = {}, f = {}, sid = sub.id, i;
(sub.knowledgePoints || []).forEach(function (k) {
if (lsRaw(mkeyOf(sid, k.id)) === "1") m[k.id] = { on: 1, t: t };
});
if (Object.keys(m).length) s.mastery[sid] = m;
var arr = lsGet(LS_FAV + sid, null);
if (Array.isArray(arr)) {
for (i = 0; i < arr.length; i++) {
if (typeof arr[i] === "string") f[arr[i]] = { on: 1, t: t };
}
}
if (Object.keys(f).length) s.favs[sid] = f;
});
var th = lsGet(LS_THEME, null);
if (th === "dark" || th === "light") s.prefs.theme = th;
return s;
}
function loadSnap() {
var raw = lsRaw(LS_SNAP), o = null;
if (raw) { try { o = JSON.parse(raw); } catch (e) { o = null; } }
if (validSnap(o)) {
var needFill = !(o.notes && typeof o.notes === "object") ||
!(o.quiz && typeof o.quiz === "object") || !o.deviceId ||
!(o.calib && typeof o.calib === "object") || !(o.teach && typeof o.teach === "object") ||
!(o.plain && typeof o.plain === "object");
o = snapFillNotes(o);
o = snapFillQuiz(o);
o = snapFillCalib(o);
o = snapFillTeach(o);
o = snapFillPlain(o);
if (!o.deviceId) o.deviceId = deviceInfo().id;
if (qzDedupSnap(o)) needFill = true;
if (needFill) lsSet(LS_SNAP, o);
return o;
}
var built = snapFromLegacy();
lsSet(LS_SNAP, built);
return built;
}
function snap() { if (SNAP === null) SNAP = loadSnap(); return SNAP; }
var SNAP_SAVE_FAILED = false;
function commitSnap(t) {
SNAP.updatedAt = t || nowMs();
if (lsSet(LS_SNAP, SNAP)) { SNAP_SAVE_FAILED = false; return; }
if (!SNAP_SAVE_FAILED) {
SNAP_SAVE_FAILED = true;
toastSync("本地存储已满：这次改动没能写进本机，请先「导出 JSON」备份，再清理旧笔记", 6400);
}
}
function has0(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function normT(t) { return (typeof t === "number" && isFinite(t)) ? t : 0; }
function pickEntry(a, b) {
if (!a && !b) return null;
if (!a) return { on: b.on === 1 ? 1 : 0, t: normT(b.t) };
if (!b) return { on: a.on === 1 ? 1 : 0, t: normT(a.t) };
return normT(a.t) >= normT(b.t)
? { on: a.on === 1 ? 1 : 0, t: normT(a.t) }
: { on: b.on === 1 ? 1 : 0, t: normT(b.t) };
}
function mergeMap(L, R) {
var out = {}, sids = {}, sid, kid, n, e;
L = L || {}; R = R || {};
for (sid in L) if (has0(L, sid)) sids[sid] = 1;
for (sid in R) if (has0(R, sid)) sids[sid] = 1;
for (sid in sids) if (has0(sids, sid)) {
var lm = L[sid] || {}, rm = R[sid] || {}, kids = {}, m = {};
for (kid in lm) if (has0(lm, kid)) kids[kid] = 1;
for (kid in rm) if (has0(rm, kid)) kids[kid] = 1;
n = 0;
for (kid in kids) if (has0(kids, kid)) {
e = pickEntry(lm[kid], rm[kid]);
if (e) { m[kid] = e; n++; }
}
if (n) out[sid] = m;
}
return out;
}
function qzNum(x) { var v = Number(x); return (isFinite(v) && v > 0) ? Math.floor(v) : 0; }
function pickWrong(a, b) {
var aw = (a && typeof a.wa === "string") ? a.wa : "";
var bw = (b && typeof b.wa === "string") ? b.wa : "";
var at = a ? normT(a.wt) : 0, bt = b ? normT(b.wt) : 0;
if (!at && !bt) return { wa: "", wt: 0, wm: "" };
var side;
if (at > bt) side = 0;
else if (bt > at) side = 1;
else side = (String(a.wm || "") >= String(b.wm || "")) ? 0 : 1;
if (side === 0) return { wa: aw, wt: at, wm: a.wm || (aw ? "opt" : "self") };
return { wa: bw, wt: bt, wm: b.wm || (bw ? "opt" : "self") };
}
function pickQuizEntry(a, b) {
if (!a && !b) return null;
var at = a ? normT(a.t) : -1, bt = b ? normT(b.t) : -1;
var r, t, side;
if (!a) { r = b.r === 1 ? 1 : 0; t = bt; side = 1; }
else if (!b) { r = a.r === 1 ? 1 : 0; t = at; side = 0; }
else if (at > bt) { r = a.r === 1 ? 1 : 0; t = at; side = 0; }
else if (bt > at) { r = b.r === 1 ? 1 : 0; t = bt; side = 1; }
else { r = (a.r === 1 || b.r === 1) ? 1 : 0; t = at; side = -1; }
var n = Math.max(a ? qzNum(a.n) : 0, b ? qzNum(b.n) : 0);
var w = Math.max(a ? qzNum(a.w) : 0, b ? qzNum(b.w) : 0);
if (w > n) w = n;
var we = pickWrong(a, b);
var gz = Math.max(a ? qzNum(a.gz) : 0, b ? qzNum(b.gz) : 0);
var gu = Math.max(a ? qzNum(a.gu) : 0, b ? qzNum(b.gu) : 0);
var hz = Math.max(a ? qzNum(a.hz) : 0, b ? qzNum(b.hz) : 0);
var hu = Math.max(a ? qzNum(a.hu) : 0, b ? qzNum(b.hu) : 0);
var wh = mergeWhyMap(a ? a.wh : null, b ? b.wh : null);
var e = { r: r, n: n, w: w, t: t, wa: we.wa, wt: we.wt, wm: we.wm };
var sa = a ? memNum(a.s, 0) : 0, sb = b ? memNum(b.s, 0) : 0;
var da = (a && Number(a.d) > 0) ? memDOf(a) : 0, db = (b && Number(b.d) > 0) ? memDOf(b) : 0;
var ss = side === 0 ? sa : (side === 1 ? sb : Math.max(sa, sb));
var dd = side === 0 ? da : (side === 1 ? db : Math.max(da, db));
if (ss > 0) e.s = memClampS(ss);
if (dd > 0) e.d = dd;
var ca = a ? qzFixOf(a) : 0, cb = b ? qzFixOf(b) : 0;
var ha = qzHasC(a), hb = qzHasC(b), cc;
if (side === 0) cc = ca;
else if (side === 1) cc = cb;
else if (ha && hb) cc = Math.max(ca, cb);
else cc = ha ? ca : (hb ? cb : Math.max(ca, cb));
if (w > 0 || (we.wa && we.wt)) e.c = cc;
if (gz) e.gz = gz;
if (gu) e.gu = gu;
if (hz) e.hz = hz;
if (hu) e.hu = hu;
if (wh) e.wh = wh;
return e;
}
function whyNum(x) {
var v = Number(x);
return (isFinite(v) && v !== 0) ? (v < 0 ? -Math.floor(-v) : Math.floor(v)) : 0;
}
function mergeWhyMap(A, B) {
if (!A && !B) return null;
var out = {}, any = 0, k, va, vb, x;
A = A || {}; B = B || {};
for (k in A) if (has0(A, k)) {
va = whyNum(A[k]);
vb = has0(B, k) ? whyNum(B[k]) : 0;
x = Math.abs(va) >= Math.abs(vb) ? va : vb;
if (x) { out[k] = x; any++; }
}
for (k in B) if (has0(B, k) && !has0(A, k)) {
x = whyNum(B[k]);
if (x) { out[k] = x; any++; }
}
return any ? out : null;
}
function sameWhy(A, B) {
A = A || {}; B = B || {};
var k, na = 0, nb = 0;
for (k in A) if (has0(A, k)) {
na++;
if (whyNum(A[k]) !== whyNum(B[k])) return false;
}
for (k in B) if (has0(B, k)) nb++;
return na === nb;
}
function mergeQuizMap(L, R) {
var out = {}, sids = {}, sid, k, n, e;
L = L || {}; R = R || {};
for (sid in L) if (has0(L, sid)) sids[sid] = 1;
for (sid in R) if (has0(R, sid)) sids[sid] = 1;
for (sid in sids) if (has0(sids, sid)) {
var lm = L[sid] || {}, rm = R[sid] || {}, keys = {}, m = {};
for (k in lm) if (has0(lm, k)) keys[k] = 1;
for (k in rm) if (has0(rm, k)) keys[k] = 1;
n = 0;
for (k in keys) if (has0(keys, k)) {
e = pickQuizEntry(lm[k], rm[k]);
if (e) { m[k] = e; n++; }
}
if (n) out[sid] = m;
}
return out;
}
function sameQuiz(A, B) {
A = A || {}; B = B || {};
if (countEntries(A) !== countEntries(B)) return false;
var sid, k, ea, eb;
for (sid in A) if (has0(A, sid)) {
var am = A[sid] || {}, bm = B[sid] || {};
for (k in am) if (has0(am, k)) {
ea = am[k] || {}; eb = bm[k];
if (!eb) return false;
if ((ea.r === 1 ? 1 : 0) !== (eb.r === 1 ? 1 : 0)) return false;
if (qzNum(ea.n) !== qzNum(eb.n)) return false;
if (qzNum(ea.w) !== qzNum(eb.w)) return false;
if (normT(ea.t) !== normT(eb.t)) return false;
if (String(ea.wa == null ? "" : ea.wa) !== String(eb.wa == null ? "" : eb.wa)) return false;
if (normT(ea.wt) !== normT(eb.wt)) return false;
if (qzNum(ea.gz) !== qzNum(eb.gz)) return false;
if (qzNum(ea.gu) !== qzNum(eb.gu)) return false;
if (qzNum(ea.hz) !== qzNum(eb.hz)) return false;
if (qzNum(ea.hu) !== qzNum(eb.hu)) return false;
if (!sameWhy(ea.wh, eb.wh)) return false;
if (Math.abs(Number(ea.s || 0) - Number(eb.s || 0)) > 0.0005) return false;
if (Math.abs(Number(ea.d || 0) - Number(eb.d || 0)) > 0.0005) return false;
if (qzFixOf(ea) !== qzFixOf(eb)) return false;
}
}
return true;
}
function mergeResetMap(L, R) {
var out = {}, sid, v;
L = L || {}; R = R || {};
for (sid in L) if (has0(L, sid)) out[sid] = normT(L[sid]);
for (sid in R) if (has0(R, sid)) {
v = normT(R[sid]);
out[sid] = (out[sid] === undefined) ? v : Math.max(out[sid], v);
}
return out;
}
function sameResetMap(A, B) {
A = A || {}; B = B || {};
var sid, n = 0, m = 0;
for (sid in A) if (has0(A, sid)) { n++; if (!B || !has0(B, sid) || normT(A[sid]) !== normT(B[sid])) return false; }
for (sid in B) if (has0(B, sid)) m++;
return n === m;
}
function dropReset(map, resetMap) {
var out = {}, sid, k, cut, rm, m, n;
if (!map) return out;
for (sid in map) if (has0(map, sid)) {
cut = resetMap ? normT(resetMap[sid]) : 0;
rm = map[sid] || {};
m = {}; n = 0;
for (k in rm) if (has0(rm, k)) {
if (cut && normT(rm[k] && rm[k].t) < cut) continue;
m[k] = rm[k]; n++;
}
if (n) out[sid] = m;
}
return out;
}
var CAL_MAX = 20;
function calibCmp(a, b) {
var x = normT(a && a.t), y = normT(b && b.t);
if (x !== y) return x - y;
return Number(a && a.e) - Number(b && b.e);
}
function calibNorm(e) {
return {
e: Math.max(0, Math.min(2, Math.floor(Number(e.e) || 0))),
a: Math.max(0, Math.min(100, Math.round(Number(e.a) || 0))),
n: qzNum(e.n),
t: normT(e.t)
};
}
function mergeCalibList(L, R) {
var out = [], seen = {}, i, e, k, n;
L = L || []; R = R || [];
n = L.length + R.length;
for (i = 0; i < n; i++) {
e = i < L.length ? L[i] : R[i - L.length];
if (!e || typeof e !== "object") continue;
k = "$" + normT(e.t);
if (has0(seen, k)) continue;
seen[k] = 1;
out.push(calibNorm(e));
}
out.sort(calibCmp);
if (out.length > CAL_MAX) out = out.slice(out.length - CAL_MAX);
return out;
}
function mergeCalibMap(L, R) {
var out = {}, sids = {}, sid, arr;
L = L || {}; R = R || {};
for (sid in L) if (has0(L, sid)) sids[sid] = 1;
for (sid in R) if (has0(R, sid)) sids[sid] = 1;
for (sid in sids) if (has0(sids, sid)) {
arr = mergeCalibList(L[sid], R[sid]);
if (arr.length) out[sid] = arr;
}
return out;
}
function sameCalib(A, B) {
A = A || {}; B = B || {};
var sid, i, x, y;
for (sid in A) if (has0(A, sid)) {
x = A[sid] || []; y = (B && B[sid]) || [];
if (x.length !== y.length) return false;
for (i = 0; i < x.length; i++) {
if (normT(x[i].t) !== normT(y[i].t)) return false;
if (Number(x[i].e) !== Number(y[i].e)) return false;
if (Number(x[i].a) !== Number(y[i].a)) return false;
}
}
for (sid in B) if (has0(B, sid)) if (!has0(A, sid)) return false;
return true;
}
function mergeTeachMap(L, R) {
var out = {}, sids = {}, sid, kid, m, lm, rm, a, b, blt, alt, alv, blv;
L = L || {}; R = R || {};
for (sid in L) if (has0(L, sid)) sids[sid] = 1;
for (sid in R) if (has0(R, sid)) sids[sid] = 1;
for (sid in sids) if (has0(sids, sid)) {
lm = L[sid] || {}; rm = R[sid] || {}; m = {};
for (kid in lm) if (has0(lm, kid)) m[kid] = teachOne(lm[kid]);
for (kid in rm) if (has0(rm, kid)) {
b = teachOne(rm[kid]); a = m[kid];
if (!a) { m[kid] = b; continue; }
if (b.p > a.p) { a.p = b.p; a.t = b.t; }
else if (b.p === a.p && b.t > a.t) { a.t = b.t; }
if ((b.rc || 0) > (a.rc || 0)) a.rc = b.rc;
if ((b.rb || 0) > (a.rb || 0)) a.rb = b.rb;
if ((b.rt || 0) > (a.rt || 0)) a.rt = b.rt;
alv = qzNum(a.lv); blv = qzNum(b.lv);
a.lv = (alv && blv) ? Math.min(alv, blv) : (alv || blv);
if (!a.lv) delete a.lv;
blt = normT(b.lt); alt = normT(a.lt);
if (blt > alt) { a.lk = qzNum(b.lk); a.lt = blt; }
else if (blt && blt === alt) a.lk = Math.max(qzNum(a.lk), qzNum(b.lk));
}
out[sid] = m;
}
return out;
}
function teachOne(o) {
o = o || {};
var out = { p: qzNum(o.p), t: normT(o.t) }, x;
x = qzNum(o.rc); if (x) out.rc = x;
x = qzNum(o.rb); if (x) out.rb = x;
x = normT(o.rt); if (x) out.rt = x;
x = qzNum(o.lv); if (x) out.lv = x;
if (o.lk !== undefined) out.lk = qzNum(o.lk);
x = normT(o.lt); if (x) out.lt = x;
return out;
}
function sameTeach(A, B) {
A = A || {}; B = B || {};
var sid, kid, x, y;
for (sid in A) if (has0(A, sid)) {
x = A[sid] || {}; y = (B && B[sid]) || {};
for (kid in x) if (has0(x, kid)) {
if (!has0(y, kid)) return false;
if (qzNum(x[kid].p) !== qzNum(y[kid].p)) return false;
if (normT(x[kid].t) !== normT(y[kid].t)) return false;
if (qzNum(x[kid].rc) !== qzNum(y[kid].rc)) return false;
if (qzNum(x[kid].rb) !== qzNum(y[kid].rb)) return false;
if (normT(x[kid].rt) !== normT(y[kid].rt)) return false;
if (qzNum(x[kid].lv) !== qzNum(y[kid].lv)) return false;
if (qzNum(x[kid].lk) !== qzNum(y[kid].lk)) return false;
if (normT(x[kid].lt) !== normT(y[kid].lt)) return false;
}
}
for (sid in B) if (has0(B, sid)) {
y = B[sid] || {}; x = (A && A[sid]) || {};
for (kid in y) if (has0(y, kid)) if (!has0(x, kid)) return false;
}
return true;
}
function mergePlainMap(L, R) {
var out = {}, sids = {}, sid, kid, m, lm, rm, a, b;
L = L || {}; R = R || {};
for (sid in L) if (has0(L, sid)) sids[sid] = 1;
for (sid in R) if (has0(R, sid)) sids[sid] = 1;
for (sid in sids) if (has0(sids, sid)) {
lm = L[sid] || {}; rm = R[sid] || {}; m = {};
for (kid in lm) if (has0(lm, kid)) m[kid] = { n: qzNum(lm[kid].n), t: normT(lm[kid].t) };
for (kid in rm) if (has0(rm, kid)) {
a = m[kid]; b = rm[kid];
if (!a) { m[kid] = { n: qzNum(b.n), t: normT(b.t) }; continue; }
if (qzNum(b.n) > a.n) { a.n = qzNum(b.n); a.t = normT(b.t); }
else if (qzNum(b.n) === a.n && normT(b.t) > a.t) { a.t = normT(b.t); }
}
out[sid] = m;
}
return out;
}
function samePlain(A, B) {
A = A || {}; B = B || {};
var sid, kid, x, y;
for (sid in A) if (has0(A, sid)) {
x = A[sid] || {}; y = (B && B[sid]) || {};
for (kid in x) if (has0(x, kid)) {
if (!has0(y, kid)) return false;
if (qzNum(x[kid].n) !== qzNum(y[kid].n)) return false;
if (normT(x[kid].t) !== normT(y[kid].t)) return false;
}
}
for (sid in B) if (has0(B, sid)) {
y = B[sid] || {}; x = (A && A[sid]) || {};
for (kid in y) if (has0(y, kid)) if (!has0(x, kid)) return false;
}
return true;
}
function mergeSnapshot(local, remote, since, sink) {
if (!local && !remote) return null;
if (remote) qzDedupSnap(remote);
if (local) qzDedupSnap(local);
if (!local) return snapFillPlain(snapFillTeach(snapFillCalib(snapFillQuiz(snapFillNotes(cloneSnap(remote))))));
if (!remote) return snapFillPlain(snapFillTeach(snapFillCalib(snapFillQuiz(snapFillNotes(cloneSnap(local))))));
var lt = normT(local.updatedAt), rt = normT(remote.updatedAt);
var newer = lt >= rt ? local : remote;
var qr = mergeResetMap(local.quizReset, remote.quizReset);
var out = {
schema: 2,
quizKeyV: QZ_DEDUP_V,
deviceId: local.deviceId || remote.deviceId || "",
updatedAt: Math.max(lt, rt),
mastery: mergeMap(local.mastery, remote.mastery),
favs: mergeMap(local.favs, remote.favs),
notes: mergeTextMap(local.notes, remote.notes, since, sink),
quiz: mergeQuizMap(dropReset(local.quiz, qr), dropReset(remote.quiz, qr)),
quizReset: qr,
calib: mergeCalibMap(local.calib, remote.calib),
teach: mergeTeachMap(local.teach, remote.teach),
plain: mergePlainMap(local.plain, remote.plain),
prefs: {}
};
var p = newer.prefs || {};
for (var k in p) if (has0(p, k)) out.prefs[k] = p[k];
return out;
}
function countEntries(map) {
var n = 0, sid, k;
for (sid in map) if (has0(map, sid)) for (k in map[sid]) if (has0(map[sid], k)) n++;
return n;
}
function sameProgress(a, b) {
if (!a || !b) return false;
var fields = ["mastery", "favs"], i, sid, kid, ea, eb;
for (i = 0; i < 2; i++) {
var A = a[fields[i]] || {}, B = b[fields[i]] || {};
if (countEntries(A) !== countEntries(B)) return false;
for (sid in A) if (has0(A, sid)) {
var am = A[sid] || {}, bm = B[sid] || {};
for (kid in am) if (has0(am, kid)) {
ea = am[kid]; eb = bm[kid];
if (!eb) return false;
if ((ea.on === 1 ? 1 : 0) !== (eb.on === 1 ? 1 : 0)) return false;
if (normT(ea.t) !== normT(eb.t)) return false;
}
}
}
if (JSON.stringify(a.prefs || {}) !== JSON.stringify(b.prefs || {})) return false;
if (!sameResetMap(a.quizReset, b.quizReset)) return false;
if (!sameQuiz(a.quiz, b.quiz)) return false;
if (!sameCalib(a.calib, b.calib)) return false;
if (!sameTeach(a.teach, b.teach)) return false;
if (!samePlain(a.plain, b.plain)) return false;
return sameNotes(a.notes, b.notes);
}
var SYNC_FILE = "review-progress.json";
var SYNC_TIMEOUT = 10000;
var SYNC_TIMEOUT_READ = 15000;
var SYNC_TIMEOUT_WRITE = 30000;
var SYNC_TIMEOUT_MAX = 60000;
var SYNC_REQ_RETRY = 1;
var SYNC_RETRY_GAP = 600;
function syncWriteTimeout(bytes) {
var extra = Math.ceil((bytes || 0) / 10240) * 1000;
return Math.min(SYNC_TIMEOUT_MAX, SYNC_TIMEOUT_WRITE + extra);
}
function syncNetText(raw) {
var s = String(raw || "");
if (!s || /Failed to fetch|NetworkError|Load failed|fetch failed|network ?error/i.test(s)) {
return "连不上同步服务器（断网、被代理拦截或跨域被拒）";
}
return "连不上同步服务器：" + s;
}
function syncHostOf(u) {
try { return String(u || "").replace(/^[a-z]+:\/\//i, "").split(/[/?#]/)[0]; }
catch (e) { return ""; }
}
function syncEndpointHost() {
var c = syncCfg();
if (c.channel === "gist") return "api.github.com";
if (c.channel === "webdav") return syncHostOf(c.webdav && c.webdav.url);
return syncHostOf(c.custom && c.custom.url);
}
function sErr(code, message, status) {
var e = new Error(message || code);
e.code = code || "error";
e.status = status || 0;
return e;
}
function syncCfg() {
var c = lsGet(LS_SYNCCFG, null), d = { channel: "gist", auto: "15", gist: {}, webdav: {}, custom: {} };
if (c && typeof c === "object") {
if (c.channel === "gist" || c.channel === "webdav" || c.channel === "custom") d.channel = c.channel;
if (c.auto !== undefined && c.auto !== null && c.auto !== "") d.auto = String(c.auto);
["gist", "webdav", "custom"].forEach(function (k) {
if (c[k] && typeof c[k] === "object") d[k] = c[k];
});
}
return d;
}
function saveSyncCfg(c) { lsSet(LS_SYNCCFG, c); }
function syncMeta() {
var m = lsGet(LS_SYNCMETA, null);
return (m && typeof m === "object") ? m : {};
}
function saveSyncMeta(m) { lsSet(LS_SYNCMETA, m); }
function syncTouched() {
var m = syncMeta();
m.touchedAt = nowMs();
saveSyncMeta(m);
}
function validSyncUrl(u) {
try {
var o = new URL(String(u || ""));
return o.protocol === "https:" || (o.protocol === "http:" && /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(o.hostname));
} catch (e) { return false; }
}
function basicAuth(user, pass) {
var raw = (user || "") + ":" + (pass || "");
try { return "Basic " + btoa(unescape(encodeURIComponent(raw))); }
catch (e) { return "Basic " + btoa(raw); }
}
function httpReq(url, opt) {
return new Promise(function (resolve, reject) {
if (typeof fetch !== "function") { reject(sErr("unsupported", "当前浏览器不支持 fetch，无法同步")); return; }
var o = opt || {};
var isWrite = (o.method || "GET") !== "GET";
var budget = (o.timeout > 0 ? o.timeout : 0) ||
(isWrite ? syncWriteTimeout(String(o.body || "").length) : SYNC_TIMEOUT_READ);
var left = (isWrite || o.noRetry === true) ? 0 : SYNC_REQ_RETRY;
function fail(e) {
if (left > 0) {
left--;
setTimeout(attempt, SYNC_RETRY_GAP);
return;
}
reject(e);
}
function attempt() {
var timer = null, finished = false, ctrl = null;
try { ctrl = new AbortController(); } catch (e) { ctrl = null; }
var init = { method: o.method || "GET", headers: o.headers || {}, cache: "no-store" };
if (o.body !== undefined) init.body = o.body;
if (ctrl) init.signal = ctrl.signal;
timer = setTimeout(function () {
if (finished) return;
finished = true;
try { if (ctrl) ctrl.abort(); } catch (e) {}
var te = sErr("timeout", "请求超时（" + Math.round(budget / 1000) + " 秒，网络较慢）");
te.host = syncHostOf(url);
fail(te);
}, budget);
function end(ok, val) {
if (finished) return;
finished = true;
if (timer) clearTimeout(timer);
if (ok) resolve(val); else fail(val);
}
fetch(url, init).then(function (res) {
return res.text().then(function (txt) { return { res: res, txt: txt }; });
}).then(function (r) {
var body = null, kind = "none";
if (r.txt) {
try { body = JSON.parse(r.txt); kind = "json"; }
catch (e) { body = null; kind = "text"; }
}
end(true, { status: r.res.status, ok: r.res.ok, body: body, text: r.txt, kind: kind,
etag: r.res.headers && r.res.headers.get ? (r.res.headers.get("ETag") || "") : "" });
}).catch(function (err) {
if (finished) return;
var code = (err && err.name === "AbortError") ? "timeout" : "network";
var raw = (err && err.message) || "";
var msg = (code === "timeout") ? ("请求超时（" + Math.round(budget / 1000) + " 秒，网络较慢）")
: syncNetText(raw);
var e = sErr(code, msg);
e.raw = raw;
e.host = syncHostOf(url);
end(false, e);
});
}
attempt();
});
}
function remoteMsg(r, max) {
var b = r && r.body, m = "";
if (b && typeof b === "object") m = b.message || b.error || "";
if (typeof m !== "string") m = "";
m = m.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
if (max > 0 && m.length > max) m = m.slice(0, max) + "…";
return m;
}
function classify(r, what) {
var srv = remoteMsg(r, 60);
var tail = srv ? "（" + srv + "）" : "";
if (r.status === 401 || r.status === 403) throw sErr("auth", "认证失败（HTTP " + r.status + "）：令牌或账号密码无效、或没有读写权限" + tail, r.status);
if (r.status === 404) throw sErr("notfound", what + "不存在（HTTP 404）：请检查 ID 或地址" + tail, 404);
if (r.status === 409 || r.status === 412) throw sErr("conflict", what + "版本冲突（HTTP " + r.status + "）：远端已被其他设备更新，将重新拉取合并", r.status);
if (r.status === 429) throw sErr("ratelimit", what + "请求过于频繁（HTTP 429），请稍后再试", 429);
if (r.status >= 400) {
var e = sErr("http", what + "请求失败：HTTP " + r.status + tail, r.status);
e.raw = remoteMsg(r, 200);
throw e;
}
return r;
}
function adapterDriver(ad, local, known) {
var rounds = 0, cond = !!ad.cond;
var reuse = (cond && known !== undefined) ? known : undefined;
function round(cur) {
rounds++;
var reader = (rounds === 1 && reuse !== undefined) ? Promise.resolve(reuse) : ad.get();
return reader.then(function (remote) {
observeSnapClock(remote);
var merged = remote ? mergeSnapshot(cur, remote) : cloneSnap(cur);
if (!merged.deviceId) merged.deviceId = deviceInfo().id;
var changed = !remote || !sameProgress(merged, remote) || normT(merged.updatedAt) > normT(remote.updatedAt);
if (!changed) return { snap: merged, changed: false, rounds: rounds, remote: remote };
var conflicted = false;
return Promise.resolve(ad.put(merged)).catch(function (err) {
if (err && err.code === "conflict" && rounds < 3) { conflicted = true; return null; }
throw err;
}).then(function (pr) {
if (conflicted) return round(merged);
var after = (pr && pr.after) || null;
if (after && sameProgress(merged, after)) return { snap: merged, changed: true, rounds: rounds, remote: after };
return ad.get().then(function (back) {
if (back && sameProgress(merged, back)) return { snap: merged, changed: true, rounds: rounds, remote: back };
if (rounds < 3) return round(back ? mergeSnapshot(merged, back) : merged);
throw sErr("verify", "推送后回读校验不一致：远端可能被其他设备同时改写，请稍后重试");
});
});
});
}
return round(cloneSnap(local)).catch(function (err) {
if (err && err.code === "conflict") {
throw sErr("conflict", "远端连续 " + rounds + " 次被其他设备改写，这次没合上；改动留在本机，稍后会自动重试", err.status || 412);
}
throw err;
});
}
function gistFileOf(body) {
var f = body && body.files && body.files[SYNC_FILE];
return (f && typeof f.content === "string") ? f.content : null;
}
function parseRemoteSnap(txt) {
if (!txt) return null;
var o = null;
try { o = JSON.parse(txt); }
catch (e) { throw sErr("parse", "远端 " + SYNC_FILE + " 不是合法 JSON，已停止写入以免覆盖"); }
if (!validSnap(o)) throw sErr("parse", "远端快照结构不合法（schema 必须为 2），已停止写入以免覆盖");
return o;
}
function gistAdapter(cfg) {
var g = cfg.gist || {}, etag = "";
var base = g.apiBase || "https://api.github.com";
var api = base.replace(/\/+$/, "") + "/gists/" + encodeURIComponent(g.id || "");
function hdr() {
return {
"Accept": "application/vnd.github+json",
"Content-Type": "application/json",
"Authorization": "token " + (g.token || "")
};
}
return {
name: "GitHub Gist",
cond: false,
configured: function () { return !!(g.id && g.token); },
get: function () {
return httpReq(api, { method: "GET", headers: hdr() }).then(function (r) {
classify(r, "Gist ");
etag = r.etag || "";
return parseRemoteSnap(gistFileOf(r.body));
});
},
put: function (snapObj) {
var payload = { files: {} }, headers = hdr();
payload.files[SYNC_FILE] = { content: JSON.stringify(snapObj) };
var body = JSON.stringify(payload);
return httpReq(api, {
method: "PATCH", headers: headers, body: body, timeout: syncWriteTimeout(body.length)
}).then(function (r) {
classify(r, "Gist ");
etag = r.etag || etag;
var after = null;
try { after = parseRemoteSnap(gistFileOf(r.body)); } catch (e) { after = null; }
return { status: r.status, after: after };
});
}
};
}
function webdavAdapter(cfg) {
var w = cfg.webdav || {}, etag = "", exists = false;
var url = w.url || "";
function hdr() {
var h = { "Content-Type": "application/json" };
if (w.user || w.pass) h["Authorization"] = basicAuth(w.user, w.pass);
return h;
}
return {
name: "WebDAV",
cond: true,
configured: function () { return validSyncUrl(url); },
get: function () {
return httpReq(url, { method: "GET", headers: hdr() }).then(function (r) {
if (r.status === 404) { etag = ""; exists = false; return null; }
classify(r, "WebDAV 文件");
etag = r.etag || ""; exists = true;
return parseRemoteSnap(r.text);
});
},
put: function (snapObj) {
var body = JSON.stringify(snapObj), headers = hdr();
if (etag) headers["If-Match"] = etag;
else if (!exists) headers["If-None-Match"] = "*";
return httpReq(url, {
method: "PUT", headers: headers, body: body, timeout: syncWriteTimeout(body.length)
}).then(function (r) {
classify(r, "WebDAV 文件");
etag = r.etag || etag; exists = true;
return r;
});
}
};
}
function customAdapter(cfg) {
var c = cfg.custom || {}, etag = "", exists = false;
var url = c.url || "";
function hdr() {
var h = { "Content-Type": "application/json" };
if (c.token) h["Authorization"] = "Bearer " + c.token;
return h;
}
return {
name: "自定义端点",
cond: true,
configured: function () { return validSyncUrl(url); },
get: function () {
return httpReq(url, { method: "GET", headers: hdr() }).then(function (r) {
if (r.status === 404) { etag = ""; exists = false; return null; }
classify(r, "自定义端点");
etag = r.etag || ""; exists = true;
return parseRemoteSnap(r.text);
});
},
put: function (snapObj) {
var body = JSON.stringify(snapObj), headers = hdr();
if (etag) headers["If-Match"] = etag;
else if (!exists) headers["If-None-Match"] = "*";
return httpReq(url, {
method: "PUT", headers: headers, body: body, timeout: syncWriteTimeout(body.length)
}).then(function (r) {
classify(r, "自定义端点");
etag = r.etag || etag; exists = true;
return r;
});
}
};
}
function buildAdapter() {
var cfg = syncCfg();
if (cfg.channel === "gist") return gistAdapter(cfg);
if (cfg.channel === "webdav") return webdavAdapter(cfg);
if (cfg.channel === "custom") return customAdapter(cfg);
return null;
}
function syncAdapter() {
var ad = buildAdapter();
if (!ad || !ad.configured()) return null;
return {
name: ad.name,
cond: !!ad.cond,
pull: function () { return ad.get(); },
push: function (local, known) { return adapterDriver(ad, local, known); }
};
}
function plainLabel(s) {
return String(s == null ? "" : s)
.replace(/\\\(|\\\)|\\\[|\\\]/g, "")
.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
.replace(/\\(?:to|rightarrow)\b/g, "→")
.replace(/\\infty\b/g, "∞")
.replace(/\\(?:cdot|times)\b/g, "×")
.replace(/\\(?:le|leq)\b/g, "≤")
.replace(/\\(?:ge|geq)\b/g, "≥")
.replace(/\\(?:sim|approx)\b/g, "≈")
.replace(/\\neq\b/g, "≠")
.replace(/\\(?:sin|cos|tan|ln|lg|log|lim|max|min|int|sum|sqrt)\b/g, function (m) { return m.slice(1); })
.replace(/\\[a-zA-Z]+/g, "")
.replace(/[{}]/g, "");
}
function stripMathMarkers(root) {
var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
var list = [], n;
while ((n = walker.nextNode())) {
if (n.nodeValue && /\\[()[\]]/.test(n.nodeValue)) list.push(n);
}
for (var i = 0; i < list.length; i++) {
list[i].nodeValue = list[i].nodeValue.replace(/\\\(|\\\)|\\\[|\\\]/g, "");
}
}
var M_OK = /[A-Za-z0-9\\{}_^()[\]+\-*/=.,|!'~ ;&<>\u2032\u2212\u00d7\u00f7\u00b7\u2264\u2265\u2248\u2260\u221e\u00b1\u221a\u03c0\u0394\u03b5\u03b8\u03b1\u03b2\u03b3\u03bb\u03bc\u03c3\u03c6\u03c9\u03a9\u03a3\u03a0]/;
var M_CMD = /\\[a-zA-Z]+/;
function mTrim(ch) { return ch === " " || ch === "," || ch === "."; }
function mExpandRight(s, b) {
var depth = 0, ch;
while (b < s.length) {
ch = s.charAt(b);
if (ch === "{") { depth++; b++; continue; }
if (ch === "}") { if (depth > 0) depth--; b++; continue; }
if (depth > 0) {
if (ch === "<" || ch === "\n" || "，。；：、".indexOf(ch) >= 0) break;
b++; continue;
}
if (ch === "_" && s.charAt(b + 1) === "_") break;
if (!M_OK.test(ch)) break;
b++;
}
return b;
}
function mFindSpans(plain) {
var spans = [], re = /\\[a-zA-Z]+/g, m, a, b, opt;
while ((m = re.exec(plain))) {
a = m.index; b = m.index + m[0].length;
while (a > 0 && M_OK.test(plain.charAt(a - 1))) a--;
b = mExpandRight(plain, b);
while (a < b && mTrim(plain.charAt(a))) a++;
while (b > a && mTrim(plain.charAt(b - 1))) b--;
opt = /^[A-H]\.\s*/.exec(plain.slice(a, b));
if (opt) a += opt[0].length;
if (a < b && M_CMD.test(plain.slice(a, b))) spans.push([a, b]);
}
spans.sort(function (x, y) { return x[0] - y[0]; });
var out = [];
for (var i = 0; i < spans.length; i++) {
var last = out[out.length - 1];
if (last && spans[i][0] <= last[1]) last[1] = Math.max(last[1], spans[i][1]);
else out.push(spans[i]);
}
return out;
}
var M_MARK = /[_^′″=<>±×÷−≤≥]/;
function mIsBare(seg) {
if (!M_MARK.test(seg)) return false;
if (!/[_^]/.test(seg) && !/[A-Za-z]/.test(seg)) return false;
if (/^[_^]/.test(seg) || /[_^]$/.test(seg)) return false;
if (/__/.test(seg)) return false;
if (/\^\(/.test(seg)) return false;
if (/\^[0-9A-Za-z][.0-9A-Za-z]/.test(seg) && !/\^\{/.test(seg)) return false;
if (/_[0-9]{2,}/.test(seg) && !/_\{/.test(seg)) return false;
if (/[A-Za-z]{2,}_[A-Za-z]/.test(seg) && !/[{}]/.test(seg)) return false;
if (/^[a-z][a-z0-9_]{2,}\(/.test(seg) && !/[{}^]/.test(seg)) return false;
if (SID === "computer-and-ai" && !/[{}]/.test(seg)) return false;
return true;
}
function mFindBareSpans(text) {
var out = [], re = /[A-Za-z0-9′″()\[\]{}_^+\-*/=.,|!<>\u2212\u00b7\u00d7\u00f7\u2264\u2265\u2248\u00b1\u2032\u2033]+/g, m, a, b, opt;
while ((m = re.exec(text))) {
a = m.index; b = m.index + m[0].length;
while (a < b && mTrim(text.charAt(a))) a++;
while (b > a && mTrim(text.charAt(b - 1))) b--;
if (b - a < 2) continue;
opt = /^[A-H]\.\s*/.exec(text.slice(a, b));
if (opt) a += opt[0].length;
if (!mIsBare(text.slice(a, b))) continue;
out.push([a, b]);
}
return out;
}
function mWrapPlain(plain) {
var parts = plain.split(/(<\/?[a-zA-Z][a-zA-Z0-9]*[^>]*>)/), changed = false, i, j, c, a, b, raw, cmds, onlyEsc, out, last, bare, hit, p;
for (i = 0; i < parts.length; i++) {
if (!parts[i] || parts[i].charAt(0) === "<") continue;
var spans = mFindSpans(parts[i]);
bare = mFindBareSpans(parts[i]);
for (j = 0; j < bare.length; j++) {
hit = false;
for (p = 0; p < spans.length; p++) {
if (bare[j][0] < spans[p][1] && spans[p][0] < bare[j][1]) { hit = true; break; }
}
if (!hit) spans.push(bare[j]);
}
if (!spans.length) continue;
spans.sort(function (x, y) { return x[0] - y[0]; });
out = ""; last = 0;
for (j = 0; j < spans.length; j++) {
a = spans[j][0]; b = spans[j][1];
raw = parts[i].slice(a, b);
cmds = raw.match(/\\[a-zA-Z]+/g) || [];
onlyEsc = cmds.length > 0;
for (c = 0; c < cmds.length; c++) if (!/^\\[ntr]$/.test(cmds[c])) onlyEsc = false;
out += parts[i].slice(last, a);
out += onlyEsc ? raw : ("\\(" + raw + "\\)");
last = b;
}
out += parts[i].slice(last);
if (out !== parts[i]) { parts[i] = out; changed = true; }
}
return changed ? parts.join("") : plain;
}
function mWrapText(s) {
var out = "", i = 0, a, b, start, close, end;
while (i < s.length) {
a = s.indexOf("\\(", i); b = s.indexOf("\\[", i);
start = -1; close = "";
if (a >= 0 && (b < 0 || a < b)) { start = a; close = "\\)"; }
else if (b >= 0) { start = b; close = "\\]"; }
if (start < 0) { out += mWrapPlain(s.slice(i)); break; }
if (start > i) out += mWrapPlain(s.slice(i, start));
end = s.indexOf(close, start + 2);
if (end < 0) { out += s.slice(start); break; }
out += s.slice(start, end + 2);
i = end + 2;
}
return out;
}
function wrapBareMath(node) {
if (!node || !node.childNodes) return;
for (var i = 0; i < node.childNodes.length; i++) {
var ch = node.childNodes[i];
if (ch.nodeType === 3) {
var v = ch.nodeValue;
if (v && v.indexOf("\\") >= 0) {
var w = mWrapText(v);
if (w !== v) ch.nodeValue = w;
}
} else if (ch.nodeType === 1) {
var tag = String(ch.tagName || "").toUpperCase();
if (tag === "SCRIPT" || tag === "STYLE" || tag === "PRE" || tag === "CODE" ||
tag === "TEXTAREA" || tag === "NOSCRIPT") continue;
if (ch.className && String(ch.className).indexOf("katex") >= 0) continue;
wrapBareMath(ch);
}
}
}
function copyText(text, ta) {
var ok = false, box;
try {
box = el("textarea");
box.value = text;
box.setAttribute("readonly", "");
box.style.position = "fixed";
box.style.left = "-9999px";
box.style.top = "0";
document.body.appendChild(box);
box.focus();
box.select();
ok = document.execCommand("copy");
document.body.removeChild(box);
} catch (e) {
if (box && box.parentNode) box.parentNode.removeChild(box);
ok = false;
}
if (ok) return Promise.resolve(true);
function failed() {
if (ta && ta.select) { ta.focus(); ta.select(); }
return false;
}
try {
if (navigator.clipboard && navigator.clipboard.writeText) {
return Promise.resolve(navigator.clipboard.writeText(text)).then(function () { return true; }, failed);
}
} catch (e2) { }
return Promise.resolve(failed());
}
function copyPlain(t) { return copyText(t); }
function tidyWhy(msg, code) {
var s = String(msg || "").replace(/\u0332/g, "");
s = s.replace(/\s*at position (\d+)[\s\S]*$/, " at position $1");
var t = s.replace(/[\s:：]+$/, "");
if (code && t.length > code.length && t.slice(-code.length) === code) {
s = t.slice(0, -code.length).replace(/[\s:：]+$/, "");
}
return s.replace(/\s+/g, " ").trim();
}
function mathErrorItem(it) {
var li = document.createElement("li");
var pre = document.createElement("pre");
pre.className = "matherr-code";
pre.textContent = it.code;
li.appendChild(pre);
var why = document.createElement("p");
why.className = "matherr-why";
var tidy = tidyWhy(it.why, it.code);
why.textContent = tidy ? ("失败原因：" + tidy) : "失败原因：这段写法不是合法的 LaTeX 公式";
li.appendChild(why);
var btn = document.createElement("button");
btn.type = "button";
btn.className = "btn small matherr-copy";
btn.textContent = "复制原文";
btn.title = "复制这段公式的原始代码，方便修正";
btn.addEventListener("click", function () {
copyPlain(it.code).then(function (ok) {
btn.textContent = ok ? "已复制" : "复制失败，请长按选择";
setTimeout(function () { btn.textContent = "复制原文"; }, 1800);
});
});
li.appendChild(btn);
return li;
}
var MATH_CHECK = {};
function checkMath(expr) {
if (!expr) return "";
if (Object.prototype.hasOwnProperty.call(MATH_CHECK, expr)) return MATH_CHECK[expr];
var err = "";
try {
if (window.katex && window.katex.renderToString) {
window.katex.renderToString(expr, { throwOnError: true, strict: false });
}
} catch (e) { err = String((e && e.message) || e || "未知错误"); }
MATH_CHECK[expr] = err;
return err;
}
function precheckMath(root) {
var out = [], seen = {};
(function walk(node) {
var i;
for (i = 0; i < node.childNodes.length; i++) {
var ch = node.childNodes[i];
if (ch.nodeType === 3) {
var s = ch.nodeValue;
if (!s || s.indexOf("\\") < 0) continue;
var re = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g, m;
while ((m = re.exec(s))) {
var body = m[1] !== undefined ? m[1] : m[2];
if (!body || seen["b" + body]) continue;
seen["b" + body] = 1;
var why = checkMath(body);
if (!why) continue;
out.push({ code: body, why: why, host: ch.parentNode });
}
} else if (ch.nodeType === 1) {
var tag = String(ch.tagName || "").toUpperCase();
if (tag === "SCRIPT" || tag === "STYLE" || tag === "PRE" || tag === "CODE" ||
tag === "TEXTAREA" || tag === "NOSCRIPT") continue;
if (ch.className && String(ch.className).indexOf("katex") >= 0) continue;
walk(ch);
}
}
})(root);
return out;
}
function mathErrorReport(root, pre) {
if (!root || !root.querySelectorAll) return;
if (root.__matherrBox && root.__matherrBox.parentNode) {
root.__matherrBox.parentNode.removeChild(root.__matherrBox);
}
root.__matherrBox = null;
var old = root.querySelectorAll(".matherr");
for (var d = 0; d < old.length; d++) if (old[d].parentNode) old[d].parentNode.removeChild(old[d]);
var items = [], seen = {}, i, el;
function push(code, why) {
code = String(code == null ? "" : code);
if (!code || seen["c" + code]) return;
seen["c" + code] = 1;
items.push({ code: code, why: String(why || "") });
}
for (i = 0; i < (pre || []).length; i++) push(pre[i].code, pre[i].why);
var cls = root.querySelectorAll(".katex-error");
for (i = 0; i < cls.length; i++) push(cls[i].textContent, cls[i].getAttribute("title"));
if (!items.length) return;
var box = document.createElement("div");
box.className = "matherr";
box.setAttribute("role", "note");
var sum = document.createElement("p");
sum.className = "matherr-sum";
var b1 = document.createElement("b");
b1.textContent = "有 " + items.length + " 处公式未能显示";
sum.appendChild(b1);
sum.appendChild(document.createTextNode(
"　内容没丢，只是这段写法没被排版引擎认出来；原文与原因见下，可复制修正。"));
box.appendChild(sum);
var det = document.createElement("details");
det.className = "matherr-det";
var sm = document.createElement("summary");
sm.textContent = "查看原始代码与失败原因";
det.appendChild(sm);
var ol = document.createElement("ol");
ol.className = "matherr-list";
for (i = 0; i < items.length; i++) ol.appendChild(mathErrorItem(items[i]));
det.appendChild(ol);
box.appendChild(det);
var host = root;
var BLOCK = /^(P|DIV|LI|TD|TH|SECTION|ARTICLE|BLOCKQUOTE|DETAILS|DD|DT|BODY|H1|H2|H3|H4|FIGURE|ASIDE|MAIN|NAV|HEADER|FOOTER)$/;
while (host && host !== document.body && host.tagName && !BLOCK.test(String(host.tagName))) host = host.parentNode;
if (!host || !host.appendChild) host = root;
host.appendChild(box);
root.__matherrBox = box;
}
function renderMath(root) {
var target = root || document.body;
if (!target) return;
if (SPLIT && typeof window.renderMathInElement !== "function") {
if (SPLIT_MATH_Q.indexOf(target) < 0) SPLIT_MATH_Q.push(target);
if (!SPLIT_MATH_ASKED) {
SPLIT_MATH_ASKED = true;
splitNeed("katex", function (ok) {
SPLIT_MATH_ASKED = false;
var q = SPLIT_MATH_Q;
SPLIT_MATH_Q = [];
if (!ok) return;
for (var qi = 0; qi < q.length; qi++) renderMath(q[qi]);
});
}
return;
}
if (typeof window.renderMathInElement === "function") {
wrapBareMath(target);
var pre = precheckMath(target);
try {
window.renderMathInElement(target, {
delimiters: [
{ left: "\\(", right: "\\)", display: false },
{ left: "\\[", right: "\\]", display: true }
],
throwOnError: false,
strict: false,
ignoredClasses: ["katex", "katex-display"],
errorCallback: function (msg) {
if (window.console) window.console.warn("公式渲染失败：", msg);
}
});
} catch (e) { if (window.console) window.console.warn("公式渲染失败：", e); }
mathErrorReport(target, pre);
return;
}
stripMathMarkers(target);
}
window.renderMath = renderMath;
byId("printBtn").addEventListener("click", function () { window.print(); });
window.addEventListener("beforeprint", function () {
closeFav(true);
document.querySelectorAll("details").forEach(function (d) { d.open = true; });
if (SPLIT) ensureAllCardBodies();
renderMath(document.body);
});
var syncBtn = byId("syncBtn");
var syncDot = byId("syncDot");
var syncScrim = byId("syncScrim");
var syncDrawer = byId("syncDrawer");
var syncBodyEl = byId("syncBody");
var syncHintEl = byId("syncHint");
var syncStatEl = null;
var SYNC_WAS_READY = false;
var TOAST_TIMER = null;
function showToast(msg, ms) {
var t = byId("toast");
if (!t) return;
t.textContent = msg;
t.classList.remove("out");
t.classList.add("show");
if (TOAST_TIMER) clearTimeout(TOAST_TIMER);
TOAST_TIMER = setTimeout(function () {
t.classList.remove("show");
t.classList.add("out");
TOAST_TIMER = null;
}, ms || 2800);
}
function toastSync(msg, ms) { showToast(msg, ms || 2800); }
function setSyncState(kind, text) {
if (syncDot) syncDot.className = "dot" + (kind ? " " + kind : "");
var md = byId("moreDot");
if (md) md.className = "dot" + (kind ? " " + kind : "");
if (syncHintEl) syncHintEl.textContent = text || "";
if (syncBtn) syncBtn.title = "多端进度同步 · " + (text || "");
}
function syncNetStuck(meta) {
return !!(meta && meta.pending && meta.lastError && meta.lastErrorCode === "network");
}
function syncErrText(m) {
if (!m || !m.lastError) return "无";
var tail = [];
if (m.lastErrorAt) tail.push(fmtTime(m.lastErrorAt));
if (m.lastErrorHost) tail.push(m.lastErrorHost);
return m.lastError + (tail.length ? "（" + tail.join(" · ") + "）" : "");
}
function refreshSyncDot() {
var ad = syncAdapter(), meta = syncMeta();
if (!ad) { setSyncState("", "未配置"); return; }
if (SYNC_BUSY) { setSyncState("busy", "同步中"); return; }
if (meta.pending && syncOffline()) { setSyncState("dirty", "离线待同步"); return; }
if (syncNetStuck(meta)) { setSyncState("dirty", "待重连（改动在本机）"); return; }
if (meta.lastError) { setSyncState("err", "同步失败"); return; }
if (meta.pending) { setSyncState("dirty", "待推送"); return; }
if (meta.lastSyncAt) { setSyncState("ok", "已同步"); return; }
setSyncState("", "未同步");
}
function fmtTime(ms) {
if (!ms) return "从未";
var d = new Date(ms), p = function (n) { return (n < 10 ? "0" : "") + n; };
return (d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes()));
}
function snote(text, warn) { return txt("p", "snote" + (warn ? " warn" : ""), text); }
function diagStorageKB() {
var total = 0, n = 0, i;
try {
for (i = 0; i < window.localStorage.length; i++) {
var k = window.localStorage.key(i);
var v = window.localStorage.getItem(k) || "";
total += k.length + v.length;
n++;
}
} catch (e) { return { keys: -1, kb: -1 }; }
return { keys: n, kb: Math.round(total / 1024 * 10) / 10 };
}
function renderDiagSection() {
var box = el("div", "supd");
box.appendChild(txt("h3", "supdTitle", "诊断"));
var st = diagStorageKB();
var lines = [];
lines.push("版本：v" + APP_VERSION + "（数据 " + DATA_VERSION + "）");
lines.push(st.keys < 0 ? "本地存储：读不到（浏览器禁用了 localStorage）"
: "本地存储：" + st.keys + " 个键，共 " + st.kb + " KB（上限约 5120 KB）");
var errs = window.__studyErrors || [];
lines.push("脚本错误：" + (errs.length ? ("最近 " + errs.length + " 条") : "暂无"));
var ul = el("div", "diagList");
if (!errs.length) {
ul.appendChild(txt("p", "snote", "本次打开以来没有捕获到未处理的脚本错误。"));
} else {
for (var i = errs.length - 1; i >= 0 && i >= errs.length - 10; i--) {
var e = errs[i], d = new Date(e.t);
var p = txt("p", "diagRow",
pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds()) +
" · " + e.kind + " · " + e.msg + (e.line ? ("（第 " + e.line + " 行）") : ""));
ul.appendChild(p);
}
}
var meta = el("div", "sstat");
for (var j = 0; j < lines.length; j++) {
meta.appendChild(el("br"));
meta.appendChild(document.createTextNode(lines[j]));
}
box.appendChild(meta);
box.appendChild(ul);
var row = el("div", "srow");
var btn = txt("button", "btn small", "重新读取");
btn.type = "button";
btn.addEventListener("click", function () {
var fresh = renderDiagSection();
if (box.parentNode) box.parentNode.replaceChild(fresh, box);
});
row.appendChild(btn);
box.appendChild(row);
box.appendChild(snote("只读：这里不修改任何数据，也不写存储。脚本错误由页面全局兜底收集，" +
"只留最近 20 条；清空需刷新页面。反馈问题时请把这一屏的内容一起发出来。"));
return box;
}
function sfield(labelText, path, opts) {
var o = opts || {};
var box = el("div", "sfield"), id = "sf-" + path.replace(/\./g, "-");
var lab = txt("label", "", labelText);
lab.setAttribute("for", id);
var inp = el("input");
inp.id = id;
inp.type = o.type || "text";
inp.setAttribute("data-k", path);
inp.value = o.val || "";
if (o.ph) inp.placeholder = o.ph;
inp.autocomplete = "off";
inp.spellcheck = false;
box.appendChild(lab);
box.appendChild(inp);
return box;
}
function collectSyncForm() {
var c = syncCfg();
var ins = syncBodyEl.querySelectorAll("[data-k]");
for (var i = 0; i < ins.length; i++) {
var node = ins[i], path = node.getAttribute("data-k").split(".");
if (path[0] === "deviceName") {
var d = deviceInfo();
d.name = node.value;
lsSet(LS_DEVICE, d);
continue;
}
if (path.length === 1) { c[path[0]] = node.value; continue; }
if (!c[path[0]]) c[path[0]] = {};
c[path[0]][path[1]] = node.value;
}
return c;
}
var SYNC_BODY_BOUND = false;
function bindSyncBodyOnce() {
if (SYNC_BODY_BOUND) return;
SYNC_BODY_BOUND = true;
syncBodyEl.addEventListener("change", onSyncFormChange);
}
function onSyncFormChange() {
saveSyncCfg(collectSyncForm());
var nowReady = !!syncAdapter();
refreshSyncDot();
renderSyncStat();
if (nowReady && !SYNC_WAS_READY) {
SYNC_WAS_READY = true;
syncNow("full");
}
}
function renderSyncStat() {
if (!syncStatEl) return;
var meta = syncMeta(), ad = syncAdapter(), s = snap();
syncStatEl.innerHTML = "";
var autoMin = syncAutoMin();
var rc = meta.remoteCount;
var rows = [
["通道", ad ? ad.name : "未配置"],
["状态", !ad ? "未配置同步通道"
: (SYNC_BUSY ? "同步中"
: (syncOffline() ? "离线（改动留在本机）"
: (syncNetStuck(meta) ? "连不上服务器，改动已存本机（会自动重试）"
: (meta.pending ? "有本地改动待推送" : (meta.lastError ? "上次失败" : "空闲")))))],
["自动同步", autoMin ? ("每 " + autoMin + " 分钟" + (ad ? "" : "（配好通道后生效）")) : "关闭（只靠改动触发）"],
["上次同步", fmtTime(meta.lastSyncAt) + (meta.lastCost ? "（耗时 " + (meta.lastCost / 1000).toFixed(1) + " 秒）" : "")],
["本地条目", countEntries(s.mastery) + " 掌握 / " + countEntries(s.favs) + " 收藏 / " +
countNotesAll(s.notes) + " 笔记 / " + countEntries(s.quiz) + " 刷题"],
["远端条目", (rc === undefined || rc === null) ? "—"
: (rc.mastery + " 掌握 / " + rc.favs + " 收藏 / " + (rc.quiz === undefined ? "—" : rc.quiz) + " 刷题")],
["上次错误", syncErrText(meta)],
["超时设置", "读取 " + (SYNC_TIMEOUT_READ / 1000) + " 秒 / 写入 " +
(SYNC_TIMEOUT_WRITE / 1000) + "–" + (SYNC_TIMEOUT_MAX / 1000) + " 秒（按快照大小）"]
];
if (meta.lastError && meta.lastErrorRaw) rows.splice(rows.length - 1, 0, ["原始信息", meta.lastErrorRaw]);
rows.forEach(function (r) {
var p = el("div", "sline");
p.appendChild(txt("b", "", r[0] + "："));
p.appendChild(document.createTextNode(String(r[1])));
syncStatEl.appendChild(p);
});
}
function renderSyncDrawer() {
var cfg = syncCfg(), dev = deviceInfo();
syncBodyEl.innerHTML = "";
var chBox = el("div", "sfield"), chLab = txt("label", "", "同步通道");
chLab.setAttribute("for", "syncChannel");
var sel = el("select");
sel.id = "syncChannel";
[["gist", "GitHub Gist（推荐）"], ["webdav", "WebDAV（坚果云 / Nextcloud）"], ["custom", "自定义端点（自建 Worker）"]]
.forEach(function (o) {
var op = el("option");
op.value = o[0];
op.textContent = o[1];
sel.appendChild(op);
});
sel.value = cfg.channel;
sel.addEventListener("change", function () {
var c = collectSyncForm();
c.channel = sel.value;
saveSyncCfg(c);
renderSyncDrawer();
refreshSyncDot();
});
chBox.appendChild(chLab);
chBox.appendChild(sel);
syncBodyEl.appendChild(chBox);
if (cfg.channel === "gist") {
syncBodyEl.appendChild(sfield("Gist ID", "gist.id", { val: cfg.gist.id || "", ph: "Gist 地址最后一段，如 6f1c2a1b" }));
syncBodyEl.appendChild(sfield("Personal Access Token（gist 权限）", "gist.token", { type: "password", val: cfg.gist.token || "", ph: "ghp_ 开头的令牌" }));
syncBodyEl.appendChild(snote("在 GitHub → Settings → Developer settings → Personal access tokens 生成，只勾 gist 权限。" +
"令牌仅存本机，请勿在公共电脑保存。"));
} else if (cfg.channel === "webdav") {
syncBodyEl.appendChild(sfield("文件地址", "webdav.url", { val: cfg.webdav.url || "", ph: "https://dav.jianguoyun.com/dav/复习/study-progress.json" }));
syncBodyEl.appendChild(sfield("账号", "webdav.user", { val: cfg.webdav.user || "", ph: "邮箱" }));
syncBodyEl.appendChild(sfield("应用密码", "webdav.pass", { type: "password", val: cfg.webdav.pass || "", ph: "坚果云请用应用密码" }));
syncBodyEl.appendChild(snote("WebDAV 服务端普遍不返回 CORS 头，浏览器直连很可能被拒绝；失败属正常现象，可改用 Gist 或自建端点。", true));
} else {
syncBodyEl.appendChild(sfield("端点地址", "custom.url", { val: cfg.custom.url || "", ph: "https://xxx.workers.dev/review-progress" }));
syncBodyEl.appendChild(sfield("访问令牌（可选，Bearer）", "custom.token", { type: "password", val: cfg.custom.token || "", ph: "留空则不发送 Authorization" }));
syncBodyEl.appendChild(snote("协议：GET 返回快照 JSON（404 表示还没有存档），PUT 提交快照 JSON；响应需带 Access-Control-Allow-Origin，并放行 GET/PUT/Content-Type 预检。"));
}
syncBodyEl.appendChild(sfield("设备名", "deviceName", { val: dev.name || "", ph: "如 Windows-Edge / iPhone-Safari" }));
var auBox = el("div", "sfield"), auLab = txt("label", "", "自动同步");
auLab.setAttribute("for", "syncAuto");
var auSel = el("select");
auSel.id = "syncAuto";
auSel.setAttribute("data-k", "auto");
SYNC_AUTO_OPTS.forEach(function (o) {
var op = el("option");
op.value = String(o[0]);
op.textContent = o[1];
auSel.appendChild(op);
});
var curAuto = String(syncAutoMin()), autoOk = false;
SYNC_AUTO_OPTS.forEach(function (o) { if (String(o[0]) === curAuto) autoOk = true; });
auSel.value = autoOk ? curAuto : "15";
auSel.addEventListener("change", function () {
saveSyncCfg(collectSyncForm());
syncAutoArm();
renderSyncStat();
refreshSyncDot();
toastSync(syncAutoMin() ? ("已开启自动同步：每 " + syncAutoMin() + " 分钟拉取一次") : "已关闭自动同步", 3000);
});
auBox.appendChild(auLab);
auBox.appendChild(auSel);
syncBodyEl.appendChild(auBox);
syncBodyEl.appendChild(snote("改动后 3 秒自动推送（连续改动最长 6 秒内必推一次）；刷题过程中先攒着，退出刷题时统一推送。" +
"定时同步负责把其他设备的改动拉回来（仅页面在前台时运行）。" +
"推送失败会在 3 秒 / 10 秒 / 30 秒 / 2 分钟 / 5 分钟后自动重试，改动先留在本机，不会丢。" +
"两台设备同时改时，写之前会再核对一次远端：被抢先就立刻合并重写（最多 3 次），不互相覆盖。"));
var row = el("div", "srow");
[["立即同步", "full"], ["仅拉取", "pull"], ["仅推送", "push"]].forEach(function (o) {
var b = txt("button", "btn small", o[0]);
b.type = "button";
b.addEventListener("click", function () {
saveSyncCfg(collectSyncForm());
syncNow(o[1]);
});
row.appendChild(b);
});
syncBodyEl.appendChild(row);
var row2 = el("div", "srow");
var expBtn = txt("button", "btn small", "导出 JSON");
expBtn.type = "button";
expBtn.addEventListener("click", function () { exportSnapFile(); });
row2.appendChild(expBtn);
var impBtn = txt("button", "btn small", "导入 JSON");
impBtn.type = "button";
var impFile = el("input");
impFile.type = "file";
impFile.accept = "application/json,.json";
impFile.hidden = true;
impFile.addEventListener("change", function () {
var f = impFile.files && impFile.files[0];
if (f) importSnapFile(f);
impFile.value = "";
});
impBtn.addEventListener("click", function () { impFile.click(); });
row2.appendChild(impBtn);
row2.appendChild(impFile);
var fullBtn = txt("button", "btn small primary", "导出完整备份");
fullBtn.id = "fullBackupExport";
fullBtn.type = "button";
fullBtn.title = "包含主进度、英语、检查力、CAD、自建科目和界面偏好，不含同步凭据";
fullBtn.addEventListener("click", exportFullBackup);
row2.appendChild(fullBtn);
var libBtn = txt("button", "btn small", "导出复习库");
libBtn.id = "libExportBtn";
libBtn.type = "button";
libBtn.title = "一个知识点一个 .md 打包成 zip；能用记事本改、能丢进 Joplin/Obsidian、能 git 版本管理";
libBtn.addEventListener("click", function () { exportLibZip(); });
row2.appendChild(libBtn);
var fullImpBtn = txt("button", "btn small", "恢复完整备份");
fullImpBtn.id = "fullBackupImport";
fullImpBtn.type = "button";
var fullImpFile = el("input");
fullImpFile.id = "fullBackupFile";
fullImpFile.type = "file";
fullImpFile.accept = "application/json,.json";
fullImpFile.hidden = true;
fullImpFile.addEventListener("change", function () {
var f = fullImpFile.files && fullImpFile.files[0];
if (f) importFullBackup(f);
fullImpFile.value = "";
});
fullImpBtn.addEventListener("click", function () { fullImpFile.click(); });
row2.appendChild(fullImpBtn);
row2.appendChild(fullImpFile);
syncBodyEl.appendChild(snote("“导出 JSON”仅含主进度；“完整备份”另外包含英语、检查力、CAD、自建科目与界面偏好，不包含同步令牌或密码。" +
"“导出复习库”是另一个用途：按「一科一个文件夹、一知识点一个 .md」打包成 zip，给记事本、Joplin、Obsidian 和 git 用——它只导出，不回写。"));
var clrBtn = txt("button", "btn small", "清除同步配置");
clrBtn.type = "button";
var armed = false, armTimer = null;
clrBtn.addEventListener("click", function () {
if (!armed) {
armed = true;
clrBtn.textContent = "再点一次确认清除";
armTimer = setTimeout(function () { armed = false; clrBtn.textContent = "清除同步配置"; }, 3000);
return;
}
if (armTimer) clearTimeout(armTimer);
armed = false;
clrBtn.textContent = "清除同步配置";
clearSyncCfg();
});
row2.appendChild(clrBtn);
syncBodyEl.appendChild(row2);
syncStatEl = el("div", "sstat");
syncBodyEl.appendChild(syncStatEl);
syncBodyEl.appendChild(snote("若手机端无法同步，请把本文件部署到 https 静态托管（如 GitHub Pages）后再用；" +
"iOS Safari 对 file:// 页面的跨域请求限制较严。" +
"笔记随快照同步；请让所有设备都升级到 v3.1.0 后再互相同步（旧版推送的快照不含笔记，会抹掉笔记）。", true));
syncBodyEl.appendChild(renderUpdateSection());
syncBodyEl.appendChild(renderDiagSection());
bindSyncBodyOnce();
SYNC_WAS_READY = !!syncAdapter();
renderSyncStat();
refreshSyncDot();
}
function openSync() {
closeFav(true);
closeOverview();
renderSyncDrawer();
syncScrim.hidden = false;
syncDrawer.hidden = false;
document.body.classList.add("drawerOpen");
syncBtn.setAttribute("aria-expanded", "true");
byId("syncClose").focus();
}
function closeSync(keepFocus) {
if (syncDrawer.hidden) return;
saveSyncCfg(collectSyncForm());
syncDrawer.hidden = true;
syncScrim.hidden = true;
syncDrawerLock();
syncBtn.setAttribute("aria-expanded", "false");
if (!keepFocus) syncBtn.focus();
}
function syncOpen_() { return !syncDrawer.hidden; }
var LS_UPDCFG = "review.update.cfg.v1";
var LS_UPDIGN = "review.update.ignore.v1";
var UPD_TIMEOUT = 8000;
var UPDATE = {
status: "idle",
remote: null,
latest: "",
error: "",
checkedAt: 0,
deferred: false
};
var updBar = byId("updatebar");
var updSectionEl = null;
function updateCfg() {
var c = lsGet(LS_UPDCFG, null), d = { url: "", auto: true };
if (c && typeof c === "object") {
if (typeof c.url === "string") d.url = c.url;
if (typeof c.auto === "boolean") d.auto = c.auto;
}
return d;
}
function saveUpdateCfg(c) {
var o = c || {};
lsSet(LS_UPDCFG, { url: String(o.url == null ? "" : o.url).trim(), auto: o.auto !== false });
}
function ignoredVersions() {
var a = lsGet(LS_UPDIGN, null);
if (!Array.isArray(a)) return [];
return a.filter(function (v) { return typeof v === "string" && !!v; });
}
function isIgnored(v) { return !!v && ignoredVersions().indexOf(v) !== -1; }
function ignoreVersion(v) {
if (!v) return;
var a = ignoredVersions();
if (a.indexOf(v) === -1) { a.push(v); lsSet(LS_UPDIGN, a.slice(-20)); }
}
function unignoreVersion(v) {
var a = ignoredVersions(), i = a.indexOf(v);
if (i === -1) return;
a.splice(i, 1);
lsSet(LS_UPDIGN, a);
}
function parseVer(v) {
if (typeof v !== "string") return null;
var t = v.trim().replace(/^v/i, "").split("+")[0].split("-")[0];
if (!/^\d+(\.\d+)*$/.test(t)) return null;
return t.split(".").map(function (n) { return parseInt(n, 10) || 0; });
}
function cmpVersion(a, b) {
var x = parseVer(a), y = parseVer(b);
if (!x || !y) return 0;
var n = Math.max(x.length, y.length);
for (var i = 0; i < n; i++) {
var p = x[i] || 0, q = y[i] || 0;
if (p > q) return 1;
if (p < q) return -1;
}
return 0;
}
function validHttpUrl(u) {
if (typeof u !== "string") return "";
var s = u.trim();
if (!/^https?:\/\/[^\s]+$/i.test(s)) return "";
try {
var o = new URL(s);
if (o.protocol !== "http:" && o.protocol !== "https:") return "";
return s;
} catch (e) { return ""; }
}
function updFetch(url) {
return new Promise(function (resolve, reject) {
if (typeof fetch !== "function") { reject(new Error("当前浏览器不支持 fetch")); return; }
var timer = null, done = false, ctrl = null;
try { ctrl = new AbortController(); } catch (e) { ctrl = null; }
var init = { method: "GET", cache: "no-store" };
if (ctrl) init.signal = ctrl.signal;
timer = setTimeout(function () {
if (done) return;
done = true;
try { if (ctrl) ctrl.abort(); } catch (e) {}
reject(new Error("请求超时（" + (UPD_TIMEOUT / 1000) + " 秒）"));
}, UPD_TIMEOUT);
fetch(url, init).then(function (res) {
return res.text().then(function (raw) { return { res: res, raw: raw }; });
}).then(function (r) {
if (done) return;
done = true;
if (timer) clearTimeout(timer);
if (r.res && r.res.ok === false) { reject(new Error("更新源返回 HTTP " + r.res.status)); return; }
var body = null;
try { body = JSON.parse(r.raw); }
catch (e) { reject(new Error("更新源返回的不是合法 JSON")); return; }
resolve({ body: body, text: r.raw, status: r.res.status });
}).catch(function (err) {
if (done) return;
done = true;
if (timer) clearTimeout(timer);
reject(new Error("网络错误：" + ((err && err.message) || "无法连接（跨域可能被浏览器阻止）")));
});
});
}
function checkUpdate(manual) {
var cfg = updateCfg();
var src = validHttpUrl(cfg.url);
if (!src) {
UPDATE.status = "error";
UPDATE.error = cfg.url ? "更新地址不合法（只允许 http/https）" : "尚未配置更新检查地址";
UPDATE.remote = null;
UPDATE.latest = "";
UPDATE.checkedAt = nowMs();
refreshUpdateBar();
syncUpdateUI();
if (manual) toastSync(UPDATE.error);
return;
}
if (UPDATE.status === "checking") return;
UPDATE.status = "checking";
UPDATE.error = "";
refreshUpdateBar();
syncUpdateUI();
updFetch(src).then(function (r) {
var body = r && r.body;
if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("更新源 JSON 结构不合法");
var ver = typeof body.version === "string" ? body.version.trim()
: (typeof body.version === "number" ? String(body.version) : "");
if (!parseVer(ver)) throw new Error("更新源 version 字段缺失或不是 x.y.z");
var url = validHttpUrl(body.url);
if (!url) throw new Error("更新源 url 字段缺失或不是 http(s) 地址");
var info = {
version: ver,
url: url,
notes: typeof body.notes === "string" ? body.notes : "",
date: typeof body.date === "string" ? body.date.trim() : ""
};
UPDATE.latest = ver;
UPDATE.checkedAt = nowMs();
UPDATE.deferred = false;
if (cmpVersion(ver, APP_VERSION) > 0) {
UPDATE.status = "found";
UPDATE.remote = info;
} else {
UPDATE.status = "none";
UPDATE.remote = null;
}
refreshUpdateBar();
syncUpdateUI();
}).catch(function (err) {
UPDATE.status = "error";
UPDATE.error = (err && err.message) || "检查失败";
UPDATE.remote = null;
UPDATE.checkedAt = nowMs();
refreshUpdateBar();
syncUpdateUI();
});
}
function clipLine(v, n) {
var t = String(v == null ? "" : v).replace(/\s+/g, " ").trim();
if (!t) return "";
return t.length > n ? t.slice(0, n) + "…" : t;
}
function updStatusText() {
var at = UPDATE.checkedAt ? "（" + fmtTime(UPDATE.checkedAt) + "）" : "";
var st = UPDATE.status, r = UPDATE.remote;
if (st === "checking") return "正在检查更新…";
if (st === "found" && r) {
return "发现新版本 v" + r.version + (r.date ? " · " + r.date : "") + at +
(isIgnored(r.version) ? "；该版本已忽略，不再自动弹横幅" : "");
}
if (st === "none") return "已是最新版本（本机 v" + APP_VERSION + (UPDATE.latest ? " / 远端 v" + UPDATE.latest : "") + "）" + at;
if (st === "error") return "检查失败：" + UPDATE.error + at;
return "尚未检查" + (updateCfg().url ? "" : "（先填写更新地址）");
}
function syncUpdateUI() {
var old = updSectionEl;
if (!old || !old.parentNode) return;
var parent = old.parentNode;
var fresh = renderUpdateSection();
parent.replaceChild(fresh, old);
}
function refreshUpdateBar() {
if (!updBar) return;
var r = UPDATE.remote;
var show = UPDATE.status === "found" && !!r && !UPDATE.deferred && !isIgnored(r.version);
if (!show) { updBar.hidden = true; return; }
var ver = byId("ubVer"), notes = byId("ubNotes");
if (ver) ver.textContent = "发现新版本 v" + r.version + (r.date ? "（" + r.date + "）" : "");
if (notes) {
notes.textContent = r.notes ? clipLine(r.notes, 64) : ("本机 v" + APP_VERSION + " → 远端 v" + r.version);
notes.title = r.notes || "";
}
var rv = r.version;
var ubLater = byId("ubLater"), ubIgnore = byId("ubIgnore"), ubGo = byId("ubGo");
if (ubGo) ubGo.setAttribute("aria-label", "立即更新到 v" + rv);
if (ubLater) ubLater.setAttribute("aria-label", "稍后提醒：本次打开期间不再弹出 v" + rv + " 更新横幅");
if (ubIgnore) ubIgnore.setAttribute("aria-label", "忽略 v" + rv + "：以后自动检查时不再提示该版本，可手动取消忽略");
updBar.hidden = false;
}
function fileNameOf(u) {
var path = String(u || "").split("#")[0].split("?")[0];
var parts = path.split("/"), last = parts[parts.length - 1] || "";
try { last = decodeURIComponent(last); } catch (e) {}
if (!last || last.indexOf(".") === -1) last = "study.html";
return last.replace(/[\\/:*?"<>|\s]+/g, "_");
}
function doUpdate() {
var r = UPDATE.remote;
if (!r) { toastSync("没有可用的更新信息，请先检查更新"); return; }
var url = validHttpUrl(r.url);
if (!url) { toastSync("更新地址不合法，已阻止跳转"); return; }
var sep = url.indexOf("?") === -1 ? "?" : "&";
var target = url + sep + "v=" + encodeURIComponent(r.version);
var proto = (window.location && window.location.protocol) || "";
if (proto === "http:" || proto === "https:") {
try { window.location.href = target; return; } catch (e) {}
}
var a = el("a");
a.href = url;
a.setAttribute("download", fileNameOf(url));
a.setAttribute("rel", "noopener");
a.setAttribute("target", "_blank");
a.style.display = "none";
document.body.appendChild(a);
try { a.click(); } catch (e) { try { window.open(url, "_blank"); } catch (e2) {} }
setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 0);
toastSync("已开始下载新版本：请用新文件替换本地旧文件（同名覆盖即可）。掌握进度与收藏保存在浏览器本地，替换文件不会丢失。", 7000);
}
function renderUpdateSection() {
var box = el("div", "supd");
box.appendChild(txt("h3", "supdTitle", "应用更新"));
var cfg = updateCfg();
var f = el("div", "sfield");
var lab = txt("label", "", "更新检查地址（可选，返回 JSON 的 URL）");
lab.setAttribute("for", "sf-update-url");
var inp = el("input");
inp.id = "sf-update-url";
inp.type = "url";
inp.setAttribute("data-u", "url");
inp.setAttribute("inputmode", "url");
inp.value = cfg.url || "";
inp.placeholder = "https://example.com/study-update.json";
inp.autocomplete = "off";
inp.spellcheck = false;
inp.addEventListener("change", function () {
var c = updateCfg();
c.url = inp.value;
saveUpdateCfg(c);
UPDATE.status = "idle";
UPDATE.remote = null;
UPDATE.latest = "";
UPDATE.checkedAt = 0;
refreshUpdateBar();
syncUpdateUI();
});
f.appendChild(lab);
f.appendChild(inp);
box.appendChild(f);
var chk = el("label", "supdCheck");
chk.setAttribute("for", "sf-update-auto");
var cb = el("input");
cb.type = "checkbox";
cb.id = "sf-update-auto";
cb.setAttribute("data-u", "auto");
cb.checked = cfg.auto !== false;
cb.addEventListener("change", function () {
var c = updateCfg();
c.auto = !!cb.checked;
saveUpdateCfg(c);
});
chk.appendChild(cb);
chk.appendChild(document.createTextNode("打开页面时自动检查更新"));
box.appendChild(chk);
var row = el("div", "srow");
var btn = txt("button", "btn small", "立即检查");
btn.type = "button";
btn.addEventListener("click", function () {
var c = updateCfg();
c.url = inp.value;
saveUpdateCfg(c);
UPDATE.deferred = false;
checkUpdate(true);
});
row.appendChild(btn);
if (UPDATE.status === "found" && UPDATE.remote) {
var rv = UPDATE.remote.version;
var go = txt("button", "btn small", "立即更新");
go.type = "button";
go.addEventListener("click", function () { doUpdate(); });
row.appendChild(go);
var ig = txt("button", "btn small", isIgnored(rv) ? "取消忽略" : ("忽略 v" + rv));
ig.type = "button";
ig.title = "忽略该版本后，自动检查不再提示它；可在本区块手动取消忽略";
ig.addEventListener("click", function () {
var was = isIgnored(rv);
if (was) unignoreVersion(rv); else ignoreVersion(rv);
if (!was) UPDATE.deferred = true;
refreshUpdateBar();
syncUpdateUI();
toastSync(was ? ("已取消忽略 v" + rv) : ("已忽略 v" + rv + "，不再自动提示该版本"));
});
row.appendChild(ig);
}
box.appendChild(row);
var stat = el("div", "sstat");
stat.appendChild(document.createTextNode(updStatusText()));
box.appendChild(stat);
var json = el("p", "supdJson");
json.textContent = '{ "version": "2.6.0", "url": "https://…/review.html", "notes": "本次更新说明", "date": "2026-10-23" }';
box.appendChild(json);
box.appendChild(snote("只接受 http/https 地址；版本按 x.y.z 逐段比较，远端高于本机 v" + APP_VERSION + " 才提示。检查失败不会影响离线使用。"));
box.appendChild(snote("掌握进度与收藏保存在浏览器本地，替换 HTML 文件不会丢失；手机端把新文件存到同一位置覆盖旧文件即可。"));
updSectionEl = box;
return box;
}
(function wireUpdateBanner() {
var go = byId("ubGo"), later = byId("ubLater"), ign = byId("ubIgnore");
if (go) go.addEventListener("click", function () { doUpdate(); });
if (later) later.addEventListener("click", function () {
UPDATE.deferred = true;
refreshUpdateBar();
toastSync("本次不再提示；仍可在「同步 → 应用更新」里手动检查");
});
if (ign) ign.addEventListener("click", function () {
var r = UPDATE.remote;
if (r) ignoreVersion(r.version);
refreshUpdateBar();
syncUpdateUI();
toastSync(r ? ("已忽略 v" + r.version + "，不再提示该版本") : "已忽略");
});
setTimeout(function () {
var cfg = updateCfg();
if (cfg.auto !== false && validHttpUrl(cfg.url)) checkUpdate(false);
}, 3000);
})();
var SYNC_BUSY = false;
var SYNC_QUEUE = null;
var SYNC_DEBOUNCE = null;
var SYNC_DIRTY_AT = 0;
var SYNC_MAX_WAIT = 6000;
var SYNC_RETRY_TIMER = null;
var SYNC_RETRY_WAITS = [3000, 10000, 30000, 120000, 300000];
var SYNC_TOAST_KEY = "";
var SYNC_TOAST_AT = 0;
function syncWaitText(ms) {
return (ms >= 60000) ? (Math.round(ms / 60000) + " 分钟") : (Math.round(ms / 1000) + " 秒");
}
function syncToastOnce(key, msg, ms) {
var now = nowMs();
if (SYNC_TOAST_KEY === key && (now - SYNC_TOAST_AT) < 60000) return;
SYNC_TOAST_KEY = key;
SYNC_TOAST_AT = now;
toastSync(msg, ms);
}
function syncSetMeta(patch) {
var m = syncMeta();
for (var k in patch) if (has0(patch, k)) m[k] = patch[k];
saveSyncMeta(m);
return m;
}
function applyRemote(remote) {
if (!remote) return false;
observeSnapClock(remote);
var before = snap();
var sink = [], since = normT(syncMeta().lastSyncAt), i, added = 0;
var merged = mergeSnapshot(before, remote, since, sink);
if (sink.length) {
for (i = 0; i < sink.length; i++) if (clashAdd(sink[i])) added++;
if (added) {
toastSync("两端都改过 " + added + " 条笔记，两份都留着：⋯ → 学习报告 → 笔记冲突", 6400);
if (typeof renderReport === "function" && byId("repDrawer") && !byId("repDrawer").hidden) renderReport();
}
}
if (!sameProgress(merged, before)) {
SNAP = merged;
commitSnap(merged.updatedAt);
afterRemoteApply();
return true;
}
if (normT(merged.updatedAt) > normT(before.updatedAt)) commitSnap(merged.updatedAt);
return false;
}
function afterRemoteApply() {
var s = snap(), th = s.prefs.theme;
if (th === "dark" || th === "light") { applyTheme(th); lsSet(LS_THEME, th); }
var sk = s.prefs.skin;
if (sk === SKIN_KIMETSU || sk === "default") {
applySkin(sk === SKIN_KIMETSU ? SKIN_KIMETSU : "");
lsSet(LS_SKIN, sk);
}
favCache.sid = null;
favCache.map = null;
navIdx.sid = null;
navIdx.list = null;
renderAll();
qzRefreshMarks();
if (LN.on && LN.state === "sum") lnRender();
if (!favDrawer.hidden) renderFavDrawer();
if (syncDrawer && !syncDrawer.hidden) renderSyncStat();
}
function doPull(ad) {
return ad.pull().then(function (remote) {
var changed = applyRemote(remote);
var needPush = !remote || !sameProgress(snap(), remote);
return {
changed: changed,
needPush: needPush,
remote: remote,
remoteCount: {
mastery: countEntries((remote && remote.mastery) || {}),
favs: countEntries((remote && remote.favs) || {}),
quiz: countEntries((remote && remote.quiz) || {})
}
};
});
}
function doPush(ad, known) {
var before = snap();
return ad.push(before, known).then(function (r) {
if (r && r.snap) {
var nowSnap = snap();
var keep = mergeSnapshot(nowSnap, r.snap);
SNAP = keep;
commitSnap(keep.updatedAt);
if (!sameProgress(keep, before)) afterRemoteApply();
}
var verifiedRemote = r && r.remote ? r.remote : snap();
return {
remoteCount: {
mastery: countEntries(verifiedRemote.mastery),
favs: countEntries(verifiedRemote.favs),
quiz: countEntries(verifiedRemote.quiz)
},
changed: !!(r && r.changed)
};
});
}
function syncNow(mode, attempt, silent) {
mode = mode || "full";
var ad = syncAdapter();
if (!ad) {
if (!silent) { setSyncState("", "未配置"); refreshSyncDot(); toastSync("还没配置同步通道"); }
return Promise.resolve(false);
}
if (SYNC_BUSY) {
if (mode === "full") SYNC_QUEUE = "full";
else if (SYNC_QUEUE !== "full") SYNC_QUEUE = "push";
if (!silent) toastSync("正在同步，这次改动会在本轮结束后自动补推");
return Promise.resolve(false);
}
SYNC_BUSY = true;
var startedAt = nowMs();
if (SYNC_RETRY_TIMER) { clearTimeout(SYNC_RETRY_TIMER); SYNC_RETRY_TIMER = null; }
if (SYNC_DEBOUNCE) { clearTimeout(SYNC_DEBOUNCE); SYNC_DEBOUNCE = null; }
setSyncState("busy", "同步中");
renderSyncStat();
var chain;
if (mode === "pull") chain = doPull(ad);
else if (mode === "push") chain = doPush(ad);
else chain = doPull(ad).then(function (r) {
syncBootPullDone(!!r.changed);
if (r.changed || r.needPush) return doPush(ad, r.remote);
return r;
});
return chain.then(function (res) {
SYNC_BUSY = false;
SYNC_DIRTY_AT = 0;
SYNC_TOAST_KEY = "";
var patch = {
lastSyncAt: nowMs(), lastCost: Math.max(1, nowMs() - startedAt),
lastError: "", lastErrorCode: "", lastErrorRaw: "", lastErrorHost: "", pending: false, offline: false
};
if (res && res.remoteCount) patch.remoteCount = res.remoteCount;
syncSetMeta(patch);
syncTouched();
refreshSyncDot();
renderSyncStat();
syncDrainQueue();
return true;
}).catch(function (err) {
SYNC_BUSY = false;
syncBootEnd(false, false);
var msg = (err && err.message) || "同步失败";
var code = (err && err.code) || "error";
var patch2 = {
lastError: msg, lastErrorCode: code, lastCost: Math.max(1, nowMs() - startedAt),
lastErrorAt: nowMs(),
lastErrorRaw: (err && err.raw) || "",
lastErrorHost: (err && err.host) || syncEndpointHost()
};
if (mode !== "pull") patch2.pending = true;
syncSetMeta(patch2);
refreshSyncDot();
renderSyncStat();
var fatal = (code === "auth" || code === "notfound" || code === "parse" || code === "unsupported");
if (fatal) {
SYNC_QUEUE = null;
setSyncState("err", "配置有误");
if (!silent) toastSync("同步失败：" + msg + "　这类错误重试无效，请到「同步」里检查配置", 6400);
return false;
}
if (syncOffline()) {
SYNC_QUEUE = null;
setSyncState("dirty", "离线待同步");
if (!silent) toastSync("当前离线：改动已存在本机，联网后会自动同步", 4600);
return false;
}
var wait = SYNC_RETRY_WAITS[attempt || 0];
if (wait !== undefined) {
var nth = (attempt || 0) + 1;
if (!silent) syncToastOnce(code + "|" + msg,
"同步失败：" + msg + "（" + syncWaitText(wait) + "后第 " + nth + "/" +
SYNC_RETRY_WAITS.length + " 次重试，改动已存本机）", 5200);
if (SYNC_RETRY_TIMER) clearTimeout(SYNC_RETRY_TIMER);
SYNC_RETRY_TIMER = setTimeout(function () {
SYNC_RETRY_TIMER = null;
if (!syncAdapter()) return;
if (syncOffline()) { syncSetMeta({ pending: true }); refreshSyncDot(); return; }
syncNow(mode === "pull" ? "pull" : "push", (attempt || 0) + 1, silent === true);
}, wait);
} else {
if (!silent) syncToastOnce(code + "|" + msg,
"同步失败：" + msg + "（已自动重试 " + SYNC_RETRY_WAITS.length + " 次，改动留在本机，稍后继续）", 5600);
else { syncSetMeta({ pending: mode !== "pull" ? true : syncMeta().pending }); }
refreshSyncDot();
renderSyncStat();
}
return false;
});
}
function syncDrainQueue(tries) {
if (!SYNC_QUEUE) return;
if (SYNC_BUSY) {
if ((tries || 0) < 8) setTimeout(function () { syncDrainQueue((tries || 0) + 1); }, 800);
return;
}
var m = SYNC_QUEUE;
SYNC_QUEUE = null;
setTimeout(function () {
if (!syncAdapter()) return;
syncNow(m, 0, m === "full");
}, 400);
}
var SYNC_AUTO_TIMER = null;
var SYNC_AUTO_OPTS = [[0, "关闭（只靠改动触发）"], [5, "每 5 分钟"], [15, "每 15 分钟"], [30, "每 30 分钟"], [60, "每 60 分钟"]];
function syncAutoMin() {
var n = Number(syncCfg().auto);
return (isFinite(n) && n > 0) ? n : 0;
}
function syncOffline() {
try { return typeof navigator !== "undefined" && navigator.onLine === false; }
catch (e) { return false; }
}
function syncAutoArm() {
if (SYNC_AUTO_TIMER) { clearTimeout(SYNC_AUTO_TIMER); SYNC_AUTO_TIMER = null; }
var ms = syncAutoMin() * 60000;
if (!ms) return;
SYNC_AUTO_TIMER = setTimeout(syncAutoTick, ms);
}
function syncAutoTick() {
SYNC_AUTO_TIMER = null;
if (!syncAutoMin()) return;
syncAutoArm();
if (!syncAdapter()) return;
if (document.visibilityState !== "visible") return;
if (syncOffline()) return;
if (SYNC_BUSY) { SYNC_QUEUE = SYNC_QUEUE || "full"; return; }
syncNow("full", 0, true);
}
function syncMarkDirty() {
syncTouched();
if (!syncAdapter()) { refreshSyncDot(); return; }
syncSetMeta({ pending: true });
refreshSyncDot();
var now = nowMs();
if (!SYNC_DIRTY_AT) SYNC_DIRTY_AT = now;
if (SYNC_DEBOUNCE) clearTimeout(SYNC_DEBOUNCE);
var left = Math.max(0, SYNC_DIRTY_AT + SYNC_MAX_WAIT - now);
var wait = Math.min(3000, left);
SYNC_DEBOUNCE = setTimeout(function () {
SYNC_DEBOUNCE = null;
SYNC_DIRTY_AT = 0;
if (!syncAdapter()) return;
syncNow("push");
}, wait);
}
function exportSnapFile() {
var s = cloneSnap(snap());
var name = "review-progress-" + String(deviceInfo().name || "device").replace(/[^\w\-]+/g, "_") +
"-" + (new Date()).toISOString().slice(0, 10) + ".json";
var url = null;
try { url = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: "application/json" })); }
catch (e) { url = null; }
if (!url) { toastSync("导出失败：当前浏览器不支持本地文件导出"); return; }
var a = el("a");
a.href = url;
a.download = name;
document.body.appendChild(a);
a.click();
setTimeout(function () {
if (a.parentNode) a.parentNode.removeChild(a);
try { URL.revokeObjectURL(url); } catch (e) {}
}, 600);
toastSync("已导出进度存档：" + name);
}
function importSnapFile(file) {
if (!file) return;
if (file.size > 4 * 1024 * 1024) { toastSync("导入失败：文件超过 4MB"); return; }
var reader = new FileReader();
reader.onload = function () {
var o = null;
try { o = JSON.parse(String(reader.result)); }
catch (e) { toastSync("导入失败：文件不是合法 JSON，本地进度未变"); return; }
if (!validSnap(o)) { toastSync("导入失败：不是 v2 进度快照（缺 schema/mastery/favs），本地进度未变"); return; }
observeSnapClock(o);
var merged = mergeSnapshot(snap(), o);
SNAP = merged;
commitSnap(merged.updatedAt);
afterRemoteApply();
if (syncAdapter()) syncMarkDirty();
renderSyncStat();
toastSync("导入完成：合并后共 " + countEntries(merged.mastery) + " 条掌握、" + countEntries(merged.favs) + " 条收藏");
};
reader.onerror = function () { toastSync("导入失败：读取文件出错，本地进度未变"); };
reader.readAsText(file);
}
function fullBackupObject() {
return {
format: "review-full-backup", version: 1, appVersion: APP_VERSION,
exportedAt: nowMs(), progress: cloneSnap(snap()),
english: engRecs(),
checker: {
train: lsGet(window.CK_K_TRAIN || "review.checker.v1", null),
log: lsGet(window.CK_K_LOG || "review.checkerlog.v1", null)
},
cad: lsGet(CAD_LS, null),
userSubjects: userSubjectList(),
preferences: {
theme: lsGet(LS_THEME, null), skin: lsGet(LS_SKIN, null), hint: lsGet(LS_HINT, null),
active: lsGet(LS_ACTIVE, null), seen: lsGet(LS_SEEN, null),
updateIgnore: lsGet(LS_UPDIGN, null)
}
};
}
function exportFullBackup() {
var name = "study-full-backup-" + (new Date()).toISOString().slice(0, 10) + ".json";
var ok = downloadText(name, JSON.stringify(fullBackupObject(), null, 2), "application/json");
toastSync(ok ? "已导出完整备份（不含同步令牌或密码）" : "完整备份导出失败");
}
function importFullBackup(file) {
if (!file) return;
if (file.size > 8 * 1024 * 1024) { toastSync("恢复失败：完整备份超过 8MB"); return; }
var reader = new FileReader();
reader.onload = function () {
var o;
try { o = JSON.parse(String(reader.result)); } catch (e) { o = null; }
if (!o || o.format !== "review-full-backup" || o.version !== 1 || !validSnap(o.progress)) {
toastSync("恢复失败：不是受支持的完整备份，本地数据未变"); return;
}
var msg = "主进度将与本机合并；英语、检查力、CAD、自建科目和界面偏好按备份恢复。\n" +
"同步令牌与密码不包含在备份中。确认继续吗？";
if (!window.confirm(msg)) return;
observeSnapClock(o.progress);
SNAP = mergeSnapshot(snap(), o.progress);
commitSnap(SNAP.updatedAt);
if (o.english && typeof o.english === "object") lsPut(ENG_LS, JSON.stringify(o.english));
if (o.checker && typeof o.checker === "object") {
if (o.checker.train && typeof o.checker.train === "object") lsPut(window.CK_K_TRAIN || "review.checker.v1", JSON.stringify(o.checker.train));
if (o.checker.log && typeof o.checker.log === "object") lsPut(window.CK_K_LOG || "review.checkerlog.v1", JSON.stringify(o.checker.log));
}
if (o.cad && typeof o.cad === "object") lsPut(CAD_LS, JSON.stringify(o.cad));
if (Array.isArray(o.userSubjects)) saveUserSubjectList(o.userSubjects);
var p = o.preferences || {};
if (p.theme != null) lsSet(LS_THEME, p.theme);
if (p.skin != null) lsSet(LS_SKIN, p.skin);
if (p.hint != null) lsSet(LS_HINT, p.hint);
if (p.active != null) lsSet(LS_ACTIVE, p.active);
if (p.seen != null) lsSet(LS_SEEN, p.seen);
if (p.updateIgnore != null) lsSet(LS_UPDIGN, p.updateIgnore);
syncUserToData();
if (syncAdapter()) syncMarkDirty();
toastSync("完整备份已恢复，正在刷新页面", 1200);
setTimeout(function () { location.reload(); }, 500);
};
reader.onerror = function () { toastSync("恢复失败：读取文件出错，本地数据未变"); };
reader.readAsText(file);
}
var LIB_CRC_T = null;
function libCrc32(b) {
if (!LIB_CRC_T) {
var t = [], n, k, c;
for (n = 0; n < 256; n++) {
c = n;
for (k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
t[n] = c >>> 0;
}
LIB_CRC_T = t;
}
var crc = 0xFFFFFFFF, i;
for (i = 0; i < b.length; i++) crc = (LIB_CRC_T[(crc ^ b[i]) & 0xFF] ^ (crc >>> 8)) >>> 0;
return (crc ^ 0xFFFFFFFF) >>> 0;
}
function libUtf8(str) {
var s = String(str == null ? "" : str), n = 0, i, c, c2, cp;
for (i = 0; i < s.length; i++) {
c = s.charCodeAt(i);
if (c < 0x80) n += 1;
else if (c < 0x800) n += 2;
else if (c >= 0xD800 && c <= 0xDBFF) {
c2 = s.charCodeAt(i + 1);
if (c2 >= 0xDC00 && c2 <= 0xDFFF) { n += 4; i++; } else n += 3;
} else n += 3;
}
var b = new Uint8Array(n), p = 0;
for (i = 0; i < s.length; i++) {
c = s.charCodeAt(i);
if (c < 0x80) b[p++] = c;
else if (c < 0x800) { b[p++] = 0xC0 | (c >> 6); b[p++] = 0x80 | (c & 63); }
else if (c >= 0xD800 && c <= 0xDBFF) {
c2 = s.charCodeAt(i + 1);
if (c2 >= 0xDC00 && c2 <= 0xDFFF) {
cp = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
b[p++] = 0xF0 | (cp >> 18); b[p++] = 0x80 | ((cp >> 12) & 63);
b[p++] = 0x80 | ((cp >> 6) & 63); b[p++] = 0x80 | (cp & 63);
i++;
} else { b[p++] = 0xEF; b[p++] = 0xBF; b[p++] = 0xBD; }
} else {
b[p++] = 0xE0 | (c >> 12); b[p++] = 0x80 | ((c >> 6) & 63); b[p++] = 0x80 | (c & 63);
}
}
return b;
}
function libDosTime(d) {
var y = d.getFullYear();
if (y < 1980) y = 1980;
return {
time: ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((d.getSeconds() >> 1) & 31),
date: (((y - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31)
};
}
function libZip(files) {
var parts = [], central = [], offset = 0, i, f, nameB, body, crc, dv, cv, ch, lh;
var dt = libDosTime(new Date());
for (i = 0; i < files.length; i++) {
f = files[i];
nameB = libUtf8(f.name);
body = f.bytes || new Uint8Array(0);
crc = libCrc32(body);
lh = new Uint8Array(30 + nameB.length);
dv = new DataView(lh.buffer);
dv.setUint32(0, 0x04034b50, true);
dv.setUint16(4, 20, true);
dv.setUint16(6, 0x0800, true);
dv.setUint16(8, 0, true);
dv.setUint16(10, dt.time, true);
dv.setUint16(12, dt.date, true);
dv.setUint32(14, crc, true);
dv.setUint32(18, body.length, true);
dv.setUint32(22, body.length, true);
dv.setUint16(26, nameB.length, true);
dv.setUint16(28, 0, true);
lh.set(nameB, 30);
parts.push(lh, body);
ch = new Uint8Array(46 + nameB.length);
cv = new DataView(ch.buffer);
cv.setUint32(0, 0x02014b50, true);
cv.setUint16(4, 20, true);
cv.setUint16(6, 20, true);
cv.setUint16(8, 0x0800, true);
cv.setUint16(10, 0, true);
cv.setUint16(12, dt.time, true);
cv.setUint16(14, dt.date, true);
cv.setUint32(16, crc, true);
cv.setUint32(20, body.length, true);
cv.setUint32(24, body.length, true);
cv.setUint16(28, nameB.length, true);
cv.setUint16(30, 0, true);
cv.setUint16(32, 0, true);
cv.setUint16(34, 0, true);
cv.setUint16(36, 0, true);
cv.setUint32(38, 0, true);
cv.setUint32(42, offset, true);
ch.set(nameB, 46);
central.push(ch);
offset += lh.length + body.length;
}
var cdSize = 0;
for (i = 0; i < central.length; i++) cdSize += central[i].length;
var eocd = new Uint8Array(22), ev = new DataView(eocd.buffer);
ev.setUint32(0, 0x06054b50, true);
ev.setUint16(8, files.length, true);
ev.setUint16(10, files.length, true);
ev.setUint32(12, cdSize, true);
ev.setUint32(16, offset, true);
var out = new Uint8Array(offset + cdSize + 22), p = 0;
for (i = 0; i < parts.length; i++) { out.set(parts[i], p); p += parts[i].length; }
for (i = 0; i < central.length; i++) { out.set(central[i], p); p += central[i].length; }
out.set(eocd, p);
return out;
}
function libOneLine(v) {
return String(v == null ? "" : v).replace(/[\r\n\t]+/g, " ").replace(/^[ ]+|[ ]+$/g, "");
}
function libMdHtml(s) {
var t = String(s == null ? "" : s);
t = t.replace(/<br\s*\/?>/gi, "\n");
t = t.replace(/<\/p\s*>/gi, "\n\n");
t = t.replace(/<p(?:\s[^>]*)?>/gi, "");
t = t.replace(/<b>/gi, "**").replace(/<\/b>/gi, "**");
t = t.replace(/<strong>/gi, "**").replace(/<\/strong>/gi, "**");
t = t.replace(/<i>/gi, "*").replace(/<\/i>/gi, "*");
t = t.replace(/<em>/gi, "*").replace(/<\/em>/gi, "*");
var bt = String.fromCharCode(96);
t = t.replace(/<code>/gi, bt).replace(/<\/code>/gi, bt);
t = t.replace(/<sub>([\s\S]*?)<\/sub>/gi, "~$1~");
t = t.replace(/<sup>([\s\S]*?)<\/sup>/gi, "^$1^");
t = t.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
.replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
t = t.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n");
return t.replace(/^[ \t]+|[ \t]+$/g, "");
}
function libSafeName(s, max) {
var t = String(s == null ? "" : s).replace(/[\\\/:*?"<>|\r\n\t]/g, "-");
t = t.replace(/\s+/g, " ").replace(/^[ .]+|[ .]+$/g, "");
if (!t) t = "未命名";
if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(t)) t = "_" + t;
if (max && t.length > max) t = t.slice(0, max);
return t;
}
function pad3(n) { n = parseInt(n, 10) || 0; return n < 10 ? "00" + n : (n < 100 ? "0" + n : "" + n); }
function libCell(v) {
return libOneLine(v).replace(/\|/g, "\\|");
}
function libMdOf(sub, kp) {
var L = [], i, ex, nk, m = null, note = "", t = 0, head;
try { m = qzMasteryOf(sub.id, kp.id); } catch (e) { m = null; }
nk = noteMap(sub.id)[noteKeyKp(kp.id)] || null;
note = nk && typeof nk.text === "string" ? String(nk.text).replace(/\s+$/, "") : "";
if (nk && nk.t) t = nk.t;
L.push(libOneLine(kp.name || kp.id));
L.push("");
head = libOneLine(kp.section || "未标章节");
if (kp.level) head += " · " + kp.level + " 级";
if (kp.source) head += " · " + kp.source;
L.push(head);
L.push("");
if (kp.content) { L.push("## 要点"); L.push(""); L.push(libMdHtml(kp.content)); L.push(""); }
if (kp.trap) { L.push("## 易错"); L.push(""); L.push(libMdHtml(kp.trap)); L.push(""); }
if (kp.action) { L.push("## 拿分动作"); L.push(""); L.push(libMdHtml(kp.action)); L.push(""); }
if (kp.refs) { L.push("**出处**：" + libMdHtml(kp.refs)); L.push(""); }
if (kp.examples && kp.examples.length) {
L.push("## 例题");
for (i = 0; i < kp.examples.length; i++) {
ex = kp.examples[i];
if (!ex) continue;
L.push("");
L.push("### " + (i + 1) + " · " + libOneLine(ex.type || "题目"));
L.push("");
if (ex.q) { L.push(libMdHtml(ex.q)); L.push(""); }
if (ex.a) { L.push(libMdHtml(ex.a)); L.push(""); }
nk = noteMap(sub.id)[noteKeyEx(kp.id, i)] || null;
if (nk && typeof nk.text === "string" && nk.text.replace(/\s+/g, "")) {
L.push("**这道题的笔记**：" + libMdHtml(nk.text).replace(/\n/g, "\n  "));
L.push("");
}
}
}
L.push("## 我的笔记");
L.push("");
L.push(note ? libMdHtml(note) : "（还没写）");
L.push("");
L.push("sid: " + sub.id);
L.push("kid: " + kp.id);
L.push("section: " + libOneLine(kp.section || ""));
L.push("level: " + libOneLine(kp.level || ""));
L.push("source: " + libOneLine(kp.source || ""));
L.push("forms: " + libOneLine((kp.forms || []).join(" / ")));
L.push("examples: " + ((kp.examples || []).length));
L.push("mastery: " + (m && m.tier ? m.tier.label : "未开始"));
L.push("score: " + (m ? m.score : 0));
L.push("quiz: " + (m ? (m.right + "/" + m.done) : "0/0"));
if (t) L.push("noted: " + new Date(t).toISOString());
L.push("updated: " + new Date().toISOString());
return L.join("\n") + "\n";
}
function libIndexMd(sub, rows) {
var L = [], i, r;
L.push(libOneLine(sub.name || sub.id) + " · 目录");
L.push("");
if (sub.examScope) { L.push("**考试范围**：" + libMdHtml(sub.examScope)); L.push(""); }
L.push("共 " + rows.length + " 个知识点。掌握度与分数读的是本机刷题记录，只作对照。");
L.push("");
L.push("| # | 编号 | 知识点 | 章节 | 等级 | 掌握度 | 分数 | 例题 |");
L.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
for (i = 0; i < rows.length; i++) {
r = rows[i];
L.push("| " + (i + 1) + " | " + libCell(r.kp.id) + " | " + libCell(r.kp.name) + " | " +
libCell(r.kp.section) + " | " + libCell(r.kp.level) + " | " + libCell(r.tier) + " | " +
r.score + " | " + r.n + " |");
}
L.push("");
L.push("文件名前缀是排序号，改名不影响内容；每篇最后几行是元数据，改正文时别动它。");
L.push("");
L.push("sid: " + sub.id);
L.push("kids: " + rows.length);
L.push("updated: " + new Date().toISOString());
return L.join("\n") + "\n";
}
function libReadmeMd(st) {
var L = [];
L.push("复习库 · " + st.day);
L.push("");
L.push("从 study.html 导出的复习库：一个知识点一个 .md 文件，公式是 LaTeX。");
L.push("");
L.push("## 怎么用");
L.push("");
L.push("- 看：任意编辑器都能打开；Joplin / Obsidian / VS Code 能渲染公式。");
L.push("- 改：正文随你改。每篇最后几行 「key: value」 是元数据（科目、编号、掌握度），改正文时别动它们。");
L.push("- 存：整个文件夹丢 U 盘或 git 都行；单篇改坏只坏一篇，别的照样能看。");
L.push("- 分：「## 我的笔记」是你自己写的，「## 例题」是题库原文，别混。");
L.push("");
L.push("## 这次导出了什么");
L.push("");
L.push("- 科目 " + st.subjects + " 个、知识点 " + st.kps + " 条、例题 " + st.exs + " 道、文件 " + st.files + " 个");
L.push("");
L.push("## 还没做的");
L.push("");
L.push("- 反向导入：现在只导出，md 改了不会回到网页里。");
L.push("- 大学英语、CAD 自学、真题卷不在本次范围。");
L.push("");
L.push("app: " + APP_VERSION);
L.push("exported: " + st.iso);
L.push("format: study-lib/1");
return L.join("\n") + "\n";
}
function libBuildFiles(now) {
var out = [], si, i, sub, kp, dir, list, rows, fn, seen = {}, key, kps = 0, exs = 0, subs = 0;
for (si = 0; si < DATA.subjects.length; si++) {
sub = DATA.subjects[si];
if (!sub || !sub.knowledgePoints) continue;
if (!sub.knowledgePoints.length) continue;
dir = libSafeName(sub.name || sub.id, 60);
out.push({ name: dir + "/", text: "" });
list = [];
rows = [];
seen = {};
for (i = 0; i < sub.knowledgePoints.length; i++) {
kp = sub.knowledgePoints[i];
if (!kp) continue;
fn = pad3(i + 1) + " " + libSafeName((kp.section ? kp.section + " " : "") + (kp.name || kp.id), 70);
if (seen[fn]) { seen[fn]++; fn += " (" + seen[fn] + ")"; } else seen[fn] = 1;
fn += ".md";
out.push({ name: dir + "/" + fn, text: libMdOf(sub, kp) });
list.push(fn);
rows.push({ kp: kp });
kps++;
exs += (kp.examples || []).length;
}
for (i = 0; i < rows.length; i++) {
var mm = null;
try { mm = qzMasteryOf(sub.id, rows[i].kp.id); } catch (e) { mm = null; }
rows[i].tier = mm && mm.tier ? mm.tier.label : "未开始";
rows[i].score = mm ? mm.score : 0;
rows[i].n = (rows[i].kp.examples || []).length;
}
out.push({ name: dir + "/00-目录.md", text: libIndexMd(sub, rows) });
subs++;
}
var d = now || new Date();
var day = d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
out.push({
name: "README.md", text: libReadmeMd({
day: day, iso: d.toISOString(), subjects: subs,
kps: kps, exs: exs, files: out.length + 1
})
});
return out;
}
function libPack(now) {
var files = libBuildFiles(now), arr = [], i;
for (i = 0; i < files.length; i++) {
arr.push({ name: files[i].name, bytes: files[i].bytes || libUtf8(files[i].text || "") });
}
return { files: files, bytes: libZip(arr) };
}
function exportLibZip() {
try {
var now = new Date(), packed = libPack(now), bin = packed.bytes;
var day = now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
var blob = new Blob([bin], { type: "application/zip" });
var url = URL.createObjectURL(blob);
var a = document.createElement("a");
a.href = url;
a.download = "复习库-" + day + ".zip";
document.body.appendChild(a);
a.click();
setTimeout(function () {
if (a.parentNode) a.parentNode.removeChild(a);
try { URL.revokeObjectURL(url); } catch (e) {}
}, 600);
toastSync("已导出复习库：" + packed.files.length + " 个文件 / " + Math.round(bin.length / 1024) + " KB", 4200);
return true;
} catch (e) {
toastSync("导出复习库失败：" + (e && e.message ? e.message : "浏览器不支持"), 4200);
return false;
}
}
window.__studyExport = {
files: function () { return libBuildFiles(new Date()); },
bytes: function () { return libPack(new Date()).bytes; },
md: function (sid, kid) {
for (var i = 0; i < DATA.subjects.length; i++) {
if (DATA.subjects[i].id !== sid) continue;
for (var j = 0; j < DATA.subjects[i].knowledgePoints.length; j++) {
if (DATA.subjects[i].knowledgePoints[j].id === kid) return libMdOf(DATA.subjects[i], DATA.subjects[i].knowledgePoints[j]);
}
}
return null;
},
safeName: libSafeName, utf8: libUtf8, crc: libCrc32, zip: libZip,
mastery: function (sid, kid) { try { return qzMasteryOf(sid, kid); } catch (e) { return { err: String(e && e.message || e) }; } }
};
function clearSyncCfg() {
lsDel(LS_SYNCCFG);
lsDel(LS_SYNCMETA);
SYNC_QUEUE = null;
SYNC_DIRTY_AT = 0;
if (SYNC_RETRY_TIMER) { clearTimeout(SYNC_RETRY_TIMER); SYNC_RETRY_TIMER = null; }
if (SYNC_DEBOUNCE) { clearTimeout(SYNC_DEBOUNCE); SYNC_DEBOUNCE = null; }
if (SYNC_AUTO_TIMER) { clearTimeout(SYNC_AUTO_TIMER); SYNC_AUTO_TIMER = null; }
syncAutoArm();
renderSyncDrawer();
refreshSyncDot();
toastSync("已清除同步配置（进度本身保留）");
}
syncBtn.addEventListener("click", function () {
if (syncDrawer.hidden) openSync(); else closeSync();
});
byId("syncClose").addEventListener("click", function () { closeSync(); });
syncScrim.addEventListener("click", function () { closeSync(); });
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && syncDrawer && !syncDrawer.hidden) closeSync();
});
document.addEventListener("visibilitychange", function () {
flushAllNotes();
if (document.visibilityState === "hidden") {
if (syncAdapter()) syncNow("push");
return;
}
var ms = syncAutoMin() * 60000, meta = syncMeta();
if (!ms || !syncAdapter()) { syncAutoArm(); return; }
if (!meta.lastSyncAt || nowMs() - normT(meta.lastSyncAt) >= ms) syncNow("full", 0, true);
else syncAutoArm();
});
window.addEventListener("online", function () {
syncSetMeta({ offline: false });
refreshSyncDot();
renderSyncStat();
if (syncAdapter()) syncNow("full", 0, true);
});
window.addEventListener("offline", function () {
syncSetMeta({ offline: true, pending: true });
refreshSyncDot();
renderSyncStat();
});
window.addEventListener("beforeunload", function () { flushAllNotes(); });
function syncBootKick() {
if (SYNC_BOOT_KICKED) return;
SYNC_BOOT_KICKED = true;
syncAutoArm();
if (!syncAdapter()) { refreshSyncDot(); syncBootEnd(true, true); return; }
syncNow("full");
}
setTimeout(function () {
if (SYNC_BOOT_KICKED) return;
syncBootBegin();
syncBootKick();
}, 600);
var NAV_MAX = 80;
var NAV_FLASH_MS = 1500;
var NAV_DEBOUNCE = null;
var NAV_FLASH_TIMER = null;
var navBtnToc = byId("tocBtn");
var navBtnSearch = byId("searchBtn");
var navDrawer = byId("navDrawer");
var navScrim = byId("navScrim");
var navTitle = byId("navTitle");
var navHint = byId("navHint");
var navTabToc = byId("navTabToc");
var navTabSearch = byId("navTabSearch");
var navTocPane = byId("navTocPane");
var navSearchPane = byId("navSearchPane");
var navTocBody = byId("navTocBody");
var navHits = byId("navHits");
var navMeta = byId("navMeta");
var navInput = byId("navInput");
var navClear = byId("navClear");
var navGlobalBtn = byId("navGlobal");
var NAV_GLOBAL = false;
var lastNavBtn = null;
var navTab = "toc";
var tocOpen = { A: true, B: false, C: false };
var navIdx = { sid: null, list: null };
function navSectionRank() {
var map = {}, order = 0, list = pts(), i, sec;
for (i = 0; i < list.length; i++) {
sec = list[i].section || "";
if (!Object.prototype.hasOwnProperty.call(map, sec)) { map[sec] = order; order++; }
}
return map;
}
function navIdNum(id) {
var m = String(id).match(/(\d+)$/);
return m ? parseInt(m[1], 10) : 0;
}
function navTocSort(list, rank) {
return list.slice().sort(function (a, b) {
var ra = rank[a.section] === undefined ? 9999 : rank[a.section];
var rb = rank[b.section] === undefined ? 9999 : rank[b.section];
if (ra !== rb) return ra - rb;
var na = navIdNum(a.id), nb = navIdNum(b.id);
if (na !== nb) return na - nb;
return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
});
}
function navCurrentKid() {
var cards = document.querySelectorAll("#groups .card");
var bar = document.querySelector(".topbar");
var offset = bar ? bar.getBoundingClientRect().height + 8 : 80;
var best = null, i, r;
for (i = 0; i < cards.length; i++) {
r = cards[i].getBoundingClientRect();
if (r.bottom > offset) { best = cards[i]; break; }
}
if (!best && cards.length) best = cards[cards.length - 1];
return best ? String(best.id || "").replace(/^k-/, "") : "";
}
function navLower(s) { return String(s == null ? "" : s).toLowerCase(); }
function navGlobalRow(rows, sid, kind, k, fields, extra) {
var hay = [], i, j, row = { k: k, sid: sid, kind: kind, fields: fields, pos: rows.length };
for (i = 0; i < fields.length; i++) hay.push(navLower(fields[i].text));
row.hay = hay.join("\n");
if (extra) for (j in extra) if (has0(extra, j)) row[j] = extra[j];
rows.push(row);
}
function navGlobalBuild() {
var rows = [], si, i, j, sub, k, ex, fields;
function fld(label, value) { return { label: label, text: String(value == null ? "" : value) }; }
for (si = 0; si < DATA.subjects.length; si++) {
sub = DATA.subjects[si];
if (archivedOf(sub.id)) continue;
for (i = 0; i < sub.knowledgePoints.length; i++) {
k = sub.knowledgePoints[i];
fields = [fld("编号", k.id), fld("名称", k.name), fld("章节", k.section), fld("内容", k.content),
fld("易错点", k.trap), fld("拿分动作", k.action), fld("出处", k.refs),
fld("我的笔记", noteText(sub.id, noteKeyKp(k.id)))];
navGlobalRow(rows, sub.id, "knowledge", k, fields, { kid: k.id, kindLabel: "知识点" });
for (j = 0; j < (k.examples || []).length; j++) {
ex = k.examples[j];
navGlobalRow(rows, sub.id, "question", {
id: k.id + " · 第 " + (j + 1) + " 题", name: (ex.type || "题目") + " · " + k.name,
section: k.section, level: k.level
}, [fld("题干", ex.q), fld("解析", ex.a), fld("题目笔记", noteText(sub.id, noteKeyEx(k.id, j)))],
{ kid: k.id, ei: j, kindLabel: "题目" });
}
}
}
if (typeof FORMULA !== "undefined" && FORMULA && FORMULA.items) {
for (i = 0; i < FORMULA.items.length; i++) {
var f = FORMULA.items[i];
if (archivedOf(f.sid)) continue;
navGlobalRow(rows, f.sid, "formula", { id: f.id, name: f.name, section: f.section, level: f.level },
[fld("公式", f.expr), fld("符号", f.vars), fld("用途", f.usage), fld("适用条件", f.cond),
fld("易错点", f.trap), fld("示例", f.example), fld("记忆", f.mnemonic)],
{ fid: f.id, kid: f.kid, kindLabel: "公式" });
}
}
if (ENG_D && ENG_D.cards) {
for (i = 0; i < ENG_D.cards.length; i++) {
var ec = ENG_D.cards[i];
navGlobalRow(rows, ENG_SID, "engcard", { id: ec.id, name: ec.en || ec.cn, section: ec.g, level: "" },
[fld("英文", ec.en), fld("中文", ec.cn), fld("挖空", ec.blank), fld("讲解", ec.note)],
{ engCard: ec.id, kindLabel: "英语卡片" });
}
for (i = 0; i < engTracks().length; i++) {
var tr = engTracks()[i];
for (j = 0; j < tr.cases.length; j++) {
var ca = tr.cases[j];
navGlobalRow(rows, ENG_SID, "englecture", { id: tr.id + "-" + (j + 1), name: ca.title || tr.short,
section: tr.short, level: "" },
[fld("题干", ca.q), fld("原文", ca.text), fld("答案", ca.a), fld("解析", ca.why)],
{ engTrack: i, engCase: j, kindLabel: "英语讲义" });
}
}
}
var sources = lecSrcEnsure();
for (var key in sources) if (has0(sources, key)) {
var src = sources[key], paras = [];
if (archivedOf(src.sid)) continue;
for (i = 0; i < (src.paras || []).length; i++) {
var para = src.paras[i];
paras.push(typeof para === "string" ? para : String(para.text || para.t || ""));
}
navGlobalRow(rows, src.sid, "lecture", { id: src.sid + " · " + src.sec,
name: "讲义原文 · " + src.sec, section: src.sec, level: "" },
[fld("讲义原文", paras.join("\n"))], { lectureSec: src.sec, kindLabel: "讲义" });
}
return rows;
}
function navBuildIndex() {
if (NAV_GLOBAL) {
if (navIdx.sid === "*" && navIdx.list) return navIdx.list;
var globalRows = navGlobalBuild();
navIdx.sid = "*"; navIdx.list = globalRows;
return globalRows;
}
if (navIdx.sid === SID && navIdx.list) return navIdx.list;
var rows = [];
pts().forEach(function (k) {
var fields = [];
function add(label, v) {
if (v === null || v === undefined || v === "") return;
fields.push({ label: label, text: String(v) });
}
add("编号", k.id);
add("名称", k.name);
add("章节", k.section);
add("内容", k.content);
add("易错点", k.trap);
add("拿分动作", k.action);
add("我的笔记", noteText(SID, noteKeyKp(k.id)));
(k.examples || []).forEach(function (ex, i) {
if (!ex) return;
add("例题 " + (i + 1) + " 题干", ex.q);
add("例题 " + (i + 1) + " 解析", ex.a);
add("例题 " + (i + 1) + " 笔记", noteText(SID, noteKeyEx(k.id, i)));
});
var hay = [], i;
for (i = 0; i < fields.length; i++) hay.push(navLower(fields[i].text));
rows.push({ k: k, fields: fields, hay: hay.join("\n"), pos: rows.length });
});
navIdx.sid = SID;
navIdx.list = rows;
return rows;
}
function navSnippet(text, q) {
var s = plainLabel(text).replace(/\s+/g, " ").replace(/^ | $/g, "");
if (!s) return "";
var i = navLower(s).indexOf(q);
if (i < 0) i = 0;
var start = i > 22 ? i - 22 : 0;
var seg = s.slice(start, start + 72);
if (start > 0) seg = "…" + seg;
if (start + 72 < s.length) seg = seg + "…";
return seg;
}
function navMark(text, q) {
var s = String(text == null ? "" : text);
if (!q) return document.createTextNode(s);
var low = s.toLowerCase(), ql = q.toLowerCase(), frag = document.createDocumentFragment();
var i = 0, j;
while ((j = low.indexOf(ql, i)) !== -1) {
if (j > i) frag.appendChild(document.createTextNode(s.slice(i, j)));
var m = el("mark", "navmark");
m.textContent = s.slice(j, j + q.length);
frag.appendChild(m);
i = j + q.length;
}
if (i < s.length) frag.appendChild(document.createTextNode(s.slice(i)));
return frag;
}
function renderToc() {
navTocBody.innerHTML = "";
var list = pts();
var nodeCur = navCurrentKid();
var curItem = null;
navHint.textContent = (cur().name || "") + " · " + list.length + " 条";
if (!list.length) {
navTocBody.appendChild(txt("p", "navempty", "该科目暂无知识点。"));
return;
}
var rank = navSectionRank();
LEVEL_ORDER.forEach(function (lv) {
var inLevel = list.filter(function (k) { return k.level === lv; });
if (!inLevel.length) return;
inLevel = navTocSort(inLevel, rank);
var g = el("details", "tocgrp");
g.setAttribute("data-level", lv);
g.open = !!tocOpen[lv];
g.addEventListener("toggle", function () { tocOpen[lv] = g.open; });
var s = el("summary");
s.appendChild(el("span", "tocbar"));
s.appendChild(txt("span", "gtitle", LEVEL_NAME[lv] || (lv + " 级")));
s.appendChild(txt("span", "gcount", inLevel.length + " 条"));
s.appendChild(txt("span", "caret", "▸"));
g.appendChild(s);
var lastSec = null;
inLevel.forEach(function (k) {
var sec = k.section || "";
if (sec !== lastSec) {
lastSec = sec;
if (sec) {
var lab = el("div", "tocsec");
lab.appendChild(txt("span", "", sec));
g.appendChild(lab);
}
}
var it = el("button", "tocitem");
it.type = "button";
it.setAttribute("data-level", k.level);
it.setAttribute("data-kid", k.id);
it.title = "跳到该知识点";
it.appendChild(txt("span", "tocid", k.id));
it.appendChild(txt("span", "tocname", k.name || ""));
it.appendChild(txt("span", "badge lv", k.level));
it.addEventListener("click", function () { jumpToPoint(k.id); });
if (nodeCur === k.id) { it.setAttribute("aria-current", "true"); curItem = it; }
g.appendChild(it);
});
navTocBody.appendChild(g);
});
if (curItem) {
var owner = curItem.parentNode;
if (owner && owner.tagName === "DETAILS" && !owner.open) {
owner.open = true;
tocOpen[owner.getAttribute("data-level")] = true;
}
var ir = curItem.getBoundingClientRect(), pr = navTocPane.getBoundingClientRect();
var delta = (ir.top - pr.top) - (pr.height / 2 - ir.height / 2);
if (delta > 0) navTocPane.scrollTop += delta;
} else {
navTocPane.scrollTop = 0;
}
renderMath(navTocBody);
}
function renderSearch() {
var q = navLower(navInput.value).replace(/^\s+|\s+$/g, "");
navHits.innerHTML = "";
if (!q) {
navMeta.textContent = "";
navHits.appendChild(txt("p", "navempty",
NAV_GLOBAL
? "正在搜索全部资料：知识点、题目、笔记、公式、英语卡片、英语讲义与讲义原文。回车打开第一个结果。"
: "输入关键词即时过滤：编号、名称、章节、内容、易错点、最低拿分动作、例题题干与解析都能搜。回车跳第一个结果，Esc 关闭。"));
return;
}
var rows = navBuildIndex(), hits = [], i, j;
for (i = 0; i < rows.length; i++) {
var row = rows[i];
if (row.hay.indexOf(q) === -1) continue;
var head = navLower(row.k.id).indexOf(q) !== -1 ||
navLower(row.k.name).indexOf(q) !== -1 ||
navLower(row.k.section).indexOf(q) !== -1;
var label = "", snip = "";
for (j = 0; j < row.fields.length; j++) {
if (navLower(row.fields[j].text).indexOf(q) !== -1) {
label = row.fields[j].label;
snip = navSnippet(row.fields[j].text, q);
break;
}
}
hits.push({ row: row, score: head ? 2 : 1, label: label, snip: snip, pos: row.pos });
}
hits.sort(function (a, b) {
if (a.score !== b.score) return b.score - a.score;
return a.pos - b.pos;
});
var total = hits.length;
if (!total) {
navMeta.textContent = "共 0 条";
navHits.appendChild(txt("p", "navempty",
"未找到相关知识点。换个关键词试试：编号（如 c1s2-01）、章节（如 §2.3）、概念名、易错点或题干里的词。"));
return;
}
var shown = Math.min(total, NAV_MAX);
navMeta.textContent = (NAV_GLOBAL ? "全部资料 · " : "本科目 · ") + "共 " + total + " 条" + (total > shown ? "，显示前 " + shown + " 条" : "");
for (i = 0; i < shown; i++) {
var h = hits[i], k = h.row.k;
var it = el("div", "navhit");
it._navRow = h.row;
it.setAttribute("data-level", k.level);
it.setAttribute("data-kid", k.id);
it.setAttribute("role", "button");
it.setAttribute("tabindex", "0");
it.title = h.row.kind === "question" ? "打开对应题目" : "打开对应资料";
var ih = el("div", "navhithead");
if (NAV_GLOBAL) {
var hs = subjectById(h.row.sid);
ih.appendChild(txt("span", "badge", (hs ? hs.name : h.row.sid) + " · " + (h.row.kindLabel || "资料")));
}
ih.appendChild(txt("span", "tocid", k.id));
ih.appendChild(txt("span", "", k.section || ""));
if (k.level) ih.appendChild(txt("span", "badge lv", k.level));
it.appendChild(ih);
var nmSpan = el("span", "navhitname");
nmSpan.appendChild(navMark(k.name || "", q));
it.appendChild(nmSpan);
if (h.snip) {
var sn = el("span", "navhitsnip");
sn.appendChild(document.createTextNode(h.label + "："));
sn.appendChild(navMark(h.snip, q));
it.appendChild(sn);
}
navBindHit(it, k.id, h.row);
navHits.appendChild(it);
}
renderMath(navHits);
}
function navOpenRow(kid, row) {
if (!row || !row.kind) { jumpToPoint(kid); return; }
closeNav(true);
if (row.sid && row.sid !== SID) switchSubject(row.sid);
if (row.kind === "question") { gotoCard(row.kid, row.ei); return; }
if (row.kind === "knowledge") { jumpToPoint(row.kid); return; }
if (row.kind === "formula") {
F.sid = row.sid; F.sec = "all"; F.lv = "all"; F.q = "";
if (fSearch) fSearch.value = "";
fEnter();
var fc = byId("f-" + row.fid);
if (fc) { fc.scrollIntoView({ block: "center", behavior: "smooth" }); fc.classList.add("flash"); }
return;
}
if (row.kind === "engcard") {
var ec = null, i;
for (i = 0; i < ENG_D.cards.length; i++) if (ENG_D.cards[i].id === row.engCard) { ec = ENG_D.cards[i]; break; }
ENG_ST.view = "recite"; ENG_ST.mode = ec && ec.type === "term" ? "read" : "write";
ENG_ST.queue = ec ? [ec] : []; ENG_ST.pos = 0; ENG_ST.done = false; ENG_ST.pick = ""; ENG_ST.typed = null;
ENG_ST.sessionDone = false; ENG_ST.sessionStats = { n: 0, ok: 0 };
engShow(); return;
}
if (row.kind === "englecture") {
ENG_ST.view = "lecture"; ENG_ST.track = row.engTrack; ENG_ST.tcase = row.engCase;
ENG_ST.lcDone = false; ENG_ST.lcPick = -1; engShow(); return;
}
if (row.kind === "lecture") {
var secs = lecSecs(row.sid), at = 0;
for (var i2 = 0; i2 < secs.length; i2++) if (secs[i2].sec === row.lectureSec) { at = i2; break; }
lecOpen(at);
}
}
function navBindHit(node, kid, row) {
node.addEventListener("click", function () { navOpenRow(kid, row); });
node.addEventListener("keydown", function (e) {
if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
e.preventDefault();
navOpenRow(kid, row);
}
});
}
function flashCard(card) {
if (!card) return;
card.classList.add("flash");
if (NAV_FLASH_TIMER) clearTimeout(NAV_FLASH_TIMER);
NAV_FLASH_TIMER = setTimeout(function () {
card.classList.remove("flash");
NAV_FLASH_TIMER = null;
}, NAV_FLASH_MS);
}
function jumpToPoint(kid) {
closeNav(true);
var card = byId("k-" + kid);
if (!card) {
resetFilters();
renderAll();
card = byId("k-" + kid);
}
if (!card) return;
var p = card.parentNode;
while (p && p !== document.body) {
if (p.tagName === "DETAILS") p.open = true;
p = p.parentNode;
}
card.open = true;
ensureCardBody(card);
if (card.getAttribute("data-math") !== "1") { renderMath(card); card.setAttribute("data-math", "1"); }
card.scrollIntoView({ block: "center", behavior: "smooth" });
flashCard(card);
kpGoShow(kid, card);
}
var kpGo = byId("kpGo");
var kpGoN = byId("kpGoN");
var kpGoName = byId("kpGoName");
var kpGoWrap = byId("kpGoWrap");
var kpGoWrong = byId("kpGoWrong");
var kpGoWrongN = byId("kpGoWrongN");
var kpGoEver = byId("kpGoEver");
var kpGoEverN = byId("kpGoEverN");
var KP_GO = { kid: "", card: null };
function kpGoPaintBtn(btn, numEl, n, okText, emptyText) {
if (numEl) numEl.textContent = String(n);
if (!btn) return;
btn.setAttribute("data-empty", n ? "false" : "true");
btn.disabled = !n;
var tip = n ? ("只练这 " + n + " 道" + okText) : ("这个考点" + emptyText);
btn.title = tip;
btn.setAttribute("aria-label", tip);
}
function kpGoShow(kid, card) {
if (!kpGo || !kid || !card) return;
var st = qzKpStat(SID, kid);
if (!st || !st.total) { kpGoHide(); return; }
KP_GO.kid = kid;
KP_GO.card = card;
var kp = findPoint(kid);
if (kpGoN) kpGoN.textContent = st.total + " 题";
if (kpGoName) kpGoName.textContent = kp ? kp.name : "";
var nWrong = qzKpPoolMode(SID, kid, "wrong").length;
var nEver = qzKpPoolMode(SID, kid, "ever").length;
kpGoPaintBtn(kpGoWrong, kpGoWrongN, nWrong,
"还没改对的错题（未改正 + 巩固中；同一题连对 3 次才算改对）", "没有还没改对的错题");
kpGoPaintBtn(kpGoEver, kpGoEverN, nEver,
"答错过的题（已经改对的也在内）", "还没有答错过的题");
kpGoWrap.hidden = false;
kpGo.hidden = false;
}
function kpGoHide() {
KP_GO.kid = "";
KP_GO.card = null;
if (kpGoWrap) kpGoWrap.hidden = true;
if (kpGo) kpGo.hidden = true;
}
function kpGoSync() {
if (!kpGo || !KP_GO.kid) return;
var c = KP_GO.card;
if (!c || !c.open || !document.body.contains(c)) { kpGoHide(); return; }
var r = c.getBoundingClientRect();
var vh = window.innerHeight || 800;
var on = !!(r.bottom > 90 && r.top < vh - 24);
kpGoWrap.hidden = !on;
kpGo.hidden = !on;
}
if (kpGo) {
kpGo.addEventListener("click", function () {
var kid = KP_GO.kid;
if (!kid) return;
kpGoHide();
qzPracticeKp(kid);
});
}
if (kpGoWrong) {
kpGoWrong.addEventListener("click", function () {
var kid = KP_GO.kid;
if (!kid) return;
kpGoHide();
qzPracticeKp(kid, "wrong");
});
}
if (kpGoEver) {
kpGoEver.addEventListener("click", function () {
var kid = KP_GO.kid;
if (!kid) return;
kpGoHide();
qzPracticeKp(kid, "ever");
});
}
(function () {
var t = null;
window.addEventListener("scroll", function () {
if (t || !KP_GO.kid) return;
t = setTimeout(function () { t = null; kpGoSync(); }, 120);
}, true);
window.addEventListener("resize", function () { if (KP_GO.kid) kpGoSync(); });
document.addEventListener("keydown", function (e) {
if (!KP_GO.kid) return;
if (e.key === "Escape" || e.keyCode === 27) kpGoHide();
});
})();
function setNavTab(name, rebuild) {
navTab = name === "search" ? "search" : "toc";
var isToc = navTab === "toc";
navTabToc.setAttribute("aria-selected", isToc ? "true" : "false");
navTabSearch.setAttribute("aria-selected", isToc ? "false" : "true");
navTabToc.setAttribute("tabindex", isToc ? "0" : "-1");
navTabSearch.setAttribute("tabindex", isToc ? "-1" : "0");
navTitle.textContent = isToc ? "知识点目录" : (NAV_GLOBAL ? "全局搜索" : "搜索知识点");
navTocPane.hidden = !isToc;
navSearchPane.hidden = isToc;
if (rebuild) renderNav();
}
function renderNav() {
if (navTab === "toc") renderToc();
else renderSearch();
}
function openNav(tab) {
closeOverview();
closeFav(true);
navScrim.hidden = false;
navDrawer.hidden = false;
document.body.classList.add("drawerOpen");
navBtnToc.setAttribute("aria-expanded", "true");
navBtnSearch.setAttribute("aria-expanded", "true");
setNavTab(tab, true);
if (navTab === "search") navInput.focus();
else byId("navClose").focus();
}
function navSetGlobal(on) {
if (on && SPLIT && !splitHas("allSearch")) {
splitBusy("正在加载全部资料…");
splitNeed("allSearch", function (ok) { splitBusy(""); if (ok) navSetGlobal(true); });
return;
}
NAV_GLOBAL = !!on;
if (navGlobalBtn) {
navGlobalBtn.textContent = NAV_GLOBAL ? "全部资料" : "本科目";
navGlobalBtn.setAttribute("aria-pressed", NAV_GLOBAL ? "true" : "false");
}
navIdx.sid = null; navIdx.list = null;
if (!navDrawer.hidden && navTab === "search") setNavTab("search", true);
}
function openGlobalSearch() {
lastNavBtn = navBtnSearch;
navSetGlobal(true);
openNav("search");
}
function closeNav(keepFocus) {
if (navDrawer.hidden) return;
navDrawer.hidden = true;
navScrim.hidden = true;
syncDrawerLock();
navBtnToc.setAttribute("aria-expanded", "false");
navBtnSearch.setAttribute("aria-expanded", "false");
if (!keepFocus && lastNavBtn) lastNavBtn.focus();
}
navBtnToc.addEventListener("click", function () {
lastNavBtn = navBtnToc;
if (navDrawer.hidden) openNav("toc"); else closeNav();
});
navBtnSearch.addEventListener("click", function () {
lastNavBtn = navBtnSearch;
if (navDrawer.hidden) { navSetGlobal(false); openNav("search"); } else closeNav();
});
byId("navClose").addEventListener("click", function () { closeNav(); });
navScrim.addEventListener("click", function () { closeNav(); });
navTabToc.addEventListener("click", function () { setNavTab("toc", true); });
navTabSearch.addEventListener("click", function () {
setNavTab("search", true);
navInput.focus();
});
byId("tocSearchBtn").addEventListener("click", function () {
setNavTab("search", true);
navInput.focus();
});
navClear.addEventListener("click", function () {
navInput.value = "";
renderSearch();
navInput.focus();
});
if (navGlobalBtn) navGlobalBtn.addEventListener("click", function () {
navSetGlobal(!NAV_GLOBAL);
navInput.focus();
});
navInput.addEventListener("input", function () {
if (NAV_DEBOUNCE) clearTimeout(NAV_DEBOUNCE);
NAV_DEBOUNCE = setTimeout(function () {
NAV_DEBOUNCE = null;
renderSearch();
}, 90);
});
navInput.addEventListener("keydown", function (e) {
if (e.key === "Enter") {
e.preventDefault();
var first = navHits.querySelector(".navhit");
if (first) navOpenRow(first.getAttribute("data-kid"), first._navRow);
}
});
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && !navDrawer.hidden) closeNav();
});
var FOCUS_SEL = 'a[href],button:not([disabled]),textarea,input:not([type="hidden"]),select,[tabindex]:not([tabindex="-1"])';
function trapFocusIn(drawer, e) {
if (!drawer || drawer.hidden) return;
if (e.key !== "Tab") return;
var nodes = drawer.querySelectorAll(FOCUS_SEL);
var list = [], i;
for (i = 0; i < nodes.length; i++) {
var n = nodes[i];
if (n.offsetParent === null && n.getClientRects().length === 0) continue;
if (n.getAttribute("aria-hidden") === "true") continue;
list.push(n);
}
if (!list.length) return;
var first = list[0], last = list[list.length - 1], act = document.activeElement;
if (e.shiftKey) {
if (act === first || !drawer.contains(act)) { e.preventDefault(); last.focus(); }
} else {
if (act === last || !drawer.contains(act)) { e.preventDefault(); first.focus(); }
}
}
document.addEventListener("keydown", function (e) {
if (!favDrawer.hidden) trapFocusIn(favDrawer, e);
else if (!syncDrawer.hidden) trapFocusIn(syncDrawer, e);
else if (!navDrawer.hidden) trapFocusIn(navDrawer, e);
else if (everDrawer && !everDrawer.hidden) trapFocusIn(everDrawer, e);
});
function openSearchFocus() {
if (!navDrawer.hidden) {
setNavTab("search", true);
navInput.focus();
return;
}
openNav("search");
}
document.addEventListener("keydown", function (e) {
var t = e.target || {};
var tag = (t.tagName || "").toUpperCase();
var editing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable === true;
if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === "k" || e.key === "K")) {
e.preventDefault();
openSearchFocus();
return;
}
if (e.key === "/" && !editing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
e.preventDefault();
openSearchFocus();
}
});
var NOTE_MAX = 20000;
var NOTE_SAVE_DELAY = 300;
var notePend = {};
var noteStatTimers = {};
function noteKeyKp(kid) { return "kp:" + kid; }
function noteKeyEx(kid, i) { return "ex:" + kid + ":" + i; }
function noteKeyKid(key) { return key.indexOf("kp:") === 0 ? String(key).slice(3) : String(String(key).split(":")[1] || ""); }
function noteKeyIdx(key) { return key.indexOf("ex:") === 0 ? parseInt(String(key).split(":")[2], 10) : -1; }
function noteEmpty(v) { return String(v == null ? "" : v).replace(/\s+/g, "") === ""; }
function pad2(n) { return (n < 10 ? "0" : "") + n; }
function noteMap(sid) { var s = snap(); return (s.notes && s.notes[sid]) || {}; }
function noteText(sid, key) { var e = noteMap(sid)[key]; return (e && typeof e.text === "string") ? e.text : ""; }
function hasNote(sid, key) { return !noteEmpty(noteText(sid, key)); }
function countNotesAll(notes) {
var n = 0, sid, k, m;
notes = notes || {};
for (sid in notes) if (has0(notes, sid)) {
m = notes[sid] || {};
for (k in m) if (has0(m, k) && !noteEmpty(m[k] && m[k].text)) n++;
}
return n;
}
function noteCount(sid) { return countNotesAll(noteMap(sid)); }
function snapFillNotes(o) {
if (!o || typeof o !== "object") return o;
if (!o.notes || typeof o.notes !== "object" || Object.prototype.toString.call(o.notes) === "[object Array]") o.notes = {};
return o;
}
function pickText(a, b) {
if (!a && !b) return null;
if (!a) return { text: String(b.text == null ? "" : b.text), t: normT(b.t) };
if (!b) return { text: String(a.text == null ? "" : a.text), t: normT(a.t) };
return normT(a.t) >= normT(b.t)
? { text: String(a.text == null ? "" : a.text), t: normT(a.t) }
: { text: String(b.text == null ? "" : b.text), t: normT(b.t) };
}
var LS_CLASH = "review.notes.clash.v1";
var CLASH_MAX = 40;
function clashRaw() {
var o = lsGet(LS_CLASH, null);
if (!o || typeof o !== "object") return { v: 1, list: [], skip: [] };
if (!o.list || Object.prototype.toString.call(o.list) !== "[object Array]") o.list = [];
if (!o.skip || Object.prototype.toString.call(o.skip) !== "[object Array]") o.skip = [];
return o;
}
function clashSig(c) {
return c.sid + "|" + c.key + "|" + normT(c.local && c.local.t) + "|" + normT(c.remote && c.remote.t);
}
function clashList() { return clashRaw().list; }
function clashCount() { return clashList().length; }
function clashAdd(c) {
var o = clashRaw(), i, sig = clashSig(c);
for (i = 0; i < o.skip.length; i++) if (o.skip[i] === sig) return false;
for (i = 0; i < o.list.length; i++) {
if (o.list[i].sid === c.sid && o.list[i].key === c.key) { o.list[i] = c; lsSet(LS_CLASH, o); return true; }
}
o.list.unshift(c);
if (o.list.length > CLASH_MAX) o.list = o.list.slice(0, CLASH_MAX);
lsSet(LS_CLASH, o);
return true;
}
function clashDrop(sid, key) {
var o = clashRaw(), out = [], i;
for (i = 0; i < o.list.length; i++) if (!(o.list[i].sid === sid && o.list[i].key === key)) out.push(o.list[i]);
o.list = out;
lsSet(LS_CLASH, o);
}
function clashResolve(sid, key, side) {
var o = clashRaw(), i, c = null, out = [];
for (i = 0; i < o.list.length; i++) {
if (o.list[i].sid === sid && o.list[i].key === key) c = o.list[i];
else out.push(o.list[i]);
}
if (!c) return false;
var pick = (side === "remote" ? c.remote : c.local) || { text: "" };
setNote(sid, key, pick.text);
o.skip.unshift(clashSig(c));
if (o.skip.length > 60) o.skip = o.skip.slice(0, 60);
o.list = out;
lsSet(LS_CLASH, o);
return true;
}
function mergeTextMap(L, R, since, sink) {
var out = {}, sids = {}, sid, k, n, e;
L = L || {}; R = R || {};
for (sid in L) if (has0(L, sid)) sids[sid] = 1;
for (sid in R) if (has0(R, sid)) sids[sid] = 1;
for (sid in sids) if (has0(sids, sid)) {
var lm = L[sid] || {}, rm = R[sid] || {}, keys = {}, m = {};
for (k in lm) if (has0(lm, k)) keys[k] = 1;
for (k in rm) if (has0(rm, k)) keys[k] = 1;
n = 0;
for (k in keys) if (has0(keys, k)) {
e = pickText(lm[k], rm[k]);
if (e) { m[k] = e; n++; }
if (sink && since > 0 && lm[k] && rm[k]) {
var ta = normT(lm[k].t), tb = normT(rm[k].t);
var xa = String(lm[k].text == null ? "" : lm[k].text);
var xb = String(rm[k].text == null ? "" : rm[k].text);
if (ta > since && tb > since && xa !== xb) {
sink.push({ sid: sid, key: k, at: nowMs(), local: { text: xa, t: ta }, remote: { text: xb, t: tb } });
}
}
}
if (n) out[sid] = m;
}
return out;
}
function noteKeyCount(map) {
var n = 0, sid, k;
map = map || {};
for (sid in map) if (has0(map, sid)) {
var m = map[sid] || {};
for (k in m) if (has0(m, k)) n++;
}
return n;
}
function sameNotes(A, B) {
A = A || {}; B = B || {};
if (noteKeyCount(A) !== noteKeyCount(B)) return false;
var sid, k, ea, eb;
for (sid in A) if (has0(A, sid)) {
var am = A[sid] || {}, bm = B[sid] || {};
for (k in am) if (has0(am, k)) {
ea = am[k] || {}; eb = bm[k];
if (!eb) return false;
if (String(ea.text == null ? "" : ea.text) !== String(eb.text == null ? "" : eb.text)) return false;
if (normT(ea.t) !== normT(eb.t)) return false;
}
}
return true;
}
function setNote(sid, key, text) {
var s = snap(), tx = String(text == null ? "" : text), cut = false, t = nowMs();
if (tx.length > NOTE_MAX) { tx = tx.slice(0, NOTE_MAX); cut = true; }
if (!s.notes) s.notes = {};
if (!s.notes[sid]) s.notes[sid] = {};
s.notes[sid][key] = { text: tx, t: t };
s.updatedAt = t;
try { window.localStorage.setItem(LS_SNAP, JSON.stringify(s)); }
catch (e) { toastSync("笔记未能保存（本地存储已满），请先导出进度备份", 4200); return false; }
if (cut) toastSync("笔记超过 " + NOTE_MAX + " 字，已截断保存", 3200);
navIdx.sid = null; navIdx.list = null;
syncMarkDirty();
return true;
}
function noteUp(node, cls) {
while (node && node !== document) {
if (node.classList && node.classList.contains(cls)) return node;
node = node.parentNode;
}
return null;
}
function noteCardHas(kid) {
if (hasNote(SID, noteKeyKp(kid))) return true;
var p = findPoint(kid), list = (p && p.examples) || [];
for (var i = 0; i < list.length; i++) if (hasNote(SID, noteKeyEx(kid, i))) return true;
return false;
}
function noteBadgeN(kid, i) {
if (i === undefined || i === null || i < 0) {
var n = hasNote(SID, noteKeyKp(kid)) ? 1 : 0;
var p = findPoint(kid), list = (p && p.examples) || [];
for (var j = 0; j < list.length; j++) if (hasNote(SID, noteKeyEx(kid, j))) n++;
return n;
}
return hasNote(SID, noteKeyEx(kid, i)) ? 1 : 0;
}
function noteBadgeSpan(n) {
var b = txt("span", "favcount", n ? String(n) : "");
b.hidden = !n;
return b;
}
function buildNoteBtn(kid, i) {
var isKp = (i === undefined || i === null || i < 0);
var key = isKp ? noteKeyKp(kid) : noteKeyEx(kid, i);
var b = el("button", "notebtn");
b.type = "button";
b.setAttribute("data-notebtn", key);
b.setAttribute("aria-expanded", "false");
var p = findPoint(kid);
b.setAttribute("aria-label", isKp ? ("笔记：" + ((p && p.name) || kid))
: ("笔记：" + kid + " 第 " + (Number(i) + 1) + " 题"));
b.title = "写 / 看笔记（纯文本，随进度一起同步）";
b.appendChild(txt("span", "noteico", "\u270E"));
b.appendChild(noteBadgeSpan(noteBadgeN(kid, i)));
b.addEventListener("click", function (ev) {
ev.preventDefault();
ev.stopPropagation();
var card = noteUp(b, "card");
if (card) card.open = true;
if (card) ensureCardBody(card);
var k2 = b.getAttribute("data-notebtn");
var box = card ? card.querySelector('.notebox[data-notekey="' + k2 + '"]') : null;
if (!box) return;
var opening = !!box.hidden;
box.hidden = !opening;
b.setAttribute("aria-expanded", opening ? "true" : "false");
if (card && k2.indexOf("kp:") === 0) {
if (opening) card.classList.add("hasnote"); else card.classList.remove("hasnote");
}
if (opening) {
var ta = box.querySelector(".noteinput");
noteAutosize(ta);
if (ta) { try { ta.focus(); } catch (e) {} }
}
});
return b;
}
function noteAutosize(ta) {
if (!ta) return;
try {
ta.style.height = "auto";
var h = ta.scrollHeight + 2;
ta.style.height = (h < 64 ? 64 : h) + "px";
} catch (e) {}
}
function noteAutosizeAll(root) {
if (!root) return;
var list = root.querySelectorAll(".noteinput"), i;
for (i = 0; i < list.length; i++) {
var box = noteUp(list[i], "notebox");
if (box && box.hidden) continue;
noteAutosize(list[i]);
}
}
function noteBoxOf(key) { return document.querySelector('.notebox[data-notekey="' + key + '"]'); }
function noteStash(key, sid, text) {
var p = notePend[key] || {};
p.sid = sid; p.text = text;
notePend[key] = p;
}
function noteFlush(key) {
var p = notePend[key];
if (!p) return;
if (p.timer) { clearTimeout(p.timer); p.timer = null; }
delete notePend[key];
if (p.text === undefined) return;
if (!setNote(p.sid == null ? SID : p.sid, key, p.text)) return;
var box = noteBoxOf(key);
var stat = box ? box.querySelector(".notestat") : null;
if (stat) {
var d = new Date();
stat.textContent = "已保存 " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
stat.classList.add("on");
if (noteStatTimers[key]) clearTimeout(noteStatTimers[key]);
noteStatTimers[key] = setTimeout(function () { stat.classList.remove("on"); }, 2000);
srSay("笔记已保存 " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()));
}
noteSyncBadges(key);
if (syncStatEl) renderSyncStat();
}
function flushAllNotes() {
var keys = [], k;
for (k in notePend) if (has0(notePend, k)) keys.push(k);
for (var i = 0; i < keys.length; i++) noteFlush(keys[i]);
}
function noteBadgeOf(key) {
return noteBadgeN(noteKeyKid(key), noteKeyIdx(key));
}
function noteSetBadge(btn, n) {
var b = btn.querySelector(".favcount");
if (!b) return;
b.textContent = n ? String(n) : "";
b.hidden = !n;
}
function noteSyncBadges(key) {
var btns = document.querySelectorAll('.notebtn[data-notebtn="' + key + '"]');
var n = noteBadgeOf(key);
for (var i = 0; i < btns.length; i++) noteSetBadge(btns[i], n);
}
function buildNoteBox(kid, i) {
var isKp = (i === undefined || i === null || i < 0);
var key = isKp ? noteKeyKp(kid) : noteKeyEx(kid, i);
var box = el("div", "notebox");
box.setAttribute("data-notekey", key);
box.setAttribute("data-notesid", SID);
var head = el("div", "notehead");
head.appendChild(txt("span", "notelab", "我的笔记"));
var stat = txt("span", "notestat", "");
head.appendChild(stat);
var del = txt("button", "btn small notedel", "清空");
del.type = "button";
head.appendChild(del);
box.appendChild(head);
var ta = el("textarea", "noteinput");
ta.rows = 3;
ta.value = noteText(SID, key);
ta.placeholder = "写下理解、易错提醒、老师强调的点…（纯文本）";
ta.setAttribute("aria-label", isKp ? "知识点笔记内容" : "例题笔记内容");
box.appendChild(ta);
box.hidden = !hasNote(SID, key);
bindNoteBox(box, key, SID, del, ta);
return box;
}
function bindNoteBox(box, key, sid, del, ta) {
var arm = false, armTimer = null;
function pend() {
var p = notePend[key] || {};
p.sid = sid; p.text = ta.value;
if (p.timer) clearTimeout(p.timer);
p.timer = setTimeout(function () { noteFlush(key); }, NOTE_SAVE_DELAY);
notePend[key] = p;
}
ta.addEventListener("input", function () { noteAutosize(ta); pend(); });
ta.addEventListener("change", function () { noteStash(key, sid, ta.value); noteFlush(key); });
ta.addEventListener("blur", function () { noteStash(key, sid, ta.value); noteFlush(key); });
ta.addEventListener("keydown", function (e) {
if (e.key === "Escape") e.stopPropagation();
});
del.addEventListener("click", function (ev) {
ev.preventDefault();
ev.stopPropagation();
if (!arm) {
arm = true;
del.textContent = "确认清空";
armTimer = setTimeout(function () {
arm = false; del.textContent = "清空";
}, 3000);
return;
}
if (armTimer) { clearTimeout(armTimer); armTimer = null; }
arm = false; del.textContent = "清空";
ta.value = "";
noteAutosize(ta);
noteStash(key, sid, "");
noteFlush(key);
box.hidden = true;
var card = noteUp(box, "card");
var btn = card ? card.querySelector('[data-notebtn="' + key + '"]') : null;
if (btn) btn.setAttribute("aria-expanded", "false");
if (card && key.indexOf("kp:") === 0) card.classList.remove("hasnote");
});
}
var QUOTES = [
{ t:'孩儿立志出乡关，学不成名誓不还。', s:'毛泽东《七绝·改诗赠父亲》1910' },
{ t:'君行吾为发浩歌，鲲鹏击浪从兹始。', s:'毛泽东《七古·送纵宇一郎东行》1918' },
{ t:'恰同学少年，风华正茂；书生意气，挥斥方遒。', s:'毛泽东《沁园春·长沙》1925' },
{ t:'问苍茫大地，谁主沉浮？', s:'毛泽东《沁园春·长沙》1925' },
{ t:'到中流击水，浪遏飞舟？', s:'毛泽东《沁园春·长沙》1925' },
{ t:'敌军围困万千重，我自岿然不动。', s:'毛泽东《西江月·井冈山》1928' },
{ t:'早已森严壁垒，更加众志成城。', s:'毛泽东《西江月·井冈山》1928' },
{ t:'人生易老天难老，岁岁重阳。', s:'毛泽东《采桑子·重阳》1929' },
{ t:'一年一度秋风劲，不似春光。胜似春光，寥廓江天万里霜。', s:'毛泽东《采桑子·重阳》1929' },
{ t:'六月天兵征腐恶，万丈长缨要把鲲鹏缚。', s:'毛泽东《蝶恋花·从汀州向长沙》1930' },
{ t:'万木霜天红烂漫，天兵怒气冲霄汉。', s:'毛泽东《渔家傲·反第一次大“围剿”》1931' },
{ t:'山，快马加鞭未下鞍。惊回首，离天三尺三。', s:'毛泽东《十六字令三首》1934' },
{ t:'山，倒海翻江卷巨澜。奔腾急，万马战犹酣。', s:'毛泽东《十六字令三首》1934' },
{ t:'雄关漫道真如铁，而今迈步从头越。', s:'毛泽东《忆秦娥·娄山关》1935' },
{ t:'红军不怕远征难，万水千山只等闲。', s:'毛泽东《七律·长征》1935' },
{ t:'五岭逶迤腾细浪，乌蒙磅礴走泥丸。', s:'毛泽东《七律·长征》1935' },
{ t:'更喜岷山千里雪，三军过后尽开颜。', s:'毛泽东《七律·长征》1935' },
{ t:'不到长城非好汉，屈指行程二万。', s:'毛泽东《清平乐·六盘山》1935' },
{ t:'太平世界，环球同此凉热。', s:'毛泽东《念奴娇·昆仑》1935' },
{ t:'俱往矣，数风流人物，还看今朝。', s:'毛泽东《沁园春·雪》1936' },
{ t:'山舞银蛇，原驰蜡象，欲与天公试比高。', s:'毛泽东《沁园春·雪》1936' },
{ t:'宜将剩勇追穷寇，不可沽名学霸王。', s:'毛泽东《七律·人民解放军占领南京》1949' },
{ t:'天若有情天亦老，人间正道是沧桑。', s:'毛泽东《七律·人民解放军占领南京》1949' },
{ t:'不管风吹浪打，胜似闲庭信步。', s:'毛泽东《水调歌头·游泳》1956' },
{ t:'万里长江横渡，极目楚天舒。', s:'毛泽东《水调歌头·游泳》1956' },
{ t:'为有牺牲多壮志，敢教日月换新天。', s:'毛泽东《七律·到韶山》1959' },
{ t:'喜看稻菽千重浪，遍地英雄下夕烟。', s:'毛泽东《七律·到韶山》1959' },
{ t:'冷眼向洋看世界，热风吹雨洒江天。', s:'毛泽东《七律·登庐山》1959' },
{ t:'中华儿女多奇志，不爱红装爱武装。', s:'毛泽东《七绝·为女民兵题照》1961' },
{ t:'待到山花烂漫时，她在丛中笑。', s:'毛泽东《卜算子·咏梅》1961' },
{ t:'已是悬崖百丈冰，犹有花枝俏。', s:'毛泽东《卜算子·咏梅》1961' },
{ t:'金猴奋起千钧棒，玉宇澄清万里埃。', s:'毛泽东《七律·和郭沫若同志》1961' },
{ t:'独有英雄驱虎豹，更无豪杰怕熊罴。', s:'毛泽东《七律·冬云》1962' },
{ t:'梅花欢喜漫天雪，冻死苍蝇未足奇。', s:'毛泽东《七律·冬云》1962' },
{ t:'一万年太久，只争朝夕。', s:'毛泽东《满江红·和郭沫若同志》1963' },
{ t:'多少事，从来急；天地转，光阴迫。', s:'毛泽东《满江红·和郭沫若同志》1963' },
{ t:'四海翻腾云水怒，五洲震荡风雷激。', s:'毛泽东《满江红·和郭沫若同志》1963' },
{ t:'久有凌云志，重上井冈山。', s:'毛泽东《水调歌头·重上井冈山》1965' },
{ t:'可上九天揽月，可下五洋捉鳖。', s:'毛泽东《水调歌头·重上井冈山》1965' },
{ t:'世上无难事，只要肯登攀。', s:'毛泽东《水调歌头·重上井冈山》1965' }
];
function dailyDayIndex(n) {
var d = new Date();
var days = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
- Date.UTC(2026, 0, 1)) / 86400000);
return ((days % n) + n) % n;
}
function renderDailyQuote() {
var idx = dailyDayIndex(QUOTES.length);
var q = QUOTES[idx];
var d = new Date();
var t = byId("dqText"), f = byId("dqFrom"), dd = byId("dqDate");
if (t) t.textContent = q.t;
if (f) f.textContent = q.s;
if (dd) dd.textContent = (d.getMonth() + 1) + "月" + d.getDate() + "日 · 每日一句";
}
document.addEventListener("visibilitychange", function () {
if (document.visibilityState === "visible") renderDailyQuote();
});
var LS_QUIZ = "review.quiz.v1";
var QZ_WA_MAX = 120;
var QQUIZ = null;
try { QQUIZ = JSON.parse(byId("quiz-data").textContent); } catch (e) { QQUIZ = null; }
var QZ_READY = !!(QQUIZ && QQUIZ.v === 1 && QQUIZ.items && QQUIZ.items.length);
var QMARKS = "ABCDEF";
var QZ = {
on: false, sid: null, pool: [], list: [], pos: 0,
state: "setup", done: {}, rec: null, startTs: 0,
est: -1,
sim: { on: false, limit: 0, count: 0, cust: false, picks: {}, mark: {}, t0: 0, tick: 0, done: false },
kpRun: "",
kpMode: "",
perm: [],
streak: 0,
streakBest: 0,
qTs: 0,
mt0: null,
cfg: { sec: "全部", type: "全部", order: "seq", ly: 0, touchedSid: "" }
};
var PAPER = { on: false, plan: null, pending: [], judged: {} };
var QZ_GOOD = { none: 0, danger: 1, weak: 2, partial: 3, review: 4, master: 5 };
function qzSubject(sid) {
for (var i = 0; i < DATA.subjects.length; i++) if (DATA.subjects[i].id === sid) return DATA.subjects[i];
return null;
}
function qzKpOf(sub, kid) {
if (!sub) return null;
var list = sub.knowledgePoints || [];
for (var i = 0; i < list.length; i++) if (list[i].id === kid) return list[i];
return null;
}
function qzFp(s) {
var t = String(s == null ? "" : s)
.replace(/<[^>]+>/g, "")
.replace(/\\\(|\\\)/g, "")
.replace(/\s+/g, "");
return t.slice(0, 20);
}
function qzModeOf(item) {
if (item.ma && item.ma.length) return "multi";
if (item.o && item.o.length) return "opt";
if (item.e !== undefined) return "fill";
return "self";
}
function qzData() {
var s = snap();
if (!s.quiz || typeof s.quiz !== "object" || Object.prototype.toString.call(s.quiz) === "[object Array]") s.quiz = {};
return s.quiz;
}
function qzRecOf(sid, key) {
var m = qzData()[sid];
return (m && m[key]) ? m[key] : null;
}
function qzAllDoneOf(sid) {
var pool = qzPoolOf(sid), i;
if (!pool.length) return true;
for (i = 0; i < pool.length; i++) if (!qzRecOf(sid, pool[i].key)) return false;
return true;
}
function qzDefaultOrderOf(sid) { return qzAllDoneOf(sid) ? "mastery" : "newrand"; }
var QZ_DUE_R = 0.8;
var QZ_S_MIN = 0.3, QZ_S_MAX = 90;
var QZ_D0 = 5;
var QZ_LN09 = Math.log(0.9);
function memNum(x, dft) {
var v = Number(x);
return (isFinite(v) && v > 0) ? v : dft;
}
function memClampS(s) {
if (!(s > 0)) return QZ_S_MIN;
return s < QZ_S_MIN ? QZ_S_MIN : (s > QZ_S_MAX ? QZ_S_MAX : s);
}
function memDays(t, now) {
var d = ((now || nowMs()) - normT(t)) / 86400000;
return d > 0 ? d : 0;
}
function memR(s, days) {
var S = memNum(s, 1);
if (!(days > 0)) return 1;
var r = Math.pow(0.9, days / S);
return r > 1 ? 1 : (r > 0 ? r : 0);
}
function memDueAt(lastT, s) {
return normT(lastT) + (memNum(s, 1) * Math.log(QZ_DUE_R) / QZ_LN09) * 86400000;
}
function memDeriveS(rec) {
if (!rec) return null;
var n = qzNum(rec.n), w = qzNum(rec.w);
if (!n) return null;
var right = rec.r === 1;
var net = n - w - (right ? 1 : 0);
var s = (right ? 1.35 : 0.35) * Math.pow(1.35, net > 0 ? net : 0) / Math.pow(1.8, w);
return memClampS(s);
}
var QZ_RATE_HARD = 0.65, QZ_RATE_AGAIN = 0.45;
function memRateOf(rec) {
if (!rec) return 1;
if (qzNum(rec.gz)) return QZ_RATE_AGAIN;
if (qzNum(rec.hz)) return QZ_RATE_HARD;
return 1;
}
function memRawS(rec) {
if (!rec) return null;
var s = Number(rec.s);
return (isFinite(s) && s > 0) ? memClampS(s) : memDeriveS(rec);
}
function memSOf(rec) {
var s = memRawS(rec);
if (s === null) return null;
return memClampS(s * memRateOf(rec));
}
function memDOf(rec) {
var d = Number(rec && rec.d);
if (!(isFinite(d) && d > 0)) return QZ_D0;
return d < 1 ? 1 : (d > 10 ? 10 : d);
}
function qzMemOf(rec, now) {
if (!rec) return { known: false, s: null, d: QZ_D0, R: null, dueAt: 0, days: 0, overdue: false, derived: false };
now = now || nowMs();
var s = memSOf(rec), days = memDays(rec.t, now), R = memR(s, days);
return {
known: true, s: s, d: memDOf(rec), R: R, days: days,
dueAt: memDueAt(rec.t, s),
overdue: R < QZ_DUE_R,
derived: !(Number(rec.s) > 0)
};
}
function qzMemNext(old, right, at, fast) {
var now = normT(at) || nowMs();
var d0 = memDOf(old), s0 = memRawS(old), n = old ? qzNum(old.n) : 0;
if (!n || !s0) {
var s1 = right ? Math.max(0.5, 0.9 * (11 - d0) / 4) : 0.35;
if (right && fast) s1 = s1 * 1.15;
return { s: memClampS(s1), d: right ? d0 : Math.min(10, d0 + 0.9) };
}
var R = memR(memSOf(old), memDays(old.t, now)), s, d;
if (right) {
var gain = (0.75 + 0.08 * (10 - d0)) * (Math.exp(1 - R) - 1);
if (fast) gain += 0.15;
s = s0 * (1 + (gain > 0.05 ? gain : 0.05));
d = Math.max(1, d0 - (fast ? 0.3 : 0.15));
} else {
s = Math.min(2, s0 * 0.3);
d = Math.min(10, d0 + 0.9);
}
return { s: memClampS(s), d: d };
}
function qzIsDue(rec, now) {
if (!rec) return true;
return qzMemOf(rec, now).overdue;
}
function qzDueStat(sid, opt) {
var pool = qzPoolOf(sid), now = nowMs();
var out = { due: 0, later: 0, fresh: 0, total: 0, nextAt: 0 };
var sec = opt && opt.sec ? opt.sec : "全部";
var type = opt && opt.type ? opt.type : "全部";
var ly = opt ? qzNum(opt.ly) : 0;
for (var i = 0; i < pool.length; i++) {
var q = pool[i];
if (sec !== "全部" && q.kp.section !== sec) continue;
if (type !== "全部" && !examTypeHit(qzSubject(sid), q, type)) continue;
if (ly && qzLyOf(q.it) !== ly) continue;
out.total++;
var rec = qzRecOf(sid, q.key);
if (!rec) { out.fresh++; continue; }
var m = qzMemOf(rec, now);
if (m.overdue) out.due++;
else {
out.later++;
if (!out.nextAt || m.dueAt < out.nextAt) out.nextAt = m.dueAt;
}
}
return out;
}
function qzKpMemOf(sid, kid) {
var idx = (qzIdx()[sid] || {})[kid], now = nowMs();
var out = { n: 0, due: 0, minR: 1, nextAt: 0 }, i, rec, m;
if (!idx) return out;
for (i in idx) if (has0(idx, i)) {
rec = qzRecOf(sid, idx[i]);
if (!rec) continue;
out.n++;
m = qzMemOf(rec, now);
if (m.overdue) out.due++;
if (m.R < out.minR) out.minR = m.R;
if (!out.nextAt || m.dueAt < out.nextAt) out.nextAt = m.dueAt;
}
return out;
}
function qzDueWhen(ms) {
var d = ms / 86400000;
if (!(d > 0)) return "现在";
if (d < 1) return Math.max(1, Math.round(d * 24)) + " 小时后";
if (d < 30) return Math.round(d) + " 天后";
return Math.round(d / 30) + " 个月后";
}
var TD_FADE_MAX = 20;
function qzFadePoolOf(sid, now) {
now = now || nowMs();
var pool = qzPoolOf(sid), arr = [], i, rec, m;
for (i = 0; i < pool.length; i++) {
rec = qzRecOf(sid, pool[i].key);
if (!rec) continue;
m = qzMemOf(rec, now);
if (!m.known || !m.overdue) continue;
arr.push({ item: pool[i], R: m.R, dueAt: m.dueAt });
}
arr.sort(function (a, b) {
if (a.R !== b.R) return a.R - b.R;
if (a.dueAt !== b.dueAt) return a.dueAt - b.dueAt;
return a.item.key < b.item.key ? -1 : (a.item.key > b.item.key ? 1 : 0);
});
var total = arr.length, list = arr.slice(0, TD_FADE_MAX), out = [], kids = {}, pts = 0;
var minR = 1, maxR = 0, k;
for (i = 0; i < list.length; i++) {
out.push(list[i].item);
kids[list[i].item.kp.id] = 1;
if (list[i].R < minR) minR = list[i].R;
if (list[i].R > maxR) maxR = list[i].R;
}
for (k in kids) if (has0(kids, k)) pts++;
return { list: out, total: total, n: out.length, pts: pts, minR: minR, maxR: maxR };
}
function qzFadeDrill(sid) {
if (!QZ_READY) return;
var f = qzFadePoolOf(sid);
if (!f.n) { qzToast("现在没有到期的题，不用急着复习"); return; }
qzEnter();
qzStartRun(f.list, "快忘了 · 最可能忘的 " + f.n + " 道", "", "");
if (f.total > f.n) {
qzToast("本科目到期 " + f.total + " 道，这一组先复习最可能忘的 " + f.n + " 道");
}
}
var QZ_FIX_STREAK = 3;
function qzHasC(rec) {
return !!(rec && rec.c !== undefined && rec.c !== null && rec.c !== "");
}
function qzFixOf(rec) {
if (!rec || rec.r !== 1) return 0;
if (!qzHasC(rec)) return QZ_FIX_STREAK;
var v = Number(rec.c);
if (!isFinite(v)) return QZ_FIX_STREAK;
v = Math.floor(v);
if (v < 1) v = 1;
return v > QZ_FIX_STREAK ? QZ_FIX_STREAK : v;
}
function qzCleared(rec) {
if (!rec || rec.r !== 1) return false;
if (!qzEverRec(rec)) return true;
return qzFixOf(rec) >= QZ_FIX_STREAK;
}
function qzOpenRec(rec) {
return !!rec && !qzCleared(rec) && (qzEverRec(rec) || rec.r !== 1);
}
function qzConsRec(rec) {
return qzOpenRec(rec) && rec.r === 1 && qzEverRec(rec);
}
function qzFixRank(rec) {
if (!rec) return 0;
if (rec.r !== 1) return 1;
return qzOpenRec(rec) ? 2 : 3;
}
function qzSaveRec(sid, key, right, wrong, fast) {
var q = qzData();
if (!q[sid]) q[sid] = {};
var old = q[sid][key], t = nowMs();
var rec = {
r: right ? 1 : 0,
n: qzNum(old && old.n) + 1,
w: qzNum(old && old.w) + (right ? 0 : 1),
t: t
};
var mem = qzMemNext(old, !!right, t, !!fast);
rec.s = mem.s;
rec.d = mem.d;
if (old && typeof old.wa === "string") {
rec.wa = old.wa;
rec.wt = qzNum(old.wt);
rec.wm = old.wm || "opt";
}
if (old && qzNum(old.gz)) rec.gz = qzNum(old.gz);
if (old && qzNum(old.gu)) rec.gu = qzNum(old.gu);
if (old && qzNum(old.hz)) rec.hz = qzNum(old.hz);
if (old && qzNum(old.hu)) rec.hu = qzNum(old.hu);
if (old && old.wh && typeof old.wh === "object") {
var wk, wh = {};
for (wk in old.wh) if (has0(old.wh, wk)) wh[wk] = whyNum(old.wh[wk]);
rec.wh = wh;
}
if (!right && wrong) {
rec.wa = String(wrong.wa == null ? "" : wrong.wa).slice(0, QZ_WA_MAX);
rec.wt = t;
rec.wm = wrong.wm || "opt";
}
var prevC = qzFixOf(old);
rec.c = right ? (prevC >= QZ_FIX_STREAK ? QZ_FIX_STREAK : prevC + 1) : 0;
if (!(qzNum(rec.w) > 0 || (typeof rec.wa === "string" && !!normT(rec.wt)))) delete rec.c;
q[sid][key] = rec;
commitSnap(t);
if (QZ.on) {
QZ.dirty = true;
if (syncAdapter()) { syncSetMeta({ pending: true }); refreshSyncDot(); }
} else {
syncMarkDirty();
}
}
function qzGuessOn(rec) {
if (!rec) return false;
return qzNum(rec.gz) > qzNum(rec.gu);
}
function qzSetGuess(sid, key, on) {
var m = qzData()[sid];
var rec = m && m[key];
if (!rec) return false;
var t = nowMs();
var lastT = Math.max(qzNum(rec.gz), qzNum(rec.gu));
if (t <= lastT) t = lastT + 1;
if (on) {
if (rec.r !== 1) return false;
if (!qzGuessOn(rec)) { rec.gz = t; }
} else {
if (!qzGuessOn(rec)) return true;
rec.gu = t;
}
commitSnap(t);
syncMarkDirty();
return true;
}
function qzToggleGuessByKey(sid, key) {
return qzSetGuess(sid, key, !qzGuessOn(qzRecOf(sid, key)));
}
function qzGuessCountKp(sid, kid) {
var m = qzIdx()[sid];
m = m && m[kid];
if (!m) return 0;
var n = 0;
for (var i in m) if (has0(m, i)) if (qzGuessOn(qzRecOf(sid, m[i]))) n++;
return n;
}
function qzGuessCount(sid) {
var idx = qzIdx()[sid], n = 0;
if (!idx) return 0;
for (var kid in idx) if (has0(idx, kid)) n += qzGuessCountKp(sid, kid);
return n;
}
function qzGuessList(sid) {
var idx = qzIdx()[sid], sub = qzSubject(sid), out = [];
if (!idx || !sub) return out;
for (var kid in idx) if (has0(idx, kid)) {
var kp = qzKpOf(sub, kid), m = idx[kid];
if (!kp) continue;
for (var i in m) if (has0(m, i)) {
var rec = qzRecOf(sid, m[i]);
if (!qzGuessOn(rec)) continue;
var it = qzItem(sid, kid, i);
var ex = kp.examples && kp.examples[parseInt(i, 10)];
if (!it || !ex) continue;
out.push({ kid: kid, i: parseInt(i, 10), key: m[i], it: it, ex: ex, kp: kp, ts: qzNum(rec.gz) });
}
}
out.sort(function (a, b) { return b.ts - a.ts; });
return out;
}
function qzHesOn(rec) {
if (!rec) return false;
return qzNum(rec.hz) > qzNum(rec.hu);
}
function qzSetHes(sid, key, on) {
var m = qzData()[sid];
var rec = m && m[key];
if (!rec) return false;
var t = nowMs();
var lastT = Math.max(qzNum(rec.hz), qzNum(rec.hu));
if (t <= lastT) t = lastT + 1;
if (on) {
if (!qzHesOn(rec)) rec.hz = t;
} else {
if (!qzHesOn(rec)) return true;
rec.hu = t;
}
commitSnap(t);
syncMarkDirty();
return true;
}
function qzToggleHesByKey(sid, key) {
return qzSetHes(sid, key, !qzHesOn(qzRecOf(sid, key)));
}
function qzHesCountKp(sid, kid) {
var m = qzIdx()[sid];
m = m && m[kid];
if (!m) return 0;
var n = 0;
for (var i in m) if (has0(m, i)) if (qzHesOn(qzRecOf(sid, m[i]))) n++;
return n;
}
function qzHesCount(sid) {
var idx = qzIdx()[sid], n = 0;
if (!idx) return 0;
for (var kid in idx) if (has0(idx, kid)) n += qzHesCountKp(sid, kid);
return n;
}
var QZ_EST = [
{ e: 0, label: "<60%", mid: 50 },
{ e: 1, label: "60–80%", mid: 70 },
{ e: 2, label: ">80%", mid: 90 }
];
function qzEstOf(e) {
for (var i = 0; i < QZ_EST.length; i++) if (QZ_EST[i].e === e) return QZ_EST[i];
return QZ_EST[1];
}
function qzCalibOf(sid) {
var s = snap();
if (!s.calib) s.calib = {};
var a = s.calib[sid];
return (a && typeof a === "object" && a.length !== undefined) ? a : [];
}
function qzCalibAdd(sid, e, act, ans) {
var s = snap();
if (!s.calib) s.calib = {};
var arr = qzCalibOf(sid).slice(0);
var t = nowMs();
var last = arr.length ? normT(arr[arr.length - 1].t) : 0;
if (t <= last) t = last + 1;
arr.push({ e: e, a: Math.max(0, Math.min(100, Math.round(act))), n: qzNum(ans), t: t });
if (arr.length > CAL_MAX) arr = arr.slice(arr.length - CAL_MAX);
s.calib[sid] = arr;
commitSnap(t);
syncMarkDirty();
return arr;
}
function qzCalibVerdict(e, act) {
if (e === 0) return act < 60 ? "落在区间内" : "低估";
if (e === 2) return act > 80 ? "落在区间内" : "高估";
return (act >= 60 && act <= 80) ? "落在区间内" : (act > 80 ? "低估" : "高估");
}
function qzCalibDev(ent) {
return qzEstOf(Number(ent.e)).mid - Number(ent.a);
}
function qzCalibAvg(list, n) {
if (!list || !list.length) return null;
var from = Math.max(0, list.length - n), sum = 0, cnt = 0, i;
for (i = from; i < list.length; i++) { sum += qzCalibDev(list[i]); cnt++; }
if (!cnt) return null;
var avg = Math.round(sum / cnt * 10) / 10;
var ab = Math.abs(avg);
var tone = ab <= 5 ? "基本准确" : ((ab <= 10 ? "轻度" : "明显") + (avg > 0 ? "高估" : "低估"));
return { avg: avg, cnt: cnt, tone: tone };
}
function qzCalibDevText(v) {
var x = Math.round(v * 10) / 10;
return (x > 0 ? "+" : (x < 0 ? "−" : "±")) + Math.abs(x);
}
var PRED_MIN = 5;
function qzTypeStat(sid, type) {
var sub = qzSubject(sid), pool = qzPoolOf(sid), n = 0, right = 0, i, r;
for (i = 0; i < pool.length; i++) {
if (type && !examTypeHit(sub, pool[i], type)) continue;
n++;
r = qzRecOf(sid, pool[i].key);
if (r && r.r === 1) right++;
}
return { total: n, right: right, rate: n ? right / n : 0 };
}
function qzPredictScore(sid) {
var sub = qzSubject(sid);
if (!sub) return null;
var all = qzTypeStat(sid, ""), answered = 0, ai, r, pool = qzPoolOf(sid);
for (ai = 0; ai < pool.length; ai++) {
r = qzRecOf(sid, pool[ai].key);
if (r) answered++;
}
if (answered < PRED_MIN) {
return { enough: false, answered: answered, need: PRED_MIN, poolN: pool.length };
}
var doneRight = 0, i;
for (i = 0; i < pool.length; i++) {
r = qzRecOf(sid, pool[i].key);
if (!r) continue;
if (r.r === 1) doneRight++;
}
var base = all.total ? doneRight / all.total : 0;
var fmt = examFormatOf(sub), items = [], total = 0, est = 0, j, st, w, acc, t;
if (fmt) {
total = fmt.total || 0;
for (j = 0; j < fmt.items.length; j++) {
t = fmt.items[j];
st = qzTypeStat(sid, t.type);
w = t.score || 0;
if (!w) continue;
acc = st.total ? Math.min(1, st.right / st.total) : base;
items.push({ type: t.type, label: t.label || t.type, score: w, total: st.total, right: st.right,
rate: Math.round(acc * 100), est: w * acc, guess: !st.total });
est += w * acc;
}
} else {
var by = {}, order = [];
for (i = 0; i < pool.length; i++) {
t = pool[i].ex.type;
if (!by[t]) { by[t] = { n: 0, done: 0, right: 0 }; order.push(t); }
by[t].n++;
r = qzRecOf(sid, pool[i].key);
if (r) { by[t].done++; if (r.r === 1) by[t].right++; }
}
total = 100;
var raw = [], used = 0, k2;
for (j = 0; j < order.length; j++) {
raw.push(all.total ? (by[order[j]].n / all.total * 100) : 0);
used += Math.floor(raw[j]);
}
var order2 = [], bonus = {}, rest = 100 - used;
for (j = 0; j < raw.length; j++) order2.push(j);
order2.sort(function (x, y) {
var fx = raw[x] - Math.floor(raw[x]), fy = raw[y] - Math.floor(raw[y]);
if (fy !== fx) return fy - fx;
return x - y;
});
for (j = 0; j < rest && j < order2.length; j++) bonus[order2[j]] = 1;
for (j = 0; j < order.length; j++) {
t = order[j]; var d = by[t];
w = Math.floor(raw[j]) + (bonus[j] ? 1 : 0);
if (!w) continue;
acc = d.n ? Math.min(1, d.right / d.n) : base;
items.push({ type: t, label: t, score: w, total: d.n, right: d.right,
rate: Math.round(acc * 100), est: w * acc, guess: !d.n });
est += w * acc;
}
}
est = Math.round(Math.max(0, Math.min(total, est)));
var worst = null;
for (j = 0; j < items.length; j++) {
var lost = items[j].score - items[j].est;
if (!worst || lost > worst.lost) worst = { label: items[j].label, lost: lost, rate: items[j].rate };
}
return { enough: true, sid: sid, name: sub.name, total: total, est: est, rate: Math.round(est / (total || 100) * 100),
items: items, worst: worst, official: !!fmt, answered: answered, base: Math.round(base * 100),
right: doneRight, doneRate: answered ? Math.round(doneRight / answered * 100) : 0,
poolN: pool.length, cov: pool.length ? Math.round(answered / pool.length * 100) : 0 };
}
function migrateQuizToSnap() {
var old = lsGet(LS_QUIZ, null);
if (!old || typeof old !== "object") return 0;
var q = qzData(), n = 0, sid, k;
for (sid in old) if (has0(old, sid)) {
var om = old[sid] || {};
if (!q[sid]) q[sid] = {};
for (k in om) if (has0(om, k)) {
if (q[sid][k]) continue;
var e = om[k] || {};
q[sid][k] = { r: e.r === 1 ? 1 : 0, n: qzNum(e.n), w: qzNum(e.w), t: normT(e.t) };
n++;
}
}
if (n) commitSnap(nowMs());
return n;
}
function qzKeyOf(it) { return it.k + "#i" + it.i; }
function qzLegacyKeyOf(it, ex) { return it.k + "#" + qzFp(ex && ex.q); }
function qzPoolOf(sid) {
var sub = qzSubject(sid), out = [];
if (!sub) return out;
for (var i = 0; i < QQUIZ.items.length; i++) {
var it = QQUIZ.items[i];
if (it.s !== sid) continue;
var kp = qzKpOf(sub, it.k);
if (!kp || !kp.examples || !kp.examples[it.i]) continue;
out.push({ it: it, kp: kp, ex: kp.examples[it.i], key: qzKeyOf(it) });
}
return out;
}
function qzMigrateAllKeys() {
if (!QZ_READY) return 0;
var q = qzData(), touched = 0, moved = 0;
for (var n = 0; n < DATA.subjects.length; n++) {
var sid = DATA.subjects[n].id, pool = qzPoolOf(sid), legacy = [];
if (!pool.length) continue;
if (!q[sid]) q[sid] = {};
for (var i = 0; i < pool.length; i++) {
var row = pool[i], oldKey = qzLegacyKeyOf(row.it, row.ex);
if (oldKey === row.key || !q[sid][oldKey]) continue;
var oldRec = cloneSnap(q[sid][oldKey]);
q[sid][row.key] = q[sid][row.key] ? pickQuizEntry(q[sid][row.key], oldRec) : oldRec;
legacy.push(oldKey); moved++;
}
for (var j = 0; j < legacy.length; j++) { delete q[sid][legacy[j]]; touched++; }
}
if (touched) { commitSnap(nowMs()); syncMarkDirty(); }
return moved;
}
var QZIDX = null;
var QZITEM = null;
function qzIdxBuild() {
var out = {}, items = {};
if (!QZ_READY) return out;
for (var n = 0; n < QQUIZ.items.length; n++) {
var it = QQUIZ.items[n], sub = qzSubject(it.s);
if (!sub) continue;
var kp = qzKpOf(sub, it.k);
if (!kp || !kp.examples || !kp.examples[it.i]) continue;
if (!out[it.s]) out[it.s] = {};
if (!out[it.s][it.k]) out[it.s][it.k] = {};
out[it.s][it.k][it.i] = qzKeyOf(it);
if (!items[it.s]) items[it.s] = {};
if (!items[it.s][it.k]) items[it.s][it.k] = {};
items[it.s][it.k][it.i] = it;
}
QZITEM = items;
return out;
}
function qzIdx() {
if (QZIDX === null) QZIDX = qzIdxBuild();
return QZIDX;
}
function qzItem(sid, kid, i) {
qzIdx();
var m = QZITEM && QZITEM[sid];
m = m && m[kid];
return (m && m[i]) ? m[i] : null;
}
function qzKeyAt(sid, kid, i) {
var m = qzIdx()[sid];
m = m && m[kid];
return (m && m[i] !== undefined) ? m[i] : "";
}
function qzExRec(sid, kid, i) {
var key = qzKeyAt(sid, kid, i);
return key ? qzRecOf(sid, key) : null;
}
function qzKpStat(sid, kid) {
var m = qzIdx()[sid];
m = m && m[kid];
if (!m) return null;
var total = 0, done = 0, right = 0, cons = 0, i, r;
for (i in m) {
if (!has0(m, i)) continue;
total++;
r = qzRecOf(sid, m[i]);
if (!r) continue;
done++;
if (r.r === 1) right++;
if (qzConsRec(r)) cons++;
}
return { total: total, done: done, right: right, cons: cons, wrong: done - right,
rate: done ? Math.round(right / done * 100) : 0 };
}
function qzWrongCount(sid, kid) {
var m = qzIdx()[sid];
m = m && m[kid];
if (!m) return 0;
var n = 0;
for (var i in m) {
if (!has0(m, i)) continue;
var r = qzRecOf(sid, m[i]);
if (r && typeof r.wa === "string" && normT(r.wt)) n++;
}
return n;
}
function qzExCountText(sid, kid, total) {
var wn = qzWrongCount(sid, kid);
var gn = qzGuessCountKp(sid, kid);
var hn = qzHesCountKp(sid, kid);
return "共 " + total + " 道" + (wn ? " · 错过 " + wn + " 道" : "") +
(gn ? " · 蒙对 " + gn + " 道" : "") + (hn ? " · 慢 " + hn + " 道" : "");
}
var QZ_TIERS = [
{ key: "danger",  label: "危险",   rank: 0, tone: "bad",  hint: "错题多或还有错题没改对" },
{ key: "weak",    label: "薄弱",   rank: 1, tone: "warn", hint: "还有个别错题没改对" },
{ key: "review",  label: "待复核", rank: 2, tone: "mid",  hint: "全部改对，但含蒙对的题" },
{ key: "partial", label: "待巩固", rank: 3, tone: "mid",  hint: "刷过的都改对了，但还没刷完" },
{ key: "none",    label: "未开始", rank: 4, tone: "none", hint: "还没有作答记录" },
{ key: "master",  label: "已掌握", rank: 5, tone: "good", hint: "全部改对且无蒙对" }
];
function qzTierOf(key) {
for (var i = 0; i < QZ_TIERS.length; i++) if (QZ_TIERS[i].key === key) return QZ_TIERS[i];
return QZ_TIERS[5];
}
function qzMasteryOf(sid, kid) {
var idx = qzIdx()[sid], m = idx && idx[kid];
var sub = qzSubject(sid), kp = sub ? qzKpOf(sub, kid) : null;
if (!m || !kp) return null;
var total = 0, done = 0, right = 0, cons = 0, tries = 0, errs = 0, guess = 0, ever = 0, last = 0, i, r;
for (i in m) {
if (!has0(m, i)) continue;
total++;
r = qzRecOf(sid, m[i]);
if (!r) continue;
done++;
if (qzCleared(r)) right++;
else if (qzConsRec(r)) cons++;
tries += qzNum(r.n);
errs += qzNum(r.w);
if (typeof r.wa === "string" && normT(r.wt)) ever++;
if (qzGuessOn(r)) guess++;
if (normT(r.t) > last) last = normT(r.t);
}
var open = done - right;
var rate = done ? Math.round(right / done * 100) : 0;
var cap = Math.ceil(total / 3);
var key;
if (!done) key = "none";
else if (done >= total && open === 0 && guess === 0) key = "master";
else if (done >= total && open === 0) key = "review";
else if (open === 0) key = "partial";
else if (open <= cap && rate >= 50) key = "weak";
else key = "danger";
var healed = Math.max(0, errs - open);
var score = 100 * (total ? right / total : 0) - 10 * open - 3 * healed - 8 * guess;
score = Math.round(Math.max(0, Math.min(100, score)));
var tier = qzTierOf(key);
return {
kid: kid, name: kp.name || kid, section: kp.section || "", lv: kp.level || "",
total: total, done: done, right: right, open: open, cons: cons, tries: tries, errs: errs,
guess: guess, ever: ever, last: last, rate: rate, score: score,
tier: tier
};
}
function qzMasteryList(sid) {
var idx = qzIdx()[sid], out = [];
if (!idx) return out;
for (var kid in idx) {
if (!has0(idx, kid)) continue;
var it = qzMasteryOf(sid, kid);
if (it) out.push(it);
}
out.sort(function (a, b) {
if (a.tier.rank !== b.tier.rank) return a.tier.rank - b.tier.rank;
if (a.score !== b.score) return a.score - b.score;
if (b.open !== a.open) return b.open - a.open;
if (b.errs !== a.errs) return b.errs - a.errs;
if (b.guess !== a.guess) return b.guess - a.guess;
if (a.rate !== b.rate) return a.rate - b.rate;
if (b.last !== a.last) return b.last - a.last;
return String(a.kid) < String(b.kid) ? -1 : 1;
});
return out;
}
function qzMasteryGroups(list) {
var out = [], by = {}, i, g;
for (i = 0; i < QZ_TIERS.length; i++) {
g = { key: QZ_TIERS[i].key, tier: QZ_TIERS[i], items: [], count: 0, avg: 0 };
by[g.key] = g;
out.push(g);
}
for (i = 0; i < list.length; i++) {
if (!by[list[i].tier.key]) continue;
by[list[i].tier.key].items.push(list[i]);
}
var res = [], sum;
for (i = 0; i < out.length; i++) {
g = out[i];
if (!g.items.length) continue;
g.count = g.items.length;
sum = 0;
for (var j = 0; j < g.items.length; j++) sum += g.items[j].score;
g.avg = Math.round(sum / g.items.length);
res.push(g);
}
return res;
}
var evDrawer = byId("evDrawer"), evScrim = byId("evScrim"), evBody = byId("evBody");
var evHint = byId("evHint"), evTitle = byId("evTitle");
var EV_KID = "";
var EV_SID = "";
var EV_LOCK = false;
function qzEvRule(mt) {
var cap = Math.ceil(mt.total / 3), k = mt.tier.key;
if (k === "none") {
return "题库共 " + mt.total + " 道，一道都没做过，所以是「未开始」。";
}
if (k === "master") {
return "题库 " + mt.total + " 道全部做过，没有没改对的错题（错题要连续答对 3 次才算改对），也没有标过「蒙对」——三条都满足才算「已掌握」。";
}
if (k === "review") {
return "题库 " + mt.total + " 道全部做过、错题也都改对了，但其中 " + mt.guess +
" 道标了「蒙对」：算对，但没真懂，所以只到「待复核」，不到「已掌握」。";
}
if (k === "partial") {
return "做过的 " + mt.done + " 道都已改对，但还有 " + (mt.total - mt.done) +
" 道没做；只要还有没做的，最多只能算「待巩固」。";
}
if (k === "weak") {
return "还有 " + mt.open + " 道没改对" + (mt.cons ? "（其中巩固中 " + mt.cons + " 道）" : "") +
"，没超过题库的三分之一（" + cap + " 道），且改对率 " +
mt.rate + "%（≥ 50%），所以是「薄弱」而不是「危险」。";
}
var byOpen = mt.open > cap, byRate = mt.rate < 50;
return "判到「危险」是因为" +
(byOpen ? "没改对的错题 " + mt.open + " 道，超过题库三分之一（" + cap + " 道）" : "") +
(byOpen && byRate ? "，而且" : "") +
(byRate ? "改对率只有 " + mt.rate + "%，低于 50%" : "") + "。";
}
function qzEvScoreText(mt) {
var healed = Math.max(0, mt.errs - mt.open);
var base = 100 * (mt.total ? mt.right / mt.total : 0);
var raw = base - 10 * mt.open - 3 * healed - 8 * mt.guess;
var s = "打底 100 × " + mt.right + "/" + mt.total + " = " + Math.round(base) + " 分" +
"；没改对错题 " + mt.open + " × 10 = " + (10 * mt.open) +
"；已改对的错次 " + healed + " × 3 = " + (3 * healed) +
"；蒙对 " + mt.guess + " × 8 = " + (8 * mt.guess) +
"  →  " + Math.round(raw) + " 分";
if (raw < 0 || raw > 100) s += "（超出 0–100，截断后记 " + mt.score + " 分）";
return s;
}
function qzEvRank(r) {
if (!r.done) return 5;
if (!r.right) return 0;
if (r.cons) return 1;
if (r.guess) return 2;
if (r.hes) return 3;
return 4;
}
function qzEvRows(sid, kid) {
var idx = (qzIdx()[sid] || {})[kid], out = [], i, rec, key, c, whys;
if (!idx) return out;
for (i in idx) {
if (!has0(idx, i)) continue;
key = idx[i];
rec = qzRecOf(sid, key);
whys = [];
for (c = 0; c < WHY_CODES.length; c++) {
if (qzWhyOn(rec, WHY_CODES[c].k)) whys.push(WHY_CODES[c].label);
}
out.push({
i: Number(i), key: key, rec: rec, it: qzItem(sid, kid, Number(i)),
done: !!rec, right: !!(rec && rec.r === 1),
cons: qzConsRec(rec), fix: rec ? qzFixOf(rec) : 0,
guess: qzGuessOn(rec), hes: qzHesOn(rec),
ever: !!rec && qzEverRec(rec),
tries: rec ? qzNum(rec.n) : 0, wrongs: rec ? qzNum(rec.w) : 0,
when: rec ? qzWhen(rec.t) : "", t: rec ? normT(rec.t) : 0, whys: whys
});
}
out.sort(function (a, b) {
var ra = qzEvRank(a), rb = qzEvRank(b);
if (ra !== rb) return ra - rb;
if (b.t !== a.t) return b.t - a.t;
return a.i - b.i;
});
return out;
}
function qzEvRow(r) {
var row = el("div", "evq");
row.setAttribute("data-ev-q", String(r.i));
row.appendChild(txt("span", "evno", String(r.i + 1)));
var main = el("div", "evqmain");
main.appendChild(txt("span", "evqtext" + (r.done ? "" : " mute"),
r.it ? qzClip(qzTexPlain(r.it.q), 46) : "（题库里已经没有这道题）"));
var meta = el("div", "evqmeta");
meta.appendChild(txt("span", "evtag " + (r.done ? (r.cons ? "cons" : (r.right ? "ok" : "warn")) : ""),
r.done ? (r.cons ? "巩固中 " + r.fix + "/" + QZ_FIX_STREAK : (r.right ? "对" : "错")) : "未做"));
if (r.done) {
meta.appendChild(txt("span", "", "作答 " + r.tries + " 次"));
if (r.wrongs) meta.appendChild(txt("span", "", "错 " + r.wrongs + " 次"));
if (r.when) meta.appendChild(txt("span", "", "最后 " + r.when));
if (r.guess) meta.appendChild(txt("span", "evtag warn", "蒙对"));
if (r.hes) meta.appendChild(txt("span", "evtag", "迟疑"));
if (r.ever) meta.appendChild(txt("span", "evtag", "曾错"));
for (var i = 0; i < r.whys.length; i++) meta.appendChild(txt("span", "evtag", "归因·" + r.whys[i]));
} else {
meta.appendChild(txt("span", "", "还没做过"));
}
main.appendChild(meta);
row.appendChild(main);
var b = txt("button", "evqbtn", "重做");
b.type = "button";
b.setAttribute("data-ev-quiz", String(r.i));
b.title = "只重做这一道题（不改考点练习的既有口径）";
b.setAttribute("aria-label", "只重做第 " + (r.i + 1) + " 题");
(function (qi) {
b.addEventListener("click", function () { qzEvOnly(EV_KID, qi); });
})(r.i);
row.appendChild(b);
return row;
}
function qzEvRender(kid) {
if (!evBody) return;
var sid = SID, mt = qzMasteryOf(sid, kid);
EV_KID = kid; EV_SID = sid;
evBody.innerHTML = "";
if (!mt) {
if (evTitle) evTitle.textContent = "判定依据";
if (evHint) evHint.textContent = "没有记录";
evBody.appendChild(txt("p", "repempty", "这个知识点在当前科目里找不到记录。"));
return;
}
if (evTitle) evTitle.textContent = "判定依据";
if (evHint) evHint.textContent = mt.section || "";
var head = el("div", "evhead");
head.appendChild(txt("div", "evkpname", mt.name));
var headRow = el("div", "evheadrow");
headRow.appendChild(txt("span", "qmtier tone-" + mt.tier.tone, mt.tier.label));
headRow.appendChild(txt("span", "evscore" + (mt.done ? "" : " mute"), mt.done ? mt.score + "%" : "未作答"));
headRow.appendChild(txt("span", "evheadmeta",
"共 " + mt.total + " 题 · 已刷 " + mt.done + " · 未做 " + (mt.total - mt.done)));
head.appendChild(headRow);
evBody.appendChild(head);
var s1 = el("div", "evsec");
s1.appendChild(txt("h3", "", "凭什么判成这个等级"));
s1.appendChild(txt("p", "evrule", qzEvRule(mt)));
evBody.appendChild(s1);
var s2 = el("div", "evsec");
s2.appendChild(txt("h3", "", "掌握度怎么算出来的"));
s2.appendChild(txt("p", "evcalc", qzEvScoreText(mt)));
evBody.appendChild(s2);
var list = qzEvRows(sid, kid);
var s3 = el("div", "evsec");
s3.appendChild(txt("h3", "", "逐题证据（" + list.length + " 道）"));
s3.appendChild(txt("p", "evsechint",
"按信息量排序：没改对的错题在前（未改正 → 巩固中），其次蒙对、迟疑、答对，没做的排最后；同一档按时间倒序。数字是题号。"));
var box = el("div", "evlist");
for (var j = 0; j < list.length; j++) box.appendChild(qzEvRow(list[j]));
s3.appendChild(box);
evBody.appendChild(s3);
}
function qzEvOpen(kid) {
if (!evDrawer || !kid) return;
if (!qzMasteryOf(SID, kid)) { qzToast("这里还没有可看的记录"); return; }
qzEvRender(kid);
evScrim.hidden = false;
evDrawer.hidden = false;
EV_LOCK = document.body.classList.contains("drawerOpen");
document.body.classList.add("drawerOpen");
if (byId("evClose")) byId("evClose").focus();
}
function qzEvClose(keepFocus) {
if (!evDrawer || evDrawer.hidden) return;
evDrawer.hidden = true;
if (evScrim) evScrim.hidden = true;
if (!EV_LOCK) syncDrawerLock();
if (!keepFocus && EV_KID) {
var back = document.querySelector('[data-ev="' + EV_KID + '"]');
if (back) back.focus();
}
}
function qzEvOnly(kid, qi) {
if (!QZ_READY) { qzToast("本科目没有题库，不能重做"); return; }
if (!kid) return;
var pool = qzKpPoolMode(SID, kid, "all"), one = [], i;
for (i = 0; i < pool.length; i++) {
if (pool[i].it.i === qi) { one.push(pool[i]); break; }
}
if (!one.length) { qzToast("这道题已经不在题库里了"); return; }
qzEvClose(true);
qzEnter();
qzStartRun(one, "单题重做", kid, "all");
}
function qzEvRefresh() {
if (!evDrawer || evDrawer.hidden || !EV_KID) return;
if (EV_SID !== SID) { qzEvClose(true); return; }
qzEvRender(EV_KID);
}
if (byId("evClose")) byId("evClose").addEventListener("click", function () { qzEvClose(); });
if (evScrim) evScrim.addEventListener("click", function () { qzEvClose(); });
document.addEventListener("keydown", function (e) {
if ((e.key === "Escape" || e.keyCode === 27) && evDrawer && !evDrawer.hidden) {
e.stopImmediatePropagation();
qzEvClose();
}
}, true);
document.addEventListener("keydown", function (e) {
if (evDrawer && !evDrawer.hidden) trapFocusIn(evDrawer, e);
});
var QZ_WEAK_ALL = false;
function qzWeakList(sid) {
var idx = qzIdx()[sid], sub = qzSubject(sid), out = [];
if (!idx || !sub) return out;
for (var kid in idx) {
if (!has0(idx, kid)) continue;
var m = idx[kid], kp = qzKpOf(sub, kid);
if (!kp) continue;
var total = 0, tries = 0, errs = 0, open = 0, cons = 0, fixed = 0, last = 0, i, r;
for (i in m) {
if (!has0(m, i)) continue;
total++;
r = qzRecOf(sid, m[i]);
if (!r) continue;
tries += qzNum(r.n);
errs += qzNum(r.w);
if (qzCleared(r)) fixed++;
else { open++; if (qzConsRec(r)) cons++; }
if (normT(r.t) > last) last = normT(r.t);
}
if (!errs) continue;
out.push({
kid: kid, name: kp.name || kid, section: kp.section || "", level: kp.level || "",
total: total, tries: tries, errs: errs, open: open, cons: cons, fixed: fixed, last: last,
rate: tries ? Math.min(100, Math.round(errs / tries * 100)) : 100
});
}
out.sort(function (a, b) {
if (b.open !== a.open) return b.open - a.open;
if (b.errs !== a.errs) return b.errs - a.errs;
if (b.rate !== a.rate) return b.rate - a.rate;
return b.last - a.last;
});
return out;
}
function qzWeakItem(w, rank) {
var li = el("li", "qwitem");
var b = el("button", "qwrow");
b.type = "button";
b.setAttribute("data-kid", w.kid);
b.title = w.name + "：累计作答 " + w.tries + " 次，错 " + w.errs + " 次（错误率 " + w.rate +
"%）；共 " + w.total + " 题，" + (w.open ? w.open + " 题没改对" + (w.cons ? "（其中巩固中 " + w.cons + " 题）" : "") : "错题已全部改对") +
"。点击只练这一组题目";
b.appendChild(txt("span", "qwrank", String(rank + 1)));
var main = el("span", "qwmain");
main.appendChild(txt("span", "qwname", w.name));
main.appendChild(txt("span", "qwmeta",
(w.section ? w.section + " · " : "") + "共 " + w.total + " 题 · " +
(w.open ? w.open + " 题没改对" + (w.cons ? "（巩固中 " + w.cons + "）" : "") : "已改对")));
b.appendChild(main);
var st = el("span", "qwstat");
st.appendChild(txt("span", "qwerr" + (w.open ? "" : " fixed"), "错 " + w.errs + " 次"));
st.appendChild(txt("span", "qwrate", "错误率 " + w.rate + "%"));
b.appendChild(st);
b.addEventListener("click", function () { qzPracticeKp(w.kid); });
li.appendChild(b);
var jump = txt("button", "qwjump", "卡片");
jump.type = "button";
jump.setAttribute("data-jump", w.kid);
jump.title = "跳到「" + w.name + "」的知识点卡片（会退出刷题模式）";
jump.setAttribute("aria-label", "跳转到知识点卡片：" + w.name);
jump.addEventListener("click", function () { qzJumpCard(w.kid); });
li.appendChild(jump);
var evb = txt("button", "qwjump qwev", "依据");
evb.type = "button";
evb.setAttribute("data-ev", w.kid);
evb.title = "看这个等级是怎么判出来的：判级理由、算式实算、逐题记录与时间";
evb.setAttribute("aria-label", "查看掌握度判定依据：" + w.name);
evb.addEventListener("click", function () { qzEvOpen(w.kid); });
li.appendChild(evb);
return li;
}
function qzJumpCard(kid) {
if (!kid) return;
if (QZ.on) qzExit();
var card = byId("k-" + kid);
if (!card) {
resetFilters();
renderAll();
card = byId("k-" + kid);
}
if (!card) { qzToast("找不到这个知识点的卡片"); return; }
var pnt = card.parentNode;
while (pnt && pnt !== document.body) {
if (pnt.tagName === "DETAILS") pnt.open = true;
pnt = pnt.parentNode;
}
if (window.requestAnimationFrame) {
window.requestAnimationFrame(function () { gotoCard(kid, undefined, { block: "start" }); });
} else {
setTimeout(function () { gotoCard(kid, undefined, { block: "start" }); }, 0);
}
}
var QZ_GUESS_ALL = false;
function qzGuessItem(g) {
var li = el("li", "qgitem");
var b = el("button", "qgrow");
b.type = "button";
b.setAttribute("data-gkey", g.key);
b.title = "只重练这一道：" + g.kp.name + " 第 " + (g.i + 1) + " 题（标记于 " + qzWhen(g.ts) + "）";
var stem = txt("span", "qgstem", "");
stem.innerHTML = safeHtml(g.it.q || g.ex.q || "");
b.appendChild(stem);
b.appendChild(txt("span", "qgmeta",
(g.kp.section ? g.kp.section + " · " : "") + g.kp.name + " · " + g.ex.type + " · 标于 " + qzWhen(g.ts)));
b.addEventListener("click", function () { qzStartRun([g], "重练蒙对的题"); });
li.appendChild(b);
var jump = txt("button", "qwjump", "卡片");
jump.type = "button";
jump.setAttribute("data-gjump", g.kid);
jump.title = "跳到「" + g.kp.name + "」的知识点卡片（会退出刷题模式）";
jump.addEventListener("click", function () { qzJumpCard(g.kid); });
li.appendChild(jump);
var undo = txt("button", "qwjump qgundo", "撤销");
undo.type = "button";
undo.setAttribute("data-gundo", g.key);
undo.title = "取消这道题的「蒙对」标记（记录本身保留）";
undo.addEventListener("click", function () {
qzSetGuess(QZ.sid, g.key, false);
qzRenderSetup();
qzToast("已取消蒙对标记");
});
li.appendChild(undo);
return li;
}
function qzRenderGuess() {
var box = byId("qGuess");
if (!box) return;
if (!QZ_READY) { box.hidden = true; return; }
box.hidden = false;
box.innerHTML = "";
var list = qzGuessList(QZ.sid);
var head = el("div", "qwhead");
head.appendChild(txt("h3", "", "蒙对的题" + (list.length ? "（" + list.length + "）" : "")));
if (list.length) {
var all = txt("button", "qwjump qgall", "全部重练");
all.type = "button";
all.title = "把这 " + list.length + " 道蒙对题按原序重练一遍";
all.addEventListener("click", function () { qzStartRun(list.slice(), "蒙对的题"); });
head.appendChild(all);
}
box.appendChild(head);
if (!list.length) {
box.appendChild(txt("p", "qwhint",
"还没有标记。答对了但心里没底的时候，点答案下方「其实是蒙的」（或按 G）；" +
"知识点卡片里每道答对的例题也有「蒙」按钮。"));
return;
}
box.appendChild(txt("p", "qwhint",
"这些题算你答对，但答案是猜的——正确率不扣分，真实掌握要单独再过一遍。最新的标记排在最前。"));
var ul = el("ul", "qwlist");
var show = QZ_GUESS_ALL ? list.length : Math.min(list.length, 6);
for (var i = 0; i < show; i++) ul.appendChild(qzGuessItem(list[i]));
box.appendChild(ul);
renderMath(ul);
if (list.length > 6) {
var more = txt("button", "qwmore", QZ_GUESS_ALL ? "收起，只看前 6 道" : "展开全部 " + list.length + " 道");
more.type = "button";
more.addEventListener("click", function () {
QZ_GUESS_ALL = !QZ_GUESS_ALL;
qzRenderGuess();
});
box.appendChild(more);
}
}
function qzRenderWeak() {
var box = byId("qWeak");
if (!box) return;
if (!QZ_READY) { box.hidden = true; return; }
box.hidden = false;
box.innerHTML = "";
if (!QZ.sid) QZ.sid = SID;
var list = qzWeakList(QZ.sid), errSum = 0, i;
for (i = 0; i < list.length; i++) errSum += list[i].errs;
var head = el("div", "qwhead");
head.appendChild(txt("h3", "", "薄弱知识点"));
head.appendChild(txt("span", "qwsum", list.length
? list.length + " 个考点 · 累计错 " + errSum + " 次" : "暂无错题"));
box.appendChild(head);
if (!list.length) {
box.appendChild(txt("p", "qwhint",
"还没有答错的记录。刷一组题，答错的题会自动按知识点归类到这里，标出错误次数与错误率。"));
return;
}
box.appendChild(txt("p", "qwhint",
"按「没改对的错题数（未改正 + 巩固中）→ 累计错次 → 错误率」排序；错误率＝累计错次 ÷ 累计作答次数。点一行只练这个知识点的题，右侧「卡片」跳到对应知识点。"));
var ul = el("ul", "qwlist");
var show = QZ_WEAK_ALL ? list.length : Math.min(list.length, 6);
for (i = 0; i < show; i++) ul.appendChild(qzWeakItem(list[i], i));
box.appendChild(ul);
if (list.length > 6) {
var more = txt("button", "qwmore",
QZ_WEAK_ALL ? "收起，只看前 6 个" : "展开全部 " + list.length + " 个");
more.type = "button";
more.addEventListener("click", function () {
QZ_WEAK_ALL = !QZ_WEAK_ALL;
qzRenderWeak();
});
box.appendChild(more);
}
}
function qzPlainList(sid) {
var m = (snap().plain || {})[sid] || {}, sub = qzSubject(sid), out = [], kid, kp;
if (!sub) return out;
for (kid in m) if (has0(m, kid)) {
kp = qzKpOf(sub, kid);
if (!kp) continue;
out.push({
kid: kid, name: kp.name || kid, section: kp.section || "", level: kp.level || "",
n: qzNum(m[kid].n), t: normT(m[kid].t), hasBrief: !!kp.brief
});
}
out.sort(function (a, b) { return b.n - a.n || b.t - a.t; });
return out;
}
function qzPlainItem(p, rank) {
var li = el("li", "qwitem");
var b = el("button", "qwrow");
b.type = "button";
b.setAttribute("data-kid", p.kid);
b.title = p.name + "：点过 " + p.n + " 次「没看懂」" +
(p.t ? "（最近 " + qzWhen(p.t) + "）" : "") + "。点击跳到这张卡片";
b.appendChild(txt("span", "qwrank", String(rank + 1)));
var main = el("span", "qwmain");
main.appendChild(txt("span", "qwname", p.name));
main.appendChild(txt("span", "qwmeta",
(p.section ? p.section + " · " : "") + (p.level ? p.level + " 级 · " : "") +
(p.t ? "最近 " + qzWhen(p.t) : "—")));
b.appendChild(main);
var st = el("span", "qwstat");
st.appendChild(txt("span", "qwerr", "没看懂 " + p.n + " 次"));
st.appendChild(txt("span", "qwrate", p.hasBrief ? "已补白话" : "待补白话"));
b.appendChild(st);
b.addEventListener("click", function () { qzJumpCard(p.kid); });
li.appendChild(b);
return li;
}
function qzRenderPlain() {
var box = byId("qPlain");
if (!box) return;
if (!QZ_READY) { box.hidden = true; return; }
box.hidden = false;
box.innerHTML = "";
if (!QZ.sid) QZ.sid = SID;
var list = qzPlainList(QZ.sid), i, sum = 0;
for (i = 0; i < list.length; i++) sum += list[i].n;
var head = el("div", "qwhead");
head.appendChild(txt("h3", "", "我最卡的点"));
head.appendChild(txt("span", "qwsum", list.length
? list.length + " 个考点 · 累计 " + sum + " 次" : "还没有记录"));
box.appendChild(head);
if (!list.length) {
box.appendChild(txt("p", "qwhint",
"读到不懂的地方，点卡片底部「这段没看懂」就会记在这里。攒够次数先给这些点补白话讲解——" +
"它记的是「内容写得清不清楚」，不是「我会不会」，所以不影响掌握度与进度。"));
return;
}
box.appendChild(txt("p", "qwhint",
"按点过的次数排序。标「已补白话」的已经有一句话定位与术语解释，其余排进下一批。点一行跳到这张卡片。"));
var ul = el("ul", "qwlist");
for (i = 0; i < list.length; i++) ul.appendChild(qzPlainItem(list[i], i));
box.appendChild(ul);
}
var QZ_MAS_OPEN = {};
function qzMasOpen(key, rank, sole) {
if (QZ_MAS_OPEN[key] === undefined) return rank <= 2 || !!sole;
return !!QZ_MAS_OPEN[key];
}
function qzMasItem(it, n) {
var li = el("li", "qwitem");
var b = el("button", "qwrow");
b.type = "button";
b.setAttribute("data-kid", it.kid);
b.setAttribute("data-tier", it.tier.key);
var meta = (it.section ? it.section + " · " : "") + "共 " + it.total + " 题 · 已刷 " + it.done + "/" + it.total;
if (it.done) meta += " · 改对率 " + it.rate + "%";
if (it.open) meta += " · 没改对 " + it.open + " 题" + (it.cons ? "（含巩固中 " + it.cons + "）" : "");
else if (it.ever) meta += " · 错题已全部改对";
if (it.guess) meta += " · 蒙对 " + it.guess + " 题";
var km = (it.done && !it.open) ? qzKpMemOf(QZ.sid, it.kid) : null;
if (km && km.n) {
if (km.due) meta += " · 该复习了（" + km.due + " 道到期）";
else if (km.nextAt) meta += " · 下次复习 " + qzDueWhen(km.nextAt - nowMs());
}
b.title = "掌握度 " + it.score + "%（" + it.tier.label + "）：" + it.tier.hint +
"。该知识点共 " + it.total + " 题，已刷 " + it.done + " 题，改对率 " + it.rate + "%" +
(it.open ? "，还有 " + it.open + " 题没改对" + (it.cons ? "（其中巩固中 " + it.cons + " 道）" : "") : "") +
(it.ever ? "，累计答错 " + it.errs + " 次" : "") +
(it.guess ? "，其中 " + it.guess + " 题标了蒙对" : "") + "。点击只练这一组";
b.appendChild(txt("span", "qwrank", String((n || 0) + 1)));
var main = el("span", "qwmain");
main.appendChild(txt("span", "qwname", it.name));
main.appendChild(txt("span", "qwmeta", meta));
b.appendChild(main);
var st = el("span", "qwstat");
st.appendChild(txt("span", "qmscore tone-" + it.tier.tone, it.done ? it.score + "%" : "—"));
st.appendChild(txt("span", "qwrate", it.done ? "掌握度" : "未作答"));
b.appendChild(st);
b.addEventListener("click", function () { qzPracticeKp(it.kid); });
li.appendChild(b);
var jump = txt("button", "qwjump", "卡片");
jump.type = "button";
jump.setAttribute("data-jump", it.kid);
jump.title = "跳到「" + it.name + "」的知识点卡片（会退出刷题模式）";
jump.setAttribute("aria-label", "跳转到知识点卡片：" + it.name);
jump.addEventListener("click", function () { qzJumpCard(it.kid); });
li.appendChild(jump);
var evb = txt("button", "qwjump qwev", "依据");
evb.type = "button";
evb.setAttribute("data-ev", it.kid);
evb.title = "看这个等级是怎么判出来的：判级理由、算式实算、逐题记录与时间";
evb.setAttribute("aria-label", "查看掌握度判定依据：" + it.name);
evb.addEventListener("click", function () { qzEvOpen(it.kid); });
li.appendChild(evb);
return li;
}
function qzRenderCalib() {
var box = byId("qCalib");
if (!box) return;
if (!QZ_READY) { box.hidden = true; return; }
box.hidden = false;
box.innerHTML = "";
var list = qzCalibOf(QZ.sid);
var av = qzCalibAvg(list, 5);
var head = el("div", "qwhead");
head.appendChild(txt("h3", "", "元认知校准"));
head.appendChild(txt("span", "qwsum", (list.length && av)
? "近 " + av.cnt + " 次平均偏差 " + qzCalibDevText(av.avg) + "（" + av.tone + "）"
: "还没有记录"));
box.appendChild(head);
box.appendChild(txt("p", "qwhint",
"开始前先估一下这组能对多少，刷完把「你以为的」和「实际的」摆在一起。只做参考，不改变任何判分与掌握度。"));
var row = el("div", "qest");
for (var i = 0; i < QZ_EST.length; i++) {
(function (o) {
var b = el("button", "qestbtn");
b.type = "button";
b.setAttribute("data-est", String(o.e));
b.setAttribute("aria-pressed", QZ.est === o.e ? "true" : "false");
b.textContent = o.label;
b.title = "这一组我预计能答对 " + o.label;
b.addEventListener("click", function () {
QZ.est = (QZ.est === o.e) ? -1 : o.e;
qzRenderCalib();
});
row.appendChild(b);
})(QZ_EST[i]);
}
box.appendChild(row);
if (list.length) {
var parts = [], from = Math.max(0, list.length - 5);
for (i = from; i < list.length; i++) parts.push(qzCalibDevText(qzCalibDev(list[i])));
box.appendChild(txt("p", "qkpsum",
"最近 " + parts.length + " 次校准：" + parts.join(" / ") + "（＋ 为高估、− 为低估，合计 " + list.length + " 次）"));
}
}
function qzRenderPred() {
var box = byId("qPred");
if (!box) return;
if (!QZ_READY) { box.hidden = true; return; }
var p = qzPredictScore(QZ.sid);
if (!p) { box.hidden = true; return; }
box.hidden = false;
box.innerHTML = "";
var head = el("div", "qwhead");
head.appendChild(txt("h3", "", "期末估算"));
head.appendChild(txt("span", "qwsum", p.enough
? "约 " + p.est + " / " + p.total + " 分 · 已做 " + p.answered + " 题"
: "已做 " + p.answered + " / " + p.need + " 题"));
box.appendChild(head);
if (!p.enough) {
box.appendChild(txt("p", "qwhint", "作答满 " + p.need + " 道后再给估算——样本太少，估出来只会误导自己。"));
return;
}
box.appendChild(txt("div", "qpredbig", p.est + " 分"));
var tb = el("div", "qpredtb");
for (var i = 0; i < p.items.length; i++) {
var it = p.items[i];
var row = el("div", "qpredrow");
var lab = txt("span", "", it.label);
lab.appendChild(txt("em", "", it.guess ? "（本题型还没做过，按整体正确率 " + p.base + "% 计）"
: "（" + it.right + "/" + it.total + " 题，正确率 " + it.rate + "%）"));
row.appendChild(lab);
row.appendChild(txt("b", "", Math.round(it.est) + " 分"));
row.appendChild(txt("i", "", "/ " + it.score));
tb.appendChild(row);
}
box.appendChild(tb);
var hint = p.official
? "题型与分值取自科目数据（如化学＝期末：判断 10 ＋ 选择 30 ＋ 简答 20 ＋ 计算 40；军理：单选 60 ＋ 多选 30 ＋ 判断 10）。"
: "该科目没有官方题型分值，这里按题量占比摊到 100 分，只作横向参考。";
if (p.worst && p.worst.lost >= 5) {
hint += " 目前丢分主要在「" + p.worst.label + "」，正确率 " + p.worst.rate + "%。";
}
box.appendChild(txt("p", "qwhint", hint));
box.appendChild(txt("p", "qkpsum",
"按「该题型已答对数 ÷ 该题型题量 × 分值」推算：没做过的题按拿不到分算，所以刷得越全这个数才越接近真实水平。"));
box.appendChild(txt("p", "qkpsum",
"全库口径 " + p.base + "% ＝ 答对 " + p.right + " 题 ÷ 全库 " + p.poolN + " 题（没做过的按未得分算）；"
+ "只算做过的 " + p.answered + " 题，正确率是 " + p.doneRate + "%（刷题统计条用的就是这个口径）。两者分母不同，只作横向参考，不与上面的分数相加。"));
box.appendChild(txt("p", "qkpsum",
"全库 " + p.poolN + " 题里已做 " + p.answered + " 题（" + p.cov + "%）" +
(p.cov < 60 ? "——覆盖不到六成，这个分数只说明方向，别当成预测。" : "——覆盖面够了，可以当参考。")));
}
function qzRenderMastery() {
var box = byId("qMastery");
if (!box) return;
if (!QZ_READY) { box.hidden = true; return; }
box.hidden = false;
box.innerHTML = "";
if (!QZ.sid) QZ.sid = SID;
var list = qzMasteryList(QZ.sid), groups = qzMasteryGroups(list);
var mastered = 0, sum = 0, i;
for (i = 0; i < list.length; i++) {
sum += list[i].score;
if (list[i].tier.key === "master") mastered++;
}
var avg = list.length ? Math.round(sum / list.length) : 0;
var head = el("div", "qwhead");
head.appendChild(txt("h3", "", "掌握程度"));
head.appendChild(txt("span", "qwsum", list.length
? "已掌握 " + mastered + "/" + list.length + " 个考点 · 平均 " + avg + "%"
: "暂无考点"));
box.appendChild(head);
if (!list.length) {
box.appendChild(txt("p", "qwhint", "这个科目还没有可练习的题库。"));
return;
}
box.appendChild(txt("p", "qwhint",
"按刷题记录自动判定：全部改对且无蒙对＝已掌握；有没改对的错题按数量分「薄弱」「危险」；全改对但含蒙对单列「待复核」。错题要连续答对 3 次才算改对（中间错一次清零）。按等级分组，组内掌握度低的排前面。"));
for (i = 0; i < groups.length; i++) {
var g = groups[i], open = qzMasOpen(g.key, g.tier.rank, groups.length === 1);
var wrap = el("div", "qmgrp");
var h = txt("button", "qmhead", "");
h.type = "button";
h.setAttribute("aria-expanded", open ? "true" : "false");
h.title = g.tier.hint + "；点一下" + (open ? "收起" : "展开");
h.appendChild(txt("span", "qmtier tone-" + g.tier.tone, g.tier.label));
h.appendChild(txt("span", "qmcnt", g.count + " 个"));
h.appendChild(txt("span", "qmhint", g.tier.hint));
h.appendChild(txt("span", "qmavg", "平均 " + g.avg + "%"));
h.appendChild(txt("span", "qmcaret", open ? "收起" : "展开"));
(function (key, rank, sole) {
h.addEventListener("click", function () {
QZ_MAS_OPEN[key] = !qzMasOpen(key, rank, sole);
qzRenderMastery();
});
})(g.key, g.tier.rank, groups.length === 1);
wrap.appendChild(h);
if (open) {
var ul = el("ul", "qwlist");
for (var j = 0; j < g.items.length; j++) ul.appendChild(qzMasItem(g.items[j], j));
wrap.appendChild(ul);
}
box.appendChild(wrap);
}
}
function qzRateBadge(k) {
if (!QZ_READY) return null;
var st = qzKpStat(SID, k.id);
if (!st || !st.total) return null;
var b = el("button", "badge qz");
b.type = "button";
b.setAttribute("data-qzrate", k.id);
b.addEventListener("click", function (ev) {
ev.preventDefault();
ev.stopPropagation();
qzPracticeKp(k.id);
});
qzPaintRate(b, k.id);
return b;
}
function qzStateText(mt) {
var k = mt.tier.key;
if (k === "master") return "已掌握";
if (k === "none") return "未开始";
if (k === "review") return "待复核 · 蒙 " + mt.guess;
if (k === "partial") return "学习中 · " + mt.done + "/" + mt.total;
if (k === "weak") return "薄弱 · " + mt.rate + "%";
return "未掌握 · " + mt.rate + "%";
}
function qzPaintRate(node, kid) {
if (!node) return;
var mt = qzMasteryOf(SID, kid);
if (!mt || !mt.total) { node.hidden = true; return; }
node.hidden = false;
node.className = "badge qz t-" + mt.tier.key;
node.setAttribute("data-tier", mt.tier.key);
node.textContent = qzStateText(mt);
node.title = "掌握等级：" + mt.tier.label + "（掌握度 " + mt.score + "%）——" + mt.tier.hint +
"。共 " + mt.total + " 道题，已刷 " + mt.done + " 道：已改对 " + mt.right + "、没改对 " + mt.open +
(mt.cons ? "（其中巩固中 " + mt.cons + "）" : "") +
(mt.done ? "；改对率 " + mt.rate + "%（错题要连续答对 " + QZ_FIX_STREAK + " 次才算改对）" : "") +
(mt.ever ? "；累计答错 " + mt.errs + " 次" : "") +
(mt.guess ? "；其中 " + mt.guess + " 道标了「蒙对」——算对但没真懂" : "") +
"；点一下只刷这个知识点（想看这个等级的证据：刷题 → 掌握程度 → 该行的「依据」）";
node.setAttribute("aria-label", "掌握状态：" + mt.tier.label + "，已刷 " + mt.done + " / " +
mt.total + " 道，点击开始刷题");
qzPaintConflict(kid, mt);
}
function qzPaintConflict(kid, mt) {
var card = byId("k-" + kid);
if (!card || !mt) return;
var mw = card.querySelector(".mwrap");
if (!mw) return;
mw.hidden = isMastered(kid);
if (isDone(kid) && mt.tier.key !== "master") {
mw.setAttribute("data-conflict", "1");
mw.title = "你手动勾了「已掌握」，但刷题记录判定为「" + mt.tier.label +
"」；勾选只是手动标记，卡片右上角的徽标按刷题结果自动更新";
} else {
mw.removeAttribute("data-conflict");
mw.removeAttribute("title");
}
}
function qzWhen(ms) {
var t = normT(ms);
if (!t) return "";
var d = new Date(t), p = function (n) { return (n < 10 ? "0" : "") + n; };
return p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
}
function qzClip(s, n) {
var t = qzPlain(s);
return t.length > n ? (t.slice(0, n) + "…") : t;
}
var TEX_SYM = [
["\\Delta", "Δ"], ["\\delta", "δ"], ["\\alpha", "α"], ["\\beta", "β"],
["\\gamma", "γ"], ["\\mu", "μ"], ["\\rho", "ρ"], ["\\theta", "θ"],
["\\lambda", "λ"], ["\\sigma", "σ"], ["\\omega", "ω"],
["\\Sigma", "Σ"], ["\\Omega", "Ω"], ["\\pi", "π"],
["\\ominus", "°"], ["\\circ", "°"], ["\\degree", "°"],
["\\pm", "±"], ["\\to", "→"], ["\\rightarrow", "→"],
["\\partial", "∂"], ["\\sum", "Σ"], ["\\int", "∫"], ["\\equiv", "≡"]
];
function qzTexPlain(s) {
var t = String(s == null ? "" : s), i;
for (i = 0; i < TEX_SYM.length; i++) t = t.split(TEX_SYM[i][0]).join(TEX_SYM[i][1]);
return qzPlain(t);
}
function qzWrongKind(r, it) {
var wm = r && r.wm, wa = (r && typeof r.wa === "string") ? r.wa : "";
if (wm === "self" || wm === "fill" || wm === "opt") return (wm === "opt" && !wa) ? "self" : wm;
if (!wa) return "self";
return (it && it.o && it.o.length) ? "opt" : "fill";
}
function qzWrongLabel(r, it) {
var kind = qzWrongKind(r, it), fixed = r && r.r === 1;
if (kind === "self") return fixed ? "曾自评：" : "上次自评：";
if (kind === "fill") return fixed ? "曾填：" : "上次填：";
return fixed ? "曾答错：" : "上次答错：";
}
function qzOptLabel(o) {
var raw = String(o == null ? "" : o);
return qzClip(/[\\^_{}]/.test(raw) ? qzTexPlain(raw) : raw, 18);
}
function qzWrongBody(r, it, disp, ansdisp) {
var kind = qzWrongKind(r, it), wa = (r && typeof r.wa === "string") ? r.wa : "";
if (kind === "self") return "没做对";
if (kind === "fill") {
var f = qzClip(wa, 24) || "（空）";
if (it && it.e !== undefined && String(it.e)) f += "　参考答案 " + qzClip(qzPlain(it.e), 24);
return f;
}
var pick = String(wa).toUpperCase(), picks = [], k, ai;
for (k = 0; k < pick.length; k++) {
ai = QMARKS.indexOf(pick.charAt(k));
if (ai >= 0 && it && it.o && it.o[ai] !== undefined && picks.indexOf(ai) < 0) picks.push(ai);
}
var out;
var dsp = String(disp || ""), adsp = String(ansdisp || "");
if (picks.length > 1) {
out = dsp || qzMarksOf(picks);
} else if (picks.length === 1) {
var lbl1 = qzOptLabel(it.o[picks[0]]);
out = (dsp && dsp.indexOf("、") < 0 ? dsp : qzWaOf(picks)) + (lbl1 ? ". " + lbl1 : "");
} else {
out = qzClip(wa, 24);
}
var ansArr = [];
if (it && it.o) {
if (it.ma && it.ma.length) ansArr = it.ma.slice();
else if (it.a >= 0 && it.o[it.a] !== undefined) ansArr = [it.a];
}
if (ansArr.length > 1) {
out += "　应选 " + (adsp || qzMarksOf(ansArr));
} else if (ansArr.length === 1) {
var rl1 = qzOptLabel(it.o[ansArr[0]]);
out += "　应选 " + (adsp || QMARKS.charAt(ansArr[0])) + (rl1 ? ". " + rl1 : "");
}
return out;
}
function qzWrongText(r, it) {
if (!r || !normT(r.wt)) return "";
var tail = "";
if (r.r === 1) tail = qzOpenRec(r) ? "（巩固中 " + qzFixOf(r) + "/" + QZ_FIX_STREAK + "）" : "（已改正）";
return qzWrongLabel(r, it) + qzWrongBody(r, it) + "　·　" + qzWhen(r.wt) + tail;
}
function qzPaintEx(host, kid, i) {
var tag = host.querySelector(".exdone");
var line = host.querySelector(".exwrong");
var gb = host.querySelector(".exgzbtn");
var r = qzExRec(SID, kid, i);
if (!tag) return;
if (!r) {
tag.hidden = true;
if (line) line.hidden = true;
if (gb) gb.hidden = true;
return;
}
var ok = r.r === 1;
var cons = qzConsRec(r), clr = qzCleared(r) && qzEverRec(r);
tag.hidden = false;
tag.className = "exdone " + (ok ? "ok" : "no");
tag.textContent = ok ? "刷过 · 对" : "刷过 · 错";
tag.title = "刷题记录：做过 " + (r.n || 1) + " 次，错 " + (r.w || 0) + " 次，最近一次" +
(ok ? "答对" : "答错") +
(cons ? "，连续答对 " + qzFixOf(r) + "/" + QZ_FIX_STREAK + " 次（连对 " + QZ_FIX_STREAK + " 次才算出错题本）" :
(clr ? "，已改对（连对 " + QZ_FIX_STREAK + " 次）" : "")) + " · " + fmtTime(r.t);
if (gb) {
var gon = qzGuessOn(r);
gb.hidden = !(ok || gon);
gb.setAttribute("aria-pressed", gon ? "true" : "false");
var gtxt = gb.querySelector(".exgztext");
if (gtxt) gtxt.textContent = gon ? "已标" : "标一下";
gb.title = gon
? "这题已标为「蒙对」：答案是猜的，点一下取消标记"
: "这题答对了，但其实是凭感觉猜的？点一下标为「蒙对」，之后可单独重练（快捷键 G）";
}
if (!line) return;
var wt = qzWrongText(r, qzItem(SID, kid, i));
if (!wt) { line.hidden = true; return; }
line.hidden = false;
line.className = "exwrong" + (clr ? " fixed" : (cons ? " cons" : ""));
line.textContent = wt;
line.title = clr ? "这条错答已经被你改正，留作回顾"
: (cons ? "最近一次答对了，但还没连对 " + QZ_FIX_STREAK + " 次（" + qzFixOf(r) + "/" + QZ_FIX_STREAK +
"），仍在错题本里" : "这道题最近一次答错的内容");
}
function qzRefreshKp(kid) {
var card = byId("k-" + kid);
if (!card) return;
qzPaintRate(card.querySelector("[data-qzrate]"), kid);
var ec = card.querySelector(".excount");
if (ec) ec.textContent = qzExCountText(SID, kid, card.querySelectorAll(".ex[data-exi]").length);
var exs = card.querySelectorAll(".ex[data-exi]");
for (var i = 0; i < exs.length; i++) {
qzPaintEx(exs[i], kid, parseInt(exs[i].getAttribute("data-exi"), 10));
}
qzSyncProgress();
}
function qzSyncProgress() {
if (QZ.on) return;
renderProgress();
}
function qzRefreshMarks() {
var box = byId("groups");
if (!box || !box.querySelectorAll) return;
var cards = box.querySelectorAll(".card");
for (var c = 0; c < cards.length; c++) {
var kid = String(cards[c].id || "").replace(/^k-/, "");
if (!kid) continue;
qzPaintRate(cards[c].querySelector("[data-qzrate]"), kid);
var exs = cards[c].querySelectorAll(".ex[data-exi]");
for (var e = 0; e < exs.length; e++) {
qzPaintEx(exs[e], kid, parseInt(exs[e].getAttribute("data-exi"), 10));
}
kpPaintBar(cards[c].querySelector(".qzbar[data-kp]"), kid);
}
qzSyncProgress();
}
function qzPoolOfKp(sid, kid) {
var pool = qzPoolOf(sid), out = [];
for (var i = 0; i < pool.length; i++) if (pool[i].kp.id === kid) out.push(pool[i]);
return out;
}
function qzKpPoolMode(sid, kid, mode) {
var all = qzPoolOfKp(sid, kid), out = [];
if (mode !== "wrong" && mode !== "ever") return all;
for (var i = 0; i < all.length; i++) {
var rec = qzRecOf(sid, all[i].key);
if (!rec) continue;
if (mode === "wrong") { if (!qzOpenRec(rec)) continue; }
else if (!qzEverRec(rec)) continue;
out.push(all[i]);
}
return out;
}
function qzPracticeKp(kid, mode, keepOrder) {
if (!QZ_READY) return;
var m = (mode === "wrong" || mode === "ever") ? mode : "all";
var only = qzKpPoolMode(SID, kid, m), oi;
if (m === "wrong" || m === "ever") {
only.sort(function (a, b) {
var ra = qzRecOf(SID, a.key) || {}, rb = qzRecOf(SID, b.key) || {};
var fa = qzFixRank(ra), fb = qzFixRank(rb);
if (fa !== fb) return fa - fb;
var wa = qzWhyRank(ra), wb = qzWhyRank(rb);
if (wa !== wb) return wb - wa;
return qzNum(rb.wt || rb.t) - qzNum(ra.wt || ra.t);
});
}
if (keepOrder) for (oi = 0; oi < only.length; oi++) only[oi].nsh = true;
if (!only.length) {
qzToast(m === "wrong" ? "这个考点没有还没改对的错题"
: m === "ever" ? "这个考点还没有答错过的题" : "该知识点暂无可用题目");
return;
}
qzEnter();
qzStartRun(only, m === "wrong" ? "考点错题" : (m === "ever" ? "考点曾错过" : "考点练习"), kid, m);
}
function qzWhyPoolOf(sid, code) {
var pool = qzPoolOf(sid), out = [], i, rec;
if (!qzWhyCode(code)) return out;
for (i = 0; i < pool.length; i++) {
rec = qzRecOf(sid, pool[i].key);
if (!rec || !qzOpenRec(rec)) continue;
if (!qzWhyOn(rec, code)) continue;
out.push(pool[i]);
}
out.sort(function (a, b) {
var ra = qzRecOf(sid, a.key) || {}, rb = qzRecOf(sid, b.key) || {};
return qzNum(rb.wt || rb.t) - qzNum(ra.wt || ra.t);
});
return out;
}
function qzWhyDrill(sid, code) {
if (!QZ_READY) return;
var cd = qzWhyCode(code);
if (!cd) return;
var out = qzWhyPoolOf(sid, code), all = out.length, i;
if (!all) { qzToast("这一类错因没有还没改对的题了"); return; }
if (out.length > TD_WHY_MAX) out = out.slice(0, TD_WHY_MAX);
for (i = 0; i < out.length; i++) out[i].nsh = true;
qzEnter();
qzStartRun(out, "错因 · " + cd.label, "", "");
if (all > out.length) {
qzToast("「" + cd.label + "」还没改对的有 " + all + " 道，这一组先刷最近错的 " + out.length + " 道", 3200);
}
}
var qzBtn = byId("quizBtn");
var qzView = byId("quizView");
var qzStart = byId("qStart");
var qzCard = byId("qCard");
var qzSum = byId("qSum");
function qzShow(which) {
QZ.state = which;
qzStart.hidden = which !== "setup";
qzCard.hidden = which !== "run";
qzSum.hidden = which !== "sum";
if (byId("qSelfBox") && which !== "sum") byId("qSelfBox").hidden = true;
byId("qQuit").textContent = which === "run" ? "结束练习" : "退出";
}
function qzEnter() {
if (SPLIT && !SPLIT_QUIZ_FULL) { needQuizFull(function (ok) { if (ok) qzEnter(); }); return; }
QZ.on = true;
if (typeof fExit === "function") fExit();
if (QZ.sid !== SID) QZ.est = -1;
QZ.sid = SID;
QZ.pool = qzPoolOf(SID);
if (typeof kpGoHide === "function") kpGoHide();
lnSuspend();
document.body.className = document.body.className.replace(/\s*mode-quiz/g, "") + " mode-quiz";
qzView.hidden = false;
qzBtn.textContent = "卡片";
qzBtn.setAttribute("aria-pressed", "true");
closeMore();
closeNav(true);
closeFav(true);
if (typeof closeEver === "function") closeEver(true);
closeOverview();
if (dataDrawer && !dataDrawer.hidden) dataShut(true);
qzHideToast();
qzRenderSetup();
qzShow("setup");
}
function qzExit() {
if (qzSimOn()) { qzSimStop(); QZ.sim.on = false; QZ.sim.done = false; QZ.sim.picks = {}; QZ.sim.mark = {}; qzPaintSim(); qzPaintSimMark(); }
QZ.on = false;
document.body.className = document.body.className.replace(/\s*mode-quiz/g, "");
qzView.hidden = true;
qzBtn.textContent = "刷题";
qzBtn.setAttribute("aria-pressed", "false");
QZ.state = "setup";
qzRefreshMarks();
if (typeof refreshInlineProg === "function") refreshInlineProg();
if (typeof qzRefreshEver === "function") qzRefreshEver();
if (QZ.dirty) { QZ.dirty = false; syncMarkDirty(); }
if (LN.suspended) { LN.suspended = false; lnResume(); }
}
function qzRenderSetup() {
if (!QZ_READY) return;
qzPaintShuf();
qzPaintSim();
if (!QZ.pool.length) QZ.pool = qzPoolOf(QZ.sid);
var pool = QZ.pool;
var sub = qzSubject(QZ.sid);
var secs = [], types = [];
for (var i = 0; i < pool.length; i++) {
if (secs.indexOf(pool[i].kp.section) < 0) secs.push(pool[i].kp.section);
var t = examKeyOf(sub, pool[i]);
if (types.indexOf(t) < 0) types.push(t);
}
secs.sort(function (a, b) {
var x = String(a).replace(/[^\d.]/g, "").split("."), y = String(b).replace(/[^\d.]/g, "").split(".");
var xa = parseInt(x[0], 10) || 0, xb = parseInt(x[1], 10) || 0;
var ya = parseInt(y[0], 10) || 0, yb = parseInt(y[1], 10) || 0;
return xa - ya || xb - yb;
});
if (QZ.cfg.sec !== "全部" && secs.indexOf(QZ.cfg.sec) < 0) QZ.cfg.sec = "全部";
if (QZ.cfg.type !== "全部" && types.indexOf(QZ.cfg.type) < 0) QZ.cfg.type = "全部";
var secSel = byId("qSecSel");
secSel.innerHTML = "";
secSel.appendChild(qzOption("全部", "全部章节（" + pool.length + " 题）"));
for (i = 0; i < secs.length; i++) {
var n = 0;
for (var j = 0; j < pool.length; j++) if (pool[j].kp.section === secs[i]) n++;
secSel.appendChild(qzOption(secs[i], secs[i] + "（" + n + " 题）"));
}
secSel.value = QZ.cfg.sec;
var fmt = examFormatOf(sub);
var typeSel = byId("qTypeSel");
typeSel.innerHTML = "";
typeSel.appendChild(qzOption("全部", "全部题型"));
for (i = 0; i < types.length; i++) {
n = 0;
for (j = 0; j < pool.length; j++) if (examTypeHit(sub, pool[j], types[i])) n++;
var tag = "";
if (fmt) {
var exScore = examScoreOf(sub, types[i]);
tag = exScore ? " · " + exScore + " 分" : " · 非考试题型";
}
typeSel.appendChild(qzOption(types[i], types[i] + "（" + n + " 题" + tag + "）"));
}
typeSel.value = QZ.cfg.type;
var lySel = byId("qLySel");
if (lySel) {
var lcnt = { 1: 0, 2: 0, 3: 0 }, lo;
for (i = 0; i < pool.length; i++) lcnt[qzLyOf(pool[i].it)]++;
if (qzNum(QZ.cfg.ly) && !lcnt[qzNum(QZ.cfg.ly)]) QZ.cfg.ly = 0;
for (lo = 0; lo < lySel.options.length; lo++) {
var ov = lySel.options[lo].value;
lySel.options[lo].textContent = (ov === "0" ? "不限（三层都出）" : LY_NAME[Number(ov)] + "层") +
"（" + (ov === "0" ? pool.length : lcnt[Number(ov)]) + " 题）";
}
lySel.value = String(qzNum(QZ.cfg.ly));
}
var orderSel = byId("qOrderSel");
if (QZ.cfg.touchedSid !== SID) QZ.cfg.order = qzDefaultOrderOf(SID);
var examOpt = orderSel.querySelector('option[value="exam"]');
if (fmt) {
if (!examOpt) {
var seqLabel = [];
for (i = 0; i < fmt.items.length; i++) seqLabel.push(fmt.items[i].label || fmt.items[i].type);
orderSel.appendChild(qzOption("exam", "按考试题型（" + seqLabel.join(" → ") + "）"));
}
} else if (examOpt) {
orderSel.removeChild(examOpt);
if (QZ.cfg.order === "exam") QZ.cfg.order = "seq";
}
orderSel.value = QZ.cfg.order;
qzRenderStat();
qzRenderCalib();
qzRenderPred();
qzRenderWhy();
qzRenderReflect();
qzRenderMastery();
qzRenderGuess();
qzRenderWeak();
qzRenderPlain();
qzPaintPaper();
qzPaintReal();
}
function qzPaintReal() {
var row = byId("reRow"), b = byId("reBtn"), h = byId("reHint");
if (!row) return;
var ps = rePapers(), n = 0, i;
for (i = 0; i < ps.length; i++) n += reCount(ps[i]);
if (!ps.length) { row.hidden = true; return; }
row.hidden = false;
if (b) b.textContent = "全部试卷（" + n + " 题）";
if (h) h.textContent = "往年真题原卷 · 对答案自测；只作参考（范围以课件为准），不写记录、不进掌握度";
}
var RE_DATA = null, RE_CUR = "", RE_LOCK = false;
function reLoad() {
if (RE_DATA) return RE_DATA;
var node = byId("exam-data"), obj = null;
if (node) { try { obj = JSON.parse(node.textContent || "{}"); } catch (e) { obj = null; } }
RE_DATA = (obj && obj.papers && obj.papers.length) ? obj : { v: 1, papers: [] };
return RE_DATA;
}
function rePapers() {
var d = reLoad(), out = [], i, p;
for (i = 0; i < d.papers.length; i++) {
p = d.papers[i];
if (!p || !p.sections || !p.sections.length) continue;
if (p.sid && p.sid !== SID) continue;
out.push(p);
}
return out;
}
function reCount(p) {
var n = 0, i;
for (i = 0; i < (p.sections || []).length; i++) n += (p.sections[i].items || []).length;
return n;
}
function reFind(id) {
var ps = rePapers(), i;
for (i = 0; i < ps.length; i++) if (ps[i].id === id) return ps[i];
return null;
}
function reOpen() {
if (SPLIT && !splitHas("exam")) { needFeature("exam", "正在加载试卷…", function (ok) { if (ok) reOpen(); }); return; }
var ps = rePapers();
if (!ps.length) { qzToast("这套软件里还没有真题卷", 2600); return; }
if (!RE_CUR || !reFind(RE_CUR)) RE_CUR = ps[0].id;
var d = byId("reDrawer"), s = byId("reScrim");
if (!d) return;
RE_LOCK = document.body.classList.contains("drawerOpen");
reRender();
if (s) s.hidden = false;
d.hidden = false;
document.body.classList.add("drawerOpen");
if (byId("reClose")) byId("reClose").focus();
}
function reClose() {
var d = byId("reDrawer"), s = byId("reScrim");
if (!d || d.hidden) return;
d.hidden = true;
if (s) s.hidden = true;
if (!RE_LOCK) syncDrawerLock();
}
function reRender() {
var box = byId("reBody"), title = byId("reTitle"), hint = byId("reHintD");
if (!box) return;
var ps = rePapers();
var p = reFind(RE_CUR) || ps[0];
if (!p) { box.innerHTML = ""; byId("reDrawer").hidden = true; return; }
RE_CUR = p.id;
var total = reCount(p), i, j, sec, it, no = 0;
box.innerHTML = "";
if (title) title.textContent = "试卷 · 真题与练习";
if (hint) hint.textContent = total + " 题" + (p.date ? " · " + p.date : "");
if (ps.length > 1) {
var chips = el("div", "qfilters");
for (i = 0; i < ps.length; i++) {
(function (pp) {
var c = txt("button", "chip" + (pp.id === RE_CUR ? " on" : ""), pp.name);
c.type = "button";
c.setAttribute("data-re", pp.id);
c.addEventListener("click", function () { RE_CUR = pp.id; reRender(); });
chips.appendChild(c);
})(ps[i]);
}
box.appendChild(chips);
}
var head = el("div", "rehead");
head.appendChild(txt("h3", "", p.name || "真题卷"));
head.appendChild(txt("span", "resub",
(p.source || "") + (p.date ? " · " + p.date : "") + " · 共 " + total + " 题"));
box.appendChild(head);
if (p.scopeNote) box.appendChild(txt("p", "renote", p.scopeNote));
for (i = 0; i < p.sections.length; i++) {
sec = p.sections[i];
var sw = el("div", "resec");
var h4 = el("h4", "");
h4.appendChild(txt("span", "", sec.label || ""));
var sc = [];
if (sec.per) sc.push(sec.per);
if (sec.score) sc.push("共 " + sec.score + " 分");
sc.push((sec.items || []).length + " 题");
h4.appendChild(txt("span", "rescore", sc.join(" · ")));
sw.appendChild(h4);
for (j = 0; j < (sec.items || []).length; j++) {
it = sec.items[j];
no++;
sw.appendChild(reItem(it, no));
}
box.appendChild(sw);
}
var foot = txt("p", "renote",
"真题只作参考：不计入掌握度、不进「全真卷」的抽题池，范围以课件为准（超出范围的题已标「超范围」，不必花时间）。");
box.appendChild(foot);
if (typeof renderMath === "function") renderMath(box);
}
function reItem(it, no) {
var row = el("div", "req");
var top = el("div", "reqtop");
top.appendChild(txt("span", "reno", no + "."));
var stem = el("span", "restem");
stem.innerHTML = codeAwareHtml(String(it.q == null ? "" : it.q));
top.appendChild(stem);
var tag;
if (it.out) tag = "超范围";
else if (it.t === "opt") tag = "选择" + (it.score ? " " + it.score + " 分" : "");
else if (it.t === "judge") tag = "判断" + (it.score ? " " + it.score + " 分" : "");
else tag = "主观" + (it.score ? " " + it.score + " 分" : "");
top.appendChild(txt("span", "retag" + (it.out ? " out" : ""), tag));
row.appendChild(top);
if (it.t === "opt" && it.o && it.o.length) {
var ul = el("ul", "reopt");
for (var k = 0; k < it.o.length; k++) {
var li = el("li");
li.innerHTML = codeAwareHtml(QMARKS.charAt(k) + ". " + String(it.o[k] == null ? "" : it.o[k]));
ul.appendChild(li);
}
row.appendChild(ul);
}
var det = el("details", "reans");
det.appendChild(txt("summary", "", "看答案"));
var body = el("div", "reansbody");
var html = "<p><b>答案：</b>" + String(it.a == null ? "" : it.a) + "</p>";
if (it.e) html += "<p>" + String(it.e) + "</p>";
body.innerHTML = codeAwareHtml(html);
det.appendChild(body);
row.appendChild(det);
return row;
}
if (byId("reBtn")) byId("reBtn").addEventListener("click", function () { reOpen(); });
if (byId("reClose")) byId("reClose").addEventListener("click", function () { reClose(); });
if (byId("reScrim")) byId("reScrim").addEventListener("click", function () { reClose(); });
document.addEventListener("keydown", function (e) {
if (e.key !== "Escape" && e.keyCode !== 27) return;
var d = byId("reDrawer");
if (!d || d.hidden) return;
e.preventDefault();
e.stopPropagation();
reClose();
}, true);
function qzPaintPaper() {
var row = byId("qPaperRow"), b = byId("qPaperBtn"), h = byId("qPaperHint");
if (!row) return;
var plan = qzPaperPlan(SID);
if (!plan) { row.hidden = true; return; }
row.hidden = false;
if (b) b.textContent = "出一份全真卷（" + plan.total + " 题）";
if (h) {
h.textContent = qzPaperLine(plan) + (plan.short
? "；题库还差 " + plan.short + " 道，先按实际题量出"
: "；按这份配比抽题，考中不判分、交卷后主观题自评");
}
}
function qzRenderStat() {
var pool = QZ.pool, i, r;
var sub = qzSubject(QZ.sid), done = 0, right = 0, wrong = 0;
for (i = 0; i < pool.length; i++) {
r = qzRecOf(QZ.sid, pool[i].key);
if (!r) continue;
done++;
if (r.r === 1) right++; else wrong++;
}
var rate = done ? Math.round(right / done * 100) : 0;
var gcount = qzGuessCount(QZ.sid);
var hcount = qzHesCount(QZ.sid);
var mlist = qzMasteryList(QZ.sid), mcnt = 0;
for (i = 0; i < mlist.length; i++) if (mlist[i].tier.key === "master") mcnt++;
var txt = (sub ? sub.name : "") + " · 共 " + pool.length + " 题 · 已做 " +
done + (done ? "（正确率 " + rate + "%，错 " + wrong + "）" : "") +
(gcount ? " · 蒙对 " + gcount + " 道" : "") +
(hcount ? " · 不踏实 " + hcount + " 道" : "") +
(mlist.length ? " · 已掌握 " + mcnt + "/" + mlist.length + " 个考点" : "");
if (QZ.cfg.order === "new" || QZ.cfg.order === "newrand") {
txt += " · 这组还剩 " + qzRestCount() + " 题没做";
}
if (qzNum(QZ.cfg.ly)) txt += " · 只出" + LY_NAME[qzNum(QZ.cfg.ly)] + "层";
var qcfg = { sec: QZ.cfg.sec, type: QZ.cfg.type, ly: QZ.cfg.ly };
if (QZ.cfg.order === "due") {
var ds = qzDueStat(QZ.sid, qcfg);
txt += " · 到期 " + ds.due + " 道";
if (ds.fresh) txt += "、没做过 " + ds.fresh + " 道";
if (ds.later) {
txt += "、没到期 " + ds.later + " 道";
if (ds.nextAt) txt += "（最近的约 " + qzDueWhen(ds.nextAt - nowMs()) + "）";
}
if (!ds.due && !ds.fresh) txt += " —— 现在没有到期的题，可以换其它顺序或加练错题";
} else {
var dsum = qzDueStat(QZ.sid, qcfg);
if (dsum.due) txt += " · 有 " + dsum.due + " 道该复习了（顺序可选「只出该复习的」）";
}
if (qzSimOn()) {
var swant = qzNum(QZ.sim.count);
txt += swant ? " · 模拟 " + swant + " 题" : " · 模拟全卷";
}
byId("qStat").textContent = txt;
}
function qzRestCount() {
var pool = QZ.pool, n = 0, i;
for (i = 0; i < pool.length; i++) {
if (QZ.cfg.sec !== "全部" && pool[i].kp.section !== QZ.cfg.sec) continue;
if (qzNum(QZ.cfg.ly) && qzLyOf(pool[i].it) !== qzNum(QZ.cfg.ly)) continue;
if (QZ.cfg.type !== "全部" && !examTypeHit(qzSubject(QZ.sid), pool[i], QZ.cfg.type)) continue;
if (qzRecOf(QZ.sid, pool[i].key)) continue;
n++;
}
return n;
}
function qzOption(value, label) {
var o = document.createElement("option");
o.value = value;
o.textContent = label;
return o;
}
var SPACED_CAP = 3.45, SPACED_DAY = 0.17;
function qzUrgency(q) {
var r = qzRecOf(QZ.sid, q.key);
if (!r) return 1.2;
if (r.r !== 1) return 5;
if (qzConsRec(r)) return 4.5;
if (qzHesOn(r)) return 4;
var days = (nowMs() - normT(r.t)) / 86400000;
if (!(days > 0)) days = 0;
return 0.05 + Math.min(SPACED_CAP, days * SPACED_DAY);
}
function qzBuildList() {
var pool = QZ.pool, out = [], i, r;
var ord = QZ.cfg.order;
var onlyNew = (ord === "new" || ord === "newrand");
var shuffled = (ord === "rand" || ord === "newrand");
for (i = 0; i < pool.length; i++) {
var q = pool[i];
if (QZ.cfg.sec !== "全部" && q.kp.section !== QZ.cfg.sec) continue;
if (QZ.cfg.type !== "全部" && !examTypeHit(qzSubject(QZ.sid), q, QZ.cfg.type)) continue;
if (qzNum(QZ.cfg.ly) && qzLyOf(q.it) !== qzNum(QZ.cfg.ly)) continue;
r = qzRecOf(QZ.sid, q.key);
if (ord === "wrong" && !qzOpenRec(r)) continue;
if (onlyNew && r) continue;
if (ord === "guess" && !qzGuessOn(r)) continue;
if (ord === "hesitate" && !qzHesOn(r)) continue;
if (ord === "due" && r && !qzMemOf(r).overdue) continue;
out.push(q);
}
if (QZ.cfg.order === "due") {
var mrv = {}, di, mrec;
for (di = 0; di < out.length; di++) {
mrec = qzRecOf(QZ.sid, out[di].key);
mrv[out[di].key] = mrec ? qzMemOf(mrec).R : 2;
}
out.sort(function (a, b) {
var d = mrv[a.key] - mrv[b.key];
if (d) return d;
return String(a.key) < String(b.key) ? -1 : (String(a.key) > String(b.key) ? 1 : 0);
});
}
if (QZ.cfg.order === "spaced") {
var urg = {};
for (i = 0; i < out.length; i++) urg[out[i].key] = qzUrgency(out[i]);
out.sort(function (a, b) {
var d = urg[b.key] - urg[a.key];
if (d) return d;
return String(a.key) < String(b.key) ? -1 : (String(a.key) > String(b.key) ? 1 : 0);
});
}
if (QZ.cfg.order === "mastery") {
var ms = {}, ml = qzMasteryList(QZ.sid);
for (i = 0; i < ml.length; i++) ms[ml[i].kid] = i;
out.sort(function (a, b) {
var x = ms[a.kp.id], y = ms[b.kp.id];
if (x === undefined) x = 999;
if (y === undefined) y = 999;
return x - y;
});
}
if (QZ.cfg.order === "exam") {
var sub2 = qzSubject(QZ.sid), f2 = examFormatOf(sub2), rank = {};
if (f2) for (i = 0; i < f2.items.length; i++) rank[f2.items[i].type] = i;
out.sort(function (a, b) {
var ra = rank[examKeyOf(sub2, a)], rb = rank[examKeyOf(sub2, b)];
if (ra === undefined) ra = 99;
if (rb === undefined) rb = 99;
return ra - rb;
});
}
if (QZ.cfg.order === "layer") {
var tg = {};
for (i = 0; i < out.length; i++) {
if (tg[out[i].kp.id] === undefined) tg[out[i].kp.id] = qzTargetLy(QZ.sid, out[i].kp.id);
}
out.sort(function (a, b) {
var da = Math.abs(qzLyOf(a.it) - tg[a.kp.id]);
var db = Math.abs(qzLyOf(b.it) - tg[b.kp.id]);
if (da !== db) return da - db;
if (a.kp.id !== b.kp.id) return a.kp.id < b.kp.id ? -1 : 1;
return a.it.i - b.it.i;
});
}
if (shuffled) {
for (i = out.length - 1; i > 0; i--) {
var k = Math.floor(Math.random() * (i + 1));
var tmp = out[i]; out[i] = out[k]; out[k] = tmp;
}
}
return out;
}
function qzStartRun(list, title, kpId, kpMode, paperPlan) {
if (SPLIT && !SPLIT_QUIZ_FULL) {
needQuizFull(function (ok) { if (ok) qzStartRun(list, title, kpId, kpMode, paperPlan); });
return;
}
if (!list.length) {
if (QZ.cfg.order === "new" || QZ.cfg.order === "newrand") {
qzToast("本科目已经没有没做过的题了——换个章节，或到设置里重置进度");
} else if (QZ.cfg.order === "due") {
var dsn = qzDueStat(QZ.sid, { sec: QZ.cfg.sec, type: QZ.cfg.type, ly: QZ.cfg.ly });
qzToast("现在没有到期的题" + (dsn.nextAt ? "，最近的一道约 " + qzDueWhen(dsn.nextAt - nowMs()) + " 该复习" : "") +
"——想现在就练，换「先练最不熟的」或「只刷错题」");
} else {
qzToast("没有符合条件的题目，换个筛选试试");
}
return;
}
PAPER.on = !!paperPlan;
PAPER.plan = paperPlan || null;
PAPER.pending = [];
PAPER.judged = {};
if (qzSimOn() && !PAPER.on) {
var sonly = [], sx;
for (sx = 0; sx < list.length; sx++) if (qzSimAuto(list[sx].it)) sonly.push(list[sx]);
if (!sonly.length) {
qzToast("模拟模式只收选择 / 判断 / 多选 / 填空——这一组全是自评题，换个筛选或关掉模拟");
return;
}
var skipped = list.length - sonly.length, notes = [];
list = sonly;
var want = qzNum(QZ.sim.count);
if (want > 0 && list.length > want) {
list = list.slice(0, want);
} else if (want > 0 && list.length < want) {
notes.push("只凑到 " + list.length + " 道（设定 " + want + " 道）");
}
if (skipped) notes.push("略过 " + skipped + " 道自评题（无法机器判分）");
if (notes.length) qzToast("模拟：" + notes.join("；") + "，本次按 " + list.length + " 道组卷", 3400);
}
QZ.list = list;
QZ.kpRun = kpId || "";
QZ.kpMode = (kpMode === "wrong" || kpMode === "ever") ? kpMode : "";
QZ.pos = 0;
QZ.done = {};
QZ.sim.done = false;
QZ.sim.mark = {};
QZ.rec = { total: list.length, answered: 0, right: 0, wrong: [], byType: {} };
QZ.startTs = nowMs();
QZ.calibDone = false;
QZ.title = title || "";
QZ.streak = 0;
QZ.streakBest = 0;
QZ.qTs = 0;
QZ.mt0 = {};
var sid0 = QZ.sid || SID;
for (var mi = 0; mi < list.length; mi++) {
var mk = list[mi] && list[mi].kp ? list[mi].kp.id : "";
if (!mk || Object.prototype.hasOwnProperty.call(QZ.mt0, mk)) continue;
var mo = qzMasteryOf(sid0, mk);
QZ.mt0[mk] = mo ? mo.tier.key : "none";
}
if (qzSimOn()) qzSimBegin();
qzShow("run");
qzRenderQ();
}
function qzShufOn() {
var s = snap();
return !(s.prefs && s.prefs.shuf === 0);
}
function qzPaintShuf() {
var b = byId("qShufBtn"), tip = byId("qShufHint");
if (!b) return;
var on = qzShufOn();
b.setAttribute("aria-pressed", on ? "true" : "false");
b.textContent = on ? "随机打乱顺序 · 开" : "随机打乱顺序 · 关";
b.title = on ? "当前每题都会重洗选项顺序；点一下改成原始顺序" : "当前按原始顺序显示；点一下每题重洗";
if (tip) tip.textContent = on
? "每题显示时重洗一次，字母按位置重排；判分与记录仍按选项内容，换位置不影响对错。"
: "按题目原始顺序显示（A、B、C…固定），适合想对照教材或讲义的时候。";
}
function qzSetShuf(on) {
var s = snap();
if (!s.prefs || typeof s.prefs !== "object") s.prefs = {};
s.prefs.shuf = on ? 1 : 0;
commitSnap();
syncMarkDirty();
qzPaintShuf();
qzToast(on ? "选项顺序已开：每题重洗，判定按选项内容" : "选项顺序已关：按原始顺序显示");
}
function qzShufflePerm(n, keep) {
var a = [], i, j, t;
for (i = 0; i < n; i++) a.push(i);
if (keep || n < 3 || !qzShufOn()) return a;
for (i = n - 1; i > 0; i--) {
j = Math.floor(Math.random() * (i + 1));
t = a[i]; a[i] = a[j]; a[j] = t;
}
var same = true;
for (i = 0; i < n; i++) if (a[i] !== i) { same = false; break; }
if (same) { t = a[0]; a[0] = a[1]; a[1] = t; }
return a;
}
function qzOrigAt(pos) {
var pm = QZ.perm || [];
return (pos >= 0 && pos < pm.length) ? pm[pos] : -1;
}
function qzPermPos(orig) {
var pm = QZ.perm || [], i;
for (i = 0; i < pm.length; i++) if (pm[i] === orig) return i;
return -1;
}
function qzDispLetters(origIdxs) {
var pos = [], i, p;
for (i = 0; i < (origIdxs || []).length; i++) {
p = qzPermPos(origIdxs[i]);
if (p >= 0) pos.push(p);
}
pos.sort(function (x, y) { return x - y; });
return qzMarksOf(pos);
}
function qzAnsDisp(it) {
if (!it) return "";
if (it.ma && it.ma.length) return qzDispLetters(it.ma);
return (it.a >= 0 && it.a !== undefined) ? qzDispLetters([it.a]) : "";
}
function qzMetaPaint(q, open) {
var meta = byId("qMeta");
if (!meta) return;
var typeEl = byId("qMetaType"), kpEl = byId("qMetaKp");
var type = (q && q.ex) ? examKeyOf(qzSubject(QZ.sid), q) : "";
var kp = (q && q.kp) ? q.kp : {};
var sec = kp.section ? (String(kp.section) + " · " + (kp.name || "")) : String(kp.name || "");
var on = !!open && !!sec;
var lytxt = (on && q && q.it) ? (" · " + (LY_NAME[qzLyOf(q.it)] || "") + "层") : "";
if (typeEl) typeEl.textContent = type + lytxt;
if (kpEl) kpEl.textContent = sec;
var hintEl = byId("qMetaHint");
if (hintEl) hintEl.setAttribute("aria-hidden", "true");
meta.className = "qmeta" + (on ? " open" : "");
meta.title = on ? "" : "章节与考点先不显示——作答或看解析后自动展开";
meta.setAttribute("aria-label", (on ? (type + "，" + (lytxt ? lytxt.replace(" · ", "") + "，" : "") + sec) : (type + "，章节与考点答完显示")));
if (kpEl) kpEl.setAttribute("aria-hidden", on ? "false" : "true");
}
function qzMetaOpen() { if (QZ.list[QZ.pos]) qzMetaPaint(QZ.list[QZ.pos], true); }
function qzRenderQ() {
var q = QZ.list[QZ.pos];
if (!q) return;
var it = q.it, mode = qzModeOf(it);
QZ.qTs = nowMs();
QZ.perm = qzShufflePerm(it.o ? it.o.length : 0, !!(q && q.nsh));
byId("qIdx").textContent = (QZ.pos + 1) + " / " + QZ.list.length;
qzMetaPaint(q, false);
var bar = byId("qBar");
bar.style.width = Math.round((QZ.pos + 1) / QZ.list.length * 100) + "%";
bar.parentNode.setAttribute("aria-valuenow", String(QZ.pos + 1));
var stem = byId("qStem");
stem.innerHTML = codeAwareHtml(it.q || q.ex.q);
renderMath(stem);
var opts = byId("qOpts");
opts.innerHTML = "";
byId("qFillWrap").hidden = mode !== "fill";
byId("qSubWrap").hidden = mode !== "multi";
byId("qSubmit").disabled = false;
if (mode === "multi") qzUpdateSubHint();
byId("qFb").hidden = true;
byId("qFb").className = "qfb";
byId("qFb").innerHTML = "";
var explBox = byId("qExpl");
explBox.hidden = true;
explBox.innerHTML = "";
explBox.setAttribute("data-loaded", "0");
explBox.setAttribute("data-pos", "");
byId("qShow").textContent = "看解析";
if (qzSimOn()) {
byId("qShow").disabled = true;
byId("qShow").textContent = "交卷后看解析";
byId("qSubWrap").hidden = true;
byId("qFillCheck").disabled = true;
byId("qSkip").textContent = "跳过";
} else {
byId("qShow").disabled = false;
}
qzPaintSimMark();
byId("qPrev").disabled = QZ.pos === 0;
byId("qFill").value = "";
byId("qFill").disabled = false;
byId("qFillCheck").disabled = qzSimOn();
byId("qFillCheck").textContent = qzSimOn() ? "交卷时统一判定" : "判定";
byId("qNext").textContent = (QZ.pos === QZ.list.length - 1) ? "看小结" : "下一题";
if (mode === "opt" || mode === "multi") qzRenderOpts(it);
else if (mode === "self") { if (PAPER.on) qzRenderPaperSelf(it); else qzRenderSelf(it); }
else byId("qFill").placeholder = "输入答案，多个空用「；」分隔";
var st = QZ.done[QZ.pos];
if (st) qzRestore(st);
else if (qzSimOn()) qzSimRestore();
}
function qzRenderOpts(it) {
var box = byId("qOpts");
var multi = !!(it.ma && it.ma.length);
var n = it.o.length;
var pm = (QZ.perm && QZ.perm.length === n) ? QZ.perm : null;
for (var p = 0; p < n; p++) {
var i = pm ? pm[p] : p;
var b = el("button", "qopt");
b.type = "button";
b.setAttribute("data-i", String(i));
if (multi) { b.setAttribute("data-on", "0"); b.setAttribute("aria-pressed", "false"); }
b.appendChild(txt("span", "qkey", QMARKS.charAt(p)));
var t = el("span", "qtext");
t.innerHTML = safeHtml(it.o[i]);
b.appendChild(t);
b.addEventListener("click", multi ? qzToggleOpt : qzPick);
box.appendChild(b);
}
renderMath(box);
}
function qzToggleOpt(e) {
if (QZ.done[QZ.pos]) return;
var b = e.currentTarget, on = b.getAttribute("data-on") === "1";
b.setAttribute("data-on", on ? "0" : "1");
b.setAttribute("aria-pressed", on ? "false" : "true");
b.className = on ? "qopt" : "qopt on";
qzUpdateSubHint();
}
function qzToggleByIndex(i) {
var opts = byId("qOpts").querySelectorAll(".qopt");
if (opts[i]) qzToggleOpt({ currentTarget: opts[i] });
}
function qzChosen() {
var out = [], opts = byId("qOpts").querySelectorAll(".qopt");
for (var i = 0; i < opts.length; i++) {
if (opts[i].getAttribute("data-on") !== "1") continue;
var oi = parseInt(opts[i].getAttribute("data-i"), 10);
if (oi >= 0) out.push(oi);
}
out.sort(function (a, b) { return a - b; });
return out;
}
function qzMarksOf(idxs) {
var s = "";
for (var i = 0; i < idxs.length; i++) s += (s ? "、" : "") + QMARKS.charAt(idxs[i]);
return s;
}
function qzWaOf(idxs) {
var s = "";
for (var i = 0; i < idxs.length; i++) s += QMARKS.charAt(idxs[i]);
return s;
}
function qzUpdateSubHint() {
var hint = byId("qSubHint");
if (!hint) return;
var n = qzChosen().length;
hint.innerHTML = n
? "已选 <b>" + n + "</b> 项 · 全部选对才算答对（多选、少选均不得分），提交前可反复改"
: "多选题：可勾选多项，提交前能反复改";
}
function qzSubmitMulti() {
if (QZ.done[QZ.pos]) return;
if (qzSimOn() && !QZ.sim.done) { qzSimCapture(); return; }
var q = QZ.list[QZ.pos], it = q.it;
var picked = qzChosen();
if (!picked.length) {
var hint = byId("qSubHint");
if (hint) hint.innerHTML = "还没勾选——先选至少一项，再提交";
return;
}
var ans = it.ma.slice().sort(function (a, b) { return a - b; });
var right = picked.length === ans.length, i;
if (right) {
for (i = 0; i < ans.length; i++) if (picked[i] !== ans[i]) { right = false; break; }
}
QZ.done[QZ.pos] = { right: right, picked: picked, mode: "multi" };
qzCount(right, q, right ? null : { wa: qzWaOf(picked), wm: "opt", disp: qzDispLetters(picked), ansdisp: qzDispLetters(ans) });
qzMarkOpts(picked, ans);
qzFeedback(right, right ? "" : "你选了 " + qzDispLetters(picked) + "，正确答案 " + qzDispLetters(ans));
byId("qSubmit").disabled = true;
byId("qSubWrap").hidden = true;
if (!right) qzToggleExpl(true);
byId("qShow").textContent = byId("qExpl").hidden ? "看解析" : "收起解析";
}
function qzRenderSelf() {
var box = byId("qOpts");
var yes = el("button", "qopt");
yes.type = "button";
yes.appendChild(txt("span", "qkey", "✓"));
yes.appendChild(txt("span", "qtext", "我做对了（自评）"));
yes.addEventListener("click", function () { qzSelf(1); });
box.appendChild(yes);
var no = el("button", "qopt");
no.type = "button";
no.appendChild(txt("span", "qkey", "✗"));
no.appendChild(txt("span", "qtext", "没做对（自评）"));
no.addEventListener("click", function () { qzSelf(0); });
box.appendChild(no);
}
function qzPick(e) {
var b = e.currentTarget;
qzAnswer(parseInt(b.getAttribute("data-i"), 10));
}
function qzAnswer(idx) {
if (QZ.done[QZ.pos]) return;
if (qzSimOn() && !QZ.sim.done) { qzSimPick(idx); return; }
var q = QZ.list[QZ.pos], it = q.it;
var right = idx === it.a;
QZ.done[QZ.pos] = { right: right, picked: idx, mode: "opt" };
qzCount(right, q, right ? null : { wa: QMARKS.charAt(idx), wm: "opt", disp: qzDispLetters([idx]), ansdisp: qzAnsDisp(it) });
qzMarkOpts(idx, it.a);
qzFeedback(right, (!right && it.a >= 0) ? "正确答案 " + qzDispLetters([it.a]) : "");
if (!right) qzToggleExpl(true);
byId("qShow").textContent = byId("qExpl").hidden ? "看解析" : "收起解析";
}
function qzMarkOpts(picked, ans) {
var pickArr = (picked === null || picked === undefined) ? []
: (Object.prototype.toString.call(picked) === "[object Array]" ? picked : [picked]);
var ansArr = (ans === null || ans === undefined) ? []
: (Object.prototype.toString.call(ans) === "[object Array]" ? ans : [ans]);
var opts = byId("qOpts").querySelectorAll(".qopt");
for (var i = 0; i < opts.length; i++) {
var oi = parseInt(opts[i].getAttribute("data-i"), 10);
if (oi < 0) oi = i;
opts[i].disabled = true;
opts[i].setAttribute("data-on", "0");
opts[i].setAttribute("aria-pressed", "false");
if (ansArr.indexOf(oi) >= 0) opts[i].className = "qopt right";
else if (pickArr.indexOf(oi) >= 0) opts[i].className = "qopt wrong";
else opts[i].className = "qopt";
}
}
function qzSelf(right) {
if (QZ.done[QZ.pos]) return;
if (qzSimOn() && !QZ.sim.done) return;
var q = QZ.list[QZ.pos];
QZ.done[QZ.pos] = { right: !!right, picked: -1, mode: "self" };
qzCount(!!right, q, right ? null : { wa: "", wm: "self" });
var opts = byId("qOpts").querySelectorAll(".qopt");
for (var i = 0; i < opts.length; i++) opts[i].disabled = true;
if (right) opts[0].className = "qopt right"; else opts[1].className = "qopt wrong";
qzFeedback(!!right, "参考答案见下方解析");
qzToggleExpl(true);
byId("qShow").textContent = "收起解析";
}
function qzCheckFill() {
if (QZ.done[QZ.pos]) return;
if (qzSimOn() && !QZ.sim.done) {
QZ.sim.picks[QZ.pos] = { mode: "fill", val: byId("qFill").value };
qzToast("已记下，交卷时统一判分");
return;
}
var q = QZ.list[QZ.pos], it = q.it;
var val = byId("qFill").value;
if (!String(val).trim()) { byId("qFill").focus(); return; }
var right = qzFillMatch(val, it.e);
QZ.done[QZ.pos] = { right: right, picked: -1, mode: "fill", val: val };
qzCount(right, q, right ? null : { wa: String(val), wm: "fill" });
byId("qFill").disabled = true;
byId("qFillCheck").disabled = true;
qzFeedback(right, "参考答案：" + qzPlain(it.e));
if (!right) qzAddOverride();
qzToggleExpl(true);
byId("qShow").textContent = "收起解析";
}
function qzNorm(s) {
return String(s == null ? "" : s)
.replace(/\\\(|\\\)/g, "")
.replace(/[\s\u3000]+/g, "")
.replace(/[；;]/g, ";")
.replace(/[，,]/g, ",")
.replace(/[。.]/g, "")
.toLowerCase();
}
function qzGroup(s, i) {
var d = 0, k, c;
for (k = i; k < s.length; k++) {
c = s.charAt(k);
if (c === "{") d++;
else if (c === "}") { d--; if (d === 0) return [s.substring(i + 1, k), k + 1]; }
}
return [s.substring(i + 1), s.length];
}
function qzPlain(s) {
var t = String(s == null ? "" : s)
.replace(/<br\s*\/?>/gi, " ")
.replace(/<[^>]+>/g, "")
.replace(/\\\(|\\\)|\\\[|\\\]/g, "")
.replace(/\\[,;:! ]/g, "");
var out = "", i = 0, n = t.length, c, j, cmd, g, num, den, inner;
while (i < n) {
c = t.charAt(i);
if (c === "^" || c === "_") {
i++;
if (t.charAt(i) === "{") {
g = qzGroup(t, i);
i = g[1];
inner = qzPlain(g[0]);
if (c === "^" && inner.length === 1 && !/[0-9A-Za-z]/.test(inner)) { out += inner; continue; }
out += c + ((/^-?[0-9A-Za-z.]+$/.test(inner) || inner.length <= 2) ? inner : "(" + inner + ")");
} else {
out += c;
}
continue;
}
if (c !== "\\") { out += c; i++; continue; }
j = i + 1;
while (j < n && /[A-Za-z]/.test(t.charAt(j))) j++;
cmd = t.substring(i + 1, j);
if (!cmd) { i = j + 1; continue; }
i = j;
if (cmd === "frac" || cmd === "dfrac" || cmd === "tfrac") {
while (i < n && /\s/.test(t.charAt(i))) i++;
if (t.charAt(i) === "{") { g = qzGroup(t, i); num = g[0]; i = g[1]; }
else { num = t.charAt(i); i++; }
while (i < n && /\s/.test(t.charAt(i))) i++;
if (t.charAt(i) === "{") { g = qzGroup(t, i); den = g[0]; i = g[1]; }
else { den = t.charAt(i); i++; }
num = qzPlain(num);
den = qzPlain(den);
if (!/^[0-9A-Za-z.^!()]+$/.test(den) && !/^\(.*\)[!^0-9]*$/.test(den)) den = "(" + den + ")";
out += num + "/" + den;
continue;
}
if (cmd === "sqrt") {
while (i < n && /\s/.test(t.charAt(i))) i++;
if (t.charAt(i) === "{") { g = qzGroup(t, i); out += "√(" + qzPlain(g[0]) + ")"; i = g[1]; }
else { out += "√" + t.charAt(i); i++; }
continue;
}
if (cmd === "times") { out += "×"; continue; }
if (cmd === "cdot") { out += "·"; continue; }
if (cmd === "cdots" || cmd === "ldots" || cmd === "dots") { out += "..."; continue; }
if (cmd === "approx") { out += "≈"; continue; }
if (cmd === "le" || cmd === "leq") { out += "≤"; continue; }
if (cmd === "ge" || cmd === "geq") { out += "≥"; continue; }
if (cmd === "ne" || cmd === "neq") { out += "≠"; continue; }
if (cmd === "pi") { out += "π"; continue; }
if (cmd === "infty") { out += "∞"; continue; }
if (cmd === "left" || cmd === "right" || cmd === "mathrm" || cmd === "text" ||
cmd === "displaystyle" || cmd === "limits" || cmd === "quad" || cmd === "qquad") continue;
if (cmd === "ln" || cmd === "log" || cmd === "lg" || cmd === "sin" || cmd === "cos" ||
cmd === "tan" || cmd === "cot" || cmd === "sec" || cmd === "csc" || cmd === "exp" ||
cmd === "lim" || cmd === "max" || cmd === "min" || cmd === "arcsin" ||
cmd === "arccos" || cmd === "arctan") { out += cmd; continue; }
}
return out.replace(/[{}]/g, "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}
function qzSquash(s) {
return qzNorm(qzPlain(s))
.replace(/[−–—‑]/g, "-")
.replace(/[×·⋅*]/g, "*")
.replace(/[()\[\]{}]/g, "")
.replace(/^\+/, "");
}
function qzFillMatch(input, ans) {
var a = qzNorm(ans), b = qzNorm(input);
if (a === b) return true;
if (!a || !b) return false;
if (qzSquash(ans) === qzSquash(input)) return true;
var parts = a.split(";");
if (parts.length < 2) return false;
var okAll = true;
for (var i = 0; i < parts.length; i++) {
if (parts[i] && b.indexOf(parts[i]) < 0) { okAll = false; break; }
}
return okAll;
}
function qzAddOverride() {
var fb = byId("qFb");
var b = txt("button", "btn small", "我答的其实等价");
b.type = "button";
b.style.marginLeft = "10px";
b.addEventListener("click", function () {
var q = QZ.list[QZ.pos], st = QZ.done[QZ.pos];
if (!st || st.right) return;
st.right = true;
QZ.rec.right++;
for (var i = 0; i < QZ.rec.wrong.length; i++) {
if (QZ.rec.wrong[i].pos === QZ.pos) { QZ.rec.wrong.splice(i, 1); break; }
}
var bt = QZ.rec.byType[examKeyOf(qzSubject(QZ.sid), q)];
if (bt) bt.right++;
qzSaveRec(QZ.sid, q.key, true);
qzRefreshKp(q.kp.id);
fb.className = "qfb ok";
fb.innerHTML = "";
fb.appendChild(txt("span", "", "已记作正确。参考答案：" + qzPlain(q.it.e)));
qzGuessBar(true);
qzHesBar();
});
fb.appendChild(b);
}
function qzCount(right, q, wrong) {
var rec = QZ.rec;
if (right) {
QZ.streak = (QZ.streak || 0) + 1;
if (QZ.streak > (QZ.streakBest || 0)) QZ.streakBest = QZ.streak;
} else {
QZ.streak = 0;
}
rec.answered++;
if (right) rec.right++;
else rec.wrong.push({
pos: QZ.pos, key: q.key, stem: (q.it.q || q.ex.q), type: q.ex.type,
kpName: q.kp.name, kid: q.kp.id, ei: q.it.i,
wa: wrong ? String(wrong.wa || "") : "", wm: wrong ? (wrong.wm || "opt") : "opt",
disp: wrong ? String(wrong.disp || "") : "",
ansdisp: wrong ? String(wrong.ansdisp || "") : ""
});
var t = examKeyOf(qzSubject(QZ.sid), q);
if (!rec.byType[t]) rec.byType[t] = { n: 0, right: 0 };
rec.byType[t].n++;
if (right) rec.byType[t].right++;
var st = QZ.done[QZ.pos] || {};
var secs = QZ.qTs ? (nowMs() - QZ.qTs) / 1000 : 0;
var fast = !!(right && !st.self && st.mode !== "self" && secs > 0 && secs <= 8);
qzSaveRec(QZ.sid, q.key, right, wrong, fast);
qzRefreshKp(q.kp.id);
}
function qzFeedback(right, extra) {
var fb = byId("qFb"), q = QZ.list[QZ.pos];
qzMetaOpen();
fb.hidden = false;
fb.className = "qfb " + (right ? "ok" : "no");
fb.innerHTML = "";
fb.appendChild(el("span", "qfbico"));
var box = el("span", "qfbtxt");
box.appendChild(txt("b", "", right ? "答对了" : "答错了"));
var bits = [];
if (!right && extra) bits.push(extra);
if (right && QZ.streak > 1) bits.push("连对 " + QZ.streak + " 题");
if (!right && q) {
var r = qzRecOf(QZ.sid, q.key);
var times = (r && r.w) ? qzNum(r.w) : 0;
if (times > 1) bits.push("这题已错 " + times + " 次");
}
var secs = QZ.qTs ? Math.max(1, Math.round((nowMs() - QZ.qTs) / 1000)) : 0;
if (secs && secs < 600) bits.push("用时 " + secs + " 秒");
if (q) {
var st = qzKpStat(QZ.sid, q.kp.id);
if (st && st.total) bits.push("该考点 " + st.done + "/" + st.total);
}
if (right && extra) bits.push(extra);
if (bits.length) box.appendChild(txt("i", "", bits.join(" · ")));
fb.appendChild(box);
fb.appendChild(txt("span", "qfbx", right ? "已计入进度" : "已记入错题"));
qzGuessBar(right);
qzHesBar();
qzWhyBar(right);
}
function qzGuessBar(right) {
var fb = byId("qFb"), q = QZ.list[QZ.pos];
if (!fb) return;
var olds = fb.querySelectorAll(".qgzbtn");
for (var i = 0; i < olds.length; i++) {
if (String(olds[i].className).indexOf("qhzbtn") >= 0) continue;
fb.removeChild(olds[i]);
}
if (!q || !right) return;
var on = qzGuessOn(qzRecOf(QZ.sid, q.key));
var b = el("button", "qgzbtn" + (on ? " on" : ""));
b.type = "button";
b.setAttribute("aria-pressed", on ? "true" : "false");
b.textContent = on ? "已标蒙对 · 点一下取消" : "其实是蒙的";
b.title = on ? "取消这条「蒙对」标记"
: "标记为「蒙对」：答案是猜的、没真懂；之后可在设置页或顺序「只刷蒙对的题」里单独重练（快捷键 G）";
b.addEventListener("click", qzToggleGuessCur);
fb.appendChild(b);
}
function qzToggleGuessCur() {
var q = QZ.list[QZ.pos], st = QZ.done[QZ.pos];
if (!q || !st || !st.right) return;
if (!qzToggleGuessByKey(QZ.sid, q.key)) return;
qzRefreshKp(q.kp.id);
qzGuessBar(true);
qzToast(qzGuessOn(qzRecOf(QZ.sid, q.key)) ? "已标记为「蒙对」" : "已取消蒙对标记");
}
function qzHesBar() {
var fb = byId("qFb"), q = QZ.list[QZ.pos];
if (!fb || !q) return;
var olds = fb.querySelectorAll(".qhzbtn");
for (var i = 0; i < olds.length; i++) fb.removeChild(olds[i]);
if (!QZ.done[QZ.pos]) return;
var on = qzHesOn(qzRecOf(QZ.sid, q.key));
var b = el("button", "qgzbtn qhzbtn" + (on ? " on" : ""));
b.type = "button";
b.setAttribute("aria-pressed", on ? "true" : "false");
b.textContent = on ? "已标「想了很久」· 点一下取消" : "这题想了很久";
b.title = on ? "取消「想了很久」标记"
: "标记为「想了很久」：答案是自己硬推出来的、不是一眼看出来的。不计入正确率，只在「只刷不踏实的题」和遗忘曲线排序里排优先级（快捷键 H）";
b.addEventListener("click", qzToggleHesCur);
fb.appendChild(b);
}
function qzToggleHesCur() {
var q = QZ.list[QZ.pos];
if (!q || !QZ.done[QZ.pos]) return;
if (!qzToggleHesByKey(QZ.sid, q.key)) return;
qzRefreshKp(q.kp.id);
qzHesBar();
qzToast(qzHesOn(qzRecOf(QZ.sid, q.key)) ? "已标记「想了很久」" : "已取消「想了很久」标记");
}
function qzHesList(sid) {
var idx = qzIdx()[sid], sub = qzSubject(sid), out = [];
if (!idx || !sub) return out;
for (var kid in idx) if (has0(idx, kid)) {
var kp = qzKpOf(sub, kid), m = idx[kid];
if (!kp) continue;
for (var i in m) if (has0(m, i)) {
var rec = qzRecOf(sid, m[i]);
if (!qzHesOn(rec)) continue;
var it = qzItem(sid, kid, i);
var ex = kp.examples && kp.examples[parseInt(i, 10)];
if (!it || !ex) continue;
out.push({ kid: kid, i: parseInt(i, 10), key: m[i], it: it, ex: ex, kp: kp, ts: qzNum(rec.hz) });
}
}
out.sort(function (a, b) { return b.ts - a.ts; });
return out;
}
var WHY_CODES = [
{ k: "step", label: "步骤", tip: "答案对但过程跳步、缺「由…得…」，拿不到步骤分" },
{ k: "edge", label: "边界", tip: "定义域、端点、分类讨论、定理条件没验" },
{ k: "calc", label: "计算", tip: "符号、系数、求导积分算错，思路本来是对的" },
{ k: "read", label: "审题", tip: "看错问法、漏问、答非所问" },
{ k: "idea", label: "概念", tip: "根本不会，或概念本身理解错了" }
];
function qzWhyCode(k) {
for (var i = 0; i < WHY_CODES.length; i++) if (WHY_CODES[i].k === k) return WHY_CODES[i];
return null;
}
function qzWhyOn(rec, code) {
return !!(rec && rec.wh && whyNum(rec.wh[code]) > 0);
}
function qzWhyCount(rec) {
var n = 0, i;
if (!rec || !rec.wh) return 0;
for (i = 0; i < WHY_CODES.length; i++) if (qzWhyOn(rec, WHY_CODES[i].k)) n++;
return n;
}
function qzWhyRank(rec) {
if (!rec) return 0;
if (qzWhyOn(rec, "idea") || qzWhyOn(rec, "edge")) return 3;
if (qzWhyOn(rec, "step")) return 2;
if (qzWhyOn(rec, "calc") || qzWhyOn(rec, "read")) return 1;
return 0;
}
function qzWhySetByKey(sid, key, code, on) {
var m = qzData()[sid], rec = m && m[key];
if (!rec) return false;
if (!rec.wh) rec.wh = {};
var cur = whyNum(rec.wh[code]), last = Math.abs(cur), t = nowMs();
if (t <= last) t = last + 1;
if (on) rec.wh[code] = t; else rec.wh[code] = -t;
commitSnap(t);
syncMarkDirty();
return true;
}
function qzWhyBar(right) {
var fb = byId("qFb"), q = QZ.list[QZ.pos], st = QZ.done[QZ.pos];
if (!fb || !q || !st) return;
var olds = fb.querySelectorAll(".qwhybar");
for (var i = 0; i < olds.length; i++) fb.removeChild(olds[i]);
var self = st.mode === "self";
if (right && !self) return;
var rec = qzRecOf(QZ.sid, q.key);
var bar = el("div", "qwhybar");
bar.appendChild(txt("span", "qwhylab", right ? "差点丢在哪：" : "错在哪："));
for (i = 0; i < WHY_CODES.length; i++) {
(function (cd) {
var on = qzWhyOn(rec, cd.k);
var b = el("button", "qwhybtn");
b.type = "button";
b.setAttribute("aria-pressed", on ? "true" : "false");
b.textContent = cd.label;
b.title = cd.tip + "（可多选；只用于统计，不进正确率）";
b.addEventListener("click", function () {
if (!qzWhySetByKey(QZ.sid, q.key, cd.k, !qzWhyOn(qzRecOf(QZ.sid, q.key), cd.k))) return;
qzWhyBar(QZ.done[QZ.pos] ? QZ.done[QZ.pos].right : false);
qzToast(qzWhyOn(qzRecOf(QZ.sid, q.key), cd.k) ? "已标「" + cd.label + "」" : "已取消「" + cd.label + "」");
});
bar.appendChild(b);
})(WHY_CODES[i]);
}
fb.appendChild(bar);
}
function qzWhyList(sid, code) {
var idx = qzIdx()[sid], sub = qzSubject(sid), out = [];
if (!idx || !sub) return out;
for (var kid in idx) if (has0(idx, kid)) {
var kp = qzKpOf(sub, kid), m = idx[kid];
if (!kp) continue;
for (var i in m) if (has0(m, i)) {
var rec = qzRecOf(sid, m[i]);
if (!qzWhyOn(rec, code)) continue;
var it = qzItem(sid, kid, i);
var ex = kp.examples && kp.examples[parseInt(i, 10)];
if (!it || !ex) continue;
out.push({ kid: kid, i: parseInt(i, 10), key: m[i], it: it, ex: ex, kp: kp,
ts: Math.abs(whyNum(rec.wh && rec.wh[code])) });
}
}
out.sort(function (a, b) { return b.ts - a.ts; });
return out;
}
function qzWhyStat(sid) {
var out = [], i, list;
for (i = 0; i < WHY_CODES.length; i++) {
list = qzWhyList(sid, WHY_CODES[i].k);
out.push({ k: WHY_CODES[i].k, label: WHY_CODES[i].label, tip: WHY_CODES[i].tip,
n: list.length, list: list });
}
out.sort(function (a, b) { return b.n - a.n; });
return out;
}
function qzRenderWhy() {
var box = byId("qWhy");
if (!box) return;
if (!QZ_READY) { box.hidden = true; return; }
box.hidden = false;
box.innerHTML = "";
var st = qzWhyStat(QZ.sid), total = 0, i;
for (i = 0; i < st.length; i++) total += st[i].n;
var head = el("div", "qwhead");
head.appendChild(txt("h3", "", "丢分归因"));
head.appendChild(txt("span", "qwsum", total ? "共 " + total + " 条标记" : "还没标过"));
box.appendChild(head);
if (!total) {
box.appendChild(txt("p", "qwhint",
"答错之后（自评题答对也出）反馈条上有「错在哪」，点一下选：步骤 / 边界 / 计算 / 审题 / 概念。标满一二十道，这里就能看出你的分主要丢在哪一类。"));
return;
}
var bar = el("div", "qwhybar2");
for (i = 0; i < st.length; i++) {
if (!st[i].n) continue;
var seg = el("i");
seg.style.width = Math.round(st[i].n / total * 100) + "%";
seg.style.background = "var(--accent)";
seg.style.opacity = String(0.35 + i * 0.13);
seg.title = st[i].label + " " + st[i].n + " 条";
bar.appendChild(seg);
}
box.appendChild(bar);
for (i = 0; i < st.length; i++) {
(function (row) {
var line = el("div", "qwhyrow");
var lab = txt("span", "", row.label);
lab.title = row.tip;
line.appendChild(lab);
line.appendChild(txt("span", "n", row.n ? Math.round(row.n / total * 100) + "% · " + row.n + " 道"
: "0 道"));
if (row.n) {
var b = txt("button", "btn small", "重练");
b.type = "button";
b.title = "只练标了「" + row.label + "」的 " + row.n + " 道题";
b.addEventListener("click", function () {
qzStartRun(qzWhyList(QZ.sid, row.k), "重练「" + row.label + "」类");
});
line.appendChild(b);
} else {
line.appendChild(txt("span", "", ""));
}
box.appendChild(line);
})(st[i]);
}
box.appendChild(txt("p", "qkpsum",
"归因只统计你亲手标过的题：不影响正确率、不影响掌握度，只用来回答「分主要丢在哪」。标得越诚实，这张表越有用。"));
}
function qzReflectText(note) {
var lines = String(note || "").split(/\r?\n/), i, m;
for (i = lines.length - 1; i >= 0; i--) {
m = lines[i].match(/^\s*\[反思\]\s*([\s\S]*)$/);
if (m) return m[1].trim();
}
return "";
}
function qzReflectList(sid) {
var sub = qzSubject(sid), map = noteMap(sid), out = [], k, m, kid, ei, ex, kp, text;
if (!sub) return out;
for (k in map) if (has0(map, k)) {
m = map[k];
text = String(m && m.text != null ? m.text : "");
if (!/^\s*\[反思\]/m.test(text)) continue;
kid = noteKeyKid(k);
ei = noteKeyIdx(k);
if (ei < 0) continue;
kp = qzKpOf(sub, kid);
ex = kp && kp.examples && kp.examples[ei];
if (!kp || !ex) continue;
out.push({ kid: kid, ei: ei, key: k, kp: kp, ex: ex, t: normT(m.t),
text: qzReflectText(text) });
}
out.sort(function (a, b) { return b.t - a.t; });
return out;
}
function qzRenderReflect() {
var box = byId("qReflect");
if (!box) return;
if (!QZ_READY) { box.hidden = true; return; }
box.hidden = false;
box.innerHTML = "";
var list = qzReflectList(QZ.sid), i;
var head = el("div", "qwhead");
head.appendChild(txt("h3", "", "待复盘"));
head.appendChild(txt("span", "qwsum", list.length ? list.length + " 条反思" : "还没有"));
box.appendChild(head);
if (!list.length) {
box.appendChild(txt("p", "qwhint",
"小结页每道错题旁有「写反思」，一句话写清错在哪一步；写过的会集中到这里，按时间倒序，随时点回原题。"));
return;
}
var ul = el("ul", "qrflist");
for (i = 0; i < list.length; i++) {
(function (row) {
var li = el("li");
li.appendChild(txt("span", "qrf-t", row.text || "（空）"));
var stem = String(row.ex.q || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")
.replace(/\\\(|\\\)/g, "");
li.appendChild(txt("span", "qrf-m", row.kp.name + " · " +
(stem.length > 40 ? stem.slice(0, 40) + "…" : stem)));
var acts = el("div", "qrf-b");
var go = txt("button", "btn small", "看这道题");
go.type = "button";
go.addEventListener("click", function () {
qzExit();
var node = byId("k-" + row.kid);
if (node) {
var pnt = node.parentNode;
while (pnt && pnt !== document.body) {
if (pnt.tagName === "DETAILS") pnt.open = true;
pnt = pnt.parentNode;
}
}
gotoCard(row.kid, row.ei);
});
acts.appendChild(go);
li.appendChild(acts);
ul.appendChild(li);
})(list[i]);
}
box.appendChild(ul);
}
function qzSimOn() { return !!QZ.sim.on; }
function qzSimLimitSec() { return qzNum(QZ.sim.limit) * 60; }
function qzSimAuto(it) {
var m = qzModeOf(it);
return m === "opt" || m === "multi" || m === "fill";
}
function qzFmtClock(s) {
var m = Math.floor(s / 60), x = s % 60;
return m + ":" + (x < 10 ? "0" : "") + x;
}
function qzSimPaint() {
var b = byId("qSim");
if (!b) return;
var secs = Math.max(0, Math.round((nowMs() - QZ.sim.t0) / 1000));
var lim = qzSimLimitSec(), left = lim ? Math.max(0, lim - secs) : 0;
b.hidden = false;
var nk = qzSimMarkNum();
b.textContent = (lim ? "模拟 剩 " + qzFmtClock(left) : "模拟 已用 " + qzFmtClock(secs)) +
(nk ? " · 已标 " + nk : "");
b.className = "qsim" + (lim && left <= 300 ? " warn" : "");
}
function qzSimBegin() {
QZ.sim.picks = {};
QZ.sim.mark = {};
QZ.sim.done = false;
QZ.sim.t0 = nowMs();
if (QZ.sim.tick) clearInterval(QZ.sim.tick);
QZ.sim.tick = setInterval(function () {
if (!qzSimOn()) { qzSimStop(); return; }
qzSimPaint();
var lim = qzSimLimitSec();
if (lim && (nowMs() - QZ.sim.t0) / 1000 >= lim) qzSimSubmit(true);
}, 1000);
qzSimPaint();
}
function qzSimStop() {
if (QZ.sim.tick) { clearInterval(QZ.sim.tick); QZ.sim.tick = 0; }
var b = byId("qSim");
if (b) { b.hidden = true; b.textContent = ""; }
}
function qzSimMarkOn(i, which) {
var mk = QZ.sim.mark[i];
return !!(mk && mk[which]);
}
function qzSimMarkNum() {
var n = 0, k, mk;
for (k in QZ.sim.mark) if (has0(QZ.sim.mark, k)) {
mk = QZ.sim.mark[k];
if (mk && (mk.g || mk.h)) n++;
}
return n;
}
function qzSimToggleMark(which) {
if (!qzSimOn() || QZ.sim.done) return;
var i = QZ.pos, mk = QZ.sim.mark[i] || {};
if (mk[which]) delete mk[which];
else mk[which] = 1;
if (mk.g || mk.h) QZ.sim.mark[i] = mk;
else delete QZ.sim.mark[i];
qzPaintSimMark();
qzSimPaint();
var on = qzSimMarkOn(i, which), isG = which === "g";
qzToast(on
? (isG ? "已标「这道是蒙的」——交卷时单独统计" : "已标「想了很久」——交卷时单独统计")
: (isG ? "已取消「蒙的」标记" : "已取消「想了很久」标记"));
}
function qzPaintSimMark() {
var box = byId("qSimMark");
if (!box) return;
if (!qzSimOn() || QZ.sim.done) { box.hidden = true; box.innerHTML = ""; return; }
box.hidden = false;
box.innerHTML = "";
var g = qzSimMarkOn(QZ.pos, "g"), h = qzSimMarkOn(QZ.pos, "h");
var bg = el("button", "qgzbtn" + (g ? " on" : ""));
bg.type = "button";
bg.setAttribute("aria-pressed", g ? "true" : "false");
bg.textContent = g ? "已标蒙的 · 点一下取消" : "这道是蒙的";
bg.title = g ? "取消这条「蒙的」标记" : "标记为「蒙的」：答案是猜的、没真懂。考试中不判分，交卷时只对答对的题生效（快捷键 G）";
bg.addEventListener("click", function () { qzSimToggleMark("g"); });
box.appendChild(bg);
var bh = el("button", "qgzbtn qhzbtn" + (h ? " on" : ""));
bh.type = "button";
bh.setAttribute("aria-pressed", h ? "true" : "false");
bh.textContent = h ? "已标想了很久 · 点一下取消" : "这题想了很久";
bh.title = h ? "取消「想了很久」标记" : "标记为「想了很久」：答案是硬推出来的。答对答错都会留下（快捷键 H）";
bh.addEventListener("click", function () { qzSimToggleMark("h"); });
box.appendChild(bh);
box.appendChild(txt("span", "qmmhint", "考试中不判分，标记只记在本题，交卷后单独统计"));
}
function qzSimApplyMark(q, mk, right) {
var rec = qzRecOf(QZ.sid, q.key);
if (!rec) return false;
var t = nowMs(), wrote = false;
if (mk.g && right && !qzGuessOn(rec)) {
var lg = Math.max(qzNum(rec.gz), qzNum(rec.gu));
if (t <= lg) t = lg + 1;
rec.gz = t;
wrote = true;
}
if (mk.h && !qzHesOn(rec)) {
var lh = Math.max(qzNum(rec.hz), qzNum(rec.hu));
if (t <= lh) t = lh + 1;
rec.hz = t;
wrote = true;
}
return wrote;
}
function qzSimSel() {
var opts = byId("qOpts").querySelectorAll(".qopt");
for (var i = 0; i < opts.length; i++) {
if (String(opts[i].className).split(" ").indexOf("on") >= 0) {
var oi = parseInt(opts[i].getAttribute("data-i"), 10);
if (oi >= 0) return oi;
}
}
return null;
}
function qzSimCapture() {
if (!qzSimOn() || QZ.sim.done) return;
var q = QZ.list[QZ.pos];
if (!q) return;
var mode = qzModeOf(q.it);
var ad = qzAnsDisp(q.it);
if (mode === "fill") {
var fv = String(byId("qFill").value || "");
if (!fv.trim()) delete QZ.sim.picks[QZ.pos];
else QZ.sim.picks[QZ.pos] = { mode: "fill", val: fv };
return;
}
if (mode === "multi") {
var pk = qzChosen();
if (!pk.length) delete QZ.sim.picks[QZ.pos];
else QZ.sim.picks[QZ.pos] = { mode: "multi", picked: pk, disp: qzDispLetters(pk), ansdisp: ad };
return;
}
var o = qzSimSel();
if (o === null) delete QZ.sim.picks[QZ.pos];
else QZ.sim.picks[QZ.pos] = { mode: "opt", picked: o, disp: qzDispLetters([o]), ansdisp: ad };
}
function qzSimRestore() {
var q = QZ.list[QZ.pos], p = QZ.sim.picks[QZ.pos];
if (!q || !p) return;
if (p.mode === "fill") { byId("qFill").value = p.val || ""; return; }
var opts = byId("qOpts").querySelectorAll(".qopt");
for (var i = 0; i < opts.length; i++) {
var oi = parseInt(opts[i].getAttribute("data-i"), 10);
var on = p.mode === "multi" ? (p.picked || []).indexOf(oi) >= 0 : oi === p.picked;
if (!on) continue;
opts[i].className = "qopt on";
if (p.mode === "multi") {
opts[i].setAttribute("data-on", "1");
opts[i].setAttribute("aria-pressed", "true");
}
}
}
function qzSimPick(idx) {
var opts = byId("qOpts").querySelectorAll(".qopt");
for (var i = 0; i < opts.length; i++) {
var oi = parseInt(opts[i].getAttribute("data-i"), 10);
opts[i].className = (oi === idx) ? "qopt on" : "qopt";
}
var q = QZ.list[QZ.pos];
QZ.sim.picks[QZ.pos] = { mode: "opt", picked: idx, disp: qzDispLetters([idx]), ansdisp: qzAnsDisp(q && q.it) };
}
function qzSimAnswered() {
var n = 0, k, p;
for (k in QZ.sim.picks) if (has0(QZ.sim.picks, k)) {
p = QZ.sim.picks[k];
if (!p) continue;
if (p.mode === "fill" && !String(p.val == null ? "" : p.val).trim()) continue;
if (p.mode === "multi" && (!p.picked || !p.picked.length)) continue;
n++;
}
return n;
}
function qzSimSubmit(auto) {
if (!qzSimOn() || QZ.sim.done) return;
qzSimCapture();
QZ.sim.done = true;
qzPaperCollect();
var keep = QZ.pos, i, k, markWrote = false;
for (i = 0; i < QZ.list.length; i++) {
var p = QZ.sim.picks[i];
if (!p) continue;
if (p.mode === "fill" && !String(p.val == null ? "" : p.val).trim()) continue;
if (p.mode === "multi" && (!p.picked || !p.picked.length)) continue;
var q = QZ.list[i], it = q.it, right = false, wrong = null, picked = null;
if (p.mode === "opt") {
picked = p.picked;
right = p.picked === it.a;
if (!right) wrong = { wa: QMARKS.charAt(p.picked), wm: "opt",
disp: p.disp || qzMarksOf([p.picked]), ansdisp: p.ansdisp || qzAnsDisp(it) };
} else if (p.mode === "multi") {
var ans = it.ma.slice().sort(function (a, b) { return a - b; });
var pick = (p.picked || []).slice().sort(function (a, b) { return a - b; });
right = pick.length === ans.length;
for (k = 0; right && k < ans.length; k++) if (pick[k] !== ans[k]) right = false;
picked = pick;
if (!right) wrong = { wa: qzWaOf(pick), wm: "opt",
disp: p.disp || qzMarksOf(pick), ansdisp: p.ansdisp || qzAnsDisp(it) };
} else {
right = qzFillMatch(p.val, it.e);
if (!right) wrong = { wa: String(p.val == null ? "" : p.val), wm: "fill" };
}
QZ.pos = i;
QZ.done[i] = { right: right, picked: picked, mode: p.mode, val: p.val };
qzCount(right, q, wrong);
var mk = QZ.sim.mark[i];
if (mk && (mk.g || mk.h) && qzSimApplyMark(q, mk, right)) markWrote = true;
}
QZ.pos = keep;
if (markWrote) { commitSnap(); syncMarkDirty(); }
QZ.sim.on = false;
qzSimStop();
qzPaintSim();
qzPaintSimMark();
if (auto) qzToast("限时到，已自动交卷", 3200);
qzSummary();
}
function qzSimScore(rec, fold) {
var sub = qzSubject(QZ.sid), fmt = examFormatOf(sub);
var totalN = qzNum(rec.total), ft = fold ? qzNum(fold.total) : 0;
var ratio = totalN ? rec.right / totalN : 0;
if (!fmt) {
var adjR = totalN ? Math.max(0, rec.right - ft) / totalN : 0;
return { est: Math.round(ratio * 100), estAdj: Math.round(adjR * 100), total: 100,
kind: "按本组总题量折算（未答计 0）", items: [] };
}
var totals = {}, qi;
for (qi = 0; qi < QZ.list.length; qi++) {
var qrow = QZ.list[qi], qt = (qrow && qrow.ex) ? examKeyOf(sub, qrow) : "";
if (qt) totals[qt] = (totals[qt] || 0) + 1;
}
var items = [], j, t, d, acc, est = 0, estAdj = 0, total = 0;
for (j = 0; j < fmt.items.length; j++) {
t = fmt.items[j];
if (!t.score) continue;
total += t.score;
d = rec.byType[t.type] || { n: 0, right: 0 };
var typeN = totals[t.type] || 0;
if (!typeN) {
items.push({ type: t.type, label: t.label || t.type, n: 0, right: 0, score: t.score, got: 0 });
continue;
}
acc = d.right / typeN;
items.push({ type: t.type, label: t.label || t.type, n: typeN, right: d.right, score: t.score, got: t.score * acc });
est += t.score * acc;
var gf = (fold && fold.byType[t.type]) ? qzNum(fold.byType[t.type]) : 0;
estAdj += t.score * Math.max(0, d.right - gf) / typeN;
}
return { est: Math.round(est), estAdj: Math.round(estAdj), total: total || 100,
kind: "按题型分值折算（未答计 0）", items: items };
}
var SIM_COUNTS = [10, 20, 30, 50, 100];
function qzSimCount() { return qzNum(QZ.sim.count); }
function qzPaintSim() {
var b = byId("qSimBtn"), h = byId("qSimHint"), s = byId("qSimLimit");
if (!b) return;
b.setAttribute("aria-pressed", qzSimOn() ? "true" : "false");
b.textContent = qzSimOn() ? "模拟模式：开" : "模拟模式";
if (h) h.textContent = qzSimOn()
? "已开：答完不判分、不给解析，交卷后统一出分并记一条校准（自评题不收）"
: "开＝答完不判分、不给解析；交卷后统一出分并记一条校准";
if (s) s.value = String(qzNum(QZ.sim.limit));
var c = byId("qSimCount"), n = byId("qSimNum"), ch = byId("qSimCountHint");
if (!c) return;
var want = qzSimCount(), i;
if (want && SIM_COUNTS.indexOf(want) < 0) QZ.sim.cust = true;
c.value = QZ.sim.cust ? "custom" : (want ? String(want) : "all");
if (n) {
n.hidden = !QZ.sim.cust;
if (!QZ.sim.cust) n.value = "";
else if (document.activeElement !== n) n.value = want ? String(want) : "";
}
if (ch) {
ch.textContent = !qzSimOn()
? "题量只在模拟模式下生效；开模拟后按这里出卷"
: (want
? "本次按 " + want + " 道组卷；筛出来不够 " + want + " 道就按实际数量考"
: "本次出全卷：符合上面筛选的全部题目");
}
}
var PAPER_UNIT = { "单选": 1, "判断": 1, "选择": 2, "多选": 2, "填空": 2, "简答": 10, "计算": 10, "论述": 10, "编程": 10 };
function qzPaperUnit(t) { return qzNum(PAPER_UNIT[t]) || 2; }
function qzPaperPlan(sid) {
var sub = qzSubject(sid), fmt = examFormatOf(sub);
if (!fmt) return null;
var pool = qzPoolOf(sid), i, o = { rows: [], total: 0, score: 0, short: 0 };
for (i = 0; i < fmt.items.length; i++) {
var f = fmt.items[i] || {}, ty = f.type || "", sc = qzNum(f.score);
if (!sc) continue;
var eachN = Number(f.each);
var unit = (isFinite(eachN) && eachN > 0) ? eachN : qzPaperUnit(ty);
var want = Math.max(1, Math.round(sc / unit));
var have = 0;
for (var j = 0; j < pool.length; j++) if (examTypeHit(sub, pool[j], ty)) have++;
var take = Math.min(want, have);
if (take < want) o.short += want - take;
o.rows.push({ type: ty, label: f.label || ty, score: sc, unit: unit,
want: want, have: have, take: take });
o.total += take;
o.score += sc;
}
return o.total ? o : null;
}
function qzPaperBuild(sid) {
var plan = qzPaperPlan(sid);
if (!plan) return null;
var sub = qzSubject(sid), pool = qzPoolOf(sid), list = [], seen = {}, i, j, k, tmp, row, bag, got;
for (i = 0; i < plan.rows.length; i++) {
row = plan.rows[i];
if (!row.take) continue;
bag = [];
for (j = 0; j < pool.length; j++) if (examTypeHit(sub, pool[j], row.type)) bag.push(pool[j]);
for (j = bag.length - 1; j > 0; j--) {
k = Math.floor(Math.random() * (j + 1));
tmp = bag[j]; bag[j] = bag[k]; bag[k] = tmp;
}
got = 0;
for (j = 0; j < bag.length && got < row.take; j++) {
if (seen[bag[j].key]) continue;
seen[bag[j].key] = 1;
list.push(bag[j]);
got++;
}
}
return { plan: plan, list: list };
}
function qzPaperLine(plan) {
var parts = [], i, row;
for (i = 0; i < plan.rows.length; i++) {
row = plan.rows[i];
parts.push(row.label + " " + row.take + (row.take < row.want ? "/" + row.want : ""));
}
return parts.join(" · ") + " ＝ " + plan.total + " 题 / " + plan.score + " 分";
}
function qzStartPaper() {
if (!QZ_READY) return;
var built = qzPaperBuild(SID);
if (!built) {
qzToast("本科目没配试卷格式，出不了全真卷——先用「模拟模式」整套练也行", 3400);
return;
}
QZ.sim.on = true;
QZ.sim.count = 0;
QZ.sim.cust = false;
QZ.sim.done = false;
QZ.sim.picks = {};
QZ.sim.mark = {};
qzPaintSim();
qzStartRun(built.list, "全真卷 " + built.list.length + " 题 / " + built.plan.score + " 分",
"", "", built.plan);
if (built.plan.short) qzToast("题库不够：" + built.plan.short + " 道缺口，本次按实际 " + built.list.length + " 题出卷", 3600);
}
function qzRenderPaperSelf(it) {
var box = byId("qOpts"), p = el("div", "qpself");
p.appendChild(txt("b", "", "主观题 · " + (it.type || "简答") + "（机器判不了，交卷后自评）"));
p.appendChild(txt("span", "", "在纸上完整作答：写公式 → 代数据 → 带单位 → 给结果。"));
p.appendChild(txt("span", "", "考试中不给参考答案；交卷后在小结下面逐题对答案，自己判对错。"));
box.appendChild(p);
}
function qzPaperCollect() {
PAPER.pending = [];
PAPER.judged = {};
if (!PAPER.on) return;
for (var i = 0; i < QZ.list.length; i++) {
if (QZ.list[i] && qzModeOf(QZ.list[i].it) === "self") PAPER.pending.push(i);
}
}
function qzPaperJudge(pos, right) {
if (PAPER.judged[pos] !== undefined) return;
var q = QZ.list[pos], keep = QZ.pos;
if (!q) return;
QZ.pos = pos;
QZ.done[pos] = { right: !!right, picked: -1, mode: "self" };
qzCount(!!right, q, right ? null : { wa: "", wm: "self" });
QZ.pos = keep;
PAPER.judged[pos] = !!right;
qzPaintScore();
qzPaperSelfRender();
}
function qzPaintScore() {
var box = byId("qSimRes");
if (!box || !QZ.rec) return;
var sc = qzSimScore(QZ.rec, QZ.sim.fold), i, parts = [];
var waitType = {};
if (PAPER.on) {
for (i = 0; i < PAPER.pending.length; i++) {
var ppos = PAPER.pending[i];
if (PAPER.judged[ppos] !== undefined) continue;
var pq = QZ.list[ppos];
if (pq) waitType[examKeyOf(qzSubject(QZ.sid), pq)] = 1;
}
}
box.innerHTML = "";
box.appendChild(txt("b", "", String(sc.est)));
box.appendChild(txt("span", "", "/ " + sc.total + " 分（" + sc.kind + "）"));
if (sc.items.length) {
for (i = 0; i < sc.items.length; i++) {
var it0 = sc.items[i];
parts.push(it0.label + " " + Math.round(it0.got) + "/" + it0.score +
(it0.n ? "" : (waitType[it0.type] ? "（待自评）" : "（本次没考到）")));
}
box.appendChild(txt("div", "", parts.join(" · ")));
}
var tb = byId("qSimTable");
if (tb) {
tb.innerHTML = "";
var types = Object.keys(QZ.rec.byType);
for (i = 0; i < types.length; i++) {
var d = QZ.rec.byType[types[i]], tr = el("tr");
tr.appendChild(txt("td", "", types[i] + "（" + d.n + " 题）"));
tr.appendChild(txt("td", "", d.right + " / " + d.n + " 正确"));
tb.appendChild(tr);
}
var tr2 = el("tr");
tr2.appendChild(txt("td", "", "未作答"));
tr2.appendChild(txt("td", "", (QZ.rec.total - QZ.rec.answered) + " 题"));
tb.appendChild(tr2);
}
}
function qzPaperSelfRender() {
var box = byId("qSelfBox");
if (!box) return;
box.innerHTML = "";
if (!PAPER.on || !PAPER.pending.length) { box.hidden = true; return; }
box.hidden = false;
var done = 0, i, pos;
for (i = 0; i < PAPER.pending.length; i++) if (PAPER.judged[PAPER.pending[i]] !== undefined) done++;
var head = el("div", "qselfhead");
head.appendChild(txt("h3", "", "主观题 · 对答案自评"));
head.appendChild(txt("span", "qselfhint",
"已评 " + done + " / " + PAPER.pending.length + "。简答与计算机器判不了，对照参考答案自己判；" +
"判完这个分数才是这场考试的真分数（判一题记一题，进原有的逐题记录）。"));
box.appendChild(head);
for (i = 0; i < PAPER.pending.length; i++) {
pos = PAPER.pending[i];
box.appendChild(qzPaperSelfRow(pos, i + 1));
}
if (typeof renderMath === "function") renderMath(box);
var left = PAPER.pending.length - done;
if (left) {
box.appendChild(txt("p", "qselftip",
"还有 " + left + " 道没评——不评就按「未作答」算，那部分分会是 0。"));
} else {
var sc = qzSimScore(QZ.rec, QZ.sim.fold);
box.appendChild(txt("p", "qselftip",
"全卷已判完：" + sc.est + " / " + sc.total + " 分。错的题下面小结里有「重刷错题」，直接过一遍。"));
}
}
function qzPaperSelfRow(pos, no) {
var q = QZ.list[pos], jv = PAPER.judged[pos];
var row = el("div", "qselfrow" + (jv === undefined ? "" : (jv ? " ok" : " bad")));
row.setAttribute("data-self", String(pos));
var top = el("div", "qselfq");
top.appendChild(txt("span", "qselfno", no + "."));
top.appendChild(txt("span", "qselfstem", qzClip(qzTexPlain(q.it.q || q.ex.q || ""), 70)));
row.appendChild(top);
var meta = el("div", "qselfmeta");
meta.appendChild(txt("span", "", q.kp.name + (q.kp.section ? " · " + q.kp.section : "")));
var per = 0, pi, prow;
if (PAPER.plan) {
for (pi = 0; pi < PAPER.plan.rows.length; pi++) {
prow = PAPER.plan.rows[pi];
if (prow.type === examKeyOf(qzSubject(QZ.sid), q)) {
per = Math.round(prow.score / Math.max(1, prow.want) * 10) / 10;
break;
}
}
}
meta.appendChild(txt("span", "", (q.ex.type || "") +
(per ? " · 本题约 " + per + " 分" : "")));
row.appendChild(meta);
var det = el("details", "qselfans");
det.appendChild(txt("summary", "", "看参考答案"));
var body = el("div", "qselfansbody");
var ans = String(q.ex.a == null ? "" : q.ex.a);
body.innerHTML = codeAwareHtml(ans || "（这道题没写参考答案）");
det.appendChild(body);
row.appendChild(det);
var acts = el("div", "qselfacts");
if (jv === undefined) {
var y = txt("button", "btn small primary", "算我对");
y.type = "button";
y.setAttribute("data-self-ok", String(pos));
y.addEventListener("click", function () { qzPaperJudge(pos, true); });
acts.appendChild(y);
var n = txt("button", "btn small", "算我错");
n.type = "button";
n.setAttribute("data-self-no", String(pos));
n.addEventListener("click", function () { qzPaperJudge(pos, false); });
acts.appendChild(n);
} else {
acts.appendChild(txt("span", "qselfdone", jv ? "已记为答对" : "已记为答错（会进错题，也能标错因）"));
}
row.appendChild(acts);
return row;
}
function qzToggleExpl(force) {
var ex = byId("qExpl"), q = QZ.list[QZ.pos];
var show = (force === undefined) ? ex.hidden : !!force;
if (!show) { ex.hidden = true; byId("qShow").textContent = "看解析"; return; }
qzMetaOpen();
if (ex.getAttribute("data-loaded") === "1" && ex.getAttribute("data-pos") === String(QZ.pos)) {
ex.hidden = false;
byId("qShow").textContent = "收起解析";
return;
}
var html = String(q.ex.a);
if (qzModeOf(q.it) !== "self") html = html.replace(/^<p><b>答案[：:][\s\S]*?<\/b><\/p>/, "");
if (!String(html).replace(/\s/g, "")) html = q.ex.a;
ex.innerHTML = codeAwareHtml(html);
if (qzShufOn() && q.it.o && q.it.o.length >= 3) {
var sh = el("p", "shufhint", "选项已随机排布：解析里提到的 A / B / C 指题目原始顺序，判断时以选项内容为准。");
ex.insertBefore(sh, ex.firstChild);
}
ex.setAttribute("data-pos", String(QZ.pos));
ex.setAttribute("data-loaded", "1");
ex.hidden = false;
renderMath(ex);
byId("qShow").textContent = "收起解析";
}
function qzRestore(st) {
var q = QZ.list[QZ.pos], it = q.it;
var extra;
if (st.mode === "opt") {
qzMarkOpts(st.picked, it.a);
extra = (it.a >= 0) ? "正确答案 " + qzDispLetters([it.a]) : "";
} else if (st.mode === "multi") {
qzMarkOpts(st.picked, it.ma);
byId("qSubWrap").hidden = true;
extra = "正确答案 " + qzDispLetters(it.ma);
} else if (st.mode === "self") {
var opts = byId("qOpts").querySelectorAll(".qopt");
for (var i = 0; i < opts.length; i++) opts[i].disabled = true;
if (st.right) opts[0].className = "qopt right"; else opts[1].className = "qopt wrong";
extra = "参考答案见下方解析";
} else {
byId("qFill").value = st.val || "";
byId("qFill").disabled = true;
byId("qFillCheck").disabled = true;
extra = "参考答案：" + qzPlain(it.e);
}
qzFeedback(st.right, st.right ? "" : extra);
qzToggleExpl(true);
byId("qShow").textContent = "收起解析";
}
function qzNext() {
if (qzSimOn() && !QZ.sim.done) qzSimCapture();
if (QZ.pos >= QZ.list.length - 1) {
if (qzSimOn() && !QZ.sim.done) qzSimSubmit(false);
else qzSummary();
return;
}
QZ.pos++;
qzRenderQ();
}
function qzPrev() {
if (qzSimOn() && !QZ.sim.done) qzSimCapture();
if (QZ.pos === 0) return;
QZ.pos--;
qzRenderQ();
}
function qzSkip() { qzNext(); }
function qzQuit() {
if (QZ.state === "run") {
if (qzSimOn() && !QZ.sim.done) { qzSimSubmit(false); return; }
qzSummary(true);
return;
}
qzExit();
}
function qnumBox(v, label, tone) {
var b = el("div", "qnum" + (tone ? " " + tone : ""));
b.appendChild(txt("b", "", String(v)));
b.appendChild(txt("span", "", label));
return b;
}
function qzMasteryDelta() {
if (!QZ.mt0) return null;
var ids = [], i, kid;
for (i = 0; i < QZ.list.length; i++) {
kid = (QZ.list[i] && QZ.list[i].kp) ? QZ.list[i].kp.id : "";
if (kid && ids.indexOf(kid) < 0) ids.push(kid);
}
var moved = [], up = 0, down = 0;
for (i = 0; i < ids.length; i++) {
var m = qzMasteryOf(QZ.sid, ids[i]);
if (!m) continue;
var from = Object.prototype.hasOwnProperty.call(QZ.mt0, ids[i]) ? QZ.mt0[ids[i]] : "none";
var to = m.tier.key;
var d = (QZ_GOOD[to] || 0) - (QZ_GOOD[from] || 0);
if (from === "none" && (QZ_GOOD[to] || 0) < 3) d = 0;
if (d > 0) up++;
else if (d < 0) down++;
if (d !== 0) moved.push({ name: m.name, kid: ids[i], from: from, to: to, dir: d });
}
moved.sort(function (a, b) { return b.dir - a.dir; });
return { total: ids.length, up: up, down: down, list: moved };
}
function qzBackToMap() {
if (QZ.on) qzExit();
if (typeof pathOpen === "function") { pathOpen(); return; }
if (mapBtn) mapBtn.click();
}
function qzBriefExpl(q) {
if (!q || !q.ex || !q.ex.a) return "";
var html = String(q.ex.a);
if (qzModeOf(q.it) !== "self") html = html.replace(/^<p><b>答案[：:][\s\S]*?<\/b><\/p>/, "");
var txt = html.replace(/<[^>]+>/g, " ");
txt = qzTexPlain(txt);
txt = txt.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
return txt.length > 56 ? txt.slice(0, 56) + "…" : txt;
}
function qzSummary(ended) {
var rec = QZ.rec;
var secs = Math.max(1, Math.round((nowMs() - QZ.startTs) / 1000));
var mm = Math.floor(secs / 60), ss = secs % 60;
var rate = rec.answered ? Math.round(rec.right / rec.answered * 100) : 0;
var mkFold = { total: 0, byType: {} }, mkLose = 0, mkSkip = 0, mkH = 0, mkI;
if (QZ.sim.done) {
for (mkI = 0; mkI < QZ.list.length; mkI++) {
var mq = QZ.list[mkI], mr = qzRecOf(QZ.sid, mq.key), mmk = QZ.sim.mark[mkI];
var answered = !!QZ.sim.picks[mkI];
if (mmk && mmk.g) {
if (answered && mr && mr.r === 1) {
mkFold.total++;
var mkT = examKeyOf(qzSubject(QZ.sid), mq);
mkFold.byType[mkT] = (mkFold.byType[mkT] || 0) + 1;
} else if (answered && mr && mr.r === 0) mkLose++;
else mkSkip++;
}
if (mmk && mmk.h && answered) mkH++;
}
}
qzSum.innerHTML = "";
qzSum.appendChild(txt("h3", "", ended ? "练习结束" : (QZ.sim.done ? "模拟交卷" : "本组完成")));
var subTxt = "用时 " + mm + " 分 " + (ss < 10 ? "0" : "") + ss + " 秒 · 共 " + rec.total +
" 题 · 已答 " + rec.answered + " 题";
if (ended && rec.answered < rec.total) subTxt += " · 未答 " + (rec.total - rec.answered) + " 题";
qzSum.appendChild(txt("div", "qsumsub", subTxt));
if (QZ.sim.done) {
QZ.sim.fold = mkFold;
var sc = qzSimScore(rec, mkFold), sbox = el("div", "qsimres");
sbox.id = "qSimRes";
qzSum.appendChild(sbox);
qzPaintScore();
if (mkFold.total || mkLose || mkSkip || mkH) {
var mkTxt = [], mkGAll = mkFold.total + mkLose;
if (mkGAll) {
mkTxt.push("「蒙的」" + mkGAll + " 道" + (mkLose
? "（蒙对 " + mkFold.total + " 道、答错 " + mkLose + " 道已按错题计）" : ""));
}
if (mkH) mkTxt.push("「想了很久」" + mkH + " 道");
if (mkSkip) mkTxt.push("另有 " + mkSkip + " 道标了但没作答，标记未保留");
qzSum.appendChild(txt("div", "qkpsum", "本次模拟的标记：" + mkTxt.join(" · ")));
if (mkFold.total && sc.estAdj !== sc.est) {
qzSum.appendChild(txt("div", "qkpsum",
"扣掉这 " + mkFold.total + " 道蒙对的题，折算约 " + sc.estAdj + " 分（表面 " + sc.est +
" 分）——这个数才是现在真拿得住的，考前先把它们过一遍。"));
}
}
}
var qhead2 = el("div", "qhead2");
var ring = el("div", "qring");
ring.style.background = "conic-gradient(var(--accent) 0 " + rate + "%, var(--barBg) " + rate +
"% 100%)";
ring.title = "本组正确率：答对 " + rec.right + " / 已答 " + rec.answered;
ring.appendChild(txt("span", "", rate + "%"));
qhead2.appendChild(ring);
var nums = el("div", "qnums");
nums.appendChild(qnumBox(rec.right + " / " + rec.answered, "答对", "ok"));
nums.appendChild(qnumBox(rec.wrong.length, "本次答错", rec.wrong.length ? "warn" : ""));
nums.appendChild(qnumBox(QZ.streakBest || 0, "本轮最长连对", ""));
nums.appendChild(qnumBox(rec.total, "本组题量", ""));
qhead2.appendChild(nums);
qzSum.appendChild(qhead2);
var dlt = qzMasteryDelta();
if (dlt && dlt.total) {
var mtb = el("div", "qmtbox");
var say = "本次涉及 " + dlt.total + " 个考点";
if (dlt.up) say += "，其中 <b>" + dlt.up + " 个</b>掌握度提升";
if (dlt.down) say += (dlt.up ? "、" : "，") + dlt.down + " 个因新错题退了一档";
if (!dlt.up && !dlt.down) say += "，本次没有跨档——把错题连对 3 次改对之后才会升级";
var line = el("div", "");
line.innerHTML = "掌握度变化：" + say;
mtb.appendChild(line);
for (var qi = 0; qi < dlt.list.length && qi < 3; qi++) {
(function (mv) {
var row = el("div", "qmtline");
row.appendChild(txt("span", "", mv.name));
row.appendChild(txt("span", "qmtpill", qzTierOf(mv.from).label));
row.appendChild(txt("span", "", "→"));
row.appendChild(txt("span", "qmtpill " + (mv.dir > 0 ? "up" : "down"),
qzTierOf(mv.to).label));
mtb.appendChild(row);
})(dlt.list[qi]);
}
qzSum.appendChild(mtb);
}
var tb = el("table", "qtable");
tb.id = "qSimTable";
var types = Object.keys(rec.byType);
for (var i = 0; i < types.length; i++) {
var d = rec.byType[types[i]];
var tr = el("tr");
tr.appendChild(txt("td", "", types[i] + "（" + d.n + " 题）"));
tr.appendChild(txt("td", "", d.right + " / " + d.n + " 正确"));
tb.appendChild(tr);
}
var tr2 = el("tr");
tr2.appendChild(txt("td", "", "未作答"));
tr2.appendChild(txt("td", "", (rec.total - rec.answered) + " 题"));
tb.appendChild(tr2);
qzSum.appendChild(tb);
if (QZ.est >= 0 && QZ.est < QZ_EST.length) {
var estO = qzEstOf(QZ.est);
var act = rec.answered ? Math.round(rec.right / rec.answered * 100) : 0;
var vd = qzCalibVerdict(estO.e, act);
var cline = "预估 " + estO.label + " ／ 实际 " + act + "%（" + vd + "）";
if (rec.answered < 5) {
cline += " · 本组不足 5 题，不计入校准历史";
} else {
if (!QZ.calibDone) { qzCalibAdd(QZ.sid, QZ.est, act, rec.answered); QZ.calibDone = true; }
var av0 = qzCalibAvg(qzCalibOf(QZ.sid), 5);
if (av0) cline += " · 近 " + av0.cnt + " 次平均偏差 " + qzCalibDevText(av0.avg) + "（" + av0.tone + "）";
}
qzSum.appendChild(txt("div", "qkpsum", cline));
}
var gsum = 0;
for (i = 0; i < QZ.list.length; i++) if (qzGuessOn(qzRecOf(QZ.sid, QZ.list[i].key))) gsum++;
if (gsum && !QZ.sim.done) {
qzSum.appendChild(txt("div", "qkpsum",
"其中 " + gsum + " 道标了「蒙对」——计为答对，但没真懂，建议单独再过一遍。"));
}
var hsum = 0;
for (i = 0; i < QZ.list.length; i++) if (qzHesOn(qzRecOf(QZ.sid, QZ.list[i].key))) hsum++;
if (hsum && !QZ.sim.done) {
qzSum.appendChild(txt("div", "qkpsum",
"其中 " + hsum + " 道标了「想了很久」——答案是硬推出来的，换个问法不一定还稳。"));
}
if (rec.wrong.length) {
qzSum.appendChild(txt("div", "qwrongh", "错题 " + rec.wrong.length + " 道"));
var byKp = {}, order = [];
for (i = 0; i < rec.wrong.length; i++) {
var kn = rec.wrong[i].kpName || "未归类";
if (!byKp[kn]) { byKp[kn] = 0; order.push(kn); }
byKp[kn]++;
}
order.sort(function (a, b) { return byKp[b] - byKp[a]; });
var kpText = [];
for (i = 0; i < order.length && i < 6; i++) kpText.push(order[i] + " ×" + byKp[order[i]]);
if (order.length > 6) kpText.push("…共 " + order.length + " 个考点");
qzSum.appendChild(txt("div", "qkpsum", "考点分布：" + kpText.join("、")));
var shufed = false;
for (i = 0; i < rec.wrong.length; i++) {
var w1 = rec.wrong[i];
var d1 = w1 && w1.disp ? String(w1.disp).replace(/、/g, "") : "";
var w1raw = w1 && w1.wa ? String(w1.wa).toUpperCase().replace(/、/g, "") : "";
if (d1 && w1raw && d1 !== w1raw) { shufed = true; break; }
}
if (shufed) {
qzSum.appendChild(txt("p", "qwlhint",
"选项在作答时是随机排布的：下面两行的字母对应你当时屏幕上的顺序；在知识点卡片上回看时按原始顺序，字母可能对不上，以选项内容为准。"));
}
var ul = el("ul", "qwrong");
for (i = 0; i < rec.wrong.length; i++) {
(function (w) {
var li = el("li");
var stem = qzTexPlain(w.stem || "");
li.appendChild(txt("span", "qwl-stem", stem.length > 62 ? stem.slice(0, 62) + "…" : stem));
var r = qzRecOf(QZ.sid, w.key);
var times = (r && r.w) ? r.w : 1;
li.appendChild(txt("span", "qwl-meta", w.kpName + " · " + w.type + " · 已错 " + times + " 次"));
if (w.wa !== undefined || w.wm === "self") {
var mineIt = qzItem(QZ.sid, w.kid, w.ei);
var mine = qzWrongBody({ wa: w.wa, wm: w.wm, r: 0 }, mineIt, w.disp, w.ansdisp);
if (mine) li.appendChild(txt("span", "qwl-ans", "本次作答：" + mine));
}
var wq = QZ.list[w.pos];
if (wq) {
var expl = qzBriefExpl(wq);
if (expl) li.appendChild(txt("span", "qwl-expl", "解析：" + expl));
}
var acts = el("div", "qwl-act");
var again = txt("button", "btn small", "重做");
again.type = "button";
again.addEventListener("click", function () {
var one = [];
for (var k = 0; k < QZ.list.length; k++) if (QZ.list[k].key === w.key) { one.push(QZ.list[k]); break; }
if (one.length) qzStartRun(one, "重做错题");
});
acts.appendChild(again);
var card = txt("button", "btn small", "看卡片");
card.type = "button";
card.addEventListener("click", function () {
qzExit();
var node = byId("k-" + w.kid);
if (node) {
var pnt = node.parentNode;
while (pnt && pnt !== document.body) {
if (pnt.tagName === "DETAILS") pnt.open = true;
pnt = pnt.parentNode;
}
}
gotoCard(w.kid, w.ei);
});
acts.appendChild(card);
var rfKey = noteKeyEx(w.kid, w.ei);
var rfBtn = txt("button", "btn small", /^\s*\[反思\]/m.test(noteText(QZ.sid, rfKey)) ? "改反思" : "写反思");
rfBtn.type = "button";
rfBtn.title = "一句话记下这道题错在哪；存进该例题的笔记（前缀 [反思]），之后能搜到";
(function (btn, kid, ei, key, host) {
var box = null;
btn.addEventListener("click", function () {
if (box) {
if (box.parentNode) box.parentNode.removeChild(box);
box = null;
return;
}
box = qzReflectBox(kid, ei, key, btn);
host.appendChild(box);
});
})(rfBtn, w.kid, w.ei, rfKey, li);
acts.appendChild(rfBtn);
li.appendChild(acts);
ul.appendChild(li);
})(rec.wrong[i]);
}
qzSum.appendChild(ul);
}
var acts = el("div", "qacts");
acts.appendChild(qzBtnNode("返回学习台", qzBackToMap, "small primary"));
if (gsum) {
acts.appendChild(qzBtnNode("重刷蒙对题（" + gsum + "）", function () {
var only = [];
for (var k = 0; k < QZ.list.length; k++) {
if (qzGuessOn(qzRecOf(QZ.sid, QZ.list[k].key))) only.push(QZ.list[k]);
}
qzStartRun(only, "重刷蒙对题");
}));
}
if (hsum) {
acts.appendChild(qzBtnNode("重刷不踏实题（" + hsum + "）", function () {
var only = [];
for (var k = 0; k < QZ.list.length; k++) {
if (qzHesOn(qzRecOf(QZ.sid, QZ.list[k].key))) only.push(QZ.list[k]);
}
qzStartRun(only, "重刷不踏实题");
}));
}
if (rec.wrong.length) {
acts.appendChild(qzBtnNode("重刷错题", function () {
var only = [];
for (var k = 0; k < QZ.list.length; k++) {
for (var j = 0; j < rec.wrong.length; j++) if (QZ.list[k].key === rec.wrong[j].key) { only.push(QZ.list[k]); break; }
}
qzStartRun(only, "重刷错题");
}));
}
acts.appendChild(qzBtnNode(QZ.kpRun
? (QZ.kpMode === "wrong" ? "再练一遍这几道错题" : (QZ.kpMode === "ever" ? "再练一遍曾错题" : "再练一遍这个考点"))
: "再来一组", function () {
if (QZ.kpRun) {
var kid = QZ.kpRun, m = QZ.kpMode || "all";
qzStartRun(qzKpPoolMode(QZ.sid, kid, m),
m === "wrong" ? "考点错题" : (m === "ever" ? "考点曾错过" : "考点练习"), kid, m);
} else {
qzStartRun(qzBuildList(), "再来一组");
}
}));
var wl = qzWeakList(QZ.sid);
if (wl.length) {
acts.appendChild(qzBtnNode("薄弱知识点（" + wl.length + "）", function () {
qzShow("setup");
qzRenderSetup();
var box = byId("qWeak");
if (box && box.scrollIntoView) box.scrollIntoView({ block: "center" });
}));
}
acts.appendChild(qzBtnNode("返回设置", function () { qzShow("setup"); qzRenderSetup(); }));
qzSum.appendChild(acts);
qzShow("sum");
if (PAPER.on) qzPaperSelfRender();
window.scrollTo(0, 0);
}
var QZ_RF_Q = "① 错在哪一步（审题／想公式／算错）② 这属于哪个题型 ③ 换个问法还认得出吗";
function qzReflectSave(sid, kid, ei, text) {
var key = noteKeyEx(kid, ei);
var old = noteText(sid, key);
var body = String(text == null ? "" : text).replace(/\s+/g, " ").replace(/^ +| +$/g, "");
if (!body) return false;
var line = "[反思] " + body;
var lines = old ? String(old).split("\n") : [], out = [], i, put = false;
for (i = 0; i < lines.length; i++) {
if (/^\s*\[反思\]/.test(lines[i])) {
if (!put) { out.push(line); put = true; }
continue;
}
if (lines[i].replace(/\s+/g, "")) out.push(lines[i]);
}
if (!put) out.push(line);
return setNote(sid, key, out.join("\n"));
}
function qzReflectBox(kid, ei, key, btn) {
var wrap = el("div", "qrfwrap");
var ta = el("textarea", "qrfin");
ta.rows = 2;
ta.placeholder = "一句话就行 —— " + QZ_RF_Q;
ta.setAttribute("aria-label", "这道题的反思");
var old = noteText(QZ.sid, key);
ta.value = qzReflectText(old);
wrap.appendChild(ta);
var save = txt("button", "btn small primary", "保存");
save.type = "button";
var shut = txt("button", "btn small", "收起");
shut.type = "button";
wrap.appendChild(save);
wrap.appendChild(shut);
save.addEventListener("click", function () {
if (!qzReflectSave(QZ.sid, kid, ei, ta.value)) {
qzToast("先写一句再保存");
ta.focus();
return;
}
btn.textContent = "改反思";
wrap.innerHTML = "";
wrap.appendChild(txt("span", "qrfdone", "已记进这道例题的笔记（卡片里能看到）"));
qzToast("反思已保存");
});
shut.addEventListener("click", function () {
if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
});
ta.focus();
return wrap;
}
function qzBtnNode(label, fn, cls) {
var b = txt("button", "btn " + (cls || "small"), label);
b.type = "button";
b.addEventListener("click", fn);
return b;
}
function qzKey(e) {
if (!QZ.on || QZ.state !== "run") return;
var tag = (e.target && e.target.tagName) ? String(e.target.tagName).toUpperCase() : "";
var inField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
var k = e.key || "";
if (k === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); qzQuit(); return; }
if (tag === "BUTTON" && (k === "Enter" || k === " " || k === "Spacebar")) return;
if (inField) {
if (k === "Enter") {
e.preventDefault(); e.stopImmediatePropagation();
if (!QZ.done[QZ.pos] && qzModeOf(QZ.list[QZ.pos].it) === "fill") qzCheckFill();
else qzNext();
}
return;
}
var q = QZ.list[QZ.pos];
if (!q) return;
var mode = qzModeOf(q.it);
var low = k.toLowerCase();
if (qzSimOn() && !QZ.sim.done && (low === "g" || low === "h")) {
e.preventDefault(); e.stopImmediatePropagation();
qzSimToggleMark(low);
return;
}
if (low === "g") {
if (QZ.done[QZ.pos] && QZ.done[QZ.pos].right) {
e.preventDefault(); e.stopImmediatePropagation();
qzToggleGuessCur();
}
return;
}
if (low === "h") {
if (QZ.done[QZ.pos]) {
e.preventDefault(); e.stopImmediatePropagation();
qzToggleHesCur();
}
return;
}
var idx = -1;
if (low.length === 1 && QMARKS.toLowerCase().indexOf(low) >= 0) idx = QMARKS.toLowerCase().indexOf(low);
if (low.length === 1 && "123456".indexOf(low) >= 0) idx = parseInt(low, 10) - 1;
if (idx >= 0 && (mode === "opt" || mode === "multi") && idx < q.it.o.length) {
e.preventDefault(); e.stopImmediatePropagation();
if (mode === "multi") qzToggleByIndex(idx);
else qzAnswer(qzOrigAt(idx));
return;
}
if (k === " " || k === "Spacebar") {
e.preventDefault(); e.stopImmediatePropagation();
qzSkip();
return;
}
if (k === "Enter") {
e.preventDefault(); e.stopImmediatePropagation();
if (qzSimOn() && !QZ.sim.done) { qzSimCapture(); qzNext(); return; }
if (!QZ.done[QZ.pos] && mode === "fill") { qzCheckFill(); return; }
if (!QZ.done[QZ.pos] && mode === "multi") { qzSubmitMulti(); return; }
if (!QZ.done[QZ.pos]) { qzToggleExpl(true); return; }
qzNext();
return;
}
if (k === "ArrowLeft") { e.preventDefault(); e.stopImmediatePropagation(); qzPrev(); return; }
if (k === "ArrowRight") { e.preventDefault(); e.stopImmediatePropagation(); qzNext(); return; }
if (k === "/" || k === "?") { e.preventDefault(); e.stopImmediatePropagation(); return; }
}
function qzHideToast() {
var t = byId("toast");
if (!t) return;
if (TOAST_TIMER) { clearTimeout(TOAST_TIMER); TOAST_TIMER = null; }
t.classList.remove("show", "out");
}
function qzToast(msg) { showToast(msg, 2400); }
function userSubjectList() {
var a = lsGet(LS_USER, null), out = [], i, s;
if (!Array.isArray(a)) return out;
for (i = 0; i < a.length; i++) {
s = a[i];
if (!s || typeof s !== "object" || String(s.id == null ? "" : s.id) === "") continue;
out.push(s);
}
return out;
}
function saveUserSubjectList(arr) { lsPut(LS_USER, JSON.stringify(arr)); }
function isBuiltinId(id) {
var list = userSubjectList();
for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return false;
return true;
}
function applyUserSubjects() {
var arr = userSubjectList(), i, j, s, hit;
for (i = 0; i < arr.length; i++) {
s = arr[i];
if (!s || typeof s.id !== "string" || !s.id || !Array.isArray(s.knowledgePoints)) continue;
if (!s.knowledgePoints.length) continue;
hit = false;
for (j = 0; j < DATA.subjects.length; j++) if (DATA.subjects[j].id === s.id) { hit = true; break; }
if (hit) continue;
s.user = true;
DATA.subjects.push(s);
}
}
function syncUserToData() {
var keep = [], i;
for (i = 0; i < DATA.subjects.length; i++) if (!DATA.subjects[i].user) keep.push(DATA.subjects[i]);
DATA.subjects = keep;
applyUserSubjects();
var ok = false;
for (i = 0; i < DATA.subjects.length; i++) if (DATA.subjects[i].id === SID) { ok = true; break; }
if (!ok) { var vv = visSubjects(); SID = vv.length ? vv[0].id : DATA.subjects[0].id; }
QZ.sid = null;
QZIDX = null;
QZITEM = null;
KPMAP = null;
}
function subjectById(sid) {
for (var i = 0; i < DATA.subjects.length; i++) if (DATA.subjects[i].id === sid) return DATA.subjects[i];
return null;
}
function isUserSubject(sid) { var s = subjectById(sid); return !!(s && s.user); }
var LS_ARCH = "review.archived.v1";
function archOverrides() {
var m = lsGet(LS_ARCH, null);
return (m && typeof m === "object" && m.length === undefined) ? m : {};
}
function archivedOf(sid) {
var m = archOverrides(), s = subjectById(sid);
if (has0(m, sid)) return !!m[sid];
return !!(s && s.archived);
}
function setArchived(sid, on) {
var m = archOverrides();
m[sid] = !!on;
lsSet(LS_ARCH, m);
navIdx.sid = null;
navIdx.list = null;
}
function visSubjects() {
var out = [], i;
for (i = 0; i < DATA.subjects.length; i++) {
if (!archivedOf(DATA.subjects[i].id)) out.push(DATA.subjects[i]);
}
return out;
}
function normSubject(raw, idx) {
if (!raw || typeof raw !== "object" || raw.length !== undefined) return { ok: false, err: "不是一个科目对象" };
var name = String(raw.name == null ? "" : raw.name).replace(/\s+/g, " ").replace(/^ | $/g, "");
if (!name) return { ok: false, err: "缺少 name（科目名）" };
var pts = raw.knowledgePoints;
if (Array.isArray(pts) === false || !pts.length) return { ok: false, err: "knowledgePoints 必须是非空数组" };
var out = [], warn = [], used = {}, i, p, pid, pname, k, one;
for (i = 0; i < pts.length; i++) {
p = pts[i];
if (!p || typeof p !== "object") { warn.push("第 " + (i + 1) + " 条不是对象，已跳过"); continue; }
pname = String(p.name == null ? "" : p.name).replace(/\s+/g, " ").replace(/^ | $/g, "");
if (!pname) { warn.push("第 " + (i + 1) + " 条缺 name，已跳过"); continue; }
one = {};
for (k in p) if (has0(p, k)) one[k] = p[k];
pid = String(p.id == null ? "" : p.id).replace(/[^\w\-]/g, "");
if (!pid || used[pid]) pid = "p" + (i + 1);
while (used[pid]) pid = pid + "x";
used[pid] = 1;
one.id = pid;
one.name = pname;
one.section = String(p.section == null ? "" : p.section) || "未分章";
one.level = /^[ABC]$/.test(String(p.level)) ? String(p.level) : "B";
one.source = String(p.source == null ? "" : p.source) || "自建资料";
one.content = String(p.content == null ? "" : p.content);
one.trap = String(p.trap == null ? "" : p.trap);
one.action = String(p.action == null ? "" : p.action);
out.push(one);
}
if (!out.length) return { ok: false, err: "没有一条可用的知识点（每条至少要有 name）" };
var sub = {}, sid = String(raw.id == null ? "" : raw.id).replace(/[^\w\-]/g, "");
for (k in raw) if (has0(raw, k) && k !== "knowledgePoints") sub[k] = raw[k];
sub.id = sid || ("u" + (Date.now() % 100000) + String(idx || 0));
sub.name = name;
sub.user = true;
sub.createdAt = raw.createdAt || new Date().toISOString().slice(0, 10);
sub.knowledgePoints = out;
return { ok: true, sub: sub, warn: warn };
}
function parseImport(text) {
var o;
try { o = JSON.parse(String(text == null ? "" : text)); }
catch (e) { return { ok: false, err: "JSON 解析失败：" + e.message }; }
var arr = Array.isArray(o) ? o : (o && Array.isArray(o.subjects) ? o.subjects : [o]);
if (!arr.length) return { ok: false, err: "文件里没有科目" };
var subs = [], warn = [], i, r;
for (i = 0; i < arr.length && i < 20; i++) {
r = normSubject(arr[i], i);
if (!r.ok) return { ok: false, err: "第 " + (i + 1) + " 个科目：" + r.err };
if (r.warn && r.warn.length) warn = warn.concat(r.warn);
subs.push(r.sub);
}
return { ok: true, subs: subs, warn: warn };
}
function parseOutline(text) {
var lines = String(text == null ? "" : text).split(/\r?\n/);
var name = "", sec = "未分章", pts = [], cur = null, i, ln, m, body;
for (i = 0; i < lines.length; i++) {
ln = lines[i];
if (/^\s*$/.test(ln)) continue;
m = ln.match(/^\s{0,3}#\s+(.+?)\s*#*\s*$/) || ln.match(/^\s{0,3}科目[：:]\s*(.+?)\s*$/);
if (m && !name) { name = m[1]; continue; }
m = ln.match(/^\s{0,3}##\s+(.+?)\s*#*\s*$/) || ln.match(/^\s{0,3}章节[：:]\s*(.+?)\s*$/);
if (m) { sec = m[1]; cur = null; continue; }
m = ln.match(/^\s{0,3}###\s+(.+?)\s*#*\s*$/) || ln.match(/^\s{0,3}知识点[：:]\s*(.+?)\s*$/);
if (m) {
cur = { id: "p" + (pts.length + 1), name: m[1], section: sec, level: "B",
source: "自建资料", content: "", trap: "", action: "" };
pts.push(cur);
continue;
}
if (!cur) continue;
body = ln.replace(/^\s*(?:[-*·]|\d+[.)])\s+/, "").replace(/\s+$/, "");
if (!body) continue;
if (/^易错[：:]/.test(body)) { cur.trap += (cur.trap ? "<br>" : "") + body.replace(/^易错[：:]\s*/, ""); continue; }
if (/^(?:最低拿分动作|动作)[：:]/.test(body)) { cur.action += (cur.action ? "<br>" : "") + body.replace(/^(?:最低拿分动作|动作)[：:]\s*/, ""); continue; }
cur.content += (cur.content ? "<br>" : "") + body;
}
if (!name) return { ok: false, err: "第一行请写「# 科目名」" };
if (!pts.length) return { ok: false, err: "至少写一个「### 知识点名」小节" };
return {
ok: true,
subs: [{ id: "u" + (Date.now() % 100000), name: name, user: true,
createdAt: new Date().toISOString().slice(0, 10), knowledgePoints: pts }],
warn: []
};
}
function commitImport(subs) {
var list = userSubjectList(), i, j, s, at, added = 0, rep = 0;
for (i = 0; i < subs.length; i++) {
s = subs[i];
if (isBuiltinId(s.id)) {
var taken = {}, base = s.id, n = 2;
for (j = 0; j < DATA.subjects.length; j++) taken[DATA.subjects[j].id] = 1;
while (taken[s.id]) { s.id = base + "-" + n; n++; }
}
at = -1;
for (j = 0; j < list.length; j++) if (list[j] && list[j].id === s.id) { at = j; break; }
if (at >= 0) { list[at] = s; rep++; } else { list.push(s); added++; }
}
saveUserSubjectList(list);
syncUserToData();
if (subs.length) SID = subs[0].id;
lsSet(LS_ACTIVE, SID);
resetFilters();
renderAll();
return { added: added, replaced: rep, first: subs.length ? subs[0].name : "" };
}
function deleteUserSubject(sid) {
var list = userSubjectList(), out = [], i, hit = false;
for (i = 0; i < list.length; i++) { if (list[i].id === sid) { hit = true; continue; } out.push(list[i]); }
if (!hit) return false;
saveUserSubjectList(out);
syncUserToData();
lsSet(LS_ACTIVE, SID);
resetFilters();
renderAll();
return true;
}
function downloadText(fname, text, mime) {
try {
var type = mime || (/\.json$/i.test(fname) ? "application/json" : "text/markdown");
var blob = new Blob([text], { type: type + ";charset=utf-8" });
var url = URL.createObjectURL(blob);
var a = document.createElement("a");
a.href = url;
a.download = fname;
document.body.appendChild(a);
a.click();
setTimeout(function () {
if (a.parentNode) a.parentNode.removeChild(a);
try { URL.revokeObjectURL(url); } catch (e) {}
}, 600);
return true;
} catch (e) { return false; }
}
var GW_STAGES = [
{ k: 0, name: "小白",   min: 0,  tip: "先把目录翻一遍，挑三个最眼熟的知识点开始，别从第一章硬啃。" },
{ k: 1, name: "入门",   min: 15, tip: "有点概念了：保持每天一两个知识点，宁可少、不要断。" },
{ k: 2, name: "打底",   min: 35, tip: "框架在成形：开始把易错点和错题写进笔记，后面复习全靠它。" },
{ k: 3, name: "上手",   min: 55, tip: "过半了：刷题优先挑「薄弱」「危险」的考点，别平均用力。" },
{ k: 4, name: "熟练",   min: 75, tip: "只差收尾：把「待复核」（蒙对 / 想了很久）的题清干净。" },
{ k: 5, name: "大佬",   min: 92, tip: "本科目基本拿下：换成「按遗忘曲线」维持手感，别再从头刷。" }
];
function gwStageOf(pct) {
var st = GW_STAGES[0], i;
for (i = 0; i < GW_STAGES.length; i++) if (pct >= GW_STAGES[i].min) st = GW_STAGES[i];
return st;
}
var TD_FIX_MAX = 3, TD_NEW_MAX = 2, TD_PER_KP = 3, TD_REV_MAX = 2;
var TD_FIX_CAP = 9, TD_REV_CAP = 4, TD_NEW_CAP = 4;
var TD_FIX_STEP = 20, TD_BIG_STEP = 40;
var TD_CONS_W = 3;
function tdQuota() {
var n = 0;
try { n = studyStreak().today || 0; } catch (e) { n = 0; }
var a = Math.floor(n / TD_FIX_STEP), b = Math.floor(n / TD_BIG_STEP);
if (a > TD_FIX_CAP - TD_FIX_MAX) a = TD_FIX_CAP - TD_FIX_MAX;
if (b > TD_REV_CAP - TD_REV_MAX) b = TD_REV_CAP - TD_REV_MAX;
if (b > TD_NEW_CAP - TD_NEW_MAX) b = TD_NEW_CAP - TD_NEW_MAX;
return { fix: TD_FIX_MAX + a, rev: TD_REV_MAX + b, fresh: TD_NEW_MAX + b };
}
var TD_WHY_MIN = 2, TD_WHY_MAX = 10;
var TODAY_TIP = "";
function paintGrowthTip() {
var tip = document.querySelector("#growth .gwtip");
if (tip && TODAY_TIP) tip.textContent = "下一步：照下面的「今日路线」走就行——" + TODAY_TIP + "。";
}
var SYNC_BOOT = { on: false, shown: false, warn: false, okNote: false, note: "", timer: null, showTimer: null, noteTimer: null, done: true };
var SYNC_BOOT_KICKED = false;
var SYNC_BOOT_MAX_MS = 12000;
var SYNC_BOOT_SHOW_MS = 2500;
var SYNC_BOOT_NOTE_MS = 2400;
function syncBootBegin() {
if (!syncAdapter()) return;
if (SYNC_BOOT.timer) clearTimeout(SYNC_BOOT.timer);
if (SYNC_BOOT.showTimer) clearTimeout(SYNC_BOOT.showTimer);
if (SYNC_BOOT.noteTimer) { clearTimeout(SYNC_BOOT.noteTimer); SYNC_BOOT.noteTimer = null; }
SYNC_BOOT.on = true;
SYNC_BOOT.shown = false;
SYNC_BOOT.warn = false;
SYNC_BOOT.okNote = false;
SYNC_BOOT.done = false;
SYNC_BOOT.note = "";
SYNC_BOOT.showTimer = setTimeout(function () {
SYNC_BOOT.showTimer = null;
if (!SYNC_BOOT.on || SYNC_BOOT.done) return;
SYNC_BOOT.shown = true;
syncBootPaint();
}, SYNC_BOOT_SHOW_MS);
SYNC_BOOT.timer = setTimeout(function () {
SYNC_BOOT.timer = null;
syncBootEnd(true, true);
}, SYNC_BOOT_MAX_MS);
syncBootPaint();
}
function syncBootPullDone(changed) {
if (!SYNC_BOOT.on || SYNC_BOOT.done) return;
syncBootEnd(true, false, changed === true);
}
function syncBootNote(text, ms, warn, okNote) {
SYNC_BOOT.note = text;
SYNC_BOOT.warn = !!warn;
SYNC_BOOT.okNote = !!okNote;
syncBootPaint();
if (SYNC_BOOT.noteTimer) clearTimeout(SYNC_BOOT.noteTimer);
SYNC_BOOT.noteTimer = setTimeout(function () {
SYNC_BOOT.noteTimer = null;
if (SYNC_BOOT.on) return;
SYNC_BOOT.note = "";
SYNC_BOOT.warn = false;
SYNC_BOOT.okNote = false;
syncBootPaint();
}, ms);
}
function syncBootEnd(ok, quiet, changed) {
if (SYNC_BOOT.timer) { clearTimeout(SYNC_BOOT.timer); SYNC_BOOT.timer = null; }
if (SYNC_BOOT.showTimer) { clearTimeout(SYNC_BOOT.showTimer); SYNC_BOOT.showTimer = null; }
if (SYNC_BOOT.done) return;
SYNC_BOOT.done = true;
SYNC_BOOT.on = false;
SYNC_BOOT.shown = false;
if (SYNC_BOOT.noteTimer) { clearTimeout(SYNC_BOOT.noteTimer); SYNC_BOOT.noteTimer = null; }
if (!ok && !quiet) {
syncBootNote("云端暂时没连上，先按本机记录显示", 6000, true);
return;
}
if (ok && changed) {
syncBootNote("已带入云端最新记录", SYNC_BOOT_NOTE_MS, false, true);
return;
}
SYNC_BOOT.note = "";
SYNC_BOOT.warn = false;
SYNC_BOOT.okNote = false;
syncBootPaint();
}
function syncBootPaint() {
var box = byId("todayRoute");
if (!box) return;
var node = byId("tdSyncHint");
var text = SYNC_BOOT.on ? (SYNC_BOOT.shown ? "正在核对云端记录…" : "") : (SYNC_BOOT.note || "");
if (!text) {
if (node && node.parentNode) node.parentNode.removeChild(node);
return;
}
if (!node) {
node = el("p", "tdsync");
node.id = "tdSyncHint";
node.appendChild(el("i"));
node.appendChild(txt("span", "", ""));
}
node.className = "tdsync" + (SYNC_BOOT.warn ? " is-warn" : (SYNC_BOOT.okNote ? " is-done" : ""));
node.lastChild.textContent = text;
if (node.parentNode !== box) {
var head = box.querySelector(".tdhead");
if (head && head.parentNode === box) box.insertBefore(node, head.nextSibling);
else box.insertBefore(node, box.firstChild);
}
}
function todayWhy(mt, days, km) {
var bits = [];
if (mt.tier.key === "master") {
bits.push(km && km.due ? "已掌握，" + km.due + " 道到期该复习" : "已掌握");
} else if (mt.open) bits.push("没改对 " + mt.open + " 道" + (mt.cons ? "（巩固中 " + mt.cons + "）" : ""));
else if (mt.guess) bits.push("全改对但 " + mt.guess + " 道是蒙的");
else if (mt.errs) bits.push("曾错 " + mt.errs + " 次，已改对" + (mt.errs >= 2 ? "（易反复）" : ""));
else bits.push("已全部改对，巩固一下");
if (days >= 1) bits.push(Math.floor(days) + " 天没碰");
else bits.push("今天动过");
return bits.join(" · ");
}
function todayRoute(sid) {
var out = { fix: [], rev: [], fresh: [], hold: [], read: null, why: null, fade: null, questions: 0, empty: "" }, i, j, k, mt, days, lv, sc, n;
var sub = subjectById(sid);
if (!sub || !QZ_READY) { out.empty = "本科目没有题库，今日路线用不上"; return out; }
var cand = [], hold = [], now = nowMs(), list = qzMasteryList(sid), quota = tdQuota();
var byKp = {}, poolAll = qzPoolOf(sid), pid;
for (i = 0; i < poolAll.length; i++) {
pid = poolAll[i].kp.id;
if (!byKp[pid]) byKp[pid] = [];
byKp[pid].push(poolAll[i]);
}
for (i = 0; i < list.length; i++) {
mt = list[i];
k = mt.tier.key;
if (k !== "danger" && k !== "weak" && k !== "review" && k !== "master") continue;
n = (byKp[mt.kid] || []).length;
if (!n) continue;
days = mt.last ? Math.max(0, (now - mt.last) / 86400000) : 99;
lv = mt.lv === "A" ? 3 : (mt.lv === "B" ? 2 : 1);
var km = qzKpMemOf(sid, mt.kid);
if (k === "master" && !km.due) continue;
var unseen = mt.total - mt.done;
if (!(km.due > 0 || unseen > 0)) {
hold.push({ kid: mt.kid, name: mt.name, section: mt.section, lv: mt.lv, n: n, total: mt.total, done: mt.done,
open: mt.open, cons: mt.cons, errs: mt.errs, guess: mt.guess, last: mt.last });
continue;
}
var wrongN = mt.open - mt.cons;
if (wrongN < 0) wrongN = 0;
var base = wrongN * 10 + mt.cons * TD_CONS_W + qzNum(mt.errs) * 2 + qzNum(mt.guess) * 8
+ km.due * 2 + (1 - km.minR) * 6 + lv;
var hub = kgHubOf(sid, mt.kid);
sc = base * kgValOf(sid, mt.kid, k, mt.last, now);
cand.push({
kid: mt.kid, name: mt.name, section: mt.section, lv: mt.lv, n: n,
why: todayWhy(mt, days, km) + (hub >= 0.7 ? " · 枢纽点（被引 " + kgIndegOf(mt.kid) + " 处）" : ""),
score: sc,
tag: k === "master" ? "复习" : "补漏"
});
}
cand.sort(function (a, b) { return b.score - a.score; });
var fixC = [], revC = [], ci;
for (ci = 0; ci < cand.length; ci++) {
if (cand[ci].tag === "复习") { if (revC.length < quota.rev) revC.push(cand[ci]); }
else if (fixC.length < quota.fix) fixC.push(cand[ci]);
}
out.fix = fixC;
out.rev = revC;
hold.sort(function (a, b) { return (b.cons - a.cons) || (b.open - a.open) || (b.last - a.last); });
out.hold = hold;
var whyPool = {}, whyRec, wn;
for (i = 0; i < poolAll.length; i++) {
whyRec = qzRecOf(sid, poolAll[i].key);
if (!whyRec || !qzOpenRec(whyRec) || !whyRec.wh) continue;
for (j = 0; j < WHY_CODES.length; j++) {
if (!qzWhyOn(whyRec, WHY_CODES[j].k)) continue;
if (!whyPool[WHY_CODES[j].k]) whyPool[WHY_CODES[j].k] = 0;
whyPool[WHY_CODES[j].k]++;
}
}
var bestWhy = null;
for (j = 0; j < WHY_CODES.length; j++) {
wn = whyPool[WHY_CODES[j].k] || 0;
if (wn < TD_WHY_MIN) continue;
if (!bestWhy || wn > bestWhy.n) {
bestWhy = { code: WHY_CODES[j].k, label: WHY_CODES[j].label, tip: WHY_CODES[j].tip, n: wn };
}
}
out.why = bestWhy;
var fd = qzFadePoolOf(sid, now);
out.fade = fd.n ? fd : null;
var P = (typeof PATH !== "undefined" && PATH && PATH.subjects) ? PATH : null;
var pi = P ? pathIndexOf(sid) : -1;
if (pi >= 0) {
var p = P.subjects[pi], st = p.stages || [], gi, pts, ks, kid2, kp2, mt2, seg;
for (gi = 0; gi < st.length && out.fresh.length < quota.fresh; gi++) {
pts = st[gi].pts || [];
for (j = 0; j < pts.length && out.fresh.length < quota.fresh; j++) {
ks = pts[j].k || [];
for (k = 0; k < ks.length && out.fresh.length < quota.fresh; k++) {
kid2 = ks[k];
mt2 = qzMasteryOf(sid, kid2);
if (!mt2 || !mt2.total) continue;
if (isCountedDoneOf(sid, kid2)) continue;
if (mt2.tier.key !== "none" && mt2.tier.key !== "partial") continue;
n = (byKp[kid2] || []).length;
if (!n) continue;
kp2 = qzKpOf(sub, kid2);
if (!kp2) continue;
seg = "第 " + (st[gi].no || (gi + 1)) + " 段「" + (st[gi].t || "") + "」· ";
out.fresh.push({
kid: kid2, name: kp2.name || kid2, section: kp2.section || "", lv: kp2.level || "", n: n,
why: mt2.done > 0 ? (seg + "已刷 " + mt2.done + "/" + mt2.total + " 题，还剩 " + (mt2.total - mt2.done) + " 题")
: (seg + "还没开始"),
tag: "推进",
part: mt2.done > 0
});
}
}
}
}
var picks = out.fix.concat(out.rev).concat(out.fresh);
if (typeof lecSecs === "function") {
var secs0 = lecSecs(sid), si0, gd0, smap = {}, psec, hit;
for (si0 = 0; si0 < secs0.length; si0++) smap[secs0[si0].sec] = si0;
for (i = 0; i < picks.length && !out.read; i++) {
psec = picks[i].section;
if (!psec || smap[psec] === undefined) continue;
hit = smap[psec];
gd0 = lecGotOf(sid, secs0[hit].kids);
if (gd0 < secs0[hit].kids.length) out.read = { si: hit, sec: secs0[hit].sec, n: secs0[hit].kids.length, got: gd0 };
}
if (!out.read) {
for (si0 = 0; si0 < secs0.length; si0++) {
gd0 = lecGotOf(sid, secs0[si0].kids);
if (gd0 < secs0[si0].kids.length) {
out.read = { si: si0, sec: secs0[si0].sec, n: secs0[si0].kids.length, got: gd0 };
break;
}
}
}
}
var dueTotal = 0;
for (i = 0; i < picks.length; i++) {
var pk = byKp[picks[i].kid] || [], pn = 0, pj;
for (pj = 0; pj < pk.length; pj++) if (qzIsDue(qzRecOf(sid, pk[pj].key), now)) pn++;
dueTotal += Math.min(TD_PER_KP, pn);
}
if (dueTotal) out.questions = dueTotal;
else for (i = 0; i < picks.length; i++) out.questions += Math.min(TD_PER_KP, picks[i].n);
if (!picks.length) out.empty = "本科目的点都推到头了，也没有欠账——去刷整卷，或者换个科目。";
return out;
}
function todayRow(p, i) {
var li = el("li", "tdrow");
li.appendChild(txt("span", "tdno", String(i + 1)));
var main = el("div", "tdmain");
var top = el("div", "tdtop");
top.appendChild(txt("span", "tdname", p.name));
top.appendChild(txt("span", "tdtag " + (p.tag === "推进" ? "tdtag-new" : "tdtag-fix"), p.tag));
main.appendChild(top);
main.appendChild(txt("div", "tdwhy", p.why + (p.section ? " · " + p.section : "")));
li.appendChild(main);
var b = txt("button", "tdbtn", "练");
b.type = "button";
b.title = "只练这个点（" + p.n + " 道）" + (p.tag === "复习" ? "；选项顺序打乱" : "；选项保持原序");
b.setAttribute("data-today", p.kid);
(function (kid, keep) {
b.addEventListener("click", function () { qzPracticeKp(kid, "all", keep); });
})(p.kid, p.tag !== "复习");
li.appendChild(b);
return li;
}
function fdPctText(minR, maxR) {
if (maxR < 0.005) return "预计还记得不到 1%";
var lo = Math.floor(minR * 100), hi = Math.ceil(maxR * 100);
if (hi > 79) hi = 79;
if (lo >= hi) lo = hi - 1;
if (lo < 0) lo = 0;
return "预计还记得 " + lo + "%–" + hi + "%";
}
function todayFadeRow(f) {
var rd = el("div", "tdfade");
rd.appendChild(txt("span", "fdtag", "快忘了"));
var dm = el("div", "fdmain");
dm.appendChild(txt("div", "fdname", "最可能忘的 " + f.n + " 道"));
dm.appendChild(txt("div", "fdwhy", (f.total > f.n
? ("全科 " + f.total + " 道到期 · 跨 " + f.pts + " 个考点 · ")
: ("本科目到期的 " + f.n + " 道全在这里 · ")) + fdPctText(f.minR, f.maxR)));
rd.appendChild(dm);
var b = txt("button", "tdbtn", "复习这 " + f.n + " 道");
b.type = "button";
b.title = "把本科目到期题里预测最可能忘的 " + f.n + " 道凑成一组（不论知识点，按可提取性从低到高；" +
"每题只进组一次，答对后短期内不会再插队）";
b.setAttribute("data-fade-go", "1");
b.addEventListener("click", function () { qzFadeDrill(SID); });
rd.appendChild(b);
return rd;
}
function todayWhyRow(w) {
var rd = el("div", "tdread tdwhygrp");
rd.appendChild(txt("span", "rdtag", "错因组"));
var dm = el("div", "rdmain");
dm.appendChild(txt("div", "rdname", w.label + " · " + w.n + " 道还没改对"));
dm.appendChild(txt("div", "rdwhy", w.tip));
rd.appendChild(dm);
var b = txt("button", "tdbtn", "一起刷");
b.type = "button";
b.title = "把本科目标了「" + w.label + "」且还没改对的题跨知识点凑成一组（最多 " + TD_WHY_MAX + " 道）";
b.setAttribute("data-why-go", w.code);
(function (code) {
b.addEventListener("click", function () { qzWhyDrill(SID, code); });
})(w.code);
rd.appendChild(b);
return rd;
}
function dayKey(off) {
var d = new Date(); d.setDate(d.getDate() - off);
return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
}
function dayKeyOf(ms) {
var t = normT(ms);
if (!t) return "";
var d = new Date(t);
return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
}
function studyStreak() {
var seen = {}, todayN = 0, tk = dayKey(0), sid, k, mp, key, rec, dk;
function mark(ms) {
dk = dayKeyOf(ms);
if (dk) seen[dk] = true;
return dk;
}
var quiz = (SNAP && SNAP.quiz) || {};
for (sid in quiz) {
if (!has0(quiz, sid)) continue;
mp = quiz[sid] || {};
for (key in mp) {
if (!has0(mp, key)) continue;
rec = mp[key];
if (!rec) continue;
dk = mark(rec.t);
if (dk && dk === tk) todayN++;
}
}
var teach = (SNAP && SNAP.teach) || {};
for (sid in teach) {
if (!has0(teach, sid)) continue;
mp = teach[sid] || {};
for (key in mp) {
if (!has0(mp, key)) continue;
rec = mp[key];
if (!rec) continue;
mark(rec.t);
mark(rec.lt);
}
}
if (todayN && !seen[tk]) seen[tk] = true;
var start = seen[tk] ? 0 : (seen[dayKey(1)] ? 1 : -1), streak = 0;
if (start >= 0) while (seen[dayKey(start + streak)]) streak++;
return { streak: streak, today: todayN };
}
function todayHoldRow(hold) {
var box = el("div", "tdhold");
box.setAttribute("data-hold", String(hold.length));
var hd = el("div", "tdholdhead");
hd.appendChild(txt("span", "tdholdtag", "今日已练"));
hd.appendChild(txt("span", "tdholdnote", "今天练过、还没到期 · 不占上面名额，到期自己回来"));
box.appendChild(hd);
var ul = el("ul", "tdholdlist"), i, p, li, meta, b;
for (i = 0; i < hold.length && i < 3; i++) {
p = hold[i];
li = el("li", "tdholdrow");
li.appendChild(txt("span", "tdholdname", p.name));
meta = p.cons > 0 ? ("巩固中 " + p.cons + " 道")
: (p.open > 0 ? ("未改正 " + p.open + " 道") : (p.guess > 0 ? "蒙对 " + p.guess + " 道" : "已改对"));
li.appendChild(txt("span", "tdholdmeta", meta));
b = txt("button", "tdbtn", "练");
b.type = "button";
b.title = "只练这个点（" + p.n + " 道）；选项保持原序";
b.setAttribute("data-hold-go", p.kid);
(function (bb, kid) {
bb.addEventListener("click", function () { qzPracticeKp(kid, "all", true); });
})(b, p.kid);
li.appendChild(b);
ul.appendChild(li);
}
if (hold.length > 3) ul.appendChild(txt("li", "tdholdmore", "……还有 " + (hold.length - 3) + " 个今天练过的点，到期会自动回到上面"));
box.appendChild(ul);
return box;
}
function todayHomeActions(box) {
var acts = el("div", "tdhomeacts");
var resume = txt("button", "btn small", "继续上次");
resume.type = "button";
resume.addEventListener("click", function () { lnResumeLast(); });
acts.appendChild(resume);
var search = txt("button", "btn small", "全局搜索");
search.type = "button";
search.addEventListener("click", openGlobalSearch);
acts.appendChild(search);
box.appendChild(acts);
}
function renderToday() {
var box = byId("todayRoute");
if (!box) return;
var r = todayRoute(SID), picks = r.fix.concat(r.rev).concat(r.fresh), i;
var hasHold = !!(r.hold && r.hold.length);
box.hidden = false;
box.innerHTML = "";
if (!picks.length && !r.read && !hasHold && !r.fade) {
var emptyHead = el("div", "tdhead");
emptyHead.appendChild(txt("h2", "", "今日学习台"));
emptyHead.appendChild(txt("span", "tdsub", "今天没有到期任务"));
box.appendChild(emptyHead);
box.appendChild(txt("p", "tdempty", "可以继续上次学习，或用全局搜索定位知识点、题目、公式和讲义。"));
todayHomeActions(box);
syncBootPaint();
return;
}
var sub = picks.length ? (picks.length + " 个点 · 约 " + r.questions + " 题") : "今天没有要补的题";
if (r.read) sub += " · 读 1 节";
var st = studyStreak();
if (st.streak > 0) sub = "连续 " + st.streak + " 天 · 今日已练 " + st.today + " 题 · " + sub;
var head = el("div", "tdhead");
head.appendChild(txt("h2", "", "今日学习台"));
head.appendChild(txt("span", "tdsub", sub));
box.appendChild(head);
todayHomeActions(box);
if (picks.length) {
var ol = el("ol", "tdlist");
for (i = 0; i < picks.length; i++) ol.appendChild(todayRow(picks[i], i));
box.appendChild(ol);
}
if (r.why) box.appendChild(todayWhyRow(r.why));
if (r.fade) box.appendChild(todayFadeRow(r.fade));
if (r.read) {
var rd = el("div", "tdread");
rd.appendChild(txt("span", "rdtag", "读讲义"));
var dm = el("div", "rdmain");
dm.appendChild(txt("div", "rdname", r.read.sec + " · 全 " + r.read.n + " 个点"));
dm.appendChild(txt("div", "rdwhy", r.read.got
? "已经讲通 " + r.read.got + " 个，还差 " + (r.read.n - r.read.got) + " 个"
: "这一节还没开始读，先通读一遍再做题"));
rd.appendChild(dm);
var rb = txt("button", "tdbtn", "去读");
rb.type = "button";
rb.title = "按讲义通读这一节：先自己说，再对答案；不判分、不进刷题记录";
rb.setAttribute("data-read-sec", String(r.read.si));
(function (si) {
rb.addEventListener("click", function () { lecOpen(si); });
})(r.read.si);
rd.appendChild(rb);
box.appendChild(rd);
}
if (picks.length) {
var go = txt("button", "tdgo", "开始今日路线（" + r.questions + " 题）");
go.type = "button";
go.title = "按上面这些点各取几道（没做过的优先），合成一组连刷；不改动任何记录";
go.setAttribute("data-today-go", "1");
go.addEventListener("click", function () { todayRun(); });
box.appendChild(go);
}
if (hasHold) box.appendChild(todayHoldRow(r.hold));
box.setAttribute("data-fix", String(r.fix.length));
box.setAttribute("data-rev", String(r.rev.length));
box.setAttribute("data-fresh", String(r.fresh.length));
box.setAttribute("data-hold", String(hasHold ? r.hold.length : 0));
box.setAttribute("data-fade", String(r.fade ? r.fade.n : 0));
var tail = picks.length ? (picks.length + " 个点，约 " + r.questions + " 题") : "";
if (r.read) tail += (tail ? "；再读一节 " : "") + "讲义 " + r.read.sec;
TODAY_TIP = tail;
paintGrowthTip();
syncBootPaint();
}
function todayRun() {
var r = todayRoute(SID), picks = r.fix.concat(r.rev).concat(r.fresh);
if (!picks.length) { qzToast("今天没有要练的题"); return; }
var now = nowMs(), list = [], skipped = 0, i, j, k, pool, due, take;
for (i = 0; i < r.fix.length; i++) r.fix[i].tk = "fix";
for (i = 0; i < r.rev.length; i++) r.rev[i].tk = "rev";
for (i = 0; i < r.fresh.length; i++) r.fresh[i].tk = "fresh";
function takeFrom(onlyDue) {
for (i = 0; i < picks.length; i++) {
pool = qzPoolOfKp(SID, picks[i].kid).slice(0);
pool.sort(function (x, y) {
var rx = qzRecOf(SID, x.key), ry = qzRecOf(SID, y.key);
var sx = qzFixRank(rx), sy = qzFixRank(ry);
if (sx !== sy) return sx - sy;
return x.it.i - y.it.i;
});
if (onlyDue) {
due = [];
for (k = 0; k < pool.length; k++) {
if (qzIsDue(qzRecOf(SID, pool[k].key), now)) due.push(pool[k]);
else skipped++;
}
pool = due;
}
take = Math.min(TD_PER_KP, pool.length);
for (j = 0; j < take; j++) {
pool[j].nsh = picks[i].tk !== "rev";
list.push(pool[j]);
}
}
}
takeFrom(true);
if (!list.length) { skipped = 0; takeFrom(false); }
if (!list.length) { qzToast("这些点暂时没有可用题目"); return; }
qzEnter();
qzStartRun(list, "今日路线", "", "");
}
function growthOf(sid) {
var sub = subjectById(sid);
if (!sub) return null;
var list = sub.knowledgePoints || [], total = list.length, done = 0, i;
if (!total) return null;
for (i = 0; i < total; i++) if (isCountedDoneOf(sid, list[i].id)) done++;
var pct = done / total * 100;
var st = gwStageOf(pct);
var next = st.k < 5 ? GW_STAGES[st.k + 1] : null;
var need = next ? Math.max(0, Math.ceil(next.min / 100 * total) - done) : 0;
var pool = QZ_READY ? qzPoolOf(sid) : [], ans = 0, j, r;
for (j = 0; j < pool.length; j++) { r = qzRecOf(sid, pool[j].key); if (r) ans++; }
var notes = 0;
try { notes = noteCount(sid); } catch (e) { notes = 0; }
return {
sid: sid, name: sub.name, total: total, done: done, pct: pct, stage: st, next: next, need: need,
notes: notes, answers: ans, hasPool: pool.length > 0, user: !!sub.user
};
}
var GW_OPEN = false;
function renderGrowth() {
var box = byId("growth");
if (!box) return;
var g = growthOf(SID);
if (!g) { box.hidden = true; return; }
box.hidden = false;
box.innerHTML = "";
var head = el("div", "gwhead");
head.appendChild(txt("h2", "", "成长路径"));
head.appendChild(txt("span", "gwstage", g.stage.name));
head.appendChild(txt("span", "gwnext", g.next
? ("再完成 " + g.need + " 个知识点 → " + g.next.name)
: "已是最高阶段"));
box.appendChild(head);
var bar = el("div", "gwbar");
bar.setAttribute("role", "progressbar");
bar.setAttribute("aria-label", g.name + " 成长进度");
bar.setAttribute("aria-valuemin", "0");
bar.setAttribute("aria-valuemax", "100");
bar.setAttribute("aria-valuenow", String(Math.round(g.pct)));
var fill = el("i");
fill.style.width = Math.max(0, Math.min(100, g.pct)).toFixed(1) + "%";
bar.appendChild(fill);
var ticks = el("div", "gwticks");
for (var i = 1; i < GW_STAGES.length; i++) {
var tk = el("span");
tk.style.left = GW_STAGES[i].min + "%";
ticks.appendChild(tk);
}
bar.appendChild(ticks);
box.appendChild(bar);
var meta = el("div", "gwmeta");
function gwItem(label, val, unit) {
var s = el("span", "gwitem");
s.appendChild(txt("span", "", label));
if (val !== null) s.appendChild(txt("b", "", String(val)));
if (unit) s.appendChild(txt("span", "", unit));
return s;
}
meta.appendChild(gwItem("完成度 ", Math.round(g.pct) + "%", "（" + g.done + " / " + g.total + "）"));
meta.appendChild(gwItem("笔记 ", g.notes, " 条"));
meta.appendChild(gwItem(g.hasPool ? "刷题 " : "题库 ", g.hasPool ? g.answers : "—", g.hasPool ? " 题" : ""));
box.appendChild(meta);
box.appendChild(txt("p", "gwtip", "下一步：" + g.stage.tip + (g.user ? "（自建科目暂无题库，靠勾选与笔记推进）" : "")));
var fold = el("div", "gwfold");
fold.hidden = !GW_OPEN;
var ul = el("ul", "gwsteps");
for (i = 0; i < GW_STAGES.length; i++) {
var st = GW_STAGES[i];
var li = el("li", st.k === g.stage.k ? "on" : "");
li.appendChild(txt("em", "", st.min + "%"));
li.appendChild(txt("span", "", st.name + "　" + st.tip));
ul.appendChild(li);
}
fold.appendChild(ul);
fold.appendChild(txt("p", "gwtip",
"阶段只看「计入完成的知识点数 ÷ 总数」（与顶部进度条同一口径）；刷题与笔记只作参考，不参与判定。"));
box.appendChild(fold);
box.setAttribute("data-open", GW_OPEN ? "1" : "0");
box.style.cursor = "pointer";
box.title = (GW_OPEN ? "点一下收起" : "点一下展开") + "阶段说明";
paintGrowthTip();
}
(function () {
var box = byId("growth");
if (!box) return;
box.addEventListener("click", function () {
GW_OPEN = !GW_OPEN;
renderGrowth();
});
})();
var dataBtn = byId("dataBtn"), dataDrawer = byId("dataDrawer"), dataScrim = byId("dataScrim");
var dataBody = byId("dataBody"), dataHint = byId("dataHint"), dataClose = byId("dataClose");
var DATA_PEND = null;
var DATA_MSG = "";
function dataOpen() {
dataDrawer.hidden = false;
dataScrim.hidden = false;
dataBtn.setAttribute("aria-expanded", "true");
renderData();
closeMore();
syncDrawerLock();
dataDrawer.focus();
}
function dataShut(keepFocus) {
dataDrawer.hidden = true;
dataScrim.hidden = true;
dataBtn.setAttribute("aria-expanded", "false");
syncDrawerLock();
if (!keepFocus && dataBtn.focus) dataBtn.focus();
}
function renderData() {
if (!dataBody) return;
dataBody.innerHTML = "";
var sub = subjectById(SID);
dataBody.appendChild(txt("p", "dnote",
"这里是" + APP_NAME + "的「资料入口」：新科目、新章节、新知识点都从这儿进来。" +
"内置科目随程序走；你导入的资料只存在本机（要换设备就用下面的导出 / 导入搬一次），删掉也只删这一份。"));
var f1 = el("div", "dfield");
f1.appendChild(txt("label", "", "当前科目"));
var cur1 = el("div", "dnote");
cur1.innerHTML = "";
cur1.appendChild(txt("b", "", sub ? sub.name : "（无）"));
cur1.appendChild(document.createTextNode(
"　" + ((sub && sub.knowledgePoints) ? sub.knowledgePoints.length : 0) + " 个知识点" +
(isUserSubject(SID) ? "　·　自建科目" : "　·　内置科目")));
f1.appendChild(cur1);
var acts1 = el("div", "dacts");
var ex = txt("button", "btn small", "导出本科目 JSON");
ex.type = "button";
ex.title = "导出的文件可以改内容后再导入，也可以直接当模板";
ex.addEventListener("click", function () {
var s = subjectById(SID);
if (!s) return;
var obj = { id: s.id, name: s.name, knowledgePoints: s.knowledgePoints };
var ok2 = downloadText(APP_NAME + "-" + s.name + "-知识点.json", JSON.stringify(obj, null, 2));
DATA_MSG = ok2 ? ("已导出「" + s.name + "」的知识点 JSON") : "导出失败：浏览器不允许下载";
renderData();
});
acts1.appendChild(ex);
f1.appendChild(acts1);
dataBody.appendChild(f1);
var f2 = el("div", "dfield");
f2.appendChild(txt("label", "", "导入 JSON（科目 / 科目数组 / 导出的文件都可以）"));
var file = el("input", "dfile");
file.type = "file";
file.accept = ".json,application/json";
file.addEventListener("change", function () {
var f = file.files && file.files[0];
if (!f) return;
var rd = new FileReader();
rd.onload = function () {
var r = parseImport(rd.result);
DATA_PEND = r.ok ? { subs: r.subs, warn: r.warn, from: "文件「" + f.name + "」" } : null;
DATA_MSG = r.ok ? "" : r.err;
renderData();
};
rd.onerror = function () { DATA_MSG = "读文件失败"; renderData(); };
rd.readAsText(f, "utf-8");
});
f2.appendChild(file);
var tpl = txt("button", "btn small", "下载空白模板");
tpl.type = "button";
tpl.title = "照着这个格式填，字段缺了也能导入（section/level 会给默认值）";
tpl.addEventListener("click", function () {
var t = {
id: "", name: "科目名（例：摄影入门）",
knowledgePoints: [{
id: "p1", name: "知识点名", section: "第一章",
level: "B", content: "这一条要记住的核心内容（可写 <br> 换行）",
trap: "常见错误 / 易混点", action: "考试或实操时最少要做到什么"
}]
};
downloadText(APP_NAME + "-导入模板.json", JSON.stringify(t, null, 2));
DATA_MSG = "模板已下载：照着填完再选文件导入";
renderData();
});
f2.appendChild(tpl);
dataBody.appendChild(f2);
var f3 = el("div", "dfield");
f3.appendChild(txt("label", "", "或者直接写大纲（# 科目名 / ## 章节 / ### 知识点）"));
var ta = el("textarea", "dta");
ta.rows = 6;
ta.placeholder = "# 摄影入门\n## 第一章 曝光\n### 光圈与景深\n光圈越小景深越大\n易错：把 f 值大小记反\n动作：先记住 f/1.8 虚化、f/11 全清";
f3.appendChild(ta);
var acts3 = el("div", "dacts");
var pa = txt("button", "btn small primary", "解析预览");
pa.type = "button";
pa.addEventListener("click", function () {
var r = parseOutline(ta.value);
DATA_PEND = r.ok ? { subs: r.subs, warn: r.warn, from: "大纲" } : null;
DATA_MSG = r.ok ? "" : r.err;
renderData();
});
acts3.appendChild(pa);
f3.appendChild(acts3);
dataBody.appendChild(f3);
if (DATA_PEND) {
var f4 = el("div", "dfield");
var pv = el("div", "dnote");
var lines = [];
for (var i = 0; i < DATA_PEND.subs.length; i++) {
lines.push("「" + DATA_PEND.subs[i].name + "」" + DATA_PEND.subs[i].knowledgePoints.length + " 个知识点");
}
pv.appendChild(txt("b", "", "准备导入（" + DATA_PEND.from + "）："));
pv.appendChild(document.createTextNode(" " + lines.join("、")));
f4.appendChild(pv);
if (DATA_PEND.warn && DATA_PEND.warn.length) {
f4.appendChild(txt("p", "derr", "注意：" + DATA_PEND.warn.slice(0, 3).join("；") + (DATA_PEND.warn.length > 3 ? "…" : "")));
}
var acts4 = el("div", "dacts");
var go = txt("button", "btn small primary", "确认导入");
go.type = "button";
go.addEventListener("click", function () {
var r2 = commitImport(DATA_PEND.subs);
DATA_MSG = "已导入「" + r2.first + "」" + (r2.replaced ? "（覆盖了同 id 的旧版本）" : "") +
"，已切换到该科目";
DATA_PEND = null;
renderData();
});
acts4.appendChild(go);
var no = txt("button", "btn small", "取消");
no.type = "button";
no.addEventListener("click", function () { DATA_PEND = null; DATA_MSG = ""; renderData(); });
acts4.appendChild(no);
f4.appendChild(acts4);
dataBody.appendChild(f4);
}
if (DATA_MSG) dataBody.appendChild(txt("p", "dok", DATA_MSG));
var list = userSubjectList();
var f5 = el("div", "dfield");
f5.appendChild(txt("label", "", "我导入的科目（" + list.length + "）"));
if (!list.length) {
f5.appendChild(txt("p", "dnote", "还没有导入过。可以先「下载空白模板」，或者用大纲直接写一个。"));
} else {
var ul = el("ul", "dlist");
for (var j = 0; j < list.length; j++) {
(function (s) {
var li = el("li");
li.appendChild(txt("span", "dname", s.name || s.id));
li.appendChild(txt("span", "dmeta", (s.knowledgePoints || []).length + " 点"));
var del = txt("button", "btn small", "删除");
del.type = "button";
del.title = "只删这份资料，不删内置科目";
del.addEventListener("click", function () {
if (!window.confirm("删除自建科目「" + (s.name || s.id) + "」？\n它的知识点与卡片会一起消失，勾选/笔记记录会留在本机但不再显示。")) return;
deleteUserSubject(s.id);
DATA_MSG = "已删除「" + (s.name || s.id) + "」";
renderData();
});
li.appendChild(del);
ul.appendChild(li);
})(list[j]);
}
f5.appendChild(ul);
}
dataBody.appendChild(f5);
var fa = el("div", "dfield");
fa.appendChild(txt("label", "", "科目归档"));
fa.appendChild(txt("p", "dnote",
"归档只是把科目从顶端科目栏、总览和全局搜索里收起来：知识点、题库、刷题记录、笔记都还在，" +
"刷题统计也照旧算。随时按「恢复」原样回来。"));
var ua = el("ul", "dlist");
for (var ai = 0; ai < DATA.subjects.length; ai++) {
(function (s) {
if (s.kind === "eng" || s.kind === "cad") return;
var on = archivedOf(s.id);
var li = el("li");
li.appendChild(txt("span", "dname", s.name || s.id));
li.appendChild(txt("span", "dmeta",
(s.knowledgePoints || []).length + " 点 · " + (on ? "已归档" : "在用")));
var tg = txt("button", "btn small", on ? "恢复" : "归档");
tg.type = "button";
tg.title = on ? "恢复显示这个科目，数据一直没动" : "从科目栏收起来，数据不删";
tg.addEventListener("click", function () {
setArchived(s.id, !on);
if (!on && s.id === SID) {
var v = visSubjects(), dv = defaultSubjectId();
if (v.length) { SID = archivedOf(dv) ? v[0].id : dv; lsSet(LS_ACTIVE, SID); }
}
DATA_MSG = on ? ("已恢复「" + (s.name || s.id) + "」") : ("已归档「" + (s.name || s.id) + "」，数据都还在");
renderAll();
renderData();
});
li.appendChild(tg);
ua.appendChild(li);
})(DATA.subjects[ai]);
}
fa.appendChild(ua);
dataBody.appendChild(fa);
var hintTxt = [];
hintTxt.push(sub ? sub.name : "");
hintTxt.push(list.length + " 份自建");
if (dataHint) dataHint.textContent = hintTxt.join(" · ");
}
if (dataBtn) {
dataBtn.addEventListener("click", function (e) { e.stopPropagation(); dataOpen(); });
}
if (dataClose) dataClose.addEventListener("click", function () { dataShut(); });
if (dataScrim) dataScrim.addEventListener("click", function () { dataShut(); });
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && dataDrawer && !dataDrawer.hidden) dataShut();
});
var LN_SIZE = 3;
var LN_BEATS = 3;
var LN_WLAB = ["读题先看什么", "想到哪个方法", "每一步为什么", "最容易错在哪"];
var LN = {
on: false, sid: null, kids: [], pos: 0, beat: 0,
state: "goal", reveal: 0, fade: 0, suspended: false,
ixInst: null
};
var learnView = byId("learnView");
var lnIdxEl = byId("lnIdx");
var lnTitleEl = byId("lnTitle");
var lnBarEl = byId("lnBar");
var lnBodyEl = byId("lnBody");
var lnActsEl = byId("lnActs");
var lnQuitBtn = byId("lnQuit");
function lnKpOf(sid, kid) { return qzKpOf(qzSubject(sid), kid); }
function lnHasTeach(sid, kid) {
var k = lnKpOf(sid, kid), t = k && k.teach;
return !!(t && t.w && t.w.length);
}
function lnWOf(kid) {
var k = lnKpOf(LN.sid || SID, kid), t = k && k.teach, out = [], i;
if (!t || !t.w) return out;
if (typeof t.w === "string") { out.push(t.w); return out; }
for (i = 0; i < t.w.length && i < 4; i++) if (t.w[i]) out.push(String(t.w[i]));
return out;
}
function lnMisOf(kid) {
var k = lnKpOf(LN.sid || SID, kid), t = String((k && k.trap) || ""), out = [], i, parts;
parts = t.split(/[①②③④⑤⑥⑦⑧⑨]/);
for (i = 0; i < parts.length; i++) {
var s = parts[i].replace(/^[；;、,，\s]+/, "").replace(/\s+$/, "");
if (s) out.push(s);
}
if (out.length < 2) {
out = [];
parts = t.split(/[；;]/);
for (i = 0; i < parts.length; i++) {
var s2 = parts[i].replace(/^\s+|\s+$/g, "");
if (s2) out.push(s2);
}
}
return out.slice(0, 4);
}
function lnSubjectPath(sid) {
for (var i = 0; i < PATH.subjects.length; i++) if (PATH.subjects[i].id === sid) return PATH.subjects[i];
return null;
}
function lnStageOf(sid, kid) {
var p = lnSubjectPath(sid), i, j;
if (!p) return null;
for (i = 0; i < p.stages.length; i++) {
for (j = 0; j < p.stages[i].pts.length; j++) {
if (p.stages[i].pts[j].k.indexOf(kid) >= 0) return { i: i, j: j, st: p.stages[i] };
}
}
return null;
}
function lnQueue(sid, kid) {
var info = lnStageOf(sid, kid), out = [], j, m, pt, hit;
if (!info) return kid ? [kid] : [];
hit = false;
for (j = 0; j < info.st.pts.length && out.length < LN_SIZE; j++) {
pt = info.st.pts[j];
if (!hit) { if (pt.k.indexOf(kid) < 0) continue; hit = true; }
for (m = 0; m < pt.k.length && out.length < LN_SIZE; m++) out.push(pt.k[m]);
}
if (!out.length) out.push(kid);
return out;
}
function lnEntryKid(sid) {
var p = lnSubjectPath(sid), i, j, m, kd, mt;
if (!p) return "";
for (i = 0; i < p.stages.length; i++) {
for (j = 0; j < p.stages[i].pts.length; j++) {
for (m = 0; m < p.stages[i].pts[j].k.length; m++) {
kd = p.stages[i].pts[j].k[m];
mt = QZ_READY ? qzMasteryOf(sid, kd) : null;
if (!mt || mt.done <= 0) return kd;
}
}
}
return p.stages.length && p.stages[0].pts.length ? p.stages[0].pts[0].k[0] : "";
}
function lnData() {
var s = snap();
if (!s.teach || typeof s.teach !== "object" ||
Object.prototype.toString.call(s.teach) === "[object Array]") s.teach = {};
return s.teach;
}
function lnProgOf(sid, kid) {
var m = lnData()[sid];
return (m && m[kid]) ? qzNum(m[kid].p) : 0;
}
function lnSaveProg(kid, p) {
var sid = LN.sid || SID, d = lnData(), m = d[sid], old, t = nowMs(), rec;
if (!m) { m = {}; d[sid] = m; }
old = m[kid];
if (old && qzNum(old.p) >= p) return;
rec = { p: p, t: t };
if (old) {
if (old.rc !== undefined) rec.rc = qzNum(old.rc);
if (old.rb !== undefined) rec.rb = qzNum(old.rb);
if (old.rt !== undefined) rec.rt = normT(old.rt);
if (old.lv !== undefined) rec.lv = qzNum(old.lv);
if (old.lk !== undefined) rec.lk = qzNum(old.lk);
if (old.lt !== undefined) rec.lt = normT(old.lt);
}
m[kid] = rec;
commitSnap(t);
syncMarkDirty();
}
function lnShow(which) {
LN.state = which;
lnRender();
}
function lnOpen(kid, beat) {
if (!kid) { qzToast("这一科还没有学习路径"); return; }
if (SPLIT && (!splitHas("concepts") || !splitHas("ix") || !splitHas("path"))) {
needFeature("path", null, function (ok) {
if (!ok) return;
needFeature("concepts", "正在加载讲解资料…", function (ok2) {
if (!ok2) return;
needFeature("ix", null, function (ok3) { if (ok3) lnOpen(kid, beat); });
});
});
return;
}
var kids = lnQueue(SID, kid);
if (!kids.length) { qzToast("这一科还没有学习路径"); return; }
LN.suspended = false;
if (QZ.on) qzExit();
LN.on = true;
LN.sid = SID;
LN.kids = kids;
LN.pos = 0;
LN.beat = Math.min(qzNum(beat), LN_BEATS - 1);
LN.state = LN.beat > 0 ? "kp" : "goal";
LN.reveal = LN.beat === 1 ? 99 : 0;
LN.fade = 0;
LN.suspended = false;
document.body.className = document.body.className.replace(/\s*mode-(quiz|learn)/g, "") + " mode-learn";
if (qzView) qzView.hidden = true;
learnView.hidden = false;
closeMore(); closeNav(true); closeFav(true); closeOverview();
if (pathPanel && !pathPanel.hidden) pathShut(true);
lnRender();
}
function lnHide() {
lnIxKill();
LN.on = false;
document.body.className = document.body.className.replace(/\s*mode-learn/g, "");
if (learnView) learnView.hidden = true;
}
function lnClose() {
lnHide();
LN.suspended = false;
qzRefreshMarks();
if (typeof refreshInlineProg === "function") refreshInlineProg();
if (pathPanel && !pathPanel.hidden) pathPaint();
}
function lnSuspend() {
if (!LN.on) return;
lnIxKill();
LN.on = false;
learnView.hidden = true;
document.body.className = document.body.className.replace(/\s*mode-learn/g, "");
}
function lnResume() {
if (!LN.kids.length) return;
LN.on = true;
LN.state = "sum";
document.body.className = document.body.className.replace(/\s*mode-quiz/g, "") + " mode-learn";
if (qzView) qzView.hidden = true;
learnView.hidden = false;
lnRender();
}
function lnStepTotal() { return LN.kids.length * LN_BEATS + 2; }
function lnStepNo() {
if (LN.state === "goal") return 1;
if (LN.state === "sum") return lnStepTotal();
return 2 + LN.pos * LN_BEATS + LN.beat;
}
function lnNext() {
if (LN.state === "goal") {
LN.state = "kp"; LN.pos = 0; LN.beat = 0; LN.reveal = 0; LN.fade = 0;
lnRender(); return;
}
if (LN.state !== "kp") return;
var kid = LN.kids[LN.pos];
lnSaveProg(kid, LN.beat + 1);
if (LN.beat < LN_BEATS - 1) {
LN.beat++; if (LN.beat === 1) LN.reveal = 0; if (LN.beat === 2) LN.fade = 0;
lnRender(); return;
}
if (LN.pos < LN.kids.length - 1) {
LN.pos++; LN.beat = 0; LN.reveal = 0; LN.fade = 0;
lnRender(); return;
}
lnShow("sum");
}
function lnPrev() {
if (LN.state === "sum") {
LN.state = "kp"; LN.pos = LN.kids.length - 1; LN.beat = LN_BEATS - 1; LN.fade = 2;
lnRender(); return;
}
if (LN.state === "goal") return;
if (LN.beat > 0) {
LN.beat--;
if (LN.beat === 1) LN.reveal = 99;
if (LN.beat === 2) LN.fade = 2;
lnRender(); return;
}
if (LN.pos > 0) {
LN.pos--; LN.beat = LN_BEATS - 1; LN.fade = 2; LN.reveal = 99;
lnRender(); return;
}
lnShow("goal");
}
function lnActs(spec) {
var h = "", i, s;
for (i = 0; i < spec.length; i++) {
s = spec[i];
if (s === "") { h += '<span class="sp"></span>'; continue; }
h += '<button class="btn small' + (s.p ? " primary" : "") + '" id="' + s.id + '" type="button"' +
(s.dis ? " disabled" : "") + '>' + s.t + '</button>';
}
lnActsEl.innerHTML = h;
}
function lnBind(id, fn) {
var b = byId(id);
if (b) b.addEventListener("click", fn);
return b;
}
function lnRender() {
lnIxKill();
if (!LN.on || !LN.kids.length) return;
var kid = LN.kids[LN.pos], k = lnKpOf(LN.sid, kid);
var total = lnStepTotal(), at = lnStepNo();
lnIdxEl.textContent = at + " / " + total;
lnTitleEl.textContent = LN.state === "goal" ? "本课目标"
: (LN.state === "sum" ? "本课收尾" : (k ? k.name : kid));
lnBarEl.style.width = Math.round(at / total * 100) + "%";
if (lnBarEl.parentNode) lnBarEl.parentNode.setAttribute("aria-valuenow", String(at));
if (LN.state === "goal") lnRenderGoal();
else if (LN.state === "sum") lnRenderSum();
else if (LN.beat === 0) lnBeatRead();
else if (LN.beat === 1) lnBeatWorked();
else lnBeatFade();
}
function lnRenderGoal() {
var info = lnStageOf(LN.sid, LN.kids[0]), st = info ? info.st : null;
var h = '<div class="lcard">', i, k;
h += '<div class="lsec"><h4>这一课学完，你应该能</h4><p>' +
pathEsc(st && st.goal ? st.goal : "把这一课的 " + LN.kids.length + " 个点，从「看过」推到「写得出」。") +
'</p>';
if (st && st.risk) {
h += '<h4 class="warn" style="margin-top:12px">常见崩点（走完这一课回头再看一遍）</h4><p>' +
pathEsc(st.risk) + '</p>';
}
h += '</div>';
h += '<div class="lsec">' + lnGoalLvHtml(LN.kids[0]) + '</div>';
var cHtml = lnConceptHtml(LN.kids[0]);
if (cHtml) h += '<div class="lsec">' + cHtml + '</div>';
h += '<div class="lsec"><h4>' + LN.kids.length + ' 个知识点 · 约 ' + (LN.kids.length * 6) + ' 分钟 · 不判分</h4><ul class="llist">';
for (i = 0; i < LN.kids.length; i++) {
k = lnKpOf(LN.sid, LN.kids[i]);
h += '<li><span class="ln2">' + (i + 1) + '</span><span class="lg">' +
pathEsc(k ? k.name : LN.kids[i]) + '</span><span class="lp">' +
(lnHasTeach(LN.sid, LN.kids[i]) ? "有示范" : "按动作走") + '</span></li>';
}
h += '</ul></div></div>';
lnBodyEl.innerHTML = h;
lnActs([{ id: "lnGo", t: "开始 · 第 1 个点", p: 1 }, "", { id: "lnQuit2", t: "退出" }]);
lnBind("lnGo", lnNext);
lnBind("lnQuit2", lnClose);
var lvs = lnBodyEl.querySelectorAll("[data-lv]"), li;
for (li = 0; li < lvs.length; li++) {
lvs[li].addEventListener("click", function () {
var lv = Number(this.getAttribute("data-lv"));
lnSetLv(LN.kids[0], lv);
LN.state = "kp";
LN.pos = 0;
LN.beat = lv === 2 ? 2 : (lv === 1 ? 1 : 0);
LN.reveal = 0;
LN.fade = lv === 2 ? 1 : 0;
lnRender();
});
}
}
var IXD = null;
function ixData() {
if (IXD) return IXD;
IXD = {};
var n = byId("interact-data");
if (!n) return IXD;
try {
var o = JSON.parse(n.textContent);
IXD = (o && o.map) || {};
} catch (e) { IXD = {}; }
return IXD;
}
function lnIxOf(kid, beat) {
var d = ixData(), arr = d[kid], i;
if (!arr || !arr.length) return null;
for (i = 0; i < arr.length; i++) if (Number(arr[i].beat) === Number(beat)) return arr[i];
return null;
}
function lnIxKill() {
if (LN.ixInst) {
try { LN.ixInst.destroy(); } catch (e) {}
LN.ixInst = null;
}
}
function lnMountIx(host, kid, beat) {
if (!host || !window.IX) return;
var spec = lnIxOf(kid, beat);
if (!spec) return;
LN.ixInst = window.IX.render(spec, host);
}
function lnBeatRead() {
var kid = LN.kids[LN.pos], k = lnKpOf(LN.sid, kid), h = "", mis, i;
LN.recall = { keys: lnRecallKeys(k), manual: {}, sc: null };
if (!k) {
lnBodyEl.innerHTML = '<div class="lcard"><div class="lsec"><p>找不到这个知识点，跳过。</p></div></div>';
lnActs([{ id: "lnPrev", t: "上一步" }, "", { id: "lnNext", t: "下一步", p: 1 }]);
lnBind("lnPrev", lnPrev); lnBind("lnNext", lnNext);
return;
}
h += '<div class="lcard">';
h += '<div class="lsec"><h4>内容 · 先读完这一段</h4><p>' + safeHtml(k.content || "") + '</p></div>';
var ixSpec = lnIxOf(kid, 0);
if (ixSpec) {
h += '<div class="lsec"><div class="ixw">';
h += '<p class="ixw-t">动手看一遍 · ' + pathEsc(ixSpec.title || "拖一拖，看量怎么变") + '</p>';
if (ixSpec.hint) h += '<p class="ixw-h">' + pathEsc(ixSpec.hint) + '</p>';
h += '<div id="lnIxHost"></div></div></div>';
}
h += '<div class="lrecall"><p>合上上面这段，用一句话说清它在讲什么。写不出来就写「不知道」——' +
'重点是先自己产出，再对照，而不是先看答案。</p>' +
'<textarea id="lnRecall" rows="3" autocomplete="off" spellcheck="false" placeholder="一句话…"></textarea>' +
'<div class="lrecallacts"><button class="btn small primary" id="lnRevealBtn" type="button">对一下答案</button></div>' +
'<div class="lrcfb" id="lnRecallFb" hidden></div>' +
'</div>';
h += '<div id="lnAfter" hidden>';
if (k.action) h += '<div class="lsec"><h4 class="act">最低拿分动作 · 参考答案</h4><p>' + safeHtml(k.action) + '</p></div>';
if (k.trap) h += '<div class="lsec"><h4 class="warn">易错点 · 刚才有没有踩</h4><p>' + safeHtml(k.trap) + '</p></div>';
mis = lnMisOf(kid);
if (mis.length) {
h += '<div class="lsec"><h4>常见误解清单</h4><ul class="llist">';
for (i = 0; i < mis.length; i++) {
h += '<li><span class="ln2">' + (i + 1) + '</span><span class="lg">' + pathEsc(mis[i]) + '</span></li>';
}
h += '</ul></div>';
}
h += '</div></div>';
lnBodyEl.innerHTML = h;
renderMath(lnBodyEl);
if (ixSpec) lnMountIx(byId("lnIxHost"), kid, 0);
lnActs([{ id: "lnPrev", t: "上一步" }, "", { id: "lnNext", t: "下一步 · 看示范", p: 1, dis: true },
{ id: "lnQuit2", t: "退出" }]);
lnBind("lnPrev", lnPrev);
lnBind("lnNext", lnNext);
lnBind("lnQuit2", lnClose);
lnBind("lnRevealBtn", function () {
var box = byId("lnAfter");
if (box) box.hidden = false;
var nb = byId("lnNext");
if (nb) nb.disabled = false;
var rb = byId("lnRevealBtn");
if (rb) { rb.disabled = true; rb.textContent = "已对过答案"; }
var ta = byId("lnRecall");
if (ta) ta.readOnly = true;
LN.recall.sc = lnRecallScore(lnRecallText(), LN.recall.keys, LN.recall.manual);
lnRecallPaint(kid, LN.recall.sc);
lnSaveRecall(kid, LN.recall.sc.rate);
renderMath(box || lnBodyEl);
});
}
function lnBeatWorked() {
var kid = LN.kids[LN.pos], k = lnKpOf(LN.sid, kid);
var ex = (k && k.examples && k.examples[0]) ? k.examples[0] : null;
var blocks = [], ws = lnWOf(kid), i, h = "";
if (!ex) {
lnBodyEl.innerHTML = '<div class="lcard"><div class="lsec"><p>这个点没有例题，直接进渐隐。</p></div></div>';
lnActs([{ id: "lnPrev", t: "上一步" }, "", { id: "lnNext", t: "下一步", p: 1 }]);
lnBind("lnPrev", lnPrev); lnBind("lnNext", lnNext);
return;
}
for (i = 0; i < ws.length; i++) {
blocks.push({ lab: LN_WLAB[i] || ("第 " + (i + 1) + " 步"), html: safeHtml(ws[i]), last: false });
}
blocks.push({ lab: "完整解析", html: safeHtml(ex.a || ""), last: true });
var show = Math.min(LN.reveal, blocks.length);
h += '<div class="lcard">';
h += '<div class="lsec"><h4>示范 · 这道题从读题到答案</h4><div class="lstem">' +
codeAwareHtml(ex.q || "") + '</div></div>';
for (i = 0; i < show; i++) {
h += '<div class="lblk' + (blocks[i].last ? " last" : "") + (i === show - 1 ? " in" : "") +
'"><b>' + pathEsc(blocks[i].lab) + '</b>' + blocks[i].html + '</div>';
}
if (!ws.length) {
h += '<div class="lsec"><h4>这个点还没有写好的思考链</h4><p>' +
'先按「动作 + 完整解析」走。补上 teach.w 之后，这里会多出四段思路：读题看什么、想到哪个方法、' +
'每一步为什么、最容易错在哪。</p></div>';
}
h += '</div>';
lnBodyEl.innerHTML = h;
renderMath(lnBodyEl);
if (show < blocks.length) {
lnActs([{ id: "lnPrev", t: "上一步" }, "",
{ id: "lnReveal", t: "揭开 · " + blocks[show].lab, p: 1 }, { id: "lnQuit2", t: "退出" }]);
lnBind("lnPrev", lnPrev);
lnBind("lnQuit2", lnClose);
lnBind("lnReveal", function () { LN.reveal = show + 1; lnRender(); });
} else {
lnActs([{ id: "lnPrev", t: "上一步" }, "",
{ id: "lnNext", t: "下一步 · 遮答案重做", p: 1 }, { id: "lnQuit2", t: "退出" }]);
lnBind("lnPrev", lnPrev);
lnBind("lnNext", lnNext);
lnBind("lnQuit2", lnClose);
}
}
function lnHintOf(kid) {
var k = lnKpOf(LN.sid, kid), a = String((k && k.action) || "");
var parts = a.split(/[①②③④⑤⑥⑦⑧⑨]/), i, s;
for (i = 0; i < parts.length; i++) {
s = parts[i].replace(/^[；;、,，\s]+/, "").replace(/\s+$/, "");
if (s) return s;
}
s = a.replace(/[；;][\s\S]*$/, "").replace(/\s+$/, "");
return s || "回到上面那段内容里，找出这一步的关键词";
}
function lnBeatFade() {
var kid = LN.kids[LN.pos], k = lnKpOf(LN.sid, kid);
var exs = (k && k.examples) || [], ex = exs.length > 1 ? exs[1] : (exs[0] || null);
var lv = LN.fade, h = "";
if (!ex) {
lnBodyEl.innerHTML = '<div class="lcard"><div class="lsec"><p>这个点没有例题，这一拍跳过。</p></div></div>';
lnActs([{ id: "lnPrev", t: "上一步" }, "", { id: "lnNext", t: "这一步过了", p: 1 }]);
lnBind("lnPrev", lnPrev); lnBind("lnNext", lnNext);
return;
}
h += '<div class="lcard">';
h += '<div class="lfadebar"><span class="fdtag">遮挡 ' + (lv + 1) + '/3 · ' +
(lv === 0 ? "答案全给，先读懂" : lv === 1 ? "只给一条动作提示" : "全遮住，自己做") +
'</span><span class="lmask"><i class="' + (lv >= 0 ? "on" : "") + '"></i><i class="' +
(lv >= 1 ? "on" : "") + '"></i><i class="' + (lv >= 2 ? "on" : "") + '"></i></span></div>';
h += '<div class="lsec"><h4>同一道题 · ' + pathEsc(ex.type || "例题") + '</h4><div class="lstem">' +
codeAwareHtml(ex.q || "") + '</div></div>';
if (lv === 0) {
h += '<div class="lansbox">' + safeHtml(ex.a || "") + '</div>';
} else if (lv === 1) {
h += '<div class="lansbox"><b>只给一条动作提示：</b>' + safeHtml(lnHintOf(kid)) + '</div>';
} else if (ex.type === "编程") {
h += '<div class="lsec"><h4>默写这段代码 · 写完逐行对</h4>' +
'<textarea class="lcode" id="lnCode" spellcheck="false" autocomplete="off" ' +
'placeholder="在这里写代码；缩进用 4 个空格或 Tab 都行，行尾空格不计较"></textarea>' +
'<div class="lacts" style="margin-top:10px"><button class="btn small" id="lnCodeCheck" type="button">' +
'对一下我的代码</button></div><div id="lnDiffOut"></div>' +
'<p style="margin:10px 0 0;font-size:12px;color:var(--ink2);line-height:1.7">' +
'这一步不判分、不进题库：它只回答一个问题——离开提示，你写不写得出来。</p></div>';
} else {
h += '<div class="lsec"><h4>现在只剩题干</h4><p>在心里或纸上把答案完整推一遍，推完点「看解析」自查，' +
'再点「这一步过了」。这档不给任何提示。</p></div>';
}
h += '</div>';
lnBodyEl.innerHTML = h;
renderMath(lnBodyEl);
if (lv < 2) {
lnActs([{ id: "lnPrev", t: "上一步" }, "",
{ id: "lnFadeNext", t: lv === 0 ? "遮一档 · 只给提示" : "全遮住 · 自己做", p: 1 },
{ id: "lnQuit2", t: "退出" }]);
lnBind("lnFadeNext", function () { LN.fade = lv + 1; lnRender(); });
} else {
lnActs([{ id: "lnPrev", t: "上一步" }, { id: "lnPeek", t: "看解析" }, "",
{ id: "lnNext", t: "这一步过了", p: 1 }, { id: "lnQuit2", t: "退出" }]);
lnBind("lnPeek", function () {
var out = byId("lnDiffOut");
if (out) out.innerHTML = '<div class="lansbox">' + safeHtml(ex.a || "") + '</div>';
renderMath(lnBodyEl);
});
}
lnBind("lnPrev", lnPrev);
lnBind("lnNext", lnNext);
lnBind("lnQuit2", lnClose);
lnBind("lnCodeCheck", function () { lnCodeDiff(ex); });
}
function lnCodeOf(ex) {
var a = String((ex && ex.a) || ""), m = a.match(/答案：<\/b>([\s\S]*?)<\/p>/);
var s = m ? m[1] : a;
s = s.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "");
s = s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
.replace(/&#39;/g, "'").replace(/&amp;/g, "&");
return lnNormLines(s);
}
function lnNormLines(txt) {
var s = String(txt == null ? "" : txt).replace(/\r\n?/g, "\n")
.replace(/\u3000/g, "    ").replace(/\t/g, "    ");
var raw = s.split("\n"), out = [], i;
for (i = 0; i < raw.length; i++) out.push(raw[i].replace(/\s+$/, ""));
while (out.length && !out[0]) out.shift();
while (out.length && !out[out.length - 1]) out.pop();
return out;
}
function lnDiff(u, t) {
var n = u.length, m = t.length, i, j, dp = [], rows = [], a = 0, b = 0;
for (i = 0; i <= n; i++) { dp.push([]); for (j = 0; j <= m; j++) dp[i].push(0); }
for (i = n - 1; i >= 0; i--) {
for (j = m - 1; j >= 0; j--) {
dp[i][j] = u[i] === t[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
}
}
while (a < n && b < m) {
if (u[a] === t[b]) { rows.push({ k: "same", u: u[a], t: t[b] }); a++; b++; }
else if (dp[a + 1][b] >= dp[a][b + 1]) { rows.push({ k: "del", u: u[a], t: "" }); a++; }
else { rows.push({ k: "ins", u: "", t: t[b] }); b++; }
}
while (a < n) { rows.push({ k: "del", u: u[a], t: "" }); a++; }
while (b < m) { rows.push({ k: "ins", u: "", t: t[b] }); b++; }
return rows;
}
function lnCodeDiff(ex) {
var ta = byId("lnCode"), out = byId("lnDiffOut");
if (!ta || !out) return;
var u = lnNormLines(ta.value), t = lnCodeOf(ex);
var LIMIT = 400, cut = false;
if (u.length > LIMIT) { u = u.slice(0, LIMIT); cut = true; }
if (t.length > LIMIT) { t = t.slice(0, LIMIT); cut = true; }
var rows = lnDiff(u, t);
var same = 0, bad = 0, i, r, h = "";
for (i = 0; i < rows.length; i++) {
if (rows[i].k === "same") same++;
if (rows[i].k !== "same") bad++;
}
for (i = 0; i < rows.length; i++) {
r = rows[i];
h += '<div class="r ' + (r.k === "same" ? "s" : (r.k === "ins" ? "i" : "d")) + '">' +
'<span class="m">' + (r.k === "same" ? " " : (r.k === "ins" ? "+" : "-")) + '</span>' +
'<span class="t">' + pathEsc(r.k === "same" ? r.u : (r.k === "ins" ? r.t : r.u)) + '</span></div>';
}
out.innerHTML = '<div class="ldiff">' + h + '</div><p class="ldverdict">' +
(bad === 0 ? '<b>逐行一致</b>：这段代码你可以脱离提示写出来，这一拍算过。'
: '共 ' + rows.length + ' 行，一致 <b>' + same + '</b> 行，差异 <b>' + bad + '</b> 行。' +
'绿色带 + 的是答案里有、你缺的行；红色带 - 的是你多写或写法不同的行。' +
'缩进算差异——Python 靠它分层。') +
(cut ? ' 行数超过 ' + LIMIT + ' 行，只比对了前 ' + LIMIT + ' 行。' : '') + '</p>';
}
function lnRenderSum() {
var h = '<div class="lcard">', i, k, pr, mt, pool = 0, part, j;
h += '<div class="lsec"><h4>这一课走完了</h4><p>' +
'三拍全程没有判分，也没改掌握度——判分留给下一屏的练习。这里只核对两件事：每点的教学进度，' +
'和练习之后掌握度的变化。</p></div>';
h += '<div class="lsec"><h4>教学进度 · 讲 / 示 / 隐</h4><ul class="llist">';
for (i = 0; i < LN.kids.length; i++) {
k = lnKpOf(LN.sid, LN.kids[i]);
pr = lnProgOf(LN.sid, LN.kids[i]);
mt = QZ_READY ? qzMasteryOf(LN.sid, LN.kids[i]) : null;
h += '<li><span class="ln2">' + (i + 1) + '</span><span class="lg">' +
pathEsc(k ? k.name : LN.kids[i]) + '</span><span class="lp">教学 ' + pr + '/' + LN_BEATS +
" · 掌握" + (mt ? pathEsc(mt.tier.label) : "—") + '</span></li>';
}
h += '</ul></div>';
if (QZ_READY) {
pool = lnPracticePool().length;
h += '<div class="lsec"><h4>下一步</h4><p>' +
(pool ? '这一课有 ' + pool + ' 道题可练' + (lnLvOf(LN.kids[0] || "") >= 2 ? '（你选了「熟」，只出边界层）' : '') +
'。点「练这一课」直接开跑，判分、记录、掌握度全走现有口径；刷完会自动回到这一屏，看哪几个点跨了档。'
: '这一课暂无题库，先回学习台。') + '</p></div>';
}
h += lnSumAssocHtml();
h += lnSumEssHtml();
h += '</div>';
lnBodyEl.innerHTML = h;
lnActs([{ id: "lnPrev", t: "上一步" },
{ id: "lnPractice", t: pool ? ("练这一课 · " + pool + " 题") : "练这一课", p: 1, dis: !pool },
{ id: "lnMap", t: "回学习台" }, "", { id: "lnQuit2", t: "退出" }]);
lnBind("lnPrev", lnPrev);
lnBind("lnQuit2", lnClose);
lnBind("lnPractice", lnPractice);
lnBind("lnMap", function () { lnClose(); pathOpen(); });
lnBind("lnCopyEss", function () {
copyText(lnCourseMarkdown(), lnBodyEl).then(function (ok) {
qzToast(ok ? "已复制本课精华" : "复制被浏览器拦住了，已选中文本，可按 Ctrl+C");
});
});
lnBind("lnDlEss", function () {
var name = (LN.sid || "course") + "-本课精华.md";
qzToast(downloadText(name, lnCourseMarkdown()) ? "已下载 " + name : "下载被浏览器拦住了");
});
}
function lnPractice() {
if (!QZ_READY) return;
var pool = lnPracticePool();
if (!pool.length) { qzToast("这一课暂无可用题目"); return; }
LN.suspended = true;
qzEnter();
qzStartRun(pool, "本课练习", "");
}
function lnPracticePool() {
var out = [], i, j, part, lv = lnLvOf(LN.kids[0] || "");
for (i = 0; i < LN.kids.length; i++) {
part = qzPoolOfKp(LN.sid, LN.kids[i]);
for (j = 0; j < part.length; j++) {
if (lv >= 2 && qzLyOf(part[j].it) !== 3) continue;
out.push(part[j]);
}
}
if (out.length) return out;
for (i = 0; i < LN.kids.length; i++) {
part = qzPoolOfKp(LN.sid, LN.kids[i]);
for (j = 0; j < part.length; j++) out.push(part[j]);
}
return out;
}
function lnOpenEntry() {
var kid = lnEntryKid(SID);
if (!kid) { qzToast("这一科还没有学习路径"); return; }
lnOpen(kid);
}
function pathLearn(i) {
var p = PATH.subjects[PATH_I], st = p && p.stages ? p.stages[i] : null;
if (!st || !st.pts.length) return;
var sid = p.id, kid = st.pts[0].k[0];
pathShut(true);
if (sid !== SID && subjectById(sid)) {
switchSubjectThen(sid, function () { lnOpen(kid); });
return;
}
lnOpen(kid);
}
var learnMenuBtn = byId("learnBtn");
if (learnMenuBtn) learnMenuBtn.addEventListener("click", function (e) {
if (e && e.stopPropagation) e.stopPropagation();
closeMore();
lnOpenEntry();
});
if (lnQuitBtn) lnQuitBtn.addEventListener("click", lnClose);
document.addEventListener("keydown", function (e) {
if (!LN.on) return;
if (document.body.classList.contains("drawerOpen")) return;
var t = e.target || {}, tag = t.tagName ? String(t.tagName).toUpperCase() : "";
if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable) return;
var k = e.key || "";
if (k === "Escape" || k === "Esc") { e.preventDefault(); lnClose(); return; }
if (tag === "BUTTON" && (k === "Enter" || k === " " || k === "Spacebar")) return;
if (k === "Enter" || k === "ArrowRight") {
var nb = byId("lnNext") || byId("lnGo") || byId("lnFadeNext") || byId("lnReveal");
if (nb && !nb.disabled) { e.preventDefault(); nb.click(); }
return;
}
if (k === "ArrowLeft") {
var pb = byId("lnPrev");
if (pb) { e.preventDefault(); pb.click(); }
}
});
window.__reviewLearn = {
open: lnOpen, close: lnClose, next: lnNext, prev: lnPrev, entry: lnEntryKid, queue: lnQueue,
prog: function (kid) { return lnProgOf(LN.sid || SID, kid); },
state: function () {
return {
on: LN.on, sid: LN.sid, kids: LN.kids.slice(), pos: LN.pos, beat: LN.beat,
state: LN.state, reveal: LN.reveal, fade: LN.fade, suspended: LN.suspended
};
},
diff: lnDiff, code: lnCodeOf, mis: lnMisOf, has: lnHasTeach
};
window.__reviewBrief = {
term: kpTermHtml, fb: buildPlainFb,
count: plainCount, mark: plainMark, list: qzPlainList, render: qzRenderPlain,
has: function (kid) { var k = findPoint(kid); return !!(k && k.brief); }
};
var LEC = { on: false, sid: null, secs: [], si: 0, todo: false, open: {}, memo: {}, srcOpen: "" };
var lectView = byId("lectView");
var lctBodyEl = byId("lctBody");
function lecSecNum(s) {
var m = /(\d+)\D+(\d+)/.exec(String(s || ""));
if (!m) return [9999, 9999];
return [qzNum(m[1]), qzNum(m[2])];
}
function lecSecs(sid) {
var sub = subjectById(sid), list = (sub && sub.knowledgePoints) || [], map = {}, order = [], i, k, s, a, b, out = [];
for (i = 0; i < list.length; i++) {
k = list[i]; s = k.section || "未分节";
if (!map[s]) { map[s] = []; order.push(s); }
map[s].push(k);
}
order.sort(function (x, y) {
var px = lecSecNum(x), py = lecSecNum(y);
if (px[0] !== py[0]) return px[0] - py[0];
if (px[1] !== py[1]) return px[1] - py[1];
return x < y ? -1 : (x > y ? 1 : 0);
});
for (i = 0; i < order.length; i++) out.push({ sec: order[i], kids: map[order[i]] });
return out;
}
function lecAllKids(sid) {
var secs = lecSecs(sid), out = [], i, j;
for (i = 0; i < secs.length; i++) for (j = 0; j < secs[i].kids.length; j++) out.push(secs[i].kids[j]);
return out;
}
function lecChapOf(sec) {
var n = lecSecNum(sec);
return n[0] === 9999 ? "" : "第 " + n[0] + " 章";
}
function lecState(sid, kid) {
var m = lnData()[sid], r = m && m[kid];
if (!r) return 0;
if (qzNum(r.lk) === 1) return 1;
if (r.lt !== undefined && normT(r.lt)) return -1;
return 0;
}
function lecKnown(sid, kid) { return lecState(sid, kid) === 1; }
function lecGotOf(sid, kids) {
var i, n = 0;
for (i = 0; i < kids.length; i++) if (lecKnown(sid, kids[i].id)) n++;
return n;
}
function lecStText(st) {
if (st === 1) return "讲得出";
if (st === -1) return "还没讲出";
return "未讲";
}
function lecMark(kid, ok) {
var sid = LEC.sid || SID, d = lnData(), m = d[sid], t = nowMs(), old, rec;
if (!m) { m = {}; d[sid] = m; }
old = m[kid] || null;
rec = { p: old ? qzNum(old.p) : 0, t: (old && old.t) ? normT(old.t) : t };
if (old) {
if (old.rc !== undefined) rec.rc = qzNum(old.rc);
if (old.rb !== undefined) rec.rb = qzNum(old.rb);
if (old.rt !== undefined) rec.rt = normT(old.rt);
if (old.lv !== undefined) rec.lv = qzNum(old.lv);
}
rec.lk = ok ? 1 : 0;
rec.lt = t;
m[kid] = rec;
commitSnap(t);
if (typeof syncMarkDirty === "function") syncMarkDirty();
}
var LEC_SRC = null;
function lecSrcEnsure() {
if (LEC_SRC) return LEC_SRC;
var box = document.getElementById("lecture-data"), d = null, i, it, map = {};
if (box) { try { d = JSON.parse(box.textContent); } catch (e) { d = null; } }
if (d && d.items) {
for (i = 0; i < d.items.length; i++) {
it = d.items[i];
if (it && it.sid && it.sec) map[it.sid + "/" + it.sec] = it;
}
}
LEC_SRC = map;
return map;
}
function lecSrcOf(sid, sec) { return lecSrcEnsure()[sid + "/" + sec] || null; }
function lecSrcPaint() {
var box = byId("lctSrc"), s = LEC.secs[LEC.si], src, i, d, sm, body, p, isHead;
if (!box) return;
box.innerHTML = "";
if (!s) return;
src = lecSrcOf(LEC.sid, s.sec);
if (!src || !src.paras || !src.paras.length) return;
d = el("details", "lctsrc");
if (LEC.srcOpen === s.sec) d.open = true;
d.addEventListener("toggle", function () { LEC.srcOpen = d.open ? s.sec : ""; });
sm = el("summary");
sm.appendChild(txt("span", "", "讲义原文"));
sm.appendChild(txt("span", "srcmeta", "p" + src.pages + " · " + src.paras.length + " 段 · " + src.src));
d.appendChild(sm);
body = el("div", "srcbody");
for (i = 0; i < src.paras.length; i++) {
p = src.paras[i];
isHead = p.length <= 16 && !/[。！？]$/.test(p);
body.appendChild(txt("p", isHead ? "srcq" : "", p));
}
d.appendChild(body);
box.appendChild(d);
}
function lecBullets(k) {
var t = String((k && k.content) || ""), parts, out = [], i, s, p2, o2, j, s2;
if (!t) return out;
parts = t.split("。");
for (i = 0; i < parts.length; i++) {
s = parts[i].replace(/^\s+|\s+$/g, "");
if (s) out.push(s + "。");
}
if (out.length === 1 && out[0].length > 90) {
p2 = out[0].split(/[；;]/);
o2 = [];
for (j = 0; j < p2.length; j++) {
s2 = p2[j].replace(/^\s+|\s+$/g, "");
if (s2) o2.push(s2 + (j === p2.length - 1 ? "。" : "；"));
}
if (o2.length > 1) return o2;
}
return out;
}
function lecMis(k) {
var t = String((k && k.trap) || ""), out = [], i, parts, s;
if (!t) return out;
parts = t.split(/[①②③④⑤⑥⑦⑧⑨]/);
for (i = 0; i < parts.length; i++) {
s = parts[i].replace(/^[；;、,，\s]+/, "").replace(/\s+$/, "");
if (s) out.push(s);
}
if (out.length < 2) {
out = [];
parts = t.split(/[；;]/);
for (i = 0; i < parts.length; i++) {
s = parts[i].replace(/^\s+|\s+$/g, "");
if (s) out.push(s);
}
}
return out.slice(0, 5);
}
function lecClear(d) {
while (d.childNodes.length > 1) d.removeChild(d.lastChild);
}
function lecSayInto(d, k) {
lecClear(d);
var box = el("div", "lctsay"), n = lecBullets(k).length;
box.appendChild(txt("p", "", n
? "合上讲义，把这条讲成 " + n + " 句话：是什么、分几条、怎么判。说全了再对答案。"
: "合上讲义，把这条讲一遍：是什么、怎么判。说完再对答案。"));
var ta = el("textarea");
ta.placeholder = "先说，再看（写多写少都行，不判分）";
ta.value = LEC.memo[k.id] || "";
ta.addEventListener("input", function () { LEC.memo[k.id] = ta.value; });
box.appendChild(ta);
var acts = el("div", "lctacts");
var ok = txt("button", "btn small", "对一下答案");
ok.type = "button";
ok.setAttribute("data-lec-ok", "1");
ok.addEventListener("click", function () { LEC.open[k.id] = 2; lecRevealInto(d, k); });
acts.appendChild(ok);
var sk = txt("button", "btn small", "直接看");
sk.type = "button";
sk.addEventListener("click", function () { LEC.open[k.id] = 2; lecRevealInto(d, k); });
acts.appendChild(sk);
box.appendChild(acts);
d.appendChild(box);
}
function lecRevealInto(d, k) {
lecClear(d);
var box = el("div", "lctrev"), i, bl = lecBullets(k), mis = lecMis(k), ul, ol;
if (bl.length) {
box.appendChild(txt("div", "lctlb", "讲义要点"));
ol = el("ol", "lctul");
for (i = 0; i < bl.length; i++) {
var li = el("li");
li.innerHTML = safeHtml(bl[i]);
ol.appendChild(li);
}
box.appendChild(ol);
renderMath(ol);
} else {
box.appendChild(txt("p", "lctp", "这条没写讲义正文，先看下面的易错点与动作。"));
}
if (mis.length) {
box.appendChild(txt("div", "lctlb warn", "最容易记错"));
ul = el("ul", "lctul");
for (i = 0; i < mis.length; i++) {
var mi = el("li");
mi.innerHTML = safeHtml(mis[i]);
ul.appendChild(mi);
}
box.appendChild(ul);
renderMath(ul);
}
if (k.action) {
box.appendChild(txt("div", "lctlb", "最低拿分动作"));
var act = el("p", "lctp");
act.innerHTML = safeHtml(k.action);
box.appendChild(act);
renderMath(act);
}
box.appendChild(txt("div", "lctlb", "出处"));
box.appendChild(txt("p", "lctp", "讲义 " + (k.section || "—") + (k.source ? " · " + k.source : "")));
var jd = el("div", "lctjudge");
var bOk = txt("button", "btn small", "讲得出");
bOk.type = "button";
bOk.setAttribute("data-lec-judge", "1");
bOk.addEventListener("click", function () { lecJudge(d, k, 1); });
jd.appendChild(bOk);
var bNo = txt("button", "btn small", "还没讲出");
bNo.type = "button";
bNo.setAttribute("data-lec-judge", "0");
bNo.addEventListener("click", function () { lecJudge(d, k, 0); });
jd.appendChild(bNo);
var n = (typeof QZ_READY !== "undefined" && QZ_READY && k.id) ? qzPoolOfKp(LEC.sid, k.id).length : 0;
if (n) {
var bd = txt("button", "btn small", "练这个点 " + n + " 道");
bd.type = "button";
bd.addEventListener("click", function () { lecClose(); qzPracticeKp(k.id); });
jd.appendChild(bd);
}
box.appendChild(jd);
d.appendChild(box);
}
function lecKpBox(k, idx) {
var st = lecState(LEC.sid, k.id);
var d = el("div", "lctkp");
d.setAttribute("data-kid", k.id);
d.setAttribute("data-k", String(st));
var top = el("div", "lctkptop");
top.appendChild(txt("span", "lctno", String(idx + 1)));
top.appendChild(txt("span", "lctnm", k.name || k.id));
if (k.level) top.appendChild(txt("span", "badge lv", k.level));
top.appendChild(txt("span", "lctst", lecStText(st)));
d.appendChild(top);
if (LEC.open[k.id] === 2) lecRevealInto(d, k);
else if (LEC.open[k.id] === 1) lecSayInto(d, k);
else {
var acts = el("div", "lctacts");
acts.style.display = "flex";
acts.style.gap = "8px";
acts.style.marginTop = "11px";
var b = txt("button", "btn small", "先自己说一遍");
b.type = "button";
b.addEventListener("click", function () { LEC.open[k.id] = 1; lecSayInto(d, k); });
acts.appendChild(b);
d.appendChild(acts);
}
return d;
}
function lecPaint() {
var s = LEC.secs[LEC.si];
if (!s) return;
var got = lecGotOf(LEC.sid, s.kids), all = lecAllKids(LEC.sid), ag = lecGotOf(LEC.sid, all);
var bar = byId("lctBar");
if (bar) bar.style.width = s.kids.length ? (got / s.kids.length * 100).toFixed(1) + "%" : "0%";
var num = byId("lctNum");
if (num) num.textContent = "本节 " + got + "/" + s.kids.length + " 讲通 · 全科 " + ag + "/" + all.length;
lecFootPaint();
}
function lecFootPaint() {
var box = byId("lctFoot"), s = LEC.secs[LEC.si], got, left, p, b;
if (!box) return;
box.innerHTML = "";
if (!s) { box.hidden = true; return; }
box.hidden = false;
got = lecGotOf(LEC.sid, s.kids);
left = s.kids.length - got;
p = el("div", "lfp");
if (!left) {
p.appendChild(txt("b", "", "这一节全讲通了。"));
p.appendChild(document.createTextNode(" 去下一节，或者回头把自己讲不牢的那几条再念一遍。"));
} else {
p.appendChild(txt("b", "", "还差 " + left + " 个没讲通。"));
p.appendChild(document.createTextNode(" 讲不出的先如实记着，下一轮它们排在最前面。"));
}
box.appendChild(p);
if (LEC.si < LEC.secs.length - 1) {
b = txt("button", left ? "btn small" : "btn", "下一节 →");
b.type = "button";
b.setAttribute("data-lec-next", "1");
b.addEventListener("click", function () {
LEC.si++; LEC.open = {}; lecRender(); window.scrollTo(0, 0);
});
box.appendChild(b);
}
}
function lecPickBuild() {
var sel = byId("lctPick"), i, s, opt;
if (!sel) return;
sel.innerHTML = "";
for (i = 0; i < LEC.secs.length; i++) {
s = LEC.secs[i];
opt = document.createElement("option");
opt.value = String(i);
opt.textContent = s.sec + "　" + lecGotOf(LEC.sid, s.kids) + "/" + s.kids.length;
sel.appendChild(opt);
}
sel.value = String(LEC.si);
}
function lecRender() {
var s = LEC.secs[LEC.si];
if (!s) { if (lctBodyEl) lctBodyEl.innerHTML = ""; return; }
byId("lctSec").textContent = s.sec;
byId("lctName").textContent = (lecChapOf(s.sec) ? lecChapOf(s.sec) + " · " : "") + s.kids.length + " 个点";
lecSrcPaint();
var show = [], i;
for (i = 0; i < s.kids.length; i++) {
if (LEC.todo && lecKnown(LEC.sid, s.kids[i].id)) continue;
show.push(s.kids[i]);
}
lctBodyEl.innerHTML = "";
if (!show.length) {
lctBodyEl.appendChild(txt("p", "empty",
LEC.todo ? "这一节全讲通了，去下一节；关掉「只看没讲的」可以逐条回看。" : "本节暂无知识点。"));
} else {
for (i = 0; i < show.length; i++) lctBodyEl.appendChild(lecKpBox(show[i], i));
}
var pv = byId("lctPrev"), nx = byId("lctNext");
pv.disabled = LEC.si <= 0;
nx.disabled = LEC.si >= LEC.secs.length - 1;
byId("lctTodo").setAttribute("aria-pressed", LEC.todo ? "true" : "false");
var sel = byId("lctPick");
if (sel) sel.value = String(LEC.si);
lecPaint();
}
function lecJudge(d, k, ok) {
lecMark(k.id, ok);
d.setAttribute("data-k", String(ok ? 1 : -1));
var st = d.querySelector(".lctst");
if (st) st.textContent = lecStText(ok ? 1 : -1);
var jd = d.querySelector(".lctjudge");
if (jd) {
var bs = jd.querySelectorAll("[data-lec-judge]"), i;
for (i = 0; i < bs.length; i++) {
bs[i].className = bs[i].getAttribute("data-lec-judge") === "1"
? ("btn small" + (ok ? " on" : "")) : "btn small";
}
}
lecPaint();
lecPickRefresh();
if (ok && LEC.todo) setTimeout(function () { if (LEC.on) lecRender(); }, 260);
}
function lecPickRefresh() {
var sel = byId("lctPick");
if (!sel || !sel.options) return;
for (var i = 0; i < LEC.secs.length && i < sel.options.length; i++) {
sel.options[i].textContent = LEC.secs[i].sec + "　" + lecGotOf(LEC.sid, LEC.secs[i].kids) + "/" + LEC.secs[i].kids.length;
}
}
function lecOpen(idx) {
if (SPLIT && !splitHas("lecture")) { needFeature("lecture", "正在加载讲义…", function (ok) { if (ok) lecOpen(idx); }); return; }
var secs = lecSecs(SID);
if (!secs.length) { qzToast("这一科还没有知识点"); return; }
if (QZ.on) qzExit();
if (LN.on) lnClose();
LEC.on = true; LEC.sid = SID; LEC.secs = secs;
LEC.si = Math.max(0, Math.min(qzNum(idx), secs.length - 1));
LEC.open = {}; LEC.memo = {}; LEC.srcOpen = "";
document.body.className = document.body.className.replace(/\s*mode-(quiz|learn|lect)/g, "") + " mode-lect";
if (qzView) qzView.hidden = true;
if (learnView) learnView.hidden = true;
if (lectView) lectView.hidden = false;
closeMore(); closeNav(true); closeFav(true);
if (typeof closeOverview === "function") closeOverview();
if (pathPanel && !pathPanel.hidden) pathShut(true);
lecPickBuild();
lecRender();
window.scrollTo(0, 0);
}
function lecClose() {
if (!LEC.on) return;
LEC.on = false;
document.body.className = document.body.className.replace(/\s*mode-lect/g, "");
if (lectView) lectView.hidden = true;
if (typeof renderToday === "function") renderToday();
}
function lecOpenByKid(kid) {
var secs = lecSecs(SID), i, j;
for (i = 0; i < secs.length; i++) {
for (j = 0; j < secs[i].kids.length; j++) {
if (secs[i].kids[j].id === kid) { lecOpen(i); return; }
}
}
lecOpen(0);
}
function lecEntryIdx(sid) {
var secs = lecSecs(sid), i;
for (i = 0; i < secs.length; i++) if (lecGotOf(sid, secs[i].kids) < secs[i].kids.length) return i;
return 0;
}
function lecOpenEntry() { lecOpen(lecEntryIdx(SID)); }
var lectMenuBtn = byId("lectBtn");
if (lectMenuBtn) lectMenuBtn.addEventListener("click", function (e) {
if (e && e.stopPropagation) e.stopPropagation();
closeMore();
lecOpenEntry();
});
var checkerMenuBtn = byId("checkerBtn");
if (checkerMenuBtn) checkerMenuBtn.addEventListener("click", function (e) {
if (e && e.stopPropagation) e.stopPropagation();
if (SPLIT && typeof window.ckOpen !== "function") {
closeMore();
needFeature("checker", "正在加载检查训练…", function (ok) { if (ok && typeof window.ckOpen === "function") checkerMenuBtn.click(); });
return;
}
closeMore(); closeNav(true); closeFav(true); closeOverview();
if (typeof fExit === "function") fExit();
if (typeof kpGoHide === "function") kpGoHide();
lnSuspend();
if (QZ.on) qzExit();
if (dataDrawer && !dataDrawer.hidden) dataShut(true);
if (pathPanel && !pathPanel.hidden) pathShut(true);
if (qzView) qzView.hidden = true;
document.body.className = document.body.className.replace(/\s*mode-checker/g, "") + " mode-checker";
if (typeof window.ckOpen === "function") window.ckOpen();
});
var lctQuitBtn = byId("lctQuit");
if (lctQuitBtn) lctQuitBtn.addEventListener("click", lecClose);
var lctPrevBtn = byId("lctPrev");
if (lctPrevBtn) lctPrevBtn.addEventListener("click", function () {
if (LEC.si > 0) { LEC.si--; LEC.open = {}; lecRender(); window.scrollTo(0, 0); }
});
var lctNextBtn = byId("lctNext");
if (lctNextBtn) lctNextBtn.addEventListener("click", function () {
if (LEC.si < LEC.secs.length - 1) { LEC.si++; LEC.open = {}; lecRender(); window.scrollTo(0, 0); }
});
var lctPickEl = byId("lctPick");
if (lctPickEl) lctPickEl.addEventListener("change", function () {
LEC.si = qzNum(lctPickEl.value); LEC.open = {}; lecRender(); window.scrollTo(0, 0);
});
var FC = { phase:"", dur:60, startAt:0, segMs:0, nextAt:0, beeps:0, brEnd:0, timer:null, overEnd:0, ac:null };
var FC_DURS = [30, 45, 60, 75, 90];
function fcPad(n) { return (n < 10 ? "0" : "") + n; }
function fcFmt(ms) {
if (ms < 0) ms = 0;
var s = Math.round(ms / 1000), m = Math.floor(s / 60);
return fcPad(m) + ":" + fcPad(s % 60);
}
function fcAudio() {
if (FC.ac) return FC.ac;
var AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return null;
try { FC.ac = new AC(); } catch (e) { FC.ac = null; }
return FC.ac;
}
function fcSndState() {
if (!FC.ac) return "none";
var s = FC.ac.state || "";
if (s === "running") return "ok";
if (s === "closed") return "closed";
return "blocked";
}
function fcUnlock() {
var ac = fcAudio(), b, s;
if (!ac) return false;
try {
if (ac.state !== "running" && ac.resume) ac.resume();
b = ac.createBuffer(1, 1, ac.sampleRate || 22050);
s = ac.createBufferSource();
s.buffer = b; s.connect(ac.destination);
if (s.start) s.start(0);
} catch (e) {}
return true;
}
function fcPlay(times, freq) {
var ac = FC.ac, i, t;
if (!ac) return;
t = ac.currentTime + 0.02;
for (i = 0; i < times; i++) {
var st = t + i * 0.45;
var o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain();
o.type = "triangle"; o.frequency.value = freq;
o2.type = "sine"; o2.frequency.value = freq * 2;
g.gain.setValueAtTime(0.001, st);
g.gain.exponentialRampToValueAtTime(0.55, st + 0.02);
g.gain.exponentialRampToValueAtTime(0.12, st + 0.3);
g.gain.exponentialRampToValueAtTime(0.001, st + 0.44);
o.connect(g); o2.connect(g); g.connect(ac.destination);
o.start(st); o.stop(st + 0.46);
o2.start(st); o2.stop(st + 0.46);
}
}
function fcBeep(times, freq) {
var ac = fcAudio();
if (!ac) return;
if (fcSndState() === "ok") {
try { fcPlay(times, freq); } catch (e) {}
return;
}
try {
var p = ac.resume ? ac.resume() : null;
if (p && p.then) {
p.then(function () { try { fcPlay(times, freq); } catch (e) {} }, function () {});
} else {
setTimeout(function () {
if (fcSndState() === "ok") { try { fcPlay(times, freq); } catch (e) {} }
}, 150);
}
} catch (e) {}
}
function fcSndText() {
if (!(window.AudioContext || window.webkitAudioContext)) {
return "这个浏览器不支持网页发声，只能靠浮层和振动提醒";
}
var st = fcSndState();
if (st === "ok") return "声音已就绪 · 听不到就查手机静音开关和媒体音量";
if (st === "none") return "声音还没开启 · 点「试响一声」把它打开";
return "浏览器把声音挂起了 · 点一下「试响一声」即可恢复";
}
function fcTest() {
fcUnlock();
fcBeep(2, 880);
var el1 = byId("fcSnd");
if (el1) el1.textContent = (fcSndState() === "ok")
? "已试响 · 通道正常，听不到就是静音或音量的问题"
: "已试响 · 通道仍被挂起，请解锁屏幕后重开这一页";
if (typeof qzToast === "function") qzToast("试响：听到两声「叮」就说明声音正常");
}
function fcWake() {
if (FC.ac && fcSndState() !== "ok") {
try { if (FC.ac.resume) FC.ac.resume(); } catch (e) {}
}
}
document.addEventListener("pointerdown", fcWake, true);
document.addEventListener("touchend", fcWake, true);
document.addEventListener("visibilitychange", function () {
if (!document.hidden) fcWake();
});
function fcOverShow() {
FC.overEnd = Date.now() + 10000;
byId("fcOverN").textContent = "10";
byId("fcOver").hidden = false;
}
function fcOverHide() {
FC.overEnd = 0;
byId("fcOver").hidden = true;
}
function fcStatusUpd(now) {
var t = byId("fcTime"), m = byId("fcMeta");
if (!t) return;
if (FC.phase === "run") {
t.textContent = fcFmt(FC.startAt + FC.segMs - now);
if (m) m.textContent = "已叮 ×" + FC.beeps + " · 下一声在 3–5 分钟内随机响起";
} else if (FC.phase === "break") {
t.textContent = fcFmt(FC.brEnd - now);
}
}
function fcPillUpd(now) {
var pill = byId("fcPill");
if (!pill) return;
var d = byId("fcDrawer");
if (FC.phase === "" ) { pill.hidden = true; return; }
pill.hidden = !!(d && !d.hidden);
if (FC.phase === "run") pill.textContent = "专注铃 剩 " + fcFmt(FC.startAt + FC.segMs - now) + " · 叮×" + FC.beeps;
else if (FC.phase === "break") pill.textContent = "休息 剩 " + fcFmt(FC.brEnd - now);
else pill.textContent = "专注铃 · 一轮完成";
}
function fcRender() {
var body = byId("fcBody");
if (!body) return;
while (body.firstChild) body.removeChild(body.firstChild);
var hint = byId("fcHint");
if (FC.phase === "run") hint.textContent = "专注中 · 响铃就闭眼 10 秒";
else if (FC.phase === "break") hint.textContent = "休息中 · 别刷手机";
else if (FC.phase === "done") hint.textContent = "一轮完成";
else hint.textContent = "随机叮 · 闭眼 10 秒 · 90+20";
if (FC.phase === "") {
body.appendChild(txt("p", "fcmeta",
"学习时 3–5 分钟随机响一声，响了就闭眼 10 秒，接着学；一轮学完自动进 20 分钟休息。" +
"关掉抽屉计时照走，右下角有浮标。"));
var chips = el("div", "fcchips"), i;
for (i = 0; i < FC_DURS.length; i++) {
(function (mins) {
var b = el("button", "btn small");
b.type = "button";
b.textContent = mins + " 分钟";
b.setAttribute("aria-pressed", mins === FC.dur ? "true" : "false");
b.addEventListener("click", function () { FC.dur = mins; fcRender(); });
chips.appendChild(b);
})(FC_DURS[i]);
}
body.appendChild(chips);
var acts = el("div", "fcacts");
var go = el("button", "btn primary");
go.type = "button";
go.textContent = "开始专注铃（" + FC.dur + " 分钟）";
go.addEventListener("click", fcStart);
acts.appendChild(go);
body.appendChild(acts);
body.appendChild(txt("p", "fcnote",
"证据边界：闭眼微休息时大脑会重放刚练的内容（动作技能研究，Bönstrup 2019 / Buch 2018），" +
"「随机响」借变比率强化帮人坚持下去；90 分钟周期证据较弱，所以时长可调，撑不住就减。" +
"注意：手机锁屏后网页计时会停走，适合电脑或平板开着页面用。" +
"手机上没声音时，先在抽屉里点「试响一声」——还听不到就查侧边静音开关与媒体音量。"));
} else if (FC.phase === "run") {
var t1 = txt("p", "fcstatus", "--:--"); t1.id = "fcTime";
var m1 = txt("p", "fcmeta", ""); m1.id = "fcMeta";
body.appendChild(t1); body.appendChild(m1);
var a1 = el("div", "fcacts");
var try1 = el("button", "btn");
try1.type = "button";
try1.textContent = "试响一声";
try1.addEventListener("click", fcTest);
var stop1 = el("button", "btn");
stop1.type = "button";
stop1.textContent = "停止";
stop1.addEventListener("click", fcStop);
a1.appendChild(try1); a1.appendChild(stop1);
body.appendChild(a1);
var snd1 = txt("p", "fcmeta", fcSndText());
snd1.id = "fcSnd";
body.appendChild(snd1);
fcStatusUpd(Date.now());
} else if (FC.phase === "break") {
var t2 = txt("p", "fcstatus", "--:--"); t2.id = "fcTime";
var m2 = txt("p", "fcmeta", "喝水 · 走动 · 看远处 —— 别刷手机、别打游戏"); m2.id = "fcMeta";
body.appendChild(t2); body.appendChild(m2);
var a2 = el("div", "fcacts");
var skip = el("button", "btn primary");
skip.type = "button";
skip.textContent = "跳过休息，开始下一轮";
skip.addEventListener("click", function () { fcStart(); });
var stop2 = el("button", "btn");
stop2.type = "button";
stop2.textContent = "停止";
stop2.addEventListener("click", fcStop);
a2.appendChild(skip); a2.appendChild(stop2);
body.appendChild(a2);
fcStatusUpd(Date.now());
} else {
body.appendChild(txt("p", "fcstatus", "休息结束"));
body.appendChild(txt("p", "fcmeta", "刚完成 " + FC.dur + " 分钟专注 + 20 分钟休息"));
var a3 = el("div", "fcacts");
var again = el("button", "btn primary");
again.type = "button";
again.textContent = "开始下一轮（" + FC.dur + " 分钟）";
again.addEventListener("click", function () { fcStart(); });
var end = el("button", "btn");
end.type = "button";
end.textContent = "结束";
end.addEventListener("click", fcStop);
a3.appendChild(again); a3.appendChild(end);
body.appendChild(a3);
}
}
function fcStart() {
FC.phase = "run";
FC.startAt = Date.now();
FC.segMs = FC.dur * 60000;
FC.nextAt = FC.startAt + (180 + Math.random() * 120) * 1000;
FC.beeps = 0;
fcUnlock();
fcBeep(1, 760);
fcRender();
if (!FC.timer) FC.timer = setInterval(fcTick, 500);
fcPillUpd(Date.now());
}
function fcStop() {
FC.phase = "";
fcOverHide();
if (FC.timer) { clearInterval(FC.timer); FC.timer = null; }
fcRender();
fcPillUpd(Date.now());
}
function fcTick() {
var now = Date.now();
if (FC.overEnd) {
if (now >= FC.overEnd) fcOverHide();
else {
var left = Math.ceil((FC.overEnd - now) / 1000);
if (left < 1) left = 1;
byId("fcOverN").textContent = String(left);
}
}
if (FC.phase === "run") {
if (FC.startAt + FC.segMs - now <= 0) {
FC.phase = "break";
FC.brEnd = now + 20 * 60000;
fcBeep(2, 660);
if (typeof qzToast === "function") qzToast("这一轮学完了，休息 20 分钟——喝水、走动、看远处");
fcRender();
} else if (now >= FC.nextAt) {
FC.beeps++;
fcBeep(1, 880);
FC.nextAt = now + (180 + Math.random() * 120) * 1000;
fcOverShow();
if (typeof qzToast === "function") qzToast("叮 —— 闭眼 10 秒，让大脑替你复习");
fcRender();
} else {
fcStatusUpd(now);
}
} else if (FC.phase === "break") {
if (FC.brEnd - now <= 0) {
FC.phase = "done";
fcBeep(3, 660);
if (typeof qzToast === "function") qzToast("休息结束，可以开始下一轮了");
fcRender();
} else {
fcStatusUpd(now);
}
}
fcPillUpd(now);
}
function fcOpen() {
fcRender();
byId("fcScrim").hidden = false;
byId("fcDrawer").hidden = false;
document.body.classList.add("drawerOpen");
byId("fcClose").focus();
fcPillUpd(Date.now());
}
function closeFc() {
var d = byId("fcDrawer");
if (!d || d.hidden) return;
d.hidden = true;
byId("fcScrim").hidden = true;
syncDrawerLock();
fcPillUpd(Date.now());
}
var fcMenuBtn = byId("fcBtn");
if (fcMenuBtn) fcMenuBtn.addEventListener("click", function (e) {
if (e && e.stopPropagation) e.stopPropagation();
closeMore();
fcOpen();
});
var fcCloseBtn = byId("fcClose");
if (fcCloseBtn) fcCloseBtn.addEventListener("click", closeFc);
var fcScrimEl = byId("fcScrim");
if (fcScrimEl) fcScrimEl.addEventListener("click", closeFc);
var fcPillEl = byId("fcPill");
if (fcPillEl) fcPillEl.addEventListener("click", function () { fcOpen(); });
var fcOverEl = byId("fcOver");
if (fcOverEl) fcOverEl.addEventListener("click", fcOverHide);
window.__reviewFocus = {
state: function () {
return {
phase: FC.phase, dur: FC.dur, beeps: FC.beeps,
segLeft: FC.phase === "run" ? FC.startAt + FC.segMs - Date.now() : 0,
brLeft: FC.phase === "break" ? FC.brEnd - Date.now() : 0
};
},
hurryBeep: function () { if (FC.phase === "run") FC.nextAt = Date.now() + 50; },
snd: fcSndState, test: fcTest, unlock: fcUnlock,
hurrySeg: function () { if (FC.phase === "run") FC.startAt = Date.now() - FC.segMs + 50; },
hurryBreak: function () { if (FC.phase === "break") FC.brEnd = Date.now() + 50; },
open: fcOpen, close: closeFc, start: fcStart, stop: fcStop
};
var lctTodoBtn = byId("lctTodo");
if (lctTodoBtn) lctTodoBtn.addEventListener("click", function () {
LEC.todo = !LEC.todo; lecRender();
});
document.addEventListener("keydown", function (e) {
if (!LEC.on) return;
if (document.body.classList.contains("drawerOpen")) return;
var t = e.target || {}, tag = t.tagName ? String(t.tagName).toUpperCase() : "";
if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable) return;
var k = e.key || "";
if (k === "Escape" || k === "Esc") { e.preventDefault(); lecClose(); return; }
if (k === "ArrowRight") { if (lctNextBtn && !lctNextBtn.disabled) { e.preventDefault(); lctNextBtn.click(); } }
if (k === "ArrowLeft") { if (lctPrevBtn && !lctPrevBtn.disabled) { e.preventDefault(); lctPrevBtn.click(); } }
});
window.__reviewLect = {
open: lecOpen, openKid: lecOpenByKid, close: lecClose, entry: lecEntryIdx,
secs: function (sid) {
var s = lecSecs(sid || SID), out = [], i;
for (i = 0; i < s.length; i++) out.push({ sec: s[i].sec, n: s[i].kids.length, got: lecGotOf(sid || SID, s[i].kids) });
return out;
},
state: function () { return { on: LEC.on, sid: LEC.sid, si: LEC.si, total: LEC.secs.length, todo: LEC.todo }; },
st: lecState, mark: lecMark, bullets: lecBullets, mis: lecMis
};
function lnRecallKeys(k) {
var out = [], i, ks, rc = (k && k.teach && k.teach.rc) ? k.teach.rc : null;
if (rc && rc.length) return rc.slice();
ks = (k && k.terms) ? Object.keys(k.terms) : [];
for (i = 0; i < ks.length && out.length < 3; i++) out.push(ks[i]);
return out;
}
function lnRecallNorm(s) {
var map = { "＝": "=", "＋": "+", "－": "-", "／": "/", "（": "(", "）": ")", "％": "%", "．": "." };
var t = String(s == null ? "" : s), out = "", i, ch;
for (i = 0; i < t.length; i++) {
ch = t.charAt(i);
out += (map[ch] !== undefined) ? map[ch] : ch;
}
return out.replace(/\s+/g, "").toLowerCase();
}
function lnRecallLabel(key) {
return String(key == null ? "" : key).split("|")[0];
}
function lnRecallScore(text, keys, manual) {
var t = lnRecallNorm(text), hit = [], miss = [], i, j, vs, ok, one;
manual = manual || {};
for (i = 0; i < keys.length; i++) {
vs = String(keys[i] == null ? "" : keys[i]).split("|");
ok = !!manual[keys[i]];
for (j = 0; j < vs.length && !ok; j++) {
one = lnRecallNorm(vs[j]);
if (one && t.indexOf(one) >= 0) ok = true;
}
if (ok) hit.push(keys[i]);
else miss.push(keys[i]);
}
return {
keys: keys.slice(), hit: hit, miss: miss,
rate: keys.length ? Math.round(hit.length * 100 / keys.length) : 0
};
}
function lnRecallText() { var ta = byId("lnRecall"); return ta ? ta.value : ""; }
function lnSaveRecall(kid, rate, countAttempt) {
var sid = LN.sid || SID, d = lnData(), m = d[sid], old, t = nowMs(), rec;
if (!m) { m = {}; d[sid] = m; }
old = m[kid] || {};
rec = {
p: qzNum(old.p), t: normT(old.t) || t,
rc: qzNum(old.rc) + (countAttempt === false ? 0 : 1),
rb: Math.max(qzNum(old.rb), qzNum(rate)),
rt: t
};
if (old.lv !== undefined) rec.lv = qzNum(old.lv);
if (old.lk !== undefined) rec.lk = qzNum(old.lk);
if (old.lt !== undefined) rec.lt = normT(old.lt);
m[kid] = rec;
commitSnap(t);
syncMarkDirty();
}
function lnRecallPaint(kid, sc) {
var box = byId("lnRecallFb"), h = "", i, cls, bs;
if (!box) return;
box.hidden = false;
if (!sc.keys.length) {
box.innerHTML = '<p class="lrchint">这个点还没有配「要点词」，这次只做记录、不做评分。' +
'写完照样往下走——先说出来这一步已经完成了。</p>';
return;
}
h = '<p class="lrcsum">说到 <b>' + sc.hit.length + "/" + sc.keys.length + '</b> 个要点</p><div class="lrckeys">';
for (i = 0; i < sc.keys.length; i++) {
cls = sc.hit.indexOf(sc.keys[i]) >= 0 ? "hit" : "miss";
h += '<span class="lrck ' + cls + '">' + pathEsc(lnRecallLabel(sc.keys[i]));
if (cls === "miss") {
h += '<button class="lrckbtn" type="button" data-rc="' + pathEsc(sc.keys[i]) + '">我说了</button>';
}
h += "</span>";
}
h += "</div>";
h += '<p class="lrchint">没对上的不是「错」，只是这一句还没提到它。换个说法再想想；' +
'确实说了、只是用词不同，就点「我说了」记一笔。</p>';
box.innerHTML = h;
bs = box.querySelectorAll("[data-rc]");
for (i = 0; i < bs.length; i++) {
bs[i].addEventListener("click", function () {
LN.recall.manual[this.getAttribute("data-rc")] = 1;
var next = lnRecallScore(lnRecallText(), LN.recall.keys, LN.recall.manual);
LN.recall.sc = next;
lnRecallPaint(kid, next);
lnSaveRecall(kid, next.rate, false);
});
}
}
function kpPlainText(s) {
return qzTexPlain(s).replace(/\s+/g, " ").trim();
}
function kpFirstClause(s, n) {
var t = kpPlainText(s), cut;
n = n || 46;
cut = t.search(/[。；;]/);
if (cut > 6) t = t.slice(0, cut);
return t.length > n ? t.slice(0, n) + "…" : t;
}
function kpActionList(s) {
var t = String(s == null ? "" : s), out = [], parts, i, v;
parts = t.split(/[①②③④⑤⑥⑦⑧]/);
if (parts.length > 1) {
for (i = 1; i < parts.length; i++) {
v = kpPlainText(parts[i]).replace(/^[、，,]\s*/, "");
if (v) out.push(v);
}
}
if (!out.length) {
parts = t.split(/[；;]/);
for (i = 0; i < parts.length; i++) { v = kpPlainText(parts[i]); if (v) out.push(v); }
}
return out;
}
var KPMAP = null;
function kpMap() {
if (KPMAP) return KPMAP;
var m = {}, i, j, s;
for (i = 0; i < DATA.subjects.length; i++) {
s = DATA.subjects[i];
for (j = 0; j < s.knowledgePoints.length; j++) {
m[s.id + "::" + s.knowledgePoints[j].id] = { sid: s.id, k: s.knowledgePoints[j] };
}
}
KPMAP = m;
return m;
}
function findPointIn(sid, kid) {
var e = kpMap()[sid + "::" + kid];
return (e && e.sid === sid) ? e.k : null;
}
var KG_REV = null, KG_PATH = null, KG_HUB = null;
function kgRevIndex() {
if (KG_REV) return KG_REV;
var m = {}, i, j, f, t, s, k, ids, as, nw, arr, dup, q;
function put(target, fromSid, fromKid, kind) {
if (!target || typeof target !== "string") return;
if (!m[target]) m[target] = [];
arr = m[target];
dup = false;
for (q = 0; q < arr.length; q++) {
if (arr[q].sid === fromSid && arr[q].kid === fromKid && arr[q].kind === kind) { dup = true; break; }
}
if (!dup) arr.push({ sid: fromSid, kid: fromKid, kind: kind });
}
var KINDS = [["prerequisite", "前置"], ["next", "后续"], ["follow", "后续"], ["contrast", "对比"]];
for (i = 0; i < DATA.subjects.length; i++) {
s = DATA.subjects[i];
for (j = 0; j < (s.knowledgePoints || []).length; j++) {
k = s.knowledgePoints[j];
nw = k.network || {};
for (f = 0; f < KINDS.length; f++) {
ids = nw[KINDS[f][0]] || [];
for (t = 0; t < ids.length; t++) put(ids[t], s.id, k.id, KINDS[f][1]);
}
for (t = 0; t < (k.links || []).length; t++) put(k.links[t], s.id, k.id, "关联");
as = qzAssocOf(s.id, k);
for (t = 0; t < as.length; t++) { if (!as[t].rev) put(as[t].t, s.id, k.id, "对比"); }
}
}
KG_REV = m;
return m;
}
function kgPathIndex() {
if (KG_PATH) return KG_PATH;
var src = null, node;
if (typeof PATH !== "undefined" && PATH && PATH.subjects) src = PATH;
else {
node = byId("path-data");
if (node) {
try { src = JSON.parse(node.textContent || "{}"); } catch (e) { src = null; }
}
}
if (!src || !src.subjects) return {};
var m = {}, i, j, g, p, t;
for (i = 0; i < src.subjects.length; i++) {
var st = src.subjects[i].stages || [];
for (j = 0; j < st.length; j++) {
for (g = 0; g < (st[j].pts || []).length; g++) {
p = st[j].pts[g];
for (t = 0; t < (p.k || []).length; t++) {
if (!m[p.k[t]]) m[p.k[t]] = [];
m[p.k[t]].push({ sid: src.subjects[i].id, no: st[j].no, t: st[j].t });
}
}
}
}
KG_PATH = m;
return m;
}
function kgBackOf(kid) { return kgRevIndex()[kid] || []; }
function kgPathRefs(kid) { return kgPathIndex()[kid] || []; }
function kgIndegOf(kid) { return kgBackOf(kid).length + kgPathRefs(kid).length; }
function kgHubOf(sid, kid) {
if (!KG_HUB) KG_HUB = {};
if (KG_HUB[sid]) return KG_HUB[sid][kid] || 0;
var sub = subjectById(sid), arr = [], m = {}, i, k, v, cap;
if (!sub) return 0;
for (i = 0; i < (sub.knowledgePoints || []).length; i++) {
k = sub.knowledgePoints[i];
v = kgIndegOf(k.id);
m[k.id] = v;
arr.push(v);
}
arr.sort(function (a, b) { return a - b; });
cap = arr.length ? arr[Math.min(arr.length - 1, Math.floor(arr.length * 0.9))] : 0;
if (cap < 2) cap = 2;
var out = {};
for (i = 0; i < (sub.knowledgePoints || []).length; i++) {
k = sub.knowledgePoints[i];
out[k.id] = Math.min(1, m[k.id] / cap);
}
KG_HUB[sid] = out;
return out[kid] || 0;
}
function kgWhyOf(sid, kid) {
if (!QZ_READY) return 0;
var pool, i, rec, any = 0, hard = 0;
try { pool = qzPoolOfKp(sid, kid); } catch (e) { return 0; }
for (i = 0; i < pool.length; i++) {
rec = qzRecOf(sid, pool[i].key);
if (!rec || !rec.wh) continue;
any++;
if (qzWhyOn(rec, "idea") || qzWhyOn(rec, "edge")) hard++;
}
return any ? hard / any : 0;
}
function kgValOf(sid, kid, tierKey, lastT, now) {
var hub = kgHubOf(sid, kid);
var why = kgWhyOf(sid, kid);
var days = lastT ? Math.max(0, ((now || nowMs()) - normT(lastT)) / 86400000) : 30;
var stale = tierKey === "master" ? Math.min(1, days / 30) : 0;
var v = 1 + 0.40 * hub + 0.35 * why + 0.25 * stale;
return v < 0.8 ? 0.8 : (v > 1.5 ? 1.5 : v);
}
function kpEssence(k) {
var out = { id: k.id, name: k.name, level: k.level, one: "", keys: [], trap: "", diff: "", terms: [] };
var acts = kpActionList(k.action), as, i;
out.one = k.brief ? String(k.brief) : kpFirstClause(k.content, 46);
for (i = 0; i < acts.length && out.keys.length < 3; i++) {
out.keys.push(acts[i].length > 26 ? acts[i].slice(0, 26) + "…" : acts[i]);
}
if (k.trap) out.trap = kpFirstClause(k.trap, 36);
as = qzAssocOf(SID, k);
if (as.length) out.diff = as[0].name + "：" + as[0].diff;
else if (k.network && k.network.contrast && k.network.contrast.length) {
var tk = findPointIn(SID, k.network.contrast[0]);
if (tk) out.diff = "和「" + tk.name + "」容易混，先看两边的分界";
}
if (k.terms) out.terms = Object.keys(k.terms).slice(0, 5);
if (!out.terms.length) out.terms = [k.level + " 级", k.section || "", (k.forms || []).join("/")];
return out;
}
function essMarkdown(k) {
var e = kpEssence(k), L = [], i;
L.push("## " + e.name + "（" + e.id + "）");
L.push("");
L.push("**一句话**：" + e.one);
L.push("");
L.push("**三个关键点**");
for (i = 0; i < e.keys.length; i++) L.push((i + 1) + ". " + e.keys[i]);
if (e.trap) { L.push(""); L.push("**一个坑**：" + e.trap); }
if (e.diff) { L.push(""); L.push("**别搞混**：" + e.diff); }
L.push("");
L.push("**关键词**：" + e.terms.join(" / "));
return L.join("\n");
}
function buildEssBtn(k) {
var b = el("button", "essbtn"), e = kpEssence(k);
b.type = "button";
b.appendChild(document.createTextNode("看精华 · 五行"));
b.title = "把这张卡压成一句话、三个关键点、一个坑、一个分界、几个关键词；可复制、可下载";
b.addEventListener("click", function () { openEss(k.id); });
if (!e.one) b.hidden = true;
return b;
}
var ESS_KID = "";
function renderEssDrawer(kid) {
var k = findPointIn(SID, kid), body = byId("essBody"), tip = byId("essHint");
if (!k || !body) return;
var e = kpEssence(k), i, line, v, ol;
if (tip) tip.textContent = (k.section || "") + " · " + k.level + " 级";
body.innerHTML = "";
body.appendChild(txt("p", "essone", e.one));
line = el("div", "essline");
line.appendChild(txt("span", "essk", "三个关键点"));
v = el("div", "essv");
ol = el("ol");
for (i = 0; i < e.keys.length; i++) ol.appendChild(txt("li", "", e.keys[i]));
if (!e.keys.length) v.appendChild(document.createTextNode("这张卡没写「最低拿分动作」，先回卡片看正文。"));
else v.appendChild(ol);
line.appendChild(v);
body.appendChild(line);
if (e.trap) {
line = el("div", "essline");
line.appendChild(txt("span", "essk", "一个坑"));
line.appendChild(txt("div", "essv", e.trap));
body.appendChild(line);
}
if (e.diff) {
line = el("div", "essline");
line.appendChild(txt("span", "essk", "别搞混"));
line.appendChild(txt("div", "essv", e.diff));
body.appendChild(line);
}
line = el("div", "essline");
line.appendChild(txt("span", "essk", "关键词"));
line.appendChild(txt("div", "essv", e.terms.join(" / ")));
body.appendChild(line);
var acts = el("div", "essacts");
var bCopy = el("button", "btn small primary");
bCopy.type = "button";
bCopy.textContent = "复制 Markdown";
bCopy.addEventListener("click", function () {
copyText(essMarkdown(k), byId("essBody")).then(function (ok) {
qzToast(ok ? "已复制，可以直接贴到笔记里" : "浏览器不让复制，已帮你选中，按 Ctrl+C");
});
});
var bDl = el("button", "btn small");
bDl.type = "button";
bDl.textContent = "下载 .md";
bDl.addEventListener("click", function () {
var ok = downloadText(k.id + "-精华.md", essMarkdown(k));
qzToast(ok ? "已下载 " + k.id + "-精华.md" : "下载被浏览器拦住了");
});
acts.appendChild(bCopy);
acts.appendChild(bDl);
body.appendChild(acts);
body.appendChild(txt("p", "essnote",
"这一页全部由卡片的「一句话 / 最低拿分动作 / 易错点 / 易混对比」现算，没有另写内容——" +
"正文改了，精华跟着改；所以它不会过期。"));
}
function openEss(kid) {
ESS_KID = kid;
renderEssDrawer(kid);
byId("essScrim").hidden = false;
byId("essDrawer").hidden = false;
document.body.classList.add("drawerOpen");
byId("essClose").focus();
}
function closeEss(keepFocus) {
var d = byId("essDrawer");
if (!d || d.hidden) return;
d.hidden = true;
byId("essScrim").hidden = true;
syncDrawerLock();
if (!keepFocus) byId("essClose").focus();
}
var ASSOC_IDX = null;
function assocIndex() {
var idx = {}, i, j, m, s, kp, as, tk, tname;
if (ASSOC_IDX) return ASSOC_IDX;
function put(sid, kid, rec) {
if (!idx[sid]) idx[sid] = {};
if (!idx[sid][kid]) idx[sid][kid] = [];
idx[sid][kid].push(rec);
}
for (i = 0; i < DATA.subjects.length; i++) {
s = DATA.subjects[i];
for (j = 0; j < s.knowledgePoints.length; j++) {
kp = s.knowledgePoints[j];
as = kp.assoc || [];
for (m = 0; m < as.length; m++) {
tk = findPointIn(s.id, as[m].t);
tname = tk ? tk.name : as[m].t;
put(s.id, kp.id, { t: as[m].t, name: tname, why: as[m].why, diff: as[m].diff, move: as[m].move, rev: false });
put(s.id, as[m].t, { t: kp.id, name: kp.name, why: as[m].why, diff: as[m].diff, move: as[m].move, rev: true });
}
}
}
ASSOC_IDX = idx;
return idx;
}
function qzAssocOf(sid, k) {
var idx = assocIndex(), m = idx[sid] || {};
return (k && m[k.id]) ? m[k.id] : [];
}
function buildAssoc(k) {
var list = qzAssocOf(SID, k), i, one, head, p;
if (!list.length) return null;
var f = el("div", "field");
f.appendChild(txt("span", "k", "和它别搞混"));
var box = el("div", "ascbox");
for (i = 0; i < list.length; i++) {
one = el("div", "asc");
head = el("div", "aschead");
head.appendChild(refChip(list[i].t, list[i].name));
head.appendChild(txt("span", "ascwhy", list[i].why || ""));
one.appendChild(head);
if (list[i].diff) {
p = el("p", "ascdiff");
p.appendChild(txt("b", "", "分界"));
p.appendChild(document.createTextNode(list[i].diff));
one.appendChild(p);
}
if (list[i].move) {
p = el("p", "ascmove");
p.appendChild(txt("b", "", "能迁移"));
p.appendChild(document.createTextNode(list[i].move));
one.appendChild(p);
}
box.appendChild(one);
}
f.appendChild(box);
return f;
}
var LY_NAME = { 1: "理解", 2: "应用", 3: "边界" };
function qzLyOf(it) {
var v = (it && it.ly) ? Number(it.ly) : 1;
return (v === 2 || v === 3) ? v : 1;
}
function qzTargetLy(sid, kid) {
var mt = QZ_READY ? qzMasteryOf(sid, kid) : null;
var sc = mt ? qzNum(mt.score) : 0;
if (sc >= 80) return 3;
if (sc >= 50) return 2;
return 1;
}
function lnLvOf(kid) {
var m = lnData()[LN.sid || SID], o = m && m[kid];
return o ? qzNum(o.lv) : 0;
}
function lnSetLv(kid, lv) {
var sid = LN.sid || SID, d = lnData(), m = d[sid], old, t = nowMs(), rec;
if (!m) { m = {}; d[sid] = m; }
old = m[kid] || {};
rec = { p: qzNum(old.p), t: normT(old.t) || t, lv: lv };
if (old.rc !== undefined) rec.rc = qzNum(old.rc);
if (old.rb !== undefined) rec.rb = qzNum(old.rb);
if (old.rt !== undefined) rec.rt = normT(old.rt);
if (old.lk !== undefined) rec.lk = qzNum(old.lk);
if (old.lt !== undefined) rec.lt = normT(old.lt);
m[kid] = rec;
commitSnap(t);
syncMarkDirty();
}
function lnLastKid(sid) {
var m = lnData()[sid] || {}, best = "", bt = 0, kid, o, t;
for (kid in m) if (has0(m, kid)) {
o = m[kid];
if (qzNum(o.p) >= LN_BEATS) continue;
t = normT(o.t) || normT(o.rt) || 0;
if (t >= bt) { bt = t; best = kid; }
}
return best;
}
function lnResumeLast() {
var kid = lnLastKid(SID);
if (!kid) { qzToast("没有没学完的课——挑一个点开始吧"); return; }
var beat = lnProgOf(SID, kid);
if (beat >= LN_BEATS) beat = 0;
lnOpen(kid, beat);
qzToast("接着上次：第 " + (beat + 1) + " 拍");
}
var LN_GOAL_LV = [
{ v: 0, t: "没学过 · 从头讲" },
{ v: 1, t: "了解 · 跳过讲解" },
{ v: 2, t: "熟 · 直接遮答案重做" }
];
function lnGoalLvHtml(kid) {
var cur = lnLvOf(kid), h = '<h4>这一点你熟吗</h4><p class="lgoalask">' +
'选一档决定从哪开始：跳过的是讲解，不是练习。选过之后可以随时点「上一步」回来看。</p><div class="lgoalrow">', i;
for (i = 0; i < LN_GOAL_LV.length; i++) {
h += '<button class="chip lgoalbtn" type="button" data-lv="' + LN_GOAL_LV[i].v + '"' +
(cur === LN_GOAL_LV[i].v ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' +
LN_GOAL_LV[i].t + '</button>';
}
return h + '</div>';
}
function lnConceptOf(sid, sec) {
var cs = DATA.concepts || [], i;
for (i = 0; i < cs.length; i++) if (cs[i].s === sid && cs[i].sec === sec) return cs[i];
return null;
}
function lnConceptHtml(kid) {
var k = lnKpOf(LN.sid, kid), c = k && k.section ? lnConceptOf(LN.sid, k.section) : null;
if (!c) return "";
var h = '<h4>本节概念图 · ' + pathEsc(c.label) + '</h4><div class="lcbox">', i, one, dots = "";
for (i = 0; i < c.order.length; i++) {
one = c.items[c.order[i]];
dots = (one.d >= 1 ? "●" : "○") + (one.d >= 2 ? "●" : "○") + (one.d >= 3 ? "●" : "○");
h += '<div class="lcrow"><span class="lcn">' + (i + 1) + ". " + pathEsc(one.n) + '</span>' +
'<span class="lcd" title="难度 ' + one.d + '/3">' + dots + '</span>' +
'<span class="lcp">' + pathEsc(one.p) + '</span></div>';
}
return h + '</div>';
}
function lnCourseMarkdown() {
var sub = qzSubject(LN.sid) || { name: "本课" };
var L = ["# " + sub.name + " · 本课精华", ""], i, j, k, e;
for (i = 0; i < LN.kids.length; i++) {
k = lnKpOf(LN.sid, LN.kids[i]);
if (!k) continue;
e = kpEssence(k);
L.push("## " + (i + 1) + ". " + e.name + "（" + e.id + "）");
L.push("");
L.push(e.one);
for (j = 0; j < e.keys.length; j++) L.push("- " + e.keys[j]);
if (e.trap) { L.push(""); L.push("坑：" + e.trap); }
if (e.diff) { L.push("别搞混：" + e.diff); }
L.push("");
}
return L.join("\n");
}
function lnSumAssocHtml() {
var h = "", i, j, list, k;
for (i = 0; i < LN.kids.length; i++) {
k = lnKpOf(LN.sid, LN.kids[i]);
if (!k) continue;
list = qzAssocOf(LN.sid, k);
for (j = 0; j < list.length; j++) {
h += '<div class="lcrow"><span class="lcn">' + pathEsc(k.name) + ' ↔ ' +
pathEsc(list[j].name) + '</span><span class="lcp">' + pathEsc(list[j].diff) + '</span></div>';
}
}
return h ? '<div class="lsec"><h4>和它们别搞混</h4><div class="lcbox">' + h + '</div></div>' : "";
}
function lnSumEssHtml() {
var h = "", i, j, k, e;
for (i = 0; i < LN.kids.length; i++) {
k = lnKpOf(LN.sid, LN.kids[i]);
if (!k) continue;
e = kpEssence(k);
h += '<div class="lcrow"><span class="lcn">' + pathEsc(k.name) + '</span>' +
'<span class="lcp">' + pathEsc(e.one) + '</span></div>';
for (j = 0; j < e.keys.length; j++) {
h += '<div class="lcrow"><span class="lcp">· ' + pathEsc(e.keys[j]) + '</span></div>';
}
}
return h ? '<div class="lsec"><h4>把这一课压成五行</h4><div class="lcbox">' + h + '</div>' +
'<div class="essacts"><button class="btn small" id="lnCopyEss" type="button">复制本课精华</button>' +
'<button class="btn small" id="lnDlEss" type="button">下载 .md</button></div></div>' : "";
}
function repDayKey(ms) {
var t = normT(ms);
if (!t) return "";
var d = new Date(t);
return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
}
function repYmd(ms) { return repDayKey(ms); }
function repHeatCells(weeks) {
var W = qzNum(weeks) >= 4 ? qzNum(weeks) : 26, DAY = 86400000, out = [];
var now = nowMs(), today = new Date(now), i, ms, d, map = {}, cell;
today.setHours(0, 0, 0, 0);
var dow = (today.getDay() + 6) % 7;
var todayMs = today.getTime();
var start = todayMs - (W * 7 - 1 - (6 - dow)) * DAY;
for (i = 0; i < W * 7; i++) {
ms = start + i * DAY;
d = new Date(ms);
cell = {
key: repDayKey(ms), ms: ms, q: 0, a: 0, lv: 0,
label: pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()),
fut: ms > todayMs
};
out.push(cell);
map[cell.key] = cell;
}
var idx = qzIdx(), sid, k, e, rec, dk;
for (sid in idx) {
if (!has0(idx, sid)) continue;
for (k in idx[sid]) {
if (!has0(idx[sid], k)) continue;
for (e in idx[sid][k]) {
if (!has0(idx[sid][k], e)) continue;
rec = qzRecOf(sid, idx[sid][k][e]);
if (!rec) continue;
dk = repDayKey(rec.t);
if (dk && map[dk]) map[dk].q++;
}
}
}
var tt = snap().teach || {}, row, when;
for (sid in tt) {
if (!has0(tt, sid)) continue;
for (k in tt[sid]) {
if (!has0(tt[sid], k)) continue;
row = tt[sid][k] || {};
when = qzNum(row.lt) > qzNum(row.t) ? row.lt : row.t;
dk = repDayKey(when);
if (dk && map[dk]) map[dk].a++;
}
}
var active = 0, best = 0, run = 0, month = 0, mPre = "";
var md = new Date(now);
mPre = md.getFullYear() + "-" + pad2(md.getMonth() + 1);
for (i = 0; i < out.length; i++) {
cell = out[i];
if (cell.fut) { cell.lv = "f"; run = 0; continue; }
if (cell.q >= 40) cell.lv = 4;
else if (cell.q >= 20) cell.lv = 3;
else if (cell.q >= 8) cell.lv = 2;
else if (cell.q >= 1) cell.lv = 1;
else cell.lv = cell.a ? "a" : 0;
if (cell.q || cell.a) {
active++; run++;
if (run > best) best = run;
if (cell.key.indexOf(mPre) === 0) month++;
} else run = 0;
}
return { cells: out, active: active, best: best, month: month, weeks: W };
}
function repStats() {
var out = {
recN: 0, recPts: 0, recRate: 0,
ly: { 1: { n: 0, r: 0 }, 2: { n: 0, r: 0 }, 3: { n: 0, r: 0 } },
teachAll: 0, teachDone: 0, plain: [], quiz: { done: 0, right: 0 },
guess: 0, hes: 0,
subs: [], weak: [], why: [], recent: [], refl: [], days: 0, first: 0, last: 0
};
var i, j, k, e, s, sid, t, idx, rec, it, ly, sum = 0, pl;
var DAY = 86400000, dayMap = {}, d0, dk, now = nowMs();
for (i = 6; i >= 0; i--) {
d0 = new Date(now - i * DAY);
dk = d0.getFullYear() + "-" + pad2(d0.getMonth() + 1) + "-" + pad2(d0.getDate());
dayMap[dk] = {
key: dk, label: pad2(d0.getMonth() + 1) + "-" + pad2(d0.getDate()), n: 0, r: 0
};
out.recent.push(dayMap[dk]);
}
for (i = 0; i < DATA.subjects.length; i++) {
s = DATA.subjects[i];
sid = s.id;
var subDone = 0, subRight = 0;
for (j = 0; j < s.knowledgePoints.length; j++) if (s.knowledgePoints[j].teach) out.teachAll++;
t = (snap().teach && snap().teach[sid]) || {};
for (k in t) if (has0(t, k)) {
if (qzNum(t[k].p) >= LN_BEATS) out.teachDone++;
if (qzNum(t[k].rc) > 0) {
out.recN += qzNum(t[k].rc);
out.recPts++;
sum += qzNum(t[k].rb);
}
}
idx = qzIdx()[sid] || {};
for (k in idx) if (has0(idx, k)) {
for (e in idx[k]) if (has0(idx[k], e)) {
rec = qzRecOf(sid, idx[k][e]);
if (!rec) continue;
subDone++;
if (rec.r === 1) subRight++;
if (qzGuessOn(rec)) out.guess++;
if (qzHesOn(rec)) out.hes++;
var tt = normT(rec.t);
if (tt) {
if (!out.first || tt < out.first) out.first = tt;
if (tt > out.last) out.last = tt;
dk = repDayKey(tt);
if (dayMap[dk]) { dayMap[dk].n++; if (rec.r === 1) dayMap[dk].r++; }
}
it = qzItem(sid, k, Number(e));
ly = it ? qzLyOf(it) : 1;
out.ly[ly].n++;
out.quiz.done++;
if (rec.r === 1) { out.ly[ly].r++; out.quiz.right++; }
}
}
var ml = qzMasteryList(sid), cnt = { master: 0, review: 0, partial: 0, weak: 0, danger: 0, none: 0 }, mi;
for (mi = 0; mi < ml.length; mi++) cnt[ml[mi].tier.key] = (cnt[ml[mi].tier.key] || 0) + 1;
out.subs.push({
sid: sid, name: s.name, scope: s.examScope || "",
kps: s.knowledgePoints.length, quizKps: ml.length,
done: subDone, right: subRight,
rate: subDone ? Math.round(subRight * 100 / subDone) : 0,
master: cnt.master, review: cnt.review, partial: cnt.partial,
weak: cnt.weak, danger: cnt.danger, none: cnt.none
});
var wl = qzWeakList(sid), wi;
for (wi = 0; wi < wl.length && wi < 4; wi++) {
out.weak.push({
sid: sid, sname: s.name, kid: wl[wi].kid, name: wl[wi].name,
section: wl[wi].section, total: wl[wi].total, open: wl[wi].open, cons: wl[wi].cons,
errs: wl[wi].errs, rate: wl[wi].rate, last: wl[wi].last
});
}
pl = (snap().plain && snap().plain[sid]) || {};
for (k in pl) if (has0(pl, k)) {
out.plain.push({ sid: sid, kid: k, n: qzNum(pl[k].n) });
}
}
out.recRate = out.recPts ? Math.round(sum / out.recPts) : 0;
out.plain.sort(function (a, b) {
if (b.n !== a.n) return b.n - a.n;
return a.kid < b.kid ? -1 : 1;
});
out.weak.sort(function (a, b) {
if (b.open !== a.open) return b.open - a.open;
if (b.errs !== a.errs) return b.errs - a.errs;
if (b.rate !== a.rate) return b.rate - a.rate;
return b.last - a.last;
});
out.weak = out.weak.slice(0, 10);
for (i = 0; i < WHY_CODES.length; i++) {
out.why.push({ k: WHY_CODES[i].k, label: WHY_CODES[i].label, tip: WHY_CODES[i].tip, n: 0 });
}
var qd = qzData(), sk, rk, rr, ci;
for (sk in qd) {
if (!has0(qd, sk)) continue;
for (rk in qd[sk]) {
if (!has0(qd[sk], rk)) continue;
rr = qd[sk][rk];
for (ci = 0; ci < out.why.length; ci++) {
if (qzWhyOn(rr, out.why[ci].k)) out.why[ci].n++;
}
}
}
for (i = 0; i < DATA.subjects.length; i++) {
var rl = qzReflectList(DATA.subjects[i].id), ri;
for (ri = 0; ri < rl.length && ri < 4; ri++) {
out.refl.push({
sid: DATA.subjects[i].id, sname: DATA.subjects[i].name,
kid: rl[ri].kid, name: (rl[ri].kp && rl[ri].kp.name) || rl[ri].kid,
t: rl[ri].t, text: rl[ri].text
});
}
}
out.refl.sort(function (a, b) { return b.t - a.t; });
out.refl = out.refl.slice(0, 8);
out.days = out.first ? Math.max(1, Math.round((out.last - out.first) / DAY) + 1) : 0;
return out;
}
function repRow(lbl, val, pct) {
var row = el("div", "reprow");
row.appendChild(txt("span", "replbl", lbl));
row.appendChild(txt("span", "repnum", val));
if (pct !== undefined && pct !== null) {
var bar = el("span", "repbar");
var i = el("i");
i.style.width = Math.max(0, Math.min(100, Math.round(pct))) + "%";
bar.appendChild(i);
row.appendChild(bar);
}
return row;
}
function repOverviewSec(st) {
var box = el("div", "repsec"), i, j;
box.appendChild(txt("h3", "", "四科概览"));
if (!st.quiz.done) {
box.appendChild(txt("p", "repempty", "还没有任何作答记录。刷一组题，这张表会自动长出来。"));
return box;
}
var HEAD = ["科目", "知识点", "已掌握", "待巩固", "薄弱", "危险", "已刷", "正确率"];
var tb = el("table", "reptbl"), tr = el("tr");
for (j = 0; j < HEAD.length; j++) tr.appendChild(txt("th", "", HEAD[j]));
tb.appendChild(tr);
for (i = 0; i < st.subs.length; i++) {
var s = st.subs[i], row = el("tr");
var nm = txt("td", "", s.name);
nm.title = s.scope ? "考试范围：" + s.scope : "没有登记考试范围";
row.appendChild(nm);
row.appendChild(txt("td", "", s.quizKps + "/" + s.kps));
row.appendChild(txt("td", s.master ? "num" : "dim", String(s.master)));
row.appendChild(txt("td", (s.partial + s.review) ? "num" : "dim", String(s.partial + s.review)));
row.appendChild(txt("td", s.weak ? "num" : "dim", String(s.weak)));
row.appendChild(txt("td", s.danger ? "num" : "dim", String(s.danger)));
row.appendChild(txt("td", s.done ? "num" : "dim", s.done ? String(s.done) : "—"));
row.appendChild(txt("td", s.done ? "num" : "dim", s.done ? s.rate + "%" : "—"));
tb.appendChild(row);
}
box.appendChild(tb);
box.appendChild(txt("p", "repempty",
"「知识点」是「有题的点 / 全部点」；已掌握＝全对且无蒙对。想追问某个点凭什么：去「掌握程度」点该行的「依据」。"));
return box;
}
function repWeakSec(st) {
var box = el("div", "repsec"), i;
box.appendChild(txt("h3", "", "我最该补的 " + (st.weak.length || 0) + " 个点"));
if (!st.weak.length) {
box.appendChild(txt("p", "repempty", "没有错题记录——要么还没刷，要么一次没错。"));
return box;
}
for (i = 0; i < st.weak.length; i++) box.appendChild(repWeakRow(st.weak[i], i));
box.appendChild(txt("p", "repempty",
"排序：没改对的题多的在前，其次累计错次、错误率、最近做过。点「依据」直接看这几道题的作答记录。"));
return box;
}
function repWeakRow(w, n) {
var row = el("div", "repweak");
var top = el("div", "repwtop");
top.appendChild(txt("span", "repwrank", String(n + 1)));
top.appendChild(txt("span", "repwname", w.name));
var b = txt("button", "repbtn", "依据");
b.type = "button";
b.title = "切到「" + w.sname + "」并打开这个知识点的判定依据";
b.setAttribute("data-ev-jump", w.sid + "|" + w.kid);
(function (w2) {
b.addEventListener("click", function () { repGotoEv(w2); });
})(w);
top.appendChild(b);
row.appendChild(top);
var bits = [];
if (w.open) bits.push("没改对 " + w.open + " 道" + (w.cons ? "（巩固中 " + w.cons + " 道）" : ""));
bits.push("错 " + w.errs + " 次");
bits.push("错误率 " + w.rate + "%");
bits.push(w.sname + (w.section ? " · " + w.section : ""));
row.appendChild(txt("div", "repwmeta", bits.join(" · ")));
return row;
}
function repGotoEv(w) {
if (!w || !w.kid) return;
closeReport(true);
if (w.sid !== SID) switchSubject(w.sid);
qzEvOpen(w.kid);
}
function repWhySec(st) {
var box = el("div", "repsec"), total = 0, i, row, any = 0;
box.appendChild(txt("h3", "", "错因分布"));
for (i = 0; i < st.why.length; i++) {
total += st.why[i].n;
if (st.why[i].n) any++;
}
if (!any) {
box.appendChild(txt("p", "repempty",
"还没有打标。答错之后在反馈条点「错在哪」，选一次记一次——这张表是「我老在哪一步翻车」。"));
return box;
}
for (i = 0; i < st.why.length; i++) {
var w = st.why[i];
if (!w.n) continue;
row = repRow(w.label, w.n + " 道 · " + Math.round(w.n * 100 / total) + "%", w.n * 100 / total);
row.title = w.tip;
box.appendChild(row);
}
box.appendChild(txt("p", "repempty",
"按「打了这个标的题数」算；一道题可以同时标两类，所以合计可能大于错题数。"));
return box;
}
function repDaySec(st) {
var box = el("div", "repsec"), i, max = 0, sum = 0, right = 0;
box.appendChild(txt("h3", "", "最近 7 天"));
for (i = 0; i < st.recent.length; i++) {
if (st.recent[i].n > max) max = st.recent[i].n;
sum += st.recent[i].n;
right += st.recent[i].r;
}
var wrap = el("div", "repdays");
for (i = 0; i < st.recent.length; i++) {
var d = st.recent[i], col = el("div", "repday");
var bar = el("i", d.n ? "" : "zero");
bar.style.height = (d.n ? Math.max(8, Math.round(d.n * 100 / max) * 0.52) : 2) + "px";
bar.title = d.label + "：" + d.n + " 题" + (d.n ? "（对 " + d.r + "）" : "");
col.appendChild(bar);
col.appendChild(txt("span", "", d.label));
wrap.appendChild(col);
}
box.appendChild(wrap);
box.appendChild(txt("p", "repempty", sum
? "这 7 天动过 " + sum + " 道（按每道题最近一次作答算），答对 " + right + " 道。柱子高低＝当天动过的题数。"
: "这 7 天没有作答记录。"));
return box;
}
function repCalSec() {
var box = el("div", "repsec"), h = repHeatCells(26), i, c, col;
box.appendChild(txt("h3", "", "学习日历 · 近 26 周"));
var wrap = el("div", "hm");
wrap.setAttribute("role", "img");
wrap.setAttribute("aria-label", "近 26 周学习日历：动过 " + h.active + " 天，最长连续 " + h.best + " 天");
for (i = 0; i < h.cells.length; i++) {
if (i % 7 === 0) { col = el("div", "hmcol"); wrap.appendChild(col); }
c = el("i", "hmcell");
c.setAttribute("data-l", String(h.cells[i].lv));
c.title = h.cells[i].fut ? h.cells[i].label + " · 还没到"
: h.cells[i].key + " · " + (h.cells[i].q ? h.cells[i].q + " 题"
: (h.cells[i].a ? "只读了讲义" : "没动"));
col.appendChild(c);
}
box.appendChild(wrap);
var foot = el("div", "hmfoot");
foot.appendChild(txt("span", "", h.active
? "动过 " + h.active + " 天 · 最长连续 " + h.best + " 天 · 本月 " + h.month + " 天"
: "还没有记录"));
var key = el("div", "hmkey");
key.appendChild(txt("span", "", "少"));
for (i = 0; i <= 4; i++) {
c = el("i", "hmcell");
c.setAttribute("data-l", String(i));
key.appendChild(c);
}
key.appendChild(txt("span", "", "多"));
key.title = "颜色越深＝当天动过的题越多（1 / 8 / 20 / 40 题四档）";
foot.appendChild(key);
var hollow = el("div", "hmkey");
c = el("i", "hmcell");
c.setAttribute("data-l", "a");
hollow.appendChild(c);
hollow.appendChild(txt("span", "", "只读了讲义"));
foot.appendChild(hollow);
box.appendChild(foot);
if (!h.active) {
box.appendChild(txt("p", "repempty",
"还没有任何记录。刷第一组题、或读完一节课，这里就会亮起第一格。"));
} else {
box.appendChild(txt("p", "repempty",
"一格一天，一列一周（从上到下＝周一→周日）。空闲断没断，比做了多少题更要紧。"));
}
return box;
}
function repReflSec(st) {
var box = el("div", "repsec"), i;
box.appendChild(txt("h3", "", "我写下的反思"));
if (!st.refl.length) {
box.appendChild(txt("p", "repempty",
"还没有反思。小结页每道错题旁有「写反思」，一句话写清错在哪——它只属于你，不进任何统计。"));
return box;
}
for (i = 0; i < st.refl.length; i++) {
var r = st.refl[i], row = el("div", "reprefl");
row.appendChild(txt("span", "reprt", repYmd(r.t)));
row.appendChild(txt("span", "reprs", r.sname + " · " + r.name + "：" + r.text));
box.appendChild(row);
}
return box;
}
function clashNameOf(c) {
var name = "", subName = "", i, j, sub, kidS = noteKeyKid(c.key);
for (i = 0; i < DATA.subjects.length; i++) {
sub = DATA.subjects[i];
if (sub.id !== c.sid) continue;
subName = sub.name || sub.id;
for (j = 0; j < (sub.knowledgePoints || []).length; j++) {
if (sub.knowledgePoints[j].id === kidS) name = sub.knowledgePoints[j].name || kidS;
}
}
if (!name) name = kidS || String(c.key);
var idx = noteKeyIdx(c.key);
return (subName ? subName + " · " : "") + name + (idx >= 0 ? " · 第 " + (idx + 1) + " 题的笔记" : "");
}
function clashSideNode(c, side) {
var box = el("div", "clashside");
var e = (side === "remote" ? c.remote : c.local) || { text: "", t: 0 };
var tx = String(e.text == null ? "" : e.text);
box.appendChild(txt("span", "clashtag", (side === "remote" ? "云端" : "本机") + " · " + fmtTime(e.t)));
box.appendChild(txt("p", "clashtext", tx ? (tx.length > 400 ? tx.slice(0, 400) + "…" : tx) : "（这条是空的）"));
var b = txt("button", "btn", "用这条");
b.type = "button";
b.addEventListener("click", function () {
if (!clashResolve(c.sid, c.key, side)) { qzToast("这条已经处理过了"); return; }
qzToast("已写回" + (side === "remote" ? "云端" : "本机") + "那份");
renderReport();
renderAll();
});
box.appendChild(b);
return box;
}
function repClashSec() {
var sec = el("div", "repsec"), list = clashList(), i, c, it, pair;
sec.id = "repClash";
sec.appendChild(txt("h3", "", "笔记冲突" + (list.length ? " · " + list.length : "")));
if (!list.length) {
sec.appendChild(txt("p", "repempty",
"没有冲突。两台设备在上次同步之后都改过同一条笔记时，这里会并排留两份，由你选一份写回。"));
return sec;
}
sec.appendChild(txt("p", "repempty",
"同步时发现两端都改过同一条笔记。两份都没丢：选一份写回正式笔记，另一份丢掉。"));
for (i = 0; i < list.length; i++) {
c = list[i];
it = el("div", "clashitem");
it.title = c.sid + " · " + c.key;
it.appendChild(txt("p", "clashname", clashNameOf(c)));
pair = el("div", "clashpair");
pair.appendChild(clashSideNode(c, "local"));
pair.appendChild(clashSideNode(c, "remote"));
it.appendChild(pair);
sec.appendChild(it);
}
return sec;
}
function renderReport() {
var body = byId("repBody"), tip = byId("repHint"), st = repStats(), i;
if (!body) return;
body.innerHTML = "";
if (tip) tip.textContent = st.quiz.done
? "已作答 " + st.quiz.done + " 题" + (st.days ? " · 学习 " + st.days + " 天" : "")
: "还没有作答记录";
body.appendChild(repOverviewSec(st));
body.appendChild(repWeakSec(st));
body.appendChild(repWhySec(st));
body.appendChild(repDaySec(st));
body.appendChild(repCalSec());
var sec1 = el("div", "repsec");
sec1.appendChild(txt("h3", "", "复述"));
if (st.recPts) {
sec1.appendChild(repRow("写下复述的点", st.recPts + " 个", null));
sec1.appendChild(repRow("一共复述", st.recN + " 次", null));
sec1.appendChild(repRow("平均最高命中", st.recRate + "%", st.recRate));
} else {
sec1.appendChild(txt("p", "repempty",
"还没有复述记录。从零学时，读完正文先合上写一句，再点「对一下答案」——那条记录会出现在这里。"));
}
body.appendChild(sec1);
var sec2 = el("div", "repsec");
sec2.appendChild(txt("h3", "", "层次 × 正确率"));
var any = false;
for (i = 1; i <= 3; i++) {
var o = st.ly[i];
if (!o.n) continue;
any = true;
sec2.appendChild(repRow(LY_NAME[i] + "层 · " + o.n + " 题",
Math.round(o.r * 100 / o.n) + "%", o.r * 100 / o.n));
}
if (!any) sec2.appendChild(txt("p", "repempty", "还没有作答记录，刷一组题就会出这张表。"));
sec2.appendChild(txt("p", "repempty",
"看点是「哪一层掉下来」：理解层高、边界层低，说明概念记住了但不会判断失效条件。"));
body.appendChild(sec2);
var sec3 = el("div", "repsec");
sec3.appendChild(txt("h3", "", "从零学"));
sec3.appendChild(repRow("走完三拍", st.teachDone + " / " + st.teachAll, st.teachAll ? st.teachDone * 100 / st.teachAll : 0));
body.appendChild(sec3);
var sec4 = el("div", "repsec");
sec4.appendChild(txt("h3", "", "我最卡的点"));
if (!st.plain.length) {
sec4.appendChild(txt("p", "repempty", "还没有点过「这段没看懂」。点了才会进这里，按次数排。"));
} else {
for (i = 0; i < st.plain.length && i < 6; i++) {
var kk = findPointIn(st.plain[i].sid, st.plain[i].kid);
sec4.appendChild(repRow((kk ? kk.name : st.plain[i].kid) + "（" + st.plain[i].sid + "）",
st.plain[i].n + " 次", null));
}
}
body.appendChild(sec4);
body.appendChild(repReflSec(st));
body.appendChild(repClashSec());
var acts = el("div", "essacts");
var b = el("button", "btn small primary");
b.type = "button";
b.textContent = "复制档案";
b.addEventListener("click", function () {
copyText(repMarkdown(st), byId("repBody")).then(function (ok) {
qzToast(ok ? "已复制" : "复制被浏览器拦住了，已选中文本，可按 Ctrl+C");
});
});
acts.appendChild(b);
var bd = el("button", "btn small");
bd.type = "button";
bd.textContent = "下载 .md";
bd.title = "下载一份「学习档案.md」，可直接发给任何 AI 家教当背景资料";
bd.addEventListener("click", function () {
var ok = downloadText("学习档案_" + repYmd(nowMs()) + ".md", repMarkdown(st));
qzToast(ok ? "已下载，可以直接发给 AI" : "下载被浏览器拦住了");
});
acts.appendChild(bd);
body.appendChild(acts);
body.appendChild(txt("p", "repempty",
"下载的 .md 是一份「我在学什么、现在什么水平、哪儿最弱、常常怎么错」的自述，" +
"可以直接粘给任何 AI 家教当背景资料。它只含统计与我自己写的字，不含题库原文。"));
}
function repMarkdown(st) {
var L = [], i, weakest = null, topWhy = null, o;
L.push("# 学习档案 · " + repYmd(nowMs()));
L.push("");
L.push("> 由本机「学习软件」（单文件离线版）导出。");
var hh = repHeatCells(26);
L.push("> 近 26 周动过 " + hh.active + " 天，最长连续 " + hh.best + " 天，本月 " + hh.month + " 天。");
L.push("> 共 " + st.quiz.done + " 条作答记录" +
(st.days ? "，跨度 " + st.days + " 天" : "") +
(st.first ? "（" + repYmd(st.first) + " 起，最后一次 " + repYmd(st.last) + "）" : "") + "。");
L.push("> 口径：正确率按每道题**最近一次**作答计；错题要**连续答对 3 次**才算改对：未改正（最近一次仍错）→ 巩固中（连对 1–2 次）→ 已改正；");
L.push("> 「蒙对 / 迟疑 / 丢分归因」都是我自己手动打标的，不是机器推断。");
L.push("");
L.push("## 一、我在学什么");
L.push("");
L.push("| 科目 | 考试范围 | 知识点（有题/全部） | 已掌握 | 待巩固或复核 | 薄弱 | 危险 | 已刷 | 正确率 |");
L.push("|---|---|---|---|---|---|---|---|---|");
for (i = 0; i < st.subs.length; i++) {
var s = st.subs[i];
L.push("| " + s.name + " | " + (s.scope || "未登记") + " | " + s.quizKps + " / " + s.kps +
" | " + s.master + " | " + (s.partial + s.review) + " | " + s.weak + " | " + s.danger +
" | " + s.done + " | " + (s.done ? s.rate + "%" : "—") + " |");
if (!weakest || (s.danger * 2 + s.weak) > (weakest.danger * 2 + weakest.weak)) weakest = s;
}
L.push("");
if (st.guess || st.hes) {
L.push("另外：我标了 " + st.guess + " 道「蒙对」、 " + st.hes + " 道「想了很久」——这些题虽然算对，其实没底。");
L.push("");
}
L.push("## 二、我最该补的点");
L.push("");
if (!st.weak.length) {
L.push("（目前没有错题记录。）");
} else {
for (i = 0; i < st.weak.length; i++) {
var w = st.weak[i];
L.push((i + 1) + ". **" + w.name + "**（" + w.sname + (w.section ? " · " + w.section : "") + "）" +
"：共 " + w.total + " 题，没改对 " + w.open + " 道" + (w.cons ? "（其中巩固中 " + w.cons + " 道）" : "") +
"，累计错 " + w.errs + " 次，错误率 " + w.rate + "%" +
(w.last ? "，最近一次 " + repYmd(w.last) : ""));
}
}
L.push("");
L.push("## 三、我的错因分布（我自己打标的）");
L.push("");
var whyTotal = 0;
for (i = 0; i < st.why.length; i++) {
whyTotal += st.why[i].n;
if (!topWhy || st.why[i].n > topWhy.n) topWhy = st.why[i];
}
if (!whyTotal) {
L.push("（还没有打标。）");
} else {
for (i = 0; i < st.why.length; i++) {
o = st.why[i];
if (!o.n) continue;
L.push("- " + o.label + " " + o.n + " 道（" + Math.round(o.n * 100 / whyTotal) + "%）：" + o.tip);
}
}
L.push("");
L.push("## 四、最近 7 天");
L.push("");
var sum7 = 0, r7 = 0;
for (i = 0; i < st.recent.length; i++) { sum7 += st.recent[i].n; r7 += st.recent[i].r; }
if (!sum7) {
L.push("（这 7 天没有作答记录。）");
} else {
for (i = 0; i < st.recent.length; i++) {
o = st.recent[i];
L.push("- " + o.label + "：" + o.n + " 道" + (o.n ? "（对 " + o.r + "）" : ""));
}
L.push("");
L.push("合计 " + sum7 + " 道、答对 " + r7 + " 道。");
}
L.push("");
L.push("## 五、我的复述与认知层次");
L.push("");
L.push("- 复述：写过 " + st.recPts + " 个点、共 " + st.recN + " 次，平均最高命中 " + st.recRate + "%");
for (i = 1; i <= 3; i++) {
o = st.ly[i];
if (!o.n) continue;
L.push("- " + LY_NAME[i] + "层：" + o.r + "/" + o.n + "（" + Math.round(o.r * 100 / o.n) + "%）");
}
L.push("- 从零学：走完三拍 " + st.teachDone + " / " + st.teachAll);
if (st.plain.length) {
L.push("- 我点过「这段没看懂」的点：");
for (i = 0; i < st.plain.length && i < 6; i++) {
var kk = findPointIn(st.plain[i].sid, st.plain[i].kid);
L.push("  - " + (kk ? kk.name : st.plain[i].kid) + "：" + st.plain[i].n + " 次");
}
}
L.push("");
L.push("## 六、我写下的反思");
L.push("");
if (!st.refl.length) {
L.push("（还没有。）");
} else {
for (i = 0; i < st.refl.length; i++) {
L.push("- " + repYmd(st.refl[i].t) + " " + st.refl[i].sname + " · " + st.refl[i].name + "：" + st.refl[i].text);
}
}
L.push("");
L.push("## 七、给 AI 家教的说明");
L.push("");
L.push("请把我当成一名非计算机专业的大一学生来教，按下面五条来：");
L.push("");
if (weakest) {
L.push("1. **从哪开始**：「" + weakest.name + "」是我最吃力的科目（危险 " + weakest.danger +
" 个点、薄弱 " + weakest.weak + " 个点），先从这里切入。");
}
if (st.weak.length) {
L.push("2. **优先补这些点**：" + (function () {
var a = [], j;
for (j = 0; j < st.weak.length && j < 5; j++) a.push(st.weak[j].name);
return a.join("、");
})() + "。这些点我错过、而且还没改对。");
}
if (topWhy && topWhy.n) {
L.push("3. **针对我的错因**：我「" + topWhy.label + "」最多（" + topWhy.n + " 道）——" + topWhy.tip +
"。出题和讲评时请专门盯这一点。");
}
L.push("4. **讲解方式**：先一句白话讲清「这东西在干嘛」，再给定义和公式（公式用 LaTeX）；" +
"每讲完一个点，立刻给我 2–3 道能自测的题并批改，错了先问我思路再讲。");
L.push("5. **节奏与范围**：一次只讲一个知识点，讲完就测，别一次灌太多；只讲上表「考试范围」内的内容，超范围的别讲。");
L.push("");
return L.join("\n");
}
function openReport() {
if (SPLIT && !splitAllSubjectsReady()) { needAllSubjects(function (ok) { if (ok) openReport(); }); return; }
renderReport();
byId("repScrim").hidden = false;
byId("repDrawer").hidden = false;
document.body.classList.add("drawerOpen");
byId("repClose").focus();
}
function closeReport(keepFocus) {
var d = byId("repDrawer");
if (!d || d.hidden) return;
d.hidden = true;
byId("repScrim").hidden = true;
syncDrawerLock();
if (!keepFocus) byId("repClose").focus();
}
window.__reviewFeyn = {
recallKeys: lnRecallKeys, recallScore: lnRecallScore, recallPaint: lnRecallPaint,
recallSave: lnSaveRecall, recallText: lnRecallText,
recap: function (kid) {
var m = lnData()[LN.sid || SID] || {};
return m[kid] || null;
},
essence: kpEssence, essMd: essMarkdown, openEss: openEss, closeEss: closeEss,
essOpen: function () { var d = byId("essDrawer"); return !!(d && !d.hidden); },
assoc: function (kid) { var k = findPointIn(SID, kid); return k ? qzAssocOf(SID, k) : []; },
assocTotal: function () {
var n = 0, i, j, s;
for (i = 0; i < DATA.subjects.length; i++) {
s = DATA.subjects[i];
for (j = 0; j < s.knowledgePoints.length; j++) n += (s.knowledgePoints[j].assoc || []).length;
}
return n;
},
lyOf: qzLyOf, targetLy: qzTargetLy, lyName: function (v) { return LY_NAME[v] || ""; },
report: repStats, renderReport: renderReport, openReport: openReport, closeReport: closeReport,
heat: repHeatCells,
dedupShift: qzDedupShift, dedupSnap: qzDedupSnap, dedupConf: QZ_DEDUP, dedupVer: QZ_DEDUP_V,
archiveMd: repMarkdown,
today: todayRoute, todayRun: todayRun, renderToday: renderToday,
fadePool: qzFadePoolOf, fadeDrill: qzFadeDrill,
evOpen: qzEvOpen, evClose: qzEvClose, evRows: qzEvRows, evRule: qzEvRule, evScore: qzEvScoreText,
evOpenNow: function () { return !!(evDrawer && !evDrawer.hidden); },
evKid: function () { return EV_KID; },
evOnly: qzEvOnly,
repOpen: function () { var d = byId("repDrawer"); return !!(d && !d.hidden); },
resume: lnResumeLast, lastKid: lnLastKid, courseMd: lnCourseMarkdown,
practicePool: lnPracticePool,
concept: lnConceptOf, conceptTotal: function () { return (DATA.concepts || []).length; },
goalLv: lnGoalLvHtml, setLv: lnSetLv, lvOf: lnLvOf
};
if (byId("essClose")) byId("essClose").addEventListener("click", function () { closeEss(); });
if (byId("essScrim")) byId("essScrim").addEventListener("click", function () { closeEss(); });
if (byId("repClose")) byId("repClose").addEventListener("click", function () { closeReport(); });
if (byId("repScrim")) byId("repScrim").addEventListener("click", function () { closeReport(); });
if (byId("reportBtn")) byId("reportBtn").addEventListener("click", function () { closeMore(); openReport(); });
if (byId("resumeBtn")) byId("resumeBtn").addEventListener("click", function () { closeMore(); lnResumeLast(); });
document.addEventListener("keydown", function (e) {
if (e.key !== "Escape") return;
if (byId("essDrawer") && !byId("essDrawer").hidden) closeEss();
if (byId("repDrawer") && !byId("repDrawer").hidden) closeReport();
});
if (QZ_READY) {
qzBtn.addEventListener("click", function () {
if (QZ.on) qzExit(); else qzEnter();
});
if (byId("qSimBtn")) byId("qSimBtn").addEventListener("click", function () {
QZ.sim.on = !QZ.sim.on;
qzPaintSim();
qzRenderStat();
});
if (byId("qPaperBtn")) byId("qPaperBtn").addEventListener("click", function () { qzStartPaper(); });
if (byId("qSimLimit")) byId("qSimLimit").addEventListener("change", function () {
QZ.sim.limit = qzNum(this.value);
qzPaintSim();
});
if (byId("qSimCount")) byId("qSimCount").addEventListener("change", function () {
if (this.value === "custom") {
QZ.sim.cust = true;
if (!qzSimCount()) QZ.sim.count = 20;
} else {
QZ.sim.cust = false;
QZ.sim.count = this.value === "all" ? 0 : qzNum(this.value);
}
qzPaintSim();
qzRenderStat();
});
if (byId("qSimNum")) byId("qSimNum").addEventListener("input", function () {
var v = Math.round(qzNum(this.value));
QZ.sim.count = v > 0 ? Math.min(999, v) : 0;
QZ.sim.cust = true;
qzPaintSim();
qzRenderStat();
});
byId("qBegin").addEventListener("click", function () {
QZ.cfg.sec = byId("qSecSel").value;
QZ.cfg.type = byId("qTypeSel").value;
QZ.cfg.order = byId("qOrderSel").value;
QZ.cfg.ly = qzNum(byId("qLySel") ? byId("qLySel").value : 0);
qzStartRun(qzBuildList(), "");
});
byId("qSecSel").addEventListener("change", function () { QZ.cfg.sec = this.value; qzRenderStat(); });
byId("qTypeSel").addEventListener("change", function () { QZ.cfg.type = this.value; qzRenderStat(); });
byId("qOrderSel").addEventListener("change", function () { QZ.cfg.order = this.value; QZ.cfg.touchedSid = SID; qzRenderStat(); });
if (byId("qLySel")) byId("qLySel").addEventListener("change", function () { QZ.cfg.ly = qzNum(this.value); qzRenderStat(); });
var shufBtn = byId("qShufBtn");
if (shufBtn) shufBtn.addEventListener("click", function () { qzSetShuf(!qzShufOn()); });
byId("qReset").addEventListener("click", function () {
if (!window.confirm("重置「" + (qzSubject(QZ.sid) || {}).name + "」的刷题进度、错题记录与「蒙对」标记？此操作不可撤销。")) return;
var qzAll = qzData(), qzSnap = snap();
qzAll[QZ.sid] = {};
if (!qzSnap.quizReset || typeof qzSnap.quizReset !== "object") qzSnap.quizReset = {};
qzSnap.quizReset[QZ.sid] = nowMs();
commitSnap(nowMs());
syncMarkDirty();
QZ.done = {};
qzRenderSetup();
qzRefreshMarks();
qzToast("已重置本科目刷题进度");
});
byId("qNext").addEventListener("click", qzNext);
byId("qPrev").addEventListener("click", qzPrev);
byId("qSkip").addEventListener("click", qzSkip);
byId("qQuit").addEventListener("click", qzQuit);
byId("qShow").addEventListener("click", function () { qzToggleExpl(); });
byId("qFillCheck").addEventListener("click", qzCheckFill);
byId("qSubmit").addEventListener("click", qzSubmitMulti);
byId("qFill").addEventListener("keydown", function (e) {
if (e.key === "Enter") { e.preventDefault(); qzCheckFill(); }
});
document.addEventListener("keydown", qzKey, true);
} else {
qzBtn.hidden = true;
}
window.__reviewCode = { fmt: codeAwareHtml, strong: codeIsStrong, cand: codeIsCandidate };
window.__reviewQuiz = {
QZ: QZ, items: QQUIZ, pool: qzPoolOf, enter: function () { qzEnter(); }, exit: qzExit,
cur: function () { return SID; },
buildList: qzBuildList, startRun: qzStartRun, answer: qzAnswer, checkFill: qzCheckFill,
paperPlan: qzPaperPlan, paperBuild: qzPaperBuild, startPaper: qzStartPaper,
paperJudge: qzPaperJudge, PAPER: PAPER, paperScore: qzPaintScore, renderQ: qzRenderQ,
rePapers: rePapers, reOpen: reOpen, reClose: reClose, reCount: reCount,
toggleOpt: qzToggleByIndex, submitMulti: qzSubmitMulti, chosen: qzChosen, modeOf: qzModeOf,
next: qzNext, prev: qzPrev, summary: qzSummary, store: function () { return qzData(); }, LS: LS_QUIZ,
renderQ: qzRenderQ, quit: qzQuit,
kpStat: qzKpStat, idx: qzIdx, exRec: qzExRec, practiceKp: qzPracticeKp, refreshMarks: qzRefreshMarks,
item: qzItem, wrongCount: qzWrongCount, wrongText: qzWrongText, wrongBody: qzWrongBody, wrongLabel: qzWrongLabel,
texPlain: qzTexPlain,
kpPool: qzPoolOfKp, kpPoolMode: qzKpPoolMode,
shufOn: qzShufOn, setShuf: qzSetShuf, perm: function () { return QZ.perm; },
origAt: qzOrigAt, dispLetters: qzDispLetters, shuffle: qzShufflePerm,
weakList: qzWeakList, renderWeak: qzRenderWeak,
masteryOf: qzMasteryOf, masteryList: qzMasteryList, masteryGroups: qzMasteryGroups,
tiers: QZ_TIERS, renderMastery: qzRenderMastery,
guessList: qzGuessList, guessOn: qzGuessOn, setGuess: qzSetGuess, guessCount: qzGuessCount,
toggleGuess: qzToggleGuessCur, renderGuess: qzRenderGuess, keyAt: qzKeyAt,
plain: qzPlain, fillMatch: qzFillMatch,
hesOn: qzHesOn, setHes: qzSetHes, hesCount: qzHesCount, hesList: qzHesList,
toggleHes: qzToggleHesCur,
calibOf: qzCalibOf, calibAdd: qzCalibAdd, calibAvg: qzCalibAvg, calibVerdict: qzCalibVerdict,
calibDev: qzCalibDev, ests: QZ_EST,
urgency: qzUrgency,
memOf: qzMemOf, memNext: qzMemNext, isDue: qzIsDue, dueStat: qzDueStat,
dueWhen: qzDueWhen, memR: memR, dueR: function () { return QZ_DUE_R; },
pred: qzPredictScore,
reflectSave: qzReflectSave,
whyOn: qzWhyOn, whySet: qzWhySetByKey, whyCount: qzWhyCount, whyList: qzWhyList,
whyStat: qzWhyStat, whyCodes: WHY_CODES, renderWhy: qzRenderWhy, mergeWhy: mergeWhyMap,
whyPool: qzWhyPoolOf, whyDrill: qzWhyDrill,
fadePool: qzFadePoolOf, fadeDrill: qzFadeDrill,
whyBar: qzWhyBar, selfJudge: qzSelf,
reflectList: qzReflectList, renderReflect: qzRenderReflect,
recallOn: recallOn,
simOn: qzSimOn, simSubmit: qzSimSubmit, simScore: qzSimScore, simCount: qzSimCount,
simCapture: qzSimCapture, paintSim: qzPaintSim,
simMarkOn: qzSimMarkOn, simToggleMark: qzSimToggleMark, simMarkNum: qzSimMarkNum,
setSim: function (on, limit, count) {
QZ.sim.on = !!on;
if (limit !== undefined) QZ.sim.limit = qzNum(limit);
if (count !== undefined) {
var cv = Math.round(qzNum(count));
QZ.sim.count = cv > 0 ? Math.min(999, cv) : 0;
QZ.sim.cust = !!(QZ.sim.count && SIM_COUNTS.indexOf(QZ.sim.count) < 0);
}
qzPaintSim();
qzRenderStat();
},
everList: qzEverList, everCount: qzEverCount, everKids: qzEverKids, everTotal: qzEverTotal,
everRec: qzEverRec, renderEver: renderEverDrawer, openEver: openEver, closeEver: closeEver,
switchSubject: switchSubject,
fixOf: qzFixOf, cleared: qzCleared, openRec: qzOpenRec, consRec: qzConsRec, fixRank: qzFixRank,
fixStreak: function () { return QZ_FIX_STREAK; },
everPass: qzEverPass, everFilter: function () { return EVER_FILTER; }
};
try {
migrateLegacy();
var movedV3 = migrateMasteryV3();
snap();
migrateQuizToSnap();
qzMigrateAllKeys();
SID = pickSubject();
lsSet(LS_ACTIVE, SID);
var th0 = snap().prefs.theme;
applyTheme(th0 === "dark" || th0 === "light" ? th0 : lsGet(LS_THEME, null));
var sk0 = snap().prefs.skin;
applySkin(sk0 === SKIN_KIMETSU || (!sk0 && lsGet(LS_SKIN, null) === SKIN_KIMETSU) ? SKIN_KIMETSU : "");
var splitBootPaint = function () {
if (!SYNC_BOOT_KICKED) syncBootBegin();
syncBootKick();
renderAll();
renderDailyQuote();
SPLIT_BOOTED = true;
var bootHint = byId("toast") ? byId("toast").textContent : "";
var firstHint = !lsGet(LS_HINT, false);
if (firstHint) lsSet(LS_HINT, true);
if (movedV3 || firstHint) {
setTimeout(function () {
if (document.body.className.indexOf("mode-quiz") >= 0) return;
if (movedV3) showToast("已把 " + movedV3 + " 条旧的「已掌握」勾选迁移到新知识点", 3400);
else showToast(bootHint, 3000);
}, 250);
}
splitPrefetch();
};
if (SPLIT && !subjectLoaded(cur())) {
splitBusy("正在加载「" + ((cur() && cur().name) || "科目") + "」…");
splitNeed(splitSubjectChunk(SID), function (ok) {
splitBusy("");
if (ok && subjectLoaded(cur())) splitBootPaint();
else formatBad();
});
} else {
splitBootPaint();
}
} catch (err) {
formatBad();
if (window.console) console.error(err);
}
window.__reviewSync = {
snap: snap, commitSnap: commitSnap, mergeSnapshot: mergeSnapshot, sameProgress: sameProgress,
emptySnap: emptySnap, validSnap: validSnap, loadSnap: loadSnap, LS_SNAP: LS_SNAP,
syncAdapter: syncAdapter, adapterDriver: adapterDriver, syncCfg: syncCfg, saveSyncCfg: saveSyncCfg,
syncMeta: syncMeta, saveSyncMeta: saveSyncMeta, httpReq: httpReq, gistAdapter: gistAdapter,
webdavAdapter: webdavAdapter, customAdapter: customAdapter, classify: classify,
syncNow: syncNow, syncMarkDirty: syncMarkDirty, exportSnapFile: exportSnapFile,
importSnapFile: importSnapFile, countEntries: countEntries, deviceInfo: deviceInfo,
syncTouched: syncTouched, toastSync: toastSync,
syncAutoArm: syncAutoArm, syncAutoMin: syncAutoMin, syncAutoTick: syncAutoTick, syncOffline: syncOffline,
mergeQuizMap: mergeQuizMap, mergeResetMap: mergeResetMap, dropReset: dropReset, sameQuiz: sameQuiz,
mergeTeachMap: mergeTeachMap,
pickQuizEntry: pickQuizEntry,
syncNetText: syncNetText, syncNetStuck: syncNetStuck, syncErrText: syncErrText,
syncEndpointHost: syncEndpointHost, syncHostOf: syncHostOf, syncWaitText: syncWaitText,
refreshSyncDot: refreshSyncDot, renderSyncStat: renderSyncStat, renderSyncDrawer: renderSyncDrawer,
SYNC_RETRY_WAITS: SYNC_RETRY_WAITS, syncWaitList: function () { return SYNC_RETRY_WAITS.slice(0); }
};
window.__reviewUpdate = {
UPDATE: UPDATE, updateCfg: updateCfg, saveUpdateCfg: saveUpdateCfg, checkUpdate: checkUpdate,
cmpVersion: cmpVersion, parseVer: parseVer, validHttpUrl: validHttpUrl, updFetch: updFetch,
doUpdate: doUpdate, ignoreVersion: ignoreVersion, unignoreVersion: unignoreVersion, isIgnored: isIgnored,
ignoredVersions: ignoredVersions, refreshUpdateBar: refreshUpdateBar, renderUpdateSection: renderUpdateSection,
updStatusText: updStatusText, fileNameOf: fileNameOf, LS_UPDCFG: LS_UPDCFG, LS_UPDIGN: LS_UPDIGN
};
var PATH = (function () {
var node = byId("path-data");
if (!node) return { v: 0, subjects: [] };
try {
var o = JSON.parse(node.textContent || "{}");
if (!o || !o.subjects) return { v: 0, subjects: [] };
return o;
} catch (e) { return { v: 0, subjects: [] }; }
})();
if (!SPLIT || (SPLIT_BOOTED && subjectLoaded(cur()))) renderToday();
var pathBtn = byId("pathBtn");
var pathPanel = byId("pathPanel");
var pathTabs = byId("pathTabs");
var pathRail = byId("pathRail");
var pathCanvas = byId("pathCanvas");
var pathTrack = byId("pathTrack");
var pathHint = byId("pathHint");
var pathCloseBtn = byId("pathClose");
var mapBtn = byId("mapBtn");
var pathQuizBtn = byId("pathQuiz");
var PATH_NO = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧"];
var PATH_I = 0;
var PATH_LOCK = 0;
var PATH_BRANCH = [
{ s: "#0F6E56", tint: "rgba(15,110,86,.12)", ink: "#085041", lite: "#7ee0c0" },
{ s: "#3B6D11", tint: "rgba(59,109,17,.12)", ink: "#27500A", lite: "#b7e07f" },
{ s: "#BA7517", tint: "rgba(186,117,23,.13)", ink: "#633806", lite: "#f2c886" },
{ s: "#534AB7", tint: "rgba(83,74,183,.12)", ink: "#3C3489", lite: "#c3bcf5" },
{ s: "#D4537E", tint: "rgba(212,83,126,.12)", ink: "#72243E", lite: "#f2b8ca" },
{ s: "#E24B4A", tint: "rgba(226,75,74,.12)", ink: "#791F1F", lite: "#f3aeae" }
];
function pathBranch(i) {
return PATH_BRANCH[(i % PATH_BRANCH.length + PATH_BRANCH.length) % PATH_BRANCH.length];
}
function pathEsc(s) {
return String(s == null ? "" : s)
.replace(/&/g, "&amp;").replace(/</g, "&lt;")
.replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function pathDark() { return document.documentElement.getAttribute("data-theme") === "dark"; }
function pathTone(p) { return (pathDark() && p.color2) ? p.color2 : p.color; }
function pathIndexOf(sid) {
for (var i = 0; i < PATH.subjects.length; i++) if (PATH.subjects[i].id === sid) return i;
return -1;
}
function pathCountA(p) {
var n = 0, st = p.stages || [];
for (var i = 0; i < st.length; i++) {
var m = /(?:^|\/)A(\d+)/.exec(st[i].lv || "");
if (m) n += parseInt(m[1], 10);
}
return n;
}
function pathNameOf(sid) {
var s = subjectById(sid);
return (s && s.name) || sid;
}
function pathNo(i) { return PATH_NO[i] || String(i + 1); }
var PATH_ST_ICON = { ok: "✓", miss: "!", "new": "" };
var PATH_FILTER = "";
function pathStateOf(sid, kid) {
var mt = QZ_READY ? qzMasteryOf(sid, kid) : null;
if (mt && mt.total) {
if (mt.done <= 0) return "new";
return mt.tier.key === "master" ? "ok" : "miss";
}
var e = entryOf(snap().mastery, sid, kid);
return (e && e.on === 1) ? "ok" : "new";
}
function pathStateOfGroup(sid, kids) {
var ok = 0, miss = 0, i, s;
for (i = 0; i < kids.length; i++) {
s = pathStateOf(sid, kids[i]);
if (s === "ok") ok++; else if (s === "miss") miss++;
}
if (ok > 0 && ok === kids.length) return "ok";
return (ok + miss > 0) ? "miss" : "new";
}
function pathRenderTabs() {
var h = "";
for (var i = 0; i < PATH.subjects.length; i++) {
var p = PATH.subjects[i];
h += '<button class="pathtab" type="button" role="tab" data-pi="' + i +
'" aria-selected="' + (i === PATH_I ? "true" : "false") + '"' +
' style="--pc:' + pathTone(p) + '"><i></i>' + pathEsc(pathNameOf(p.id)) + '</button>';
}
pathTabs.innerHTML = h;
}
function pathRenderRail(p) {
var h = "";
h += '<h3>' + pathEsc(pathNameOf(p.id)) + '</h3>';
h += '<p class="pmain">' + pathEsc(p.main || "") + '</p>';
h += '<div class="pcnt"><span><b>' + (p.total || 0) + '</b>知识点</span>' +
'<span><b>' + p.stages.length + '</b>阶段</span>' +
'<span><b>' + pathCountA(p) + '</b>A 级</span>' +
'<span><b class="pdone-all">0/' + (p.total || 0) + '</b>已掌握</span></div>';
var lg = [["ok", "✓", "已掌握"], ["miss", "!", "待加强"], ["new", "", "未刷题"]];
h += '<p class="plbl">刷题状态 · 点一下只看该状态</p>';
h += '<div class="plegend" role="group" aria-label="按刷题状态筛选">';
for (var g = 0; g < lg.length; g++) {
h += '<button type="button" class="plg" data-st="' + lg[g][0] + '" aria-pressed="' +
(PATH_FILTER === lg[g][0] ? "true" : "false") + '"><i class="dot">' + lg[g][1] +
'</i>' + lg[g][2] + '<b class="plgn">0</b></button>';
}
h += '</div>';
h += '<p class="plbl">阶段导航 · 点击跳转</p>';
for (var i = 0; i < p.stages.length; i++) {
h += '<button class="pnav" type="button" data-go="' + i + '"' +
(i === 0 ? ' aria-current="true"' : '') + '><b>' + pathNo(i) + '</b><span>' +
pathEsc(p.stages[i].t) + '</span></button>';
}
h += '<p class="plbl" style="margin-top:11px">点阶段框看掌握目标 / 崩点 · 点知识点跳卡片</p>';
pathRail.innerHTML = h;
}
function pathKpName(sid, kid) {
var s = subjectById(sid), list = (s && s.knowledgePoints) || [];
for (var i = 0; i < list.length; i++) if (list[i].id === kid) return list[i].name || "";
return "";
}
function pathRenderTrack(p) {
var n = p.stages.length;
var half = Math.ceil(n / 2);
var hl = "", hr = "", i, j, k;
for (i = 0; i < n; i++) {
var st = p.stages[i], bc = pathBranch(i);
var h = '<div class="mstage" data-i="' + i + '" style="--bc:' + bc.s +
';--btint:' + bc.tint + ';--bink:' + bc.ink + ';--blite:' + bc.lite + '">';
h += '<button class="mnode1" type="button" data-go="' + i + '" title="' +
pathEsc(st.t) + '：' + pathEsc(st.goal) + '（点开看掌握目标与崩点）">' +
'<span class="mt1">' + pathNo(i) + ' ' + pathEsc(st.t) + '</span>' +
'<span class="mgoal">' + pathEsc(st.goal) + '</span>' +
'<span class="mmeta"><i class="mcnt">0/' + st.n + '</i><i class="mlv">' +
pathEsc(st.lv) + '</i></span>' +
'<span class="mstat" aria-hidden="true"><i class="s-ok">0</i><i class="s-miss">0</i>' +
'<i class="s-new">0</i></span>' +
'<span class="mbar"><i></i></span></button>';
h += '<div class="msub">';
for (j = 0; j < st.pts.length; j++) {
var pt = st.pts[j];
var det = "";
for (k = 0; k < pt.k.length; k++) {
var nm = pathKpName(p.id, pt.k[k]);
if (pt.k.length > 1 || (nm && nm !== pt.n)) {
det += '<button class="dl kp" type="button" data-kid="' + pathEsc(pt.k[k]) +
'" title="' + pathEsc(nm) + '：点开卡片">' + pathEsc(nm) + '</button>';
}
}
h += '<div class="mchip">';
h += '<button class="mnode2" type="button" data-kid="' + pathEsc(pt.k[0]) + '" data-si="' + i +
'" data-sj="' + j + '" title="' + pathEsc(pt.n) + '：点开卡片">' +
'<span class="mdot" aria-hidden="true"></span>' +
'<i class="mn">' + (i + 1) + '.' + (j + 1) + '</i>' +
'<span class="pn2">' + pathEsc(pt.n) + '</span>' +
'<i class="mt" hidden></i>' +
'<span class="pl ' + pathEsc(pt.lv) + '">' + pathEsc(pt.lv) + '</span></button>';
if (det) h += '<div class="mdet">' + det + '</div>';
h += '</div>';
}
h += '</div></div>';
if (i < half) hr += h; else hl += h;
}
pathTrack.innerHTML =
'<div class="mside l">' + hl + '</div>' +
'<div class="mcenter"><b>' + pathEsc(pathNameOf(p.id)) + '</b>' +
'<span>中心主题 · ' + n + ' 阶段 · ' + (p.total || 0) + ' 点</span></div>' +
'<div class="mside r">' + hr + '</div>' +
'<svg class="mlinks" aria-hidden="true"></svg>' +
'<div class="mpop" id="pathPop" hidden></div>';
pathTrack.style.setProperty("--pc", pathTone(p));
pathDrawLinks();
setTimeout(function () {
if (pathPanel && !pathPanel.hidden) pathDrawLinks();
}, 80);
}
function pathNum(v) { return Math.round(v * 10) / 10; }
function pathCurve(x1, y1, x2, y2, dir) {
var dx = Math.abs(x2 - x1);
var c = Math.min(Math.max(18, dx * 0.55), Math.max(18, dx * 0.9));
return "M" + pathNum(x1) + " " + pathNum(y1) + "C" + pathNum(x1 + dir * c) + " " +
pathNum(y1) + " " + pathNum(x2 - dir * c) + " " + pathNum(y2) + " " +
pathNum(x2) + " " + pathNum(y2);
}
function pathVert() { return window.innerWidth <= 820; }
function pathDrawLinks() {
var svg = pathTrack ? pathTrack.querySelector("svg.mlinks") : null;
if (!svg) return;
var box = pathTrack.getBoundingClientRect();
var W = Math.max(pathTrack.offsetWidth, 1), H = Math.max(pathTrack.offsetHeight, 1);
svg.setAttribute("width", W); svg.setAttribute("height", H);
svg.setAttribute("viewBox", "0 0 " + W + " " + H);
function rectOf(el) {
var r = el.getBoundingClientRect();
return {
l: r.left - box.left, r: r.right - box.left,
t: r.top - box.top, b: r.bottom - box.top,
cx: r.left - box.left + r.width / 2, cy: r.top - box.top + r.height / 2
};
}
function seg(x1, y1, x2, y2, col, w, op, tag) {
return '<path' + (tag ? ' data-lk="' + tag + '"' : '') + ' d="M' + pathNum(x1) + " " +
pathNum(y1) + "L" + pathNum(x2) + " " + pathNum(y2) + '" stroke="' + col +
'" stroke-width="' + w + '" fill="none" stroke-linecap="round" opacity="' + op + '"/>';
}
var out = [], i, j, k;
var cen = pathTrack.querySelector(".mcenter");
var cr = cen ? rectOf(cen) : null;
var stages = pathTrack.querySelectorAll(".mstage");
var vert = pathVert();
if (vert) {
var list = [];
for (i = 0; i < stages.length; i++) {
var si = parseInt(stages[i].getAttribute("data-i"), 10);
if (isNaN(si)) continue;
var n1v0 = stages[i].querySelector(".mnode1");
if (!n1v0) continue;
list.push({ el: stages[i], si: si, r: rectOf(n1v0) });
}
list.sort(function (a, b) { return a.r.t - b.r.t; });
var prevB = cr ? cr.b + 2 : 0;
for (i = 0; i < list.length; i++) {
var it = list[i];
var bc0 = pathBranch(it.si);
var r1v = it.r;
var vx = r1v.l + 9;
out.push(seg(vx, prevB, vx, r1v.t, bc0.s, 1.5, ".5", it.si));
prevB = r1v.b + 2;
var chipv = it.el.querySelectorAll(".mchip");
if (!chipv.length) continue;
var cvx = r1v.l + 9;
var lastC = rectOf(chipv[chipv.length - 1].querySelector(".mnode2") || chipv[chipv.length - 1]);
out.push(seg(cvx, r1v.b, cvx, lastC.cy, bc0.s, 1.2, ".45", ""));
for (j = 0; j < chipv.length; j++) {
var nd2v = chipv[j].querySelector(".mnode2");
if (!nd2v) continue;
var r2v = rectOf(nd2v);
out.push(seg(cvx, r2v.cy, r2v.l, r2v.cy, bc0.s, 1.2, ".45", ""));
var dlsv = chipv[j].querySelectorAll(".mdet .dl");
if (!dlsv.length) continue;
var dvx = r2v.l + 9;
var lastD = rectOf(dlsv[dlsv.length - 1]);
out.push(seg(dvx, r2v.b, dvx, lastD.cy, bc0.s, 1, ".38", ""));
for (k = 0; k < dlsv.length; k++) {
var rdv = rectOf(dlsv[k]);
out.push(seg(dvx, rdv.cy, rdv.l, rdv.cy, bc0.s, 1, ".38", ""));
}
}
}
svg.innerHTML = out.join("");
pathPaintLinks();
return;
}
for (i = 0; i < stages.length; i++) {
var si2 = parseInt(stages[i].getAttribute("data-i"), 10);
if (isNaN(si2)) continue;
var stEl = stages[i], bc = pathBranch(si2);
var par = stEl.parentNode;
var isL = par && String(par.className).indexOf("mside l") >= 0;
var dir = isL ? -1 : 1;
var n1 = stEl.querySelector(".mnode1");
if (!n1) continue;
var r1 = rectOf(n1);
if (cr) {
out.push('<path data-lk="' + si2 + '" d="' + pathCurve(
isL ? cr.l + 2 : cr.r - 2, cr.cy,
isL ? r1.r : r1.l, r1.cy, dir) +
'" stroke="' + bc.s + '" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".55"/>');
}
var chips = stEl.querySelectorAll(".mchip");
for (j = 0; j < chips.length; j++) {
var nd2 = chips[j].querySelector(".mnode2");
if (!nd2) continue;
var r2 = rectOf(nd2);
out.push('<path d="' + pathCurve(
isL ? r1.l : r1.r, r1.cy,
isL ? r2.r : r2.l, r2.cy, dir) +
'" stroke="' + bc.s + '" stroke-width="1.25" fill="none" stroke-linecap="round" opacity=".5"/>');
var dls = chips[j].querySelectorAll(".mdet .dl");
for (k = 0; k < dls.length; k++) {
var rd = rectOf(dls[k]);
out.push('<path d="' + pathCurve(
isL ? r2.l : r2.r, r2.cy,
isL ? rd.r : rd.l, rd.cy, dir) +
'" stroke="' + bc.s + '" stroke-width="1.05" fill="none" stroke-linecap="round" opacity=".38"/>');
}
}
}
svg.innerHTML = out.join("");
pathPaintLinks();
}
function pathPaintLinks() {
if (!pathTrack) return;
var p = PATH.subjects[PATH_I];
if (!p || !p.stages) return;
for (var i = 0; i < p.stages.length; i++) {
var lk = pathTrack.querySelector('path[data-lk="' + i + '"]');
if (!lk) continue;
var total = 0, done = 0;
for (var j = 0; j < p.stages[i].pts.length; j++) {
var pt = p.stages[i].pts[j];
total += pt.k.length;
for (var k = 0; k < pt.k.length; k++) if (pathStateOf(p.id, pt.k[k]) === "ok") done++;
}
var full = total > 0 && done >= total;
lk.setAttribute("opacity", full ? ".92" : (done > 0 ? ".72" : ".5"));
lk.setAttribute("stroke-width", full ? "2.1" : "1.7");
}
}
function pathRender() {
var p = PATH.subjects[PATH_I];
if (!p) return;
var c = pathTone(p);
pathPanel.style.setProperty("--pc", c);
pathRenderTabs();
pathRenderRail(p);
pathRenderTrack(p);
pathPaint();
}
function pathPaint() {
if (!pathTrack || !pathPanel || pathPanel.hidden) return;
var p = PATH.subjects[PATH_I];
if (!p || !p.stages) return;
var sid = p.id, i, j, k, pt;
var stOk = [], stMiss = [], stNew = [], stTotal = [];
var all = { ok: 0, miss: 0, "new": 0 }, totalAll = 0;
for (i = 0; i < p.stages.length; i++) {
stOk[i] = 0; stMiss[i] = 0; stNew[i] = 0; stTotal[i] = 0;
for (j = 0; j < p.stages[i].pts.length; j++) {
pt = p.stages[i].pts[j];
for (k = 0; k < pt.k.length; k++) {
var s0 = pathStateOf(sid, pt.k[k]);
if (s0 === "ok") stOk[i]++;
else if (s0 === "miss") stMiss[i]++;
else stNew[i]++;
all[s0]++;
stTotal[i]++;
}
}
totalAll += stTotal[i];
}
function dimOf(st) { return PATH_FILTER && PATH_FILTER !== st ? "1" : "0"; }
var chips = pathTrack.querySelectorAll(".mnode2");
for (var c = 0; c < chips.length; c++) {
var si = parseInt(chips[c].getAttribute("data-si"), 10);
var sj = parseInt(chips[c].getAttribute("data-sj"), 10);
if (isNaN(si) || isNaN(sj) || !p.stages[si] || !p.stages[si].pts[sj]) continue;
pt = p.stages[si].pts[sj];
var cls = pathStateOfGroup(sid, pt.k);
chips[c].className = "mnode2";
chips[c].setAttribute("data-st", cls);
chips[c].setAttribute("data-dim", dimOf(cls));
var dot = chips[c].querySelector(".mdot");
if (dot) dot.textContent = PATH_ST_ICON[cls] || "";
var mtEl = chips[c].querySelector(".mt");
if (mtEl) {
var pr = 0, kds = pt.k, q;
for (q = 0; q < kds.length; q++) pr = Math.max(pr, lnProgOf(sid, kds[q]));
if (pr > 0) { mtEl.textContent = pr + "/" + LN_BEATS; mtEl.hidden = false; }
else { mtEl.textContent = ""; mtEl.hidden = true; }
}
}
var dls = pathTrack.querySelectorAll(".mdet .dl");
for (var d = 0; d < dls.length; d++) {
var kd = dls[d].getAttribute("data-kid");
var s2 = kd ? pathStateOf(sid, kd) : "new";
dls[d].setAttribute("data-st", s2);
dls[d].setAttribute("data-dim", dimOf(s2));
}
for (i = 0; i < p.stages.length; i++) {
var stEl = pathTrack.querySelector('.mstage[data-i="' + i + '"]');
if (!stEl) continue;
var bar = stEl.querySelector(".mbar i");
if (bar) bar.style.width = stTotal[i] ? (stOk[i] / stTotal[i] * 100).toFixed(1) + "%" : "0%";
var cnt = stEl.querySelector(".mcnt");
if (cnt) cnt.textContent = stOk[i] + "/" + stTotal[i];
var so = stEl.querySelector(".mstat .s-ok");
var sm = stEl.querySelector(".mstat .s-miss");
var sn = stEl.querySelector(".mstat .s-new");
if (so) so.textContent = stOk[i];
if (sm) sm.textContent = stMiss[i];
if (sn) sn.textContent = stNew[i];
var n1 = stEl.querySelector(".mnode1");
if (n1) n1.className = "mnode1" + (stTotal[i] > 0 && stOk[i] >= stTotal[i] ? " done" : "");
}
pathPaintLinks();
var da = pathRail ? pathRail.querySelector(".pdone-all") : null;
if (da) da.textContent = all.ok + "/" + totalAll;
var keys = ["ok", "miss", "new"];
for (i = 0; i < keys.length; i++) {
var cell = pathRail ? pathRail.querySelector('.plg[data-st="' + keys[i] + '"] .plgn') : null;
if (cell) cell.textContent = all[keys[i]];
}
if (pathHint) {
var mine = pathIndexOf(SID) === PATH_I;
var base = (mine ? "" : "当前科目暂无路径 · 现显示「" + pathNameOf(p.id) + "」 · ") +
p.stages.length + " 阶段 / " + (p.total || 0) + " 点";
pathHint.textContent = "✓" + all.ok + " 已掌握 · !" + all.miss + " 待加强 · ○" +
all["new"] + " 未刷题 ／ " + base;
}
}
function pathGo(i, flash) {
var node = pathTrack.querySelector('.mstage[data-i="' + i + '"]');
if (!node) return;
PATH_LOCK = new Date().getTime() + 900;
var nr = node.getBoundingClientRect(), cr = pathCanvas.getBoundingClientRect();
var left = pathCanvas.scrollLeft + (nr.left - cr.left) - pathCanvas.clientWidth * 0.5 + nr.width * 0.5;
var top = pathCanvas.scrollTop + (nr.top - cr.top) - pathCanvas.clientHeight * 0.5 + nr.height * 0.5;
try {
pathCanvas.scrollTo({ left: left, top: top, behavior: "smooth" });
} catch (e) {
pathCanvas.scrollLeft = left;
pathCanvas.scrollTop = top;
}
var navs = pathRail.querySelectorAll(".pnav");
for (var k = 0; k < navs.length; k++) {
if (k === i) navs[k].setAttribute("aria-current", "true");
else navs[k].removeAttribute("aria-current");
}
if (flash) {
var n1 = node.querySelector(".mnode1");
if (n1) {
n1.setAttribute("data-fc", "1");
setTimeout(function () { n1.removeAttribute("data-fc"); }, 950);
}
}
}
function pathHome() {
var left = Math.max(0, (pathTrack.offsetWidth - pathCanvas.clientWidth) / 2);
try {
pathCanvas.scrollTo({ left: left, top: 0, behavior: "auto" });
} catch (e) {
pathCanvas.scrollLeft = left;
pathCanvas.scrollTop = 0;
}
var navs = pathRail.querySelectorAll(".pnav");
for (var i = 0; i < navs.length; i++) {
if (i === 0) navs[i].setAttribute("aria-current", "true");
else navs[i].removeAttribute("aria-current");
}
}
function pathPopShut() {
var pop = pathTrack ? pathTrack.querySelector("#pathPop") : null;
if (pop) { pop.hidden = true; pop.removeAttribute("data-pi"); }
}
function pathPopOpen(i) {
var pop = pathTrack ? pathTrack.querySelector("#pathPop") : null;
var n1 = pathTrack ? pathTrack.querySelector('.mstage[data-i="' + i + '"] .mnode1') : null;
var p = PATH.subjects[PATH_I];
if (!pop || !n1 || !p || !p.stages[i]) return;
var st = p.stages[i], bc = pathBranch(i), d, h = "";
h += '<button class="mclose" type="button" aria-label="关闭">×</button>';
h += '<h4>' + pathNo(i) + ' ' + pathEsc(st.t) + '</h4>';
h += '<div class="mrow"><span>✔ 掌握目标</span><p>' + pathEsc(st.goal) + '</p></div>';
h += '<div class="mrow risk"><span>⚠ 常见崩点</span><p>' + pathEsc(st.risk) + '</p></div>';
h += '<div class="mrow"><span>⇠ 前置依赖</span>';
if (!st.dep.length) {
h += '<p style="opacity:.7">本科目入口 · 无前置</p>';
} else {
for (d = 0; d < st.dep.length; d++) {
h += '<button class="pdep" type="button" data-go="' + st.dep[d][0] + '"><i>' +
pathNo(st.dep[d][0]) + '</i>' + pathEsc(p.stages[st.dep[d][0]].t) + '　—　' +
pathEsc(st.dep[d][1]) + '</button>';
}
}
h += '</div>';
h += '<div class="mrow"><span>▶ 从零学</span>' +
'<button class="plearn" type="button" data-learn="' + i + '">从本段第 1 个点开始 · 每课 ' +
LN_SIZE + ' 个点 / 约 ' + (LN_SIZE * 6) + ' 分钟</button></div>';
pop.innerHTML = h;
pop.style.setProperty("--pc", bc.s);
pop.hidden = false;
pop.setAttribute("data-pi", String(i));
var box = pathTrack.getBoundingClientRect(), nr = n1.getBoundingClientRect();
var par = n1.parentNode ? n1.parentNode.parentNode : null;
var isL = par && String(par.className).indexOf("mside l") >= 0;
var pw = pop.offsetWidth, ph = pop.offsetHeight;
var left = isL ? (nr.left - box.left - pw - 12) : (nr.right - box.left + 12);
var top = nr.top - box.top - 8;
if (left < 6) left = 6;
if (left + pw > box.width - 6) left = box.width - pw - 6;
if (top + ph > box.height - 6) top = box.height - ph - 6;
if (top < 6) top = 6;
pop.style.left = Math.round(left) + "px";
pop.style.top = Math.round(top) + "px";
}
function pathSetBtn() {
if (!mapBtn) return;
var open = !pathPanel.hidden;
mapBtn.setAttribute("aria-pressed", open ? "true" : "false");
if (open) mapBtn.classList.add("on"); else mapBtn.classList.remove("on");
}
function pathOpen(noFocus) {
if (SPLIT && !splitHas("path")) { needFeature("path", "正在加载学习台…", function (ok) { if (ok) pathOpen(noFocus); }); return; }
closeMore();
if (!PATH.subjects || !PATH.subjects.length) return;
var i = pathIndexOf(SID);
PATH_I = i < 0 ? 0 : i;
pathPanel.hidden = false;
document.body.classList.add("drawerOpen");
pathBtn.setAttribute("aria-expanded", "true");
pathSetBtn();
pathRender();
pathHome();
if (!noFocus && pathCloseBtn.focus) pathCloseBtn.focus();
}
function pathShut(keepFocus) {
if (pathPanel.hidden) return;
pathPopShut();
pathPanel.hidden = true;
syncDrawerLock();
pathBtn.setAttribute("aria-expanded", "false");
pathSetBtn();
if (!keepFocus && pathBtn.focus) pathBtn.focus();
}
if (pathBtn) pathBtn.addEventListener("click", function (e) {
if (e) e.stopPropagation();
pathOpen();
});
if (mapBtn) mapBtn.addEventListener("click", function (e) {
if (e) e.stopPropagation();
if (!pathPanel.hidden) pathShut(false); else pathOpen();
});
if (pathQuizBtn) pathQuizBtn.addEventListener("click", function () {
pathShut(true);
if (typeof qzEnter === "function") qzEnter();
});
if (pathCloseBtn) pathCloseBtn.addEventListener("click", function () { pathShut(false); });
if (pathTabs) pathTabs.addEventListener("click", function (e) {
var b = e.target;
while (b && b !== pathTabs && !b.getAttribute("data-pi")) b = b.parentNode;
if (!b || b === pathTabs) return;
var i = parseInt(b.getAttribute("data-pi"), 10);
if (isNaN(i) || i === PATH_I) return;
var ptTab = PATH.subjects[i];
if (SPLIT && ptTab && !subjectLoaded(subjectById(ptTab.id))) {
needSubject(ptTab.id, function (ok) {
if (!ok) return;
PATH_I = i;
pathPopShut();
pathRender();
pathHome();
});
return;
}
PATH_I = i;
pathPopShut();
pathRender();
pathHome();
});
if (pathRail) pathRail.addEventListener("click", function (e) {
var lg = e.target;
while (lg && lg !== pathRail && !lg.getAttribute("data-st")) lg = lg.parentNode;
if (lg && lg !== pathRail) {
var want = lg.getAttribute("data-st");
PATH_FILTER = PATH_FILTER === want ? "" : want;
var all = pathRail.querySelectorAll(".plg");
for (var q = 0; q < all.length; q++) {
all[q].setAttribute("aria-pressed", String(all[q].getAttribute("data-st") === PATH_FILTER));
}
pathPaint();
return;
}
var b = e.target;
while (b && b !== pathRail && !b.getAttribute("data-go")) b = b.parentNode;
if (!b || b === pathRail) return;
var i = parseInt(b.getAttribute("data-go"), 10);
if (!isNaN(i)) pathGo(i, true);
});
function pathHas(el, cls) {
while (el && el !== pathTrack) {
if (el.className && String(el.className).indexOf(cls) >= 0) return el;
el = el.parentNode;
}
return null;
}
if (pathTrack) pathTrack.addEventListener("click", function (e) {
var t = e.target;
if (!t || t === pathTrack) return;
if (pathHas(t, "mclose")) { pathPopShut(); return; }
var lb = pathHas(t, "plearn");
if (lb) {
var li = parseInt(lb.getAttribute("data-learn"), 10);
if (!isNaN(li)) pathLearn(li);
return;
}
var dp = pathHas(t, "pdep");
if (dp) {
var gi0 = parseInt(dp.getAttribute("data-go"), 10);
if (!isNaN(gi0)) { pathGo(gi0, true); pathPopOpen(gi0); }
return;
}
var n1 = pathHas(t, "mnode1");
if (n1) {
var pi = parseInt(n1.getAttribute("data-go"), 10);
if (isNaN(pi)) return;
var pop = pathTrack.querySelector("#pathPop");
if (pop && !pop.hidden && pop.getAttribute("data-pi") === String(pi)) pathPopShut();
else pathPopOpen(pi);
return;
}
var kd = pathHas(t, "mnode2") || pathHas(t, "kp");
var kid = kd ? kd.getAttribute("data-kid") : null;
if (!kid) return;
var sid = PATH.subjects[PATH_I].id;
pathShut(true);
if (document.body.className.indexOf("mode-quiz") >= 0) qzExit();
if (sid !== SID && subjectById(sid)) {
switchSubjectThen(sid, function () { jumpToPoint(kid); });
return;
}
jumpToPoint(kid);
});
if (pathCanvas) pathCanvas.addEventListener("mousedown", function (e) {
var t = e.target;
if (!t) return;
if (pathHas(t, "mpop") || pathHas(t, "mnode1")) return;
pathPopShut();
});
var pathTimer = null;
if (pathCanvas) pathCanvas.addEventListener("scroll", function () {
if (pathTimer) return;
pathTimer = setTimeout(function () {
pathTimer = null;
if (new Date().getTime() < PATH_LOCK) return;
var nodes = pathTrack.querySelectorAll(".mstage");
if (!nodes.length) return;
var cr = pathCanvas.getBoundingClientRect();
var mx = cr.left + cr.width / 2, my = cr.top + cr.height / 2;
var best = 0, bd = -1, i;
for (i = 0; i < nodes.length; i++) {
var r = nodes[i].getBoundingClientRect();
var dx = r.left + r.width / 2 - mx, dy = r.top + r.height / 2 - my;
var dd = dx * dx + dy * dy;
if (bd < 0 || dd < bd) { bd = dd; best = i; }
}
var navs = pathRail.querySelectorAll(".pnav");
for (i = 0; i < navs.length; i++) {
if (i === best) navs[i].setAttribute("aria-current", "true");
else navs[i].removeAttribute("aria-current");
}
}, 120);
});
var pathRsz = null;
window.addEventListener("resize", function () {
if (!pathPanel || pathPanel.hidden) return;
if (pathRsz) clearTimeout(pathRsz);
pathRsz = setTimeout(function () { pathRsz = null; pathDrawLinks(); }, 180);
});
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" || e.keyCode === 27) {
if (!pathPanel || pathPanel.hidden) return;
var pop = pathTrack ? pathTrack.querySelector("#pathPop") : null;
if (pop && !pop.hidden) { pathPopShut(); return; }
pathShut(false);
}
});
var FORMULA = (function () {
var node = byId("formula-data");
if (!node) return { v: 0, items: [] };
try {
var o = JSON.parse(node.textContent || "{}");
if (!o || !Array.isArray(o.items)) return { v: 0, items: [] };
return o;
} catch (e) { return { v: 0, items: [] }; }
})();
var fBtn = byId("formulaBtn");
var fView = byId("formulaView");
var fList = byId("fList");
var fSearch = byId("fSearch");
var fSubBar = byId("fSubjectBar");
var fSecBar = byId("fSecBar");
var fLvBar = byId("fLvBar");
var fMemBtn = byId("fMemBtn");
var fQuit = byId("fQuit");
var F = { on: false, sid: "all", sec: "all", lv: "all", q: "", hide: false };
function fSubOrder(sid) {
for (var i = 0; i < DATA.subjects.length; i++) if (DATA.subjects[i].id === sid) return i;
return 99;
}
function fSecSort(a, b) {
var x = String(a).replace(/[^\d.]/g, "").split("."), y = String(b).replace(/[^\d.]/g, "").split(".");
var xa = parseInt(x[0], 10) || 0, xb = parseInt(x[1], 10) || 0;
var ya = parseInt(y[0], 10) || 0, yb = parseInt(y[1], 10) || 0;
return xa - ya || xb - yb;
}
function fMatches(it) {
if (F.sid !== "all" && it.sid !== F.sid) return false;
if (F.sec !== "all" && it.section !== F.sec) return false;
if (F.lv !== "all" && it.level !== F.lv) return false;
if (F.q) {
var hay = (it.name + " " + it.expr + " " + it.vars + " " + it.usage + " " + it.cond + " " +
it.trap + " " + it.example + " " + (it.mnemonic || "") + " " + (it.subjectName || "")).toLowerCase();
if (hay.indexOf(F.q) < 0) return false;
}
return true;
}
function fListOf() {
var out = [];
for (var i = 0; i < FORMULA.items.length; i++) if (fMatches(FORMULA.items[i])) out.push(FORMULA.items[i]);
out.sort(function (a, b) {
var d = fSubOrder(a.sid) - fSubOrder(b.sid);
if (d) return d;
return fSecSort(a.section, b.section);
});
return out;
}
function fChip(label, val, cur, group) {
return '<button class="chip" type="button" data-fg="' + group + '" data-fv="' + pathEsc(val) + '"' +
(cur === val ? ' aria-pressed="true"' : '') + '>' + escText(label) + '</button>';
}
function fRenderBars() {
var i, j, sub, n, it, secs, html;
html = '<span class="flabel">科目</span>' + fChip("全部", "all", F.sid, "sid");
for (i = 0; i < DATA.subjects.length; i++) {
sub = DATA.subjects[i]; n = 0;
for (j = 0; j < FORMULA.items.length; j++) if (FORMULA.items[j].sid === sub.id) n++;
if (!n) continue;
html += fChip(sub.name, sub.id, F.sid, "sid");
}
fSubBar.innerHTML = html;
secs = [];
for (i = 0; i < FORMULA.items.length; i++) {
it = FORMULA.items[i];
if (F.sid !== "all" && it.sid !== F.sid) continue;
if (secs.indexOf(it.section) < 0) secs.push(it.section);
}
secs.sort(fSecSort);
html = '<span class="flabel">章节</span>' + fChip("全部", "all", F.sec, "sec");
for (i = 0; i < secs.length; i++) html += fChip(secs[i], secs[i], F.sec, "sec");
fSecBar.innerHTML = html;
html = '<span class="flabel">分级</span>' + fChip("全部", "all", F.lv, "lv");
for (i = 0; i < LEVEL_ORDER.length; i++) html += fChip(LEVEL_ORDER[i] + " 级", LEVEL_ORDER[i], F.lv, "lv");
fLvBar.innerHTML = html;
}
function fCardHtml(it) {
var badges = '<span class="fbadge lv' + it.level + '">' + it.level + ' 级</span>' +
'<span class="fbadge">' + escText(it.section) + '</span>';
if (it.forms && it.forms.length) badges += '<span class="fbadge">' + escText(it.forms.join("/")) + '</span>';
var expr = '<div class="fc-expr' + (F.hide ? ' fhide' : '') + '" data-fid="' + escText(it.id) + '">' +
safeHtml('\\[' + it.expr + '\\]') +
'<span class="fmem-tip" aria-hidden="true">点击显示</span></div>';
function row(cls, label, text) {
if (!text) return '';
return '<div class="frow"><span class="frow-tag ' + cls + '">' + label + '</span>' +
'<span class="frow-val">' + safeHtml(text) + '</span></div>';
}
var body = row("", "符号", it.vars) + row("", "用途", it.usage) +
row("", "适用条件", it.cond) + row("ftrap", "易错点", it.trap) +
row("", "示例", it.example) + row("", "记忆", it.mnemonic);
var acts = '<div class="fc-acts">' +
'<button class="btn small" type="button" data-fgo="' + escText(it.id) + '">去练习</button>' +
'<button class="btn small" type="button" data-fcard="' + escText(it.id) + '">看卡片</button></div>';
return '<article class="fc" id="f-' + escText(it.id) + '">' +
'<div class="fc-head"><span class="fc-name">' + escText(it.name) + '</span>' +
'<span class="fc-badges">' + badges + '</span></div>' +
expr + '<div class="fc-body">' + body + '</div>' + acts + '</article>';
}
function fRenderList() {
var list = fListOf(), html = "", i;
if (!list.length) { fList.innerHTML = '<p class="fempty">没有匹配的公式，换个筛选或关键词试试。</p>'; return; }
for (i = 0; i < list.length; i++) html += fCardHtml(list[i]);
fList.innerHTML = html;
renderMath(fList);
}
function fEnter() {
if (SPLIT && !splitHas("formula")) { needFeature("formula", "正在加载公式库…", function (ok) { if (ok) fEnter(); }); return; }
if (QZ.on) qzExit();
if (typeof kpGoHide === "function") kpGoHide();
F.on = true;
document.body.className = document.body.className.replace(/\s*mode-formula/g, "") + " mode-formula";
fView.hidden = false;
fBtn.textContent = "卡片";
fBtn.setAttribute("aria-pressed", "true");
closeMore();
closeNav(true);
closeFav(true);
if (typeof closeEver === "function") closeEver(true);
closeOverview();
if (pathPanel && !pathPanel.hidden) pathShut(true);
fRenderBars();
fRenderList();
}
function fExit() {
F.on = false;
document.body.className = document.body.className.replace(/\s*mode-formula/g, "");
fView.hidden = true;
fBtn.textContent = "公式库";
fBtn.setAttribute("aria-pressed", "false");
}
function fItemById(id) {
for (var i = 0; i < FORMULA.items.length; i++) if (FORMULA.items[i].id === id) return FORMULA.items[i];
return null;
}
function fGoPractice(id) {
var it = fItemById(id);
if (!it) return;
fExit();
switchSubjectThen(it.sid, function () { qzPracticeKp(it.kid); });
}
function fGoCard(id) {
var it = fItemById(id);
if (!it) return;
fExit();
switchSubjectThen(it.sid, function () { gotoCard(it.kid); });
}
if (fBtn) fBtn.addEventListener("click", function () { if (F.on) fExit(); else fEnter(); });
if (fQuit) fQuit.addEventListener("click", function () { fExit(); });
if (fSearch) fSearch.addEventListener("input", function () {
F.q = String(fSearch.value || "").trim().toLowerCase();
fRenderList();
});
function fSetHide(on) {
F.hide = !!on;
if (fMemBtn) fMemBtn.setAttribute("aria-pressed", F.hide ? "true" : "false");
var cards = fList.querySelectorAll(".fc-expr"), i;
for (i = 0; i < cards.length; i++) {
cards[i].className = cards[i].className.replace(/\s*fhide/g, "") + (F.hide ? " fhide" : "");
}
}
if (fMemBtn) fMemBtn.addEventListener("click", function () { fSetHide(!F.hide); });
function fChipTap(e) {
var t = e.target;
while (t && t.getAttribute) {
if (t.getAttribute("data-fg")) {
var g = t.getAttribute("data-fg"), v = t.getAttribute("data-fv");
if (g === "sid") { F.sid = v; F.sec = "all"; }
else if (g === "sec") F.sec = v;
else if (g === "lv") F.lv = v;
fRenderBars();
fRenderList();
return;
}
t = t.parentNode;
}
}
if (fSubBar) fSubBar.addEventListener("click", fChipTap);
if (fSecBar) fSecBar.addEventListener("click", fChipTap);
if (fLvBar) fLvBar.addEventListener("click", fChipTap);
if (fList) fList.addEventListener("click", function (e) {
var t = e.target;
while (t && t !== fList) {
if (t.className && String(t.className).indexOf("fc-expr") >= 0) {
t.className = String(t.className).indexOf("fhide") >= 0
? String(t.className).replace(/\s*fhide/g, "")
: String(t.className) + " fhide";
return;
}
if (t.getAttribute && t.getAttribute("data-fgo")) { fGoPractice(t.getAttribute("data-fgo")); return; }
if (t.getAttribute && t.getAttribute("data-fcard")) { fGoCard(t.getAttribute("data-fcard")); return; }
t = t.parentNode;
}
});
window.__studyTest = {
safeHtml: safeHtml, validSyncUrl: validSyncUrl, httpReq: httpReq, classify: classify,
qzKeyOf: qzKeyOf, qzLegacyKeyOf: qzLegacyKeyOf, qzPoolOf: qzPoolOf,
qzData: qzData, qzMigrateAllKeys: qzMigrateAllKeys, qzSimAnswered: qzSimAnswered,
qzSimScore: qzSimScore, qzRestCount: qzRestCount,
nowMs: nowMs, observeSnapClock: observeSnapClock,
qzReflectText: qzReflectText, qzTexPlain: qzTexPlain, downloadText: downloadText,
copyText: copyText, buildAdapter: buildAdapter, syncNow: syncNow,
adapterDriver: adapterDriver,
engStopAudio: engStopAudio,
fullBackupObject: fullBackupObject, validSnap: validSnap, mergeSnapshot: mergeSnapshot,
navGlobalBuild: navGlobalBuild, navOpenRow: navOpenRow, navSetGlobal: navSetGlobal,
clashList: clashList, clashAdd: clashAdd, clashResolve: clashResolve, clashDrop: clashDrop,
clashCount: clashCount, clashSig: clashSig, renderReport: renderReport,
engBuild: engBuild, engMark: engMark,
engState: function () { return ENG_ST; }, qzState: function () { return QZ; },
snap: snap, subjects: function () { return DATA.subjects; }, kpMap: kpMap,
syncUserToData: syncUserToData,
kgBackOf: kgBackOf, kgIndegOf: kgIndegOf, kgHubOf: kgHubOf, kgWhyOf: kgWhyOf,
kgValOf: kgValOf, kgPathRefs: kgPathRefs,
memSOf: memSOf, memRawS: memRawS, memRateOf: memRateOf, qzWhyRank: qzWhyRank,
todayRoute: todayRoute,
syncBoot: {
begin: syncBootBegin, end: syncBootEnd, paint: syncBootPaint, pullDone: syncBootPullDone,
state: function () {
return { on: SYNC_BOOT.on, shown: SYNC_BOOT.shown, note: SYNC_BOOT.note,
warn: SYNC_BOOT.warn, okNote: SYNC_BOOT.okNote, done: SYNC_BOOT.done };
}
}
};
window.__reviewFormula = {
FORMULA: FORMULA, enter: fEnter, exit: fExit, list: fListOf, matches: fMatches,
renderList: fRenderList, renderBars: fRenderBars, item: fItemById,
setSubject: function (v) { F.sid = v; F.sec = "all"; }, setSection: function (v) { F.sec = v; },
setLevel: function (v) { F.lv = v; }, setQuery: function (v) { F.q = String(v || "").toLowerCase(); },
hideOn: function () { return F.hide; }, setHide: fSetHide, on: function () { return F.on; }
};
window.__reviewPath = {
PATH: PATH, open: pathOpen, shut: pathShut, go: pathGo,
paint: pathPaint, links: pathDrawLinks, pop: pathPopOpen,
index: function () { return PATH_I; }
};
if (PATH.subjects && PATH.subjects.length) {
var piHome = pathIndexOf(SID);
PATH_I = piHome < 0 ? 0 : piHome;
}
})();
};
