// Run with node build.cjs to refresh the portable offline edition.
const fs = require("node:fs");
const path = require("node:path");
const read = (name,format="utf8") => fs.readFileSync(path.join(__dirname,name),format);
const game = read("index.html")
  .replace('fonts/neodgm.woff2','data:font/woff2;base64,'+read('fonts/neodgm.woff2','base64'))
  .replace('</head>',()=>'<script type="text/plain" id="font-license">\n'+read('fonts/LICENSE.txt')+'\n</script>\n</head>')
  .replace(/<script src="([a-z]+\.js)(?:\?v=[\d.]+)?"><\/script>/g,(_,name)=>'<script>\n'+read(name)+'\n</script>');
fs.writeFileSync(path.join(__dirname,'갈빛 사냥꾼.html'),game);
