// P25: banda de envelope ajustável/automática (node tests/banda_envelope.test.js)
const B = require("../engine.js");
let falhas = 0; const ok = (c, m) => { if (!c) { falhas++; console.error("FALHOU:", m); } else console.log("ok:", m); };
const mk = (rpm, fault, sev) => { const s = B.newState(); s.rpm = rpm; s.fault = fault; s.sev = sev; return s; };
ok(B.newState().envBand === "fixa", "estado padrão: banda fixa");
// padrão não muda: sem 4º argumento o espectro é idêntico a "fixa"
{ const s = mk(1800, "pista_externa", 0.8), x = B.synth(s, 1), a = B.spectrum(x, true, 600), b = B.spectrum(x, true, 600, "fixa");
  ok(a.a.length === b.a.length && a.a.every((v, i) => v === b.a[i]), "sem argumento = banda fixa (compatível)"); }
// banda manual é aceita e muda o espectro
{ const s = mk(1800, "pista_externa", 0.8), x = B.synth(s, 1), a = B.spectrum(x, true, 600), b = B.spectrum(x, true, 600, [1000, 3000]);
  ok(a.a.some((v, i) => v !== b.a[i]), "banda manual [1000, 3000] altera o espectro"); }
// seleção automática devolve uma banda válida
for (const f of ["pista_externa", "pista_interna", "esfera", "gaiola"]) {
  const s = mk(1800, f, 0.8), r = B.bestEnvBand(B.synth(s, 1));
  ok(Array.isArray(r.band) && r.band[0] < r.band[1] && r.kurt >= r.kurtPadrao, `${f}: banda automática ${r.band.join("-")} Hz (curtose ${r.kurt.toFixed(2)} >= padrão ${r.kurtPadrao.toFixed(2)})`);
}
// o modo automático não piora o diagnóstico dos casos conhecidos (1800 e 2400 rpm)
for (const rpm of [1800, 2400]) for (const f of ["pista_externa", "pista_interna", "esfera", "gaiola", "normal"]) {
  const sev = f === "normal" ? 0 : 0.8, sf = mk(rpm, f, sev), sa = mk(rpm, f, sev); sa.envBand = "auto";
  const Df = B.diagnose(sf, B.spectrum(B.synth(sf, 1), true, 600, sf.envBand)), Da = B.diagnose(sa, B.spectrum(B.synth(sa, 1), true, 600, sa.envBand));
  ok(Da.cond === Df.cond, `${f} a ${rpm} rpm: automática (${Da.cond}) = fixa (${Df.cond})`);
}
// ressonância em 1,6 kHz (fora da banda padrão): a automática detecta (na simulação a fixa também detecta; o ganho esperado é em sinais reais, ainda não testado)
{ const P = B.PROFILES["6205-2RS"], old = P.fres; P.fres = 1600;
  const sf = mk(1800, "pista_externa", 0.8), sa = mk(1800, "pista_externa", 0.8); sa.envBand = "auto";
  const Df = B.diagnose(sf, B.spectrum(B.synth(sf, 1), true, 600, "fixa")), Da = B.diagnose(sa, B.spectrum(B.synth(sa, 1), true, 600, "auto"));
  console.log("info: ressonância 1,6 kHz -> fixa:", Df.cond, "| automática:", Da.cond);
  ok(Da.cond === "pista_externa", "ressonância em 1,6 kHz: banda automática continua detectando a pista externa");
  P.fres = old; }
process.exit(falhas ? 1 : 0);
