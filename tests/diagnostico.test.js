// Regressão P6: falha de gaiola em baixa rotação saía "Normal" (node tests/diagnostico.test.js)
const B = require("../engine.js");
let falhas = 0; const ok = (c, m) => { if (!c) { falhas++; console.error("FALHOU:", m); } else console.log("ok:", m); };
function diag(rpm, fault, sev) {
  const s = B.newState(); s.rpm = rpm; s.fault = fault; s.sev = sev;
  const sp = B.spectrum(B.synth(s, 1), true, 600); return B.diagnose(s, sp);
}
for (const rpm of [600, 900, 1200]) { const D = diag(rpm, "gaiola", 0.8); ok(D.cond !== "normal", `gaiola a ${rpm} rpm NÃO sai "Normal" (cond=${D.cond})`); ok(D.cond === "indeterminado" || D.cond === "gaiola", `gaiola a ${rpm} rpm: indeterminado ou gaiola (cond=${D.cond})`); }
const sa = diag(900, "normal", 0); ok(sa.cond === "indeterminado", `saudável a 900 rpm: indeterminado, não "Normal" (cond=${sa.cond})`);
ok(B.LABELS.indeterminado === "Indeterminado", "rótulo Indeterminado existe");
const alta = diag(1800, "gaiola", 0.8); ok(alta.cond === "gaiola", `gaiola a 1800 rpm continua detectada (cond=${alta.cond})`);
const sa2 = diag(1800, "normal", 0); ok(sa2.cond === "normal", `saudável a 1800 rpm continua Normal (cond=${sa2.cond})`);
const pe = diag(900, "pista_externa", 0.8); ok(pe.cond === "pista_externa" || pe.cond === "indeterminado", `pista externa a 900 rpm não vira Normal (cond=${pe.cond})`);
process.exit(falhas ? 1 : 0);
