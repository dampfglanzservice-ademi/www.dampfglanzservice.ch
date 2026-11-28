'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),file=path.join(root,'offerte/index.html');
const names=["fixed-prices.js","fixed-form-options.js","pricing.js","script.js","quote-request.js","quote-wizard-model.js","quote-wizard.js"];
const start='<!-- BEGIN GENERATED OFFERTEN SCRIPTS: node tools/build-offerte-inline.cjs -->',end='<!-- END GENERATED OFFERTEN SCRIPTS -->';
const before=fs.readFileSync(file,'utf8');
let html=before;
for(const name of names){const escaped=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');html=html.replace(new RegExp('<script defer src="/'+escaped+'\\?[^"]+"><\\/script>'),'');}
const block=start+'\n<script id="quote-critical-inline">\n'+names.map(name=>'/* source: '+name+' */\n'+fs.readFileSync(path.join(root,name),'utf8').trimEnd().replace(/<\/script/gi,'<\\/script')+'\n;').join('\n')+'\n</script>\n'+end;
const i=html.indexOf(start),j=html.indexOf(end);
html=i>=0&&j>=i?html.slice(0,i)+block+html.slice(j+end.length):html.replace('</body>',block+'\n</body>');
if(process.argv.includes('--check')){if(html!==before){process.stderr.write('Offerte script bundle is stale. Run node tools/build-offerte-inline.cjs\n');process.exitCode=1;}}
else fs.writeFileSync(file,html);
