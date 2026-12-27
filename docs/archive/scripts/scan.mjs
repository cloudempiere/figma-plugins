import {execSync} from 'child_process';import fs from 'fs';
const R='/Users/norbertbede/github/clde-nx-monorepo';process.chdir(R);
const files=execSync("git ls-files apps libs",{maxBuffer:1e9}).toString().trim().split('\n').filter(f=>/\.(html|css|scss|ts)$/.test(f)&&!/\.(spec|test|stories|d)\.ts$|generated|\/dist\/|e2e|vendor|node_modules|\.min\./.test(f)&&fs.existsSync(f));
const area=f=>{const p=f.split('/');return p[0]=='apps'?'apps/'+p[1]:p[1]=='shared'?'libs/shared':'libs/'+p[1]};
const M={};const hit=(k,v,f,l)=>{(M[k]??={n:0,files:new Map,vals:new Map,areas:new Map,ex:[]});const m=M[k];m.n++;m.files.set(f,(m.files.get(f)||0)+1);m.vals.set(v,(m.vals.get(v)||0)+1);m.areas.set(area(f),(m.areas.get(area(f))||0)+1);if(m.ex.length<4000)m.ex.push(`${f}:${l}\t${v}`)};
const pal='slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const T={
rawPalette:new RegExp(`(?<![\\w-])(?:bg|text|border|ring|from|to|via|fill|stroke|divide|outline|shadow|accent|placeholder|decoration|border-[trblxy])-(?:${pal})-\\d{2,3}(?:\\/\\d+)?(?![\\w-])`,'g'),
whiteBlack:/(?<![\w-])(?:bg|text|border)-(?:white|black)(?:\/\d+)?(?![\w-])/g,
tokenColor:/(?<![\w-])(?:bg|text|border|ring|divide|fill|stroke)-(?:primary|surface|color|muted-color|highlight|emphasis)(?:-[\w]+)*(?![\w-])/g,
arbColor:/(?<![\w-])[a-z-]+-\[(?:#[0-9a-fA-F]{3,8}|rgba?\([^\]]*|hsla?\([^\]]*)\]/g,
arbVar:/(?<![\w-])[a-z-]+-(?:\[(?:color:|length:)?var\(--[^\]]+\]|\(--[^)]+\))/g,
arbSize:/(?<![\w-])-?(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy])-\[[\d.]+(?:px|rem|em)\]/g,
arbDim:/(?<![\w-])(?:w|h|min-w|max-w|min-h|max-h|size|top|left|right|bottom)-\[[\d.]+(?:px|rem|em)\]/g,
arbText:/(?<![\w-])text-\[[\d.]+(?:px|rem|em)\]/g,
arbRadius:/(?<![\w-])rounded(?:-[a-z]+)*-\[[^\]]+\]/g,
arbLeading:/(?<![\w-])(?:leading|tracking|font)-\[[^\]]+\]/g,
padding:/(?<![\w-])p[xytrblse]?-\d+(?:\.\d+)?(?![\w-])/g,
gap:/(?<![\w-])gap(?:-[xy])?-\d+(?:\.\d+)?(?![\w-])/g,
fsize:/(?<![\w-])text-(?:xs|sm|base|lg|[2-9]?xl)(?![\w-])/g,
weight:/(?<![\w-])font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black)(?![\w-])/g,
radius:/(?<![\w-])rounded(?:-(?:[trbl]{1,2}))?(?:-(?:none|xs|sm|md|lg|[2-4]?xl|full|border))?(?![\w-])/g,
shadow:/(?<![\w-])shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl|none|inner))?(?![\w-])/g,
gradient:/(?<![\w-])bg-(?:gradient-to|linear-to)-[a-z]+/g,
important:/(?<![\w-])(?:![a-z][\w-]*-[\w./\[\]-]+|[a-z][\w-]*-[\w./-]+!)(?![\w=])/g,
bootstrap:/(?<![\w-])(?:col-(?:xs|sm|md|lg|xl|xxl)-\d+|btn(?:-[a-z-]+)?|d-(?:flex|none|block|inline|grid)(?:-[a-z]+)*|d-(?:sm|md|lg|xl)-[a-z-]+|justify-content-[a-z-]+|align-items-[a-z-]+|(?:fw|fs)-[\w]+|text-(?:muted|dark|light|secondary|danger|success|warning|info)|bg-(?:light|dark|danger|success|warning|info|secondary)|card-(?:body|title|text|header|footer)|form-(?:control|outline|select|label|group)|badge-[a-z]+|list-group(?:-item)?|(?:m|p)[se]-(?:auto|\d)-?(?=NEVER)|w-100|h-100|rounded-(?:pill|circle)|shadow-\d|img-fluid|modal-[a-z]+|navbar-[a-z]+|float-(?:end|start)|text-(?:end|start)-x)(?![\w-])/g,
hoverEffects:/hover:(?:-translate-[\w-]+|scale-[\w-]+|shadow-[\w-]+)/g};
const strip=s=>s.replace(/<!--[\s\S]*?-->/g,m=>m.replace(/[^\n]/g,' '));const stripC=s=>s.replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' '));
const lineAt=(s,i)=>s.slice(0,i).split('\n').length;
function classes(s,f,ts,off){ // attributes and TS strings
 const re=ts?/(["'`])((?:(?!\1)[^\\\n]|\\.)*)\1/g:/(?:\bclass|styleClass|\w*[cC]lass)\]?\s*=\s*(?:"([^"]*)"|'([^']*)')|\[class\.([^\]]+)\]|"(\{[^"]*\})"/g;
 for(const m of s.matchAll(re)){const c=ts?m[2]:(m[1]??m[2]??m[3]??m[4]);if(!c)continue;if(ts&&/^[@.\/]|^https?:/.test(c))continue;const l=off+lineAt(s,m.index)-1;
  for(const k in T){if(ts&&['bootstrap','shadow','radius'].includes(k)&&!/\s/.test(c))continue;for(const x of c.matchAll(T[k]))hit(k,x[0],f,l)}
  if(!ts){const t=c.trim().split(/\s+/);if(t.length>=12)hit('longClass',t.slice().sort().join(' '),f,l)}
 }}
function html(s,f,off=1){s=strip(s);classes(s,f,false,off);
 for(const m of s.matchAll(/\sstyle="([^"]*)"/g))hit('inlineStyle',m[1].replace(/\s+/g,' ').slice(0,90),f,off+lineAt(s,m.index)-1);
 for(const m of s.matchAll(/\[style\.([\w-]+)[^\]]*\]="'?([^"]*)"/g))hit(/#[0-9a-f]{3,8}|^\d+px/i.test(m[2])?'boundStyleLiteral':'boundStyle',m[1],f,off+lineAt(s,m.index)-1);
 for(const m of s.matchAll(/<button\b(?![^>]*\bpButton\b)[^>]*>/g))hit('rawButton',/class="/.test(m[0])?'styled':'plain',f,off+lineAt(s,m.index)-1);
 for(const m of s.matchAll(/<p-button\b|\bpButton\b/g))hit('primeButton',m[0],f,off+lineAt(s,m.index)-1);
 for(const m of s.matchAll(/<(input|select|textarea|table)\b([^>]*)>/g)){if(/type="(hidden|file)"/.test(m[2]))continue;hit(/\bp[A-Z]\w+/.test(m[2])?'primeField':'rawField',m[1],f,off+lineAt(s,m.index)-1)}
 for(const m of s.matchAll(/<(mdb-[\w-]+)|\b(mdb[A-Z]\w+)/g))hit('mdb',m[1]||m[2],f,off+lineAt(s,m.index)-1);
 for(const m of s.matchAll(/<(p-[\w-]+)/g))hit('primeTags',m[1],f,off+lineAt(s,m.index)-1);
 for(const m of s.matchAll(/<(ion-[\w-]+)/g))hit('ionTags',m[1],f,off+lineAt(s,m.index)-1);
 for(const m of s.matchAll(/\b(fa[srlbd]? fa-[\w-]+|pi pi-[\w-]+|mdi mdi-[\w-]+)|<(sl-(?:ui-)?lucide-icon|lucide-[\w-]+|ion-icon|i-lucide)/g))hit('icons',(m[1]?.split(' ')[0]||m[2]),f,off+lineAt(s,m.index)-1)}
function css(s,f,off=1){s=stripC(s).replace(/(^|[^:])\/\/.*$/gm,'$1');const L=s.split('\n');L.forEach((x,i)=>{const l=off+i;
 for(const m of x.matchAll(/#[0-9a-fA-F]{3,8}\b/g)){if(/^\s*[.#&:\w].*\{\s*$/.test(x)&&!x.includes(':'))continue;hit(/^\s*(--|\$)/.test(x)?'cssHexInVar':'cssHex',m[0].toLowerCase(),f,l)}
 for(const m of x.matchAll(/\b(?:rgba?|hsla?)\([\d.][^)]*\)/g))hit('cssRgb',m[0].replace(/\s/g,''),f,l);
 for(const m of x.matchAll(/!important/g))hit('cssImportant','!important',f,l);
 for(const m of x.matchAll(/::ng-deep/g))hit('ngDeep','::ng-deep',f,l);
 for(const m of x.matchAll(/@apply/g))hit('apply','@apply',f,l);
 for(const m of x.matchAll(/\.p-[a-z][\w-]*/g))hit('primeOverride',m[0],f,l);
 let m;if(m=x.match(/(?:^|[;{\s])font-size:\s*([^;}]+)/))hit(/var\(|inherit|\$/.test(m[1])?'cssFontVar':'cssFont',m[1].trim(),f,l);
 if(m=x.match(/(?:^|[;{\s])font-weight:\s*([^;}]+)/))hit('cssWeight',m[1].trim(),f,l);
 if(m=x.match(/(?:^|[;{\s])(?:padding|margin|gap)(?:-\w+)*:\s*([^;}]+)/))for(const v of m[1].matchAll(/\b[\d.]+(?:px|rem|em)\b/g))hit('cssSpace',v[0],f,l);
 if(m=x.match(/border-radius:\s*([^;}]+)/))hit('cssRadius',m[1].trim(),f,l);
 if(m=x.match(/box-shadow:\s*([^;}]+)/))hit('cssShadow',m[1].trim(),f,l);
 for(const v of x.matchAll(/var\((--[\w-]+)/g))hit('cssVarUse',v[1],f,l)})}
for(const f of files){const s=fs.readFileSync(f,'utf8');if(f.endsWith('.html'))html(s,f);else if(/css$/.test(f))css(s,f);else{let t=s;
 for(const m of s.matchAll(/\btemplate:\s*`((?:[^`\\]|\\.)*)`/g)){html(m[1],f,lineAt(s,m.index));t=t.replace(m[0],m[0].replace(/[^\n]/g,' '))}
 for(const m of s.matchAll(/\bstyles:\s*\[?\s*`((?:[^`\\]|\\.)*)`/g)){css(m[1],f,lineAt(s,m.index));t=t.replace(m[0],m[0].replace(/[^\n]/g,' '))}
 if(/@Component|class/i.test(s)&&!/ui\/theme\/src/.test(f)){t=stripC(t).replace(/^\s*\/\/.*$/gm,'');classes(t,f,true,1);for(const m of t.matchAll(/['"`](#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})['"`]/g))hit('tsHex',m[1].toLowerCase(),f,lineAt(t,m.index))}}}
const top=(m,n)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([a,b])=>`${a}=${b}`).join('  ');
console.log('files',files.length);
for(const k of Object.keys(M).sort()){const m=M[k];console.log(`\n## ${k}: ${m.n} in ${m.files.size} files, ${m.vals.size} distinct\n vals: ${k=='longClass'?'dup sets(>=3): '+[...m.vals].filter(x=>x[1]>=3).length:top(m.vals,28)}\n areas: ${top(m.areas,14)}\n files: ${top(m.files,5)}`)}
fs.writeFileSync(process.argv[2],JSON.stringify(Object.fromEntries(Object.entries(M).map(([k,m])=>[k,{n:m.n,files:[...m.files],vals:[...m.vals],areas:[...m.areas],ex:m.ex}]))));
