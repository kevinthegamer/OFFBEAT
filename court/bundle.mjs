// Run from court/ after generating the temporary JS bundle as shown in README.
import {readFileSync as read,writeFileSync} from 'node:fs';
const file = name=>read(name,'utf8');
const css=file('style.css').replace(/url\((vendor\/[^)]+\.woff2)\)/g,(_,path)=>'url(data:font/woff2;base64,'+read(path).toString('base64')+')');
const notices=['three','anton','barlow','barlow-condensed'].map(n=>file('vendor/'+n+'-LICENSE')).join('\n');
const js=file(process.argv[2]).replace(/<\/script/gi,'<\\/script');
const page=file('index.html').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+css+'</style>').replace(/<script type="importmap".*?<\/script>/,'').replace(/<script type="module".*?<\/script>/,()=>'<script>'+js+'</script>');
writeFileSync(process.argv[3],page+'\n<!--\n'+notices+'\n-->\n');
