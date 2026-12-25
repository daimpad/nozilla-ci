/* Liest Pakete ohne Browser und schreibt, was der Quelltext über seine Effekte sagt, als JSON:
     node project/effekte/kern/lies.js <paket> …                    (build-effekte.py ruft es auf) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const aus = {}, lies = n => fs.readFileSync(path.join(__dirname, n), "utf8");
// erst der Kern, dann die gemeinsamen Zeichnungen in der Reihenfolge ihrer Namen
const kern = ["kern.js", ...fs.readdirSync(__dirname).filter(n => n.endsWith(".js") && !["kern.js", "lies.js", "szenen.js"].includes(n)).sort()].map(n => [n, lies(n)]);
for (const paket of process.argv.slice(2)) {
  const c = { document: {}, Image: function () {}, console };
  vm.createContext(c);
  for (const [n, text] of kern) vm.runInContext(text, c, { filename: n });
  vm.runInContext("const SZENEN = {}, TEILE = {};", c);
  const datei = path.join(__dirname, "..", "pakete", paket, "effekte.js");
  vm.runInContext(fs.readFileSync(datei, "utf8"), c, { filename: datei });
  aus[paket] = JSON.parse(vm.runInContext(`JSON.stringify(Object.fromEntries(Object.entries(EFFEKTE).map(([k, e]) =>
    [k, { n: e.n, leinwand: !!e.leinwand, varianten: e.varianten, vorlage: e.vorlage, baue: typeof e.baue, zeige: typeof e.zeige }])))`, c));
}
process.stdout.write(JSON.stringify(aus));
