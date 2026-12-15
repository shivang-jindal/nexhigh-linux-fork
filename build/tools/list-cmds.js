// tools/list-cmds.js — dump every reg('name', ...) across js/apps
const fs = require("fs");
const files = ["attack","xploit","recon","osint","forensics","crypto","system"].map(f => path.join(__dirname,"..","..","app","js","apps", f + ".js"));
const names = [];
for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  for (const m of src.matchAll(/reg\s*\(\s*['"]([^'"]+)['"]/g)) names.push(f.replace(".js","") + ": " + m[1]);
}
console.log(names.sort().join("\n"));
console.log("total:", names.length);
