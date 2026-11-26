import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'docs/BACKEND_COPY_MANIFEST.json'),'utf8'));
const changed=[],missing=[];
for(const entry of manifest.files){
  const original=path.join(manifest.source,entry.path);
  if(!fs.existsSync(original)){missing.push(entry.path);continue;}
  const hash=crypto.createHash('sha256').update(fs.readFileSync(original)).digest('hex');
  if(hash!==entry.sha256) changed.push(entry.path);
}
const workspaceLinks=[];
for(const namespace of ['@aura','@vim']){
  const dir=path.join(root,'node_modules',namespace);
  if(!fs.existsSync(dir)) continue;
  for(const name of fs.readdirSync(dir)){
    const target=fs.realpathSync(path.join(dir,name));
    workspaceLinks.push({name:`${namespace}/${name}`,target,insideCopy:target.startsWith(root+path.sep)});
  }
}
const result={status:!changed.length&&!missing.length&&workspaceLinks.every(x=>x.insideCopy)?'passed':'failed',
  originalFilesChecked:manifest.files.length,changedOriginalFiles:changed,missingOriginalFiles:missing,workspaceLinks};
fs.writeFileSync(path.join(root,'docs/COPY_VERIFICATION.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
if(result.status!=='passed') process.exitCode=1;
