const fs=require('node:fs'),esbuild=require('esbuild'),path=require('node:path')
process.chdir(__dirname)
const vendor='../../../court/vendor/'
const dist=path.resolve('../../../dist')
const fonts=['anton','barlow-condensed','barlow']
const licenses=['three',...fonts].map(f=>fs.readFileSync(vendor+f+'-LICENSE','utf8')).join('\n')
const template=fs.readFileSync('tipoff.html','utf8')
function styles(offline){
 let css=fs.readFileSync('tipoff.css','utf8')
 for(const [token,i,weight] of [['ANTON',0,400],['CONDENSED',1,800],['BARLOW',2,600]]){
  const file=fonts[i]+'-latin-'+weight+'-normal.woff2'
  if(!offline)fs.copyFileSync(vendor+file,path.join(dist,file))
  css=css.replace(token,offline?'data:font/woff2;base64,'+fs.readFileSync(vendor+file).toString('base64'):file)
 }
 return esbuild.transformSync(css,{loader:'css',minify:true}).code
}
function socialTags(source){
 if(!process.env.PUBLIC_URL)return source
 const url=new URL(process.env.PUBLIC_URL)
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)
  throw new Error('PUBLIC_URL must be the public HTTPS directory URL without credentials, search or fragment')
 if(!url.pathname.endsWith('/'))url.pathname+='/'
 const base=url.href.replaceAll('&','&amp;')
 return source.replace('<!-- PUBLIC_URL -->',()=>'<meta property="og:url" content="'+base+'">')
  .replaceAll('content="./share.jpg"',()=>'content="'+base+'share.jpg"')
}
function build(offline){
 const js=esbuild.buildSync({entryPoints:['tipoff.js'],bundle:true,write:false,format:'iife',
  define:{COURT_REVIEW:String(offline)},alias:{three:path.resolve(vendor+'three.module.min.js')},
  minify:true,target:'es2020'}).outputFiles[0].text
 const source=offline?template:socialTags(template).replace(/<!-- REVIEW -->[^]*?<!-- END REVIEW -->/,'')
 const html=source.replace('/*STYLES*/',()=>styles(offline))
  .replace('/*BUNDLE*/',()=>'/* '+licenses.replaceAll('*/','* /')+' */\n'+js)
 // Normalize trailing blanks in the embedded Three shader strings.
 return html.replace(/[ \t]+$/gm,'')
}
fs.mkdirSync(dist,{recursive:true})
fs.writeFileSync('Blacktop.html',build(true))
fs.writeFileSync(path.join(dist,'index.html'),build(false))
fs.copyFileSync('share.jpg',path.join(dist,'share.jpg'))
