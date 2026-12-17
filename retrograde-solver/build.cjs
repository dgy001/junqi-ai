'use strict';
const fs=require('node:fs'),path=require('node:path'),root=__dirname;
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+fs.readFileSync(path.join(root,'style.css'),'utf8')+'</style>');
for(const file of ['engine.js','hullqin-open.js','app.js'])html=html.replace('<script src="'+file+'"></script>',()=>'<script>\n'+fs.readFileSync(path.join(root,file),'utf8').replace(/<\/script/gi,'<\\/script')+'\n</script>');
const output=path.join(root,'军棋逆向求解.html');fs.writeFileSync(output,html);console.log(output);
