const fs = require("fs");
const r = (p) => fs.readFileSync(p, "utf8");
let html = r("src/part_head.html") +
  `<script>/*__PDFJS__*/</script>\n<script id="pdfWorkerSrc" type="text/plain">/*__PDFWORKER__*/</script>\n<script>/*__JSZIP__*/</script>\n<script>/*__ENGINE__*/</script>\n<script>/*__XLSX__*/</script>\n<script>const TEMPLATE_B64 = "/*__TEMPLATE__*/";</script>\n<script>\n` +
  r("src/part_core.js") + "\n" + r("src/part_welcome.js") + "\n" + r("src/part_charts.js") + "\n" + r("src/ui.js") + "\n" + r("src/ui_bourse.js") + "\n" + r("src/ui_pistes.js") + "\n" + r("src/secure.js") + "\n" + r("src/part_boot.js") + "\n</script>\n</body>\n</html>\n";
const parts = {
  "/*__PDFJS__*/": r("node_modules/pdfjs-dist/build/pdf.min.js"),
  "/*__PDFWORKER__*/": r("node_modules/pdfjs-dist/build/pdf.worker.min.js"),
  "/*__JSZIP__*/": r("node_modules/jszip/dist/jszip.min.js"),
  "/*__ENGINE__*/": r("src/engine.js"),
  "/*__XLSX__*/": r("src/xlsx.js"),
  "/*__TEMPLATE__*/": fs.readFileSync("build/template.xlsx").toString("base64"),
};
for (const [k, v] of Object.entries(parts)) {
  if (/<\/script/i.test(v)) throw new Error("</script in " + k);
  html = html.split(k).join(v);
}
// la page publiée (GitHub Pages) est ../index.html ; la même page fonctionne aussi ouverte en local
fs.writeFileSync("../index.html", html);
console.log("../index.html", (html.length / 1024 / 1024).toFixed(2), "Mo");
