import {stripTypeScriptTypes} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
mkdirSync('dist',{recursive:true});
for (const name of ['extension','deck']) {
  const source = readFileSync('src/'+name+'.ts','utf8');
  writeFileSync('dist/'+name+'.js',stripTypeScriptTypes(source));
}
