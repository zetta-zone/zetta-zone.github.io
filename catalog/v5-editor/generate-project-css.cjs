/* Run from any directory. No browser Save can execute this or publish files. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {generate}=require('./project-css.js');
const input=process.argv[2];
let workspace;
if(input){workspace=JSON.parse(fs.readFileSync(path.resolve(input),'utf8'));if(workspace.schema!=='zetta-zone/editor-workspace'||workspace.version!==5)throw Error('Expected full V5 workspace export');}
else{const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'published-workspace.js'),'utf8'),ctx);workspace={configs:ctx.window.V5PublishedWorkspace.configs};}
const files=generate(workspace),out=path.join(__dirname,'project-styles');
if(process.argv.includes('--publish-workspace')){
 if(!input)throw Error('Provide the reviewed full workspace export');
 const file=path.join(__dirname,'published-workspace.js'),source=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
 const start=source.indexOf('const published=')+'const published='.length,end=source.indexOf(';\nconst clone=',start);
 if(start<16||end<start)throw Error('Unrecognized published workspace format');
 const previous=JSON.parse(source.slice(start,end));
 const next={...previous,...workspace};
 // Preserve the shared card template when older exports omit it.
 fs.writeFileSync(file,source.slice(0,start)+JSON.stringify(next,null,2)+source.slice(end));
}
fs.mkdirSync(out,{recursive:true});
// Compute/validate every file before writing. Never prune unrelated project files.
for(const [id,css]of Object.entries(files))fs.writeFileSync(path.join(out,id+'.css'),css);
console.log('Generated '+Object.keys(files).length+' project CSS files from '+Object.keys(workspace.configs).length+' configurations. JSON was not modified.');
