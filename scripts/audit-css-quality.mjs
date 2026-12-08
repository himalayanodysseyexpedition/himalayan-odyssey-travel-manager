import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {resolve, join} from 'node:path';
import {gzipSync, brotliCompressSync} from 'node:zlib';
const root=resolve(import.meta.dirname,'..');
const output=process.env.CSS_AUDIT_OUTPUT;
const tools=process.env.CSS_AUDIT_TOOLS;
if(!output||!tools)throw Error('Set CSS_AUDIT_OUTPUT and CSS_AUDIT_TOOLS to temporary directories outside the repository');
const out=resolve(output),toolRoot=resolve(tools);
for(const p of [out,toolRoot])if(p===root||p.startsWith(root+'/'))throw Error('Use temporary directories outside the repository');
mkdirSync(out,{recursive:true});
const require=createRequire(join(toolRoot,'package.json'));
const stylelint=(await import(require.resolve('stylelint'))).default;
const {transform}=require('lightningcss');
const {PurgeCSS}=require('purgecss');
const targets=['homepage-mobile-critical-20261203.css','homepage-mobile-clean-20261202.css','homepage-desktop-clean-20261202.css','homepage-lower-catalogue-20261203.css','homepage-lower-photography-20261203.css','hoe-editorial-guest-v1.css','hoe-homepage-design-system.css','destination-package-parity.css','live-departures.css'];
const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:16*1024*1024}).toString().split('\0').filter(Boolean);
const content=tracked.filter(p=>/\.(html|js|mjs|ts)$/.test(p)&&!p.startsWith('.')).map(p=>join(root,p));
const bytes=b=>({raw:b.length,gzip:gzipSync(b).length,brotli:brotliCompressSync(b).length});
const report={mode:'read-only audit; no production CSS written',contentFiles:content.length,files:[]};
for(const name of targets){
 const source=readFileSync(join(root,name));
 const row={file:name,original:bytes(source),important:(source.toString().match(/!important/gi)||[]).length};
 try{
  const result=await stylelint.lint({code:source.toString(),codeFilename:join(root,name),config:{rules:{'declaration-block-no-duplicate-properties':[true,{ignore:['consecutive-duplicates-with-different-values']}],'declaration-block-no-duplicate-custom-properties':true,'no-duplicate-selectors':true,'block-no-empty':true,'color-no-invalid-hex':true}},fix:false});
  const warnings=result.results.flatMap(x=>x.warnings||[]);
  row.lint={count:warnings.length,byRule:Object.fromEntries([...new Set(warnings.map(w=>w.rule))].map(rule=>[rule,warnings.filter(w=>w.rule===rule).length]))};
  writeFileSync(join(out,name+'.lint.json'),JSON.stringify(warnings,null,2));
 }catch(e){row.lintError=String(e)}
 try{
  const candidate=transform({filename:name,code:source,minify:true,errorRecovery:false});
  row.minifiedCandidate=bytes(Buffer.from(candidate.code));
  row.minifierWarnings=candidate.warnings?.length??0;
 }catch(e){row.minifierError=String(e)}
 try{
  const [candidate]=await new PurgeCSS().purge({content,css:[{raw:source.toString()}],rejected:true,keyframes:false,fontFace:false,variables:false,safelist:{greedy:[/hoe-/,/supabase/,/dialog/,/modal/,/enquiry/,/active/,/hidden/,/loading/,/error/,/selected/,/disabled/,/staff/,/admin/,/package/,/live-/]}});
  row.purgeCandidates=candidate.rejected?.length??0;
  writeFileSync(join(out,name+'.purge-candidates.json'),JSON.stringify(candidate.rejected??[],null,2));
 }catch(e){row.purgeError=String(e)}
 report.files.push(row);
 console.log(JSON.stringify(row));
}
writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2));
if(report.files.some(x=>x.lintError||x.minifierError||x.purgeError))console.warn('Some diagnostics failed; inspect summary before making CSS changes.');
