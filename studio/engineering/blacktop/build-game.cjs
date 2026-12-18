const fs=require('node:fs'),esbuild=require('esbuild'),path=require('node:path')
process.chdir(__dirname)
const vendor='../../../court/vendor/'
const fonts=['anton','barlow-condensed','barlow']
const licenses=['three',...fonts].map(f=>fs.readFileSync(vendor+f+'-LICENSE','utf8')).join('\n')
const js=esbuild.buildSync({entryPoints:['tipoff.js'],bundle:true,write:false,format:'iife',
 alias:{three:path.resolve(vendor+'three.module.min.js')},minify:true,target:'es2020'}).outputFiles[0].text
let css=fs.readFileSync('tipoff.css','utf8')
for(const [token,i,weight] of [['ANTON',0,400],['CONDENSED',1,800],['BARLOW',2,600]]){
 css=css.replace(token,'data:font/woff2;base64,'+fs.readFileSync(vendor+fonts[i]+'-latin-'+weight+'-normal.woff2').toString('base64'))
}
let html=fs.readFileSync('tipoff.html','utf8').replace('/*STYLES*/',()=>css)
 .replace('/*BUNDLE*/',()=>'/* '+licenses.replaceAll('*/','* /')+' */\n'+js)
// Normalize trailing blanks in the embedded Three shader strings.
fs.writeFileSync('Blacktop.html',html.replace(/[ \t]+$/gm,''))
