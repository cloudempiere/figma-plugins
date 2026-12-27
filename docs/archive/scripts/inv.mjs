import fs from 'fs';import {execSync} from 'child_process';
const D='/private/tmp/claude-501/s/667685547078/scratchpad/';
const T='/Users/norbertbede/.claude/projects/-Users-norbertbede-github-figma-plugin/0e2290aa-8269-433a-829c-4b2d979053ac.jsonl';
let A,B;const walk=o=>{if(typeof o==='string'){if(o.startsWith('{"ms":'))try{const j=JSON.parse(o);if(j.data)A=j;if(j.pages)B=j}catch{}}else if(o&&typeof o==='object')Object.values(o).forEach(walk)};
for(const l of fs.readFileSync(T,'utf8').split('\n'))if(l.includes('\\"ms\\":'))try{walk(JSON.parse(l))}catch{}
const fig=[];for(const p of A.data){if(/MDB/.test(p.page))continue;for(const[g,s]of Object.entries(p.groups))for(const x of s.split(' | ')){const m=x.match(/^(.*?)(?: \[(\d+)\])?( x\d+)?$/);fig.push([p.page.replace('❖ ','')+' / '+g,m[1].trim(),+(m[2]||1)])}}
for(const p of B.pages)for(const c of p.localComponents||[])fig.push([p.page.replace('↳','').trim(),c,1]);
process.chdir('/Users/norbertbede/github/clde-nx-monorepo');
const fs1=execSync("git ls-files apps libs",{maxBuffer:1e9}).toString().split('\n').filter(f=>/\.(html|ts)$/.test(f)&&!/\.spec\.ts$|__goldens__|e2e/.test(f)&&fs.existsSync(f));
let all='';const nx=[];for(const f of fs1){const s=fs.readFileSync(f,'utf8');all+=s+'\n';if(f.endsWith('.ts')&&/^libs\/(ecommerce|shared)\//.test(f))for(const m of s.matchAll(/@Component\(\{[\s\S]*?selector:\s*['"`]([^'"`]+)/g))nx.push([m[1].split(',')[0].trim(),f])}
const N=nx.map(([s,f])=>{const cls=(fs.readFileSync(f,'utf8').match(/export (?:abstract )?class (\w+)/)||[])[1];const t=s.replace(/[\[\]]/g,'');const tag=[...all.matchAll(new RegExp('<'+t+'(?![\\w-])','g'))].length;const cl=cls?[...all.matchAll(new RegExp('\\b'+cls+'\\b','g'))].length-1:0;return[s,f.split('/').slice(1,4).join('/'),tag,cl]});
fs.writeFileSync(D+'fig.json',JSON.stringify(fig));fs.writeFileSync(D+'nx.json',JSON.stringify(N));
console.log('FIG',fig.length,'NX',N.length);let last='';for(const n of N.sort((a,b)=>a[1].localeCompare(b[1])||a[0].localeCompare(b[0]))){if(n[1]!==last)console.log('\n# '+(last=n[1]));process.stdout.write(`${n[0]}:${n[2]}/${n[3]} `)}
