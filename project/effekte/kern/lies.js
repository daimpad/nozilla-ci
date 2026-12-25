/* Liest Pakete ohne Browser und schreibt, was der Quelltext über seine Effekte sagt, als JSON:
     node project/effekte/kern/lies.js <paket> …                    (build-effekte.py ruft es auf) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const kern = fs.readFileSync(path.join(__dirname, "kern.js"), "utf8"), aus = {};
const bausteine = fs.readdirSync(__dirname).filter(d => d.endsWith(".js") && !["kern.js", "lies.js", "szenen.js"].includes(d)).sort();
for (const paket of process.argv.slice(2)) {
  const c = { document: {}, Image: function () {}, console };
  vm.createContext(c);
  vm.runInContext(kern, c, { filename: "kern.js" });
  for (const d of bausteine) vm.runInContext(fs.readFileSync(path.join(__dirname, d), "utf8"), c, { filename: d });
  vm.runInContext("const SZENEN = {}, TEILE = {};", c);
  const datei = path.join(__dirname, "..", "pakete", paket, "effekte.js");
  vm.runInContext(fs.readFileSync(datei, "utf8"), c, { filename: datei });
  aus[paket] = JSON.parse(vm.runInContext(`JSON.stringify(Object.fromEntries(Object.entries(EFFEKTE).map(([k, e]) =>
    [k, { n: e.n, leinwand: !!e.leinwand, varianten: e.varianten, vorlage: e.vorlage, baue: typeof e.baue, zeige: typeof e.zeige }])))`, c));
}
process.stdout.write(JSON.stringify(aus));
