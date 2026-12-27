// Runs the plugin against a made-up Figma file. Any attempt to change a layer throws an error.
const assert=require('assert');
const fs=require('fs');const mixed=Symbol('mixed');const nodes=new Map();let id=0;
const RGB=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const sol=(h,v,o=1)=>({type:'SOLID',color:RGB(h),opacity:o,visible:true,boundVariables:v?{color:{id:v}}:{}});
let spin=0,ai=false;const byAI=f=>{ai=true;f();ai=false};const guard=o=>new Proxy(o,{get(t,k){if(k==='boundVariables'&&spin){const e=process.hrtime.bigint()+BigInt(spin);while(process.hrtime.bigint()<e);}return t[k]},set(t,k,v){if(!ai&&!['selection','parent'].includes(k))throw new Error('WRITE '+String(k));t[k]=v;return true}});
function N(type,name,p={},kids){const o={id:'1:'+(++id),type,name,visible:true,opacity:1,fills:[],strokes:[],absoluteBoundingBox:{x:0,y:0,width:100,height:50},...p};
 if(kids||['FRAME','COMPONENT','COMPONENT_SET','PAGE','GROUP'].includes(type)){o.children=kids||[];if(type!='PAGE'&&type!='GROUP'&&!o.layoutMode)o.layoutMode='NONE'}
 const g=guard(o);(o.children||[]).forEach(k=>k.parent=g);if(type=='PAGE'){o.loadAsync=async()=>{};o.selection=[];o.findAllWithCriteria=({types})=>{const r=[];(function w(n){(n.children||[]).forEach(c=>{if(types.includes(c.type))r.push(c);w(c)})})(g);return r}}
 o.exportAsync=async()=>new Uint8Array([1,2,3]);nodes.set(o.id,g);return g}
const T=(name,h,p={})=>N('TEXT',name,{characters:'abc',fontSize:14,fontName:{family:'Poppins',style:'Regular'},textStyleId:'',fills:[sol(h)],...p});
const I=(name,m)=>N('INSTANCE',name,{getMainComponentAsync:async()=>m});
const n1=N('COMPONENT','Navbar / 1'),n2=N('COMPONENT','Navbar / 2'),old=N('COMPONENT','Navbar/Old'),solo=N('COMPONENT','Lonely'),btn=N('COMPONENT_SET','Button',{},Array.from({length:35},(_,i)=>N('COMPONENT','v'+i)));
const lib=N('PAGE','❖ Library',{},[n1,n2,solo,btn]);
const uses=N('PAGE','Uses',{},[N('FRAME','u',{layoutMode:'VERTICAL'},[N('FRAME','p',{fills:[sol('#5260FF','v1')]}),N('FRAME','p',{fills:[sol('#5260FF','v1')]}),N('FRAME','q',{fills:[sol('#5260FF','v4')]}),T('w','#FFFFFF',{fills:[sol('#FFFFFF','w2')],textStyleId:'S1'}),T('m','#757575',{fills:[sol('#757575','v3')],textStyleId:'S1'}),I('n',n2),I('n',n2),T('odd','#000000',{fontSize:14.4}),T('huge','#000000',{fontSize:61})])]);
const kit=N('PAGE','❖ MDB kit',{},[N('COMPONENT','Kit thing')]);
const cart=N('PAGE','↳ Cart',{},[N('FRAME','Cart',{layoutMode:'VERTICAL',fills:[sol('#FFFFFF','v2')],paddingTop:13,itemSpacing:16},[
 T('tiny','#4F4F4F',{fontSize:10,textStyleId:'S1'}),T('odd','#4F4F4F',{fontSize:14.4}),T('huge','#4F4F4F',{fontSize:61}),I('gone',N('COMPONENT','Zebra')),T('pale','#9F9F9F'),T('ok','#4F4F4F',{textStyleId:'S1'}),T('big pale','#8A8A8A',{fontSize:24,textStyleId:'S1'}),T('Button disabled','#CCCCCC',{textStyleId:'S1'}),
 N('FRAME','Button',{fills:[sol('#5260FF')],detachedInfo:{type:'local',componentId:btn.children[0].id}},[T('white','#FFFFFF',{textStyleId:'S1'})]),
 N('RECTANGLE','almost',{fills:[sol('#5361FF')]}),N('FRAME','Logo Visa',{},[N('VECTOR','x',{fills:[sol('#123456')]}),N('RECTANGLE','y',{fills:[sol('#123456')]})]),
 N('FRAME','photo card',{fills:[{type:'IMAGE',visible:true,opacity:1}]},[T('on photo','#EEEEEE',{textStyleId:'S1'})]),
 N('FRAME','hid',{visible:false}),N('FRAME','prop hid',{visible:false,componentPropertyReferences:{visible:'x#1'}}),
 N('RECTANGLE','ghosted',{boundVariables:{opacity:{id:'gone'}}}),I('nav a',old),I('nav b',old),I('nav c',n1),I('btn',btn.children[3])])]);
const V=(i,name,h)=>({id:i,name,resolvedType:'COLOR',variableCollectionId:'c',scopes:[],valuesByMode:{m:typeof h=='string'?{...RGB(h),a:1}:h}});
const vars=[V('v1','Primary/500','#5260FF'),V('v2','surface/0','#FFFFFF'),V('v3','text/muted','#757575'),V('v4','cta','#5260FF'),V('w1','other/Timepicker-disabled','#FFFFFF'),V('w2','text/inverse','#FFFFFF'),V('v6','text/dark','#4F4F4F'),V('v5','btn',{type:'VARIABLE_ALIAS',id:'v1'}),{id:'s1',name:'Spacing/md',resolvedType:'FLOAT',variableCollectionId:'c',scopes:[],valuesByMode:{m:12}}];
const big=N('PAGE','Big',{},[N('FRAME','root',{},Array.from({length:60000},(_,i)=>N('FRAME','f'+i,{visible:i%50!==0},[N('RECTANGLE','r',{fills:[sol('#5260FF')]})])))]);
const wipC=N('COMPONENT','Qty button'),oldC=N('COMPONENT','Stepper'),bare=N('COMPONENT','Plain');
const shelf=N('PAGE','Shelf',{},[N('SECTION','🟡 WIP · Qty button',{},[wipC]),N('SECTION','⚫ OLD · Stepper',{},[N('FRAME','wrap',{},[oldC])]),bare]);
const life=N('PAGE','Life',{},[
 N('SECTION','Cart flow',{},[N('FRAME','🟢 READY · Cart',{},[I('q',wipC),I('q2',wipC),I('p',bare)]),N('FRAME','🟢 Empty cart',{},[I('s',oldC)]),N('FRAME','WIP - Pay',{},[I('q',wipC)]),N('FRAME','⚪ IDEA · New cart',{},[N('RECTANGLE','r',{fills:[sol('#5260FF')]})])]),
 N('SECTION','🟢 READY · Orders',{},[N('FRAME','List'),N('FRAME','🟣 REVIEW · Detail')]),N('FRAME','Old promo'),N('FRAME','🟢 WIP · Mixed up')]);
const qtyV=(name,h)=>N('COMPONENT',name,{layoutMode:'HORIZONTAL',fills:[sol('#FFFFFF','v2')]},[N('VECTOR','Minus',{fills:[sol(h)],absoluteBoundingBox:{x:0,y:0,width:10,height:10}}),T('10','#4F4F4F',{absoluteBoundingBox:{x:20,y:0,width:20,height:10},textStyleId:'S1',fills:[sol('#4F4F4F','v6')]})]);
const qty=N('COMPONENT_SET','Qty button',{componentPropertyDefinitions:{State:{type:'VARIANT',variantOptions:['Default','Hover']},'Property 1':{type:'VARIANT',variantOptions:['Variant2']},'Show label#1:2':{type:'BOOLEAN'}}},[qtyV('State=Default','#B2BCC7'),qtyV('State=Hover','#4F4F4F')]);
const far=N('COMPONENT','Lonely',{remote:true}),parts=N('PAGE','Parts',{},[qty,N('FRAME','Copies',{layoutMode:'VERTICAL'},[I('my qty',qty.children[0]),I('far one',far)]),N('FRAME','plain')]);
const mem={},sent=[];let cur=cart;
const figma={mixed,root:{name:'Demo',type:'DOCUMENT',children:[lib,uses,kit,cart,big,shelf,life,parts]},get currentPage(){return cur},setCurrentPageAsync:async p=>{cur=p},viewport:{scrollAndZoomIntoView(){}},loadAllPagesAsync:async()=>{},getNodeByIdAsync:async i=>nodes.get(i)||null,
 variables:{getLocalVariablesAsync:async()=>vars,getLocalVariableCollectionsAsync:async()=>[{id:'c',name:'C',defaultModeId:'m',modes:[{modeId:'m',name:'M'}]}],getVariableByIdAsync:async i=>vars.find(v=>v.id==i)||null},
 getStyleByIdAsync:async i=>i=='S1'?{name:'Paragraph/sm'}:null,
 getLocalPaintStylesAsync:async()=>[],getLocalTextStylesAsync:async()=>[{id:'S1',name:'Paragraph/sm',fontName:{family:'Poppins',style:'Regular'},fontSize:14,lineHeight:{unit:'AUTO'},letterSpacing:{}}],
 clientStorage:{getAsync:async k=>mem[k],setAsync:async(k,v)=>{mem[k]=v}},showUI(h,o){},ui:{postMessage:m=>sent.push(m.rulesFile||m.decisions?structuredClone(m):m)}};
new Function('figma','__html__',fs.readFileSync(require('path').join(__dirname,'../plugin/code.js'),'utf8'))(figma,'');

const part0=(a,b)=>{const ui=fs.readFileSync(require('path').join(__dirname,'../plugin/ui.html'),'utf8');return ui.slice(ui.indexOf(a),ui.indexOf(b,ui.indexOf(a)))};
(async()=>{
 const go=async m=>{sent.length=0;await figma.ui.onmessage(m);const e=sent.find(x=>x.error);if(e)throw new Error(e.error);return sent.slice()};
 const check=async scope=>(await go({type:'check',scope,skip:scope==='library'?[kit.id]:undefined})).find(x=>x.result).result;
 const find=(r,key)=>r.findings.find(f=>f.key.startsWith(key));
 const ok=(name,f)=>{f();console.log('ok  '+name)};
 // The examples both plugins agreed on.
 const src=fs.readFileSync(require('path').join(__dirname,'../plugin/code.js'),'utf8'),agreed=JSON.parse(fs.readFileSync(require('path').join(__dirname,'../../../data/contract/rules.json'),'utf8'));
 const S0=new Function(src.slice(src.indexOf('const CIRCLES ='),src.indexOf('function statuses('))+'return {retired,SAYS_OLD,seen,colorDistance,NOTICEABLE,isCodeName}')();
 for(const e of agreed.old)ok('shared rule, old: '+e.name+' on '+(e.section||e.page),()=>{const page={name:e.page,type:'PAGE',parent:{name:'Archive of files',type:'DOCUMENT'}},n={name:e.name,type:'COMPONENT',parent:e.section?{name:e.section,type:'SECTION',parent:page}:page};assert.equal(S0.retired(n),e.old);if(!e.old)assert.equal(S0.SAYS_OLD.test(e.name),!!e.hint)});
 for(const e of agreed.sameColor)ok('shared rule, almost the same: '+e.a+' '+e.b,()=>assert.equal(S0.colorDistance(RGB(e.a),RGB(e.b))<=S0.NOTICEABLE,e.close));
 for(const e of agreed.codeName)ok('shared rule, name for code: '+e.name,()=>assert.equal(S0.isCodeName(e.name),e.ok));
 for(const e of agreed.seenPaint)ok('shared rule, visible: '+JSON.stringify(e.paint),()=>assert.equal(S0.seen(e.paint),e.seen));
 await go({type:'ready'});
 let r=await check(cart.id);const pages=[r];
 ok('suggests the variable used most for this kind of layer',()=>assert.match(find(r,'color:#5260FF:surface').action,/Primary\/500/));
 ok('hard-to-read text gets the closest readable colour, once',()=>{assert.match(find(r,'contrast:#9F9F9F').action,/text\/muted/);assert(!r.findings.some(f=>f.key.startsWith('color:')&&f.items.some(i=>i.name==='pale')))});
 ok('deleted component: most used replacement',()=>assert.match(find(r,'deleted:Navbar').action,/Navbar \/ 2/));
 ok('no replacement becomes a question',()=>assert(find(r,'deleted:none').ask));
 ok('finds text smaller than 12 px',()=>assert.deepEqual(find(r,'text:small').items.map(i=>i.name),['tiny']));
 ok('logos are left alone',()=>assert(!JSON.stringify(r).includes('#123456')));
 const D=(await go({type:'decide',scope:cart.id})).find(x=>x.decisions).decisions,d=k=>D.items.find(x=>x.key===k);
 ok('decisions: clear suggestion',()=>assert(d('color:#5260FF:surface').sure));
 const {apart,sortRules}=new Function(part0('const about=d=>','function decide(')+'return {apart,sortRules}')();
 ok('rules: a see-through black is not close to white',()=>{assert(apart('#FFFFFF','#000000/3%')>.9);assert(apart('#5260FF','#5361FF')<.05)});
 const S=sortRules(D.items.filter(x=>x.kind==='color'));
 ok('rules: every colour is in exactly one group, and hard-to-read ones need a look',()=>{assert.equal(S.same.length+S.look.length+S.done.length,D.items.filter(x=>x.kind==='color').length);assert(S.same.some(x=>x.h==='#5260FF'));assert(S.look.some(x=>x.low)&&!S.same.some(x=>x.low))});
 ok('rules: a rule that looks very different comes back',()=>{const x={kind:'color',h:'#FFFFFF',options:[],rule:{id:'b',name:'black 3%',h:'#000000/3%'}},y={...x,rule:{id:'w',name:'white',h:'#FFFFFF'}},n={...x,rule:null},z=sortRules([n,x,y]);assert.deepEqual([z.look,z.done],[[x,n],[y]])});
 ok('decisions: poor match is not suggested',()=>assert(!d('text:Poppins Regular:61').sure));
 await go({type:'rule',rules:{'color:#5260FF:surface':{id:'v4',name:'cta'}}});
 r=await check(cart.id);ok('fixes follow the rule',()=>assert.match(find(r,'color:#5260FF:surface').action,/cta/));
 r=await check(uses.id);pages.push(r);ok('lists layers that break the rule',()=>assert.equal(find(r,'color:rule:').items.length,2));
 const file=(await go({type:'rules-out'}))[0].rulesFile;
 ok('rules file has the rule',()=>assert.equal(file.rules['color:#5260FF:surface'].name,'cta'));
 const bad=(await go({type:'rules-in',rules:{'color:bad':{id:1}}}))[0];ok('broken rules file is refused',()=>assert.equal(bad.loaded,0));
 await go({type:'rule',rules:{'color:#5260FF:surface':null}});
 r=await check('library');ok('library check groups navbars and leaves out the kit',()=>{assert(find(r,'family:navbar'));assert(!JSON.stringify(r).includes('Kit thing'))});
 const p=(await go({type:'check',scope:big.id})).filter(x=>x.progress).map(x=>x.progress).filter(x=>x.total);ok('progress never passes 100%',()=>assert(p.every(x=>x.done<=x.total)));
 spin=25000;sent.length=0;const run=figma.ui.onmessage({type:'check',scope:big.id});setTimeout(()=>figma.ui.onmessage({type:'stop'}),900);await run;spin=0;
 ok('Stop ends a check without a result',()=>{assert(sent.some(x=>x.stopped));assert(!sent.some(x=>x.result))});
 const rep=(await go({type:'report'})).find(x=>x.report).report,v=+fs.readFileSync(require('path').join(__dirname,'../plugin/code.js'),'utf8').match(/const VERSION = (\d+)/)[1];
 ok('version matches the changelog',()=>{assert.equal(rep.pluginVersion,v);assert(fs.readFileSync(require('path').join(__dirname,'../CHANGELOG.md'),'utf8').match(/^## Version (\d+)/m)[1]==v)});
 const ui=fs.readFileSync(require('path').join(__dirname,'../plugin/ui.html'),'utf8'),part=(a,b)=>ui.slice(ui.indexOf(a),ui.indexOf(b,ui.indexOf(a)));
 const HELP=new Function(part('const HELP=','const SAFE=')+'return HELP')(),STEPS=new Function(part('const STEPS=','\n')+';return STEPS')();
 const AREAS=new Function(part('const AREAS=','const UNDECIDED=')+'return AREAS')(),qs=AREAS.flatMap(a=>a.ask||[]);
 ok('checklist: every question can be saved',()=>{assert.equal(AREAS.length,7);assert.equal(new Set(qs.map(q=>q[0])).size,qs.length);assert(qs.every(q=>/^[a-z-]{1,40}$/.test(q[0])&&q[1].endsWith('?')&&q[2]))});
 ok('checklist: every page finding belongs to an area',()=>{const keys=AREAS.flatMap(a=>a.keys||[]);for(const x of pages)for(const f of x.findings)assert(keys.includes(f.key.split(':')[0]),f.key)});
 await go({type:'ticks',scope:cart.id,ticks:{empty:'yes'}});await go({type:'rule',rules:{'check:empty':{id:'empty',name:'Is there?'}}});
 const state=async id=>(await go({type:'page',scope:id})).find(x=>x.pageState).pageState,a=await state(cart.id),b=await state(uses.id);
 ok('checklist: answers are kept per page, team rules for the file',()=>{assert.equal(a.ticks.empty,'yes');assert.deepEqual(b.ticks,{});assert.deepEqual([a.team,b.team],[['empty'],['empty']])});
 const shared=(await go({type:'rules-out'}))[0].rulesFile;await go({type:'rule',rules:{'check:empty':null}});const gone=await state(cart.id);await go({type:'rules-in',rules:shared.rules});const back=await state(cart.id);
 ok('checklist: team rules can be removed and shared',()=>{assert.deepEqual(gone.team,[]);assert.deepEqual(back.team,['empty'])});
 const fixGroups=new Function(part('function fixGroups','let aiOff=')+'return fixGroups')(),none=()=>[];
 await go({type:'rule',rules:{'color:#5260FF:surface':null}});const before=await check(cart.id);
 ok('AI fix list: empty without a team rule',()=>assert.equal(fixGroups(before.findings,f=>f.items).length,0));
 await go({type:'rule',rules:{'color:#5260FF:surface':{id:'v4',name:'cta'},'text:Poppins Regular:14.4':{id:'S1',name:'Paragraph/sm'}}});
 const l1=fixGroups((await check(cart.id)).findings,f=>f.items),l2=fixGroups((await check(uses.id)).findings,f=>f.items);
 ok('AI fix list: exact colour change',()=>{const x=l1.find(g=>g.kind==='color');assert.deepEqual([x.property,x.from,x.uses,x.to.id,x.looksDifferent],['fills','#5260FF',null,'v4',false]);assert.deepEqual(x.layers.map(y=>[nodes.get(y.id).name,y.paint]),[['Button',0]])});
 ok('AI fix list: exact text change',()=>{const x=l1.find(g=>g.kind==='text');assert.deepEqual([x.from,x.to.id,x.to.value,x.looksDifferent],['Poppins Regular, 14.4 px','S1','Poppins Regular, 14 px',true])});
 ok('AI fix list: replaces a variable that breaks the rule',()=>{const x=l2.find(g=>g.uses==='Primary/500');assert.equal(x.to.id,'v4');assert.equal(x.layers.length,2)});
 await go({type:'rule',rules:{'color:#9F9F9F:text':{id:'v3',name:'text/muted'}}});
 const l3=fixGroups((await check(cart.id)).findings,f=>f.items).filter(g=>g.from==='#9F9F9F');
 ok('AI fix list: hard-to-read text with a rule, once',()=>{assert.equal(l3.length,1);assert.deepEqual([l3[0].to.id,l3[0].layers.length,l3[0].layers[0].paint,l3[0].looksDifferent],['v3',1,0,true])});
 await go({type:'rule',rules:{'color:#9F9F9F:text':{id:'w2',name:'text/inverse'}}});const l4=fixGroups((await check(cart.id)).findings,f=>f.items);
 ok('AI fix list: a rule that stays hard to read is left for people',()=>assert(!l4.some(g=>g.from==='#9F9F9F')));
 await go({type:'rule',rules:{'color:#9F9F9F:text':null}});
 const onPage=new Function(part('function onPage','function setRules').replace(/const about=.*/,'')+'return onPage')();
 ok('plain words for how layers look now',()=>{assert.equal(onPage('text',1,0,1),'1 layer, which already has a text style');assert.equal(onPage('color',5,3,2),'5 layers. 3 are set by hand, without a variable, and 2 use 2 different variables');assert.equal(onPage('color',4,3,1),'4 layers. 3 are set by hand, without a variable, and 1 already uses a variable')});
 const fixes=structuredClone(l1).map(({key,...x})=>x),saved=(await go({type:'before',scope:cart.id,fixes})).find(x=>x.before).before,compare=async()=>(await go({type:'compare',scope:cart.id})).find(x=>x.compared).compared;
 ok('before: page and pictures are remembered',()=>{assert.equal(saved.page,cart.id);assert(saved.pictures>0)});
 let c=await compare();ok('compare: nothing done yet, nothing else changed',()=>assert.deepEqual([c.done,c.open.length,c.other.length,c.moved.length,c.shared.length],[0,c.all,0,0,0]));
 byAI(()=>fixes.forEach(g=>g.layers.forEach(l=>{const n=nodes.get(l.id);if(g.kind=='text'){n.textStyleId='S1';n.fontSize=14}else n.fills=[sol('#5260FF','v4')]})));
 c=await compare();ok('compare: all done, and only what was on the list',()=>assert.deepEqual([c.done,c.open.length,c.other.length,c.moved.length,c.shared.length],[c.all,0,0,0,0]));
 const layer=t=>[...nodes.values()].find(n=>n.name==t&&n.parent&&(function up(x){return x?x===cart||up(x.parent):false})(n)),pale=layer('pale'),okText=layer('ok'),almost=layer('almost'),fixed=nodes.get(fixes.find(g=>g.kind=='color').layers[0].id);
 byAI(()=>{pale.characters='changed';almost.fills=[sol('#FF0000')];okText.x=40;fixed.opacity=.5;vars[1].valuesByMode={m:{...RGB('#EEEEEE'),a:1}}});
 c=await compare();ok('compare: finds changes that were not on the list',()=>{assert.deepEqual(c.other.map(x=>x.name).sort(),['Button','almost','pale']);assert.deepEqual(c.moved.map(x=>x.name),['ok']);assert.deepEqual(c.shared.map(x=>x.note),['changed'])});
 const kids=cart.children[0].children;byAI(()=>{kids.splice(kids.indexOf(almost),1);fixed.fills=[sol('#5260FF','v1')]});
 c=await compare();ok('compare: finds deleted layers and undone fixes',()=>{assert(c.other.some(x=>x.name==='almost'&&x.note==='deleted'));assert.equal(c.open.length,1);assert.match(c.open[0].note,/Primary\/500/)});
 const differ=new Function(part('function differ','function saveFixes')+'return differ')();
 ok('pictures: marks real differences only',()=>assert.equal(differ([0,0,0,255,100,100,100,255],[5,5,5,255,200,100,100,255],[]),1));
 ok('AI fix list: ignored layers are left out',()=>assert.equal(fixGroups(before.findings,none).length,0));
 const L=await check(life.id),st=Object.fromEntries(L.status.units.map(u=>[u.name,u.status]));pages.push(L);
 ok('status: the nearest label counts, and ordinary names are left alone',()=>assert.deepEqual(st,{Cart:'READY','Empty cart':'READY',Pay:'WIP','New cart':'IDEA',List:'READY',Detail:'REVIEW','Old promo':null,'Mixed up':'WIP'}));
 ok('status: the least finished screen decides for a flow',()=>assert.deepEqual(L.status.flows.map(f=>[f.name,f.status,f.ready,f.total]),[['Cart flow','WIP',2,3],['Orders','REVIEW',1,2]]));
 ok('status: warns once per READY screen about an unfinished component',()=>{const w=L.findings.filter(f=>f.key.startsWith('status:')).map(f=>[f.component||'flow',f.items.map(i=>i.name).join()]);assert.deepEqual(w.sort(),[['Qty button','Cart'],['Stepper','Empty cart'],['flow','🟢 READY · Orders']])});
 ok('status: ideas are not checked',()=>assert(!L.findings.some(f=>f.key.startsWith('color:'))));
 ok('status: a page without labels works as before',()=>assert(pages[0].status.units.every(u=>!u.status)&&!pages[0].findings.some(f=>f.key.startsWith('status:'))));
 cur=parts;const one=async n=>{parts.selection.length=0;if(n)parts.selection.push(n);sent.length=0;await figma.ui.onmessage({type:'check',scope:'component'});return sent.find(x=>x.result||x.error)};
 const q=(await one(parts.children[1].children[0])).result,qk=k=>q.findings.find(f=>f.key.startsWith('c:'+k+':'));
 ok('component: a copy leads to the original, and missing states are listed',()=>{assert.equal(q.scope,'component:'+qty.id);assert.deepEqual(qk('states').items.map(i=>i.name),['Focus','Disabled','Lowest number','Highest number','Error'])});
 const hitIt=async i=>(await go({type:'show',ids:[i.go||i.id]}))[0].note;
 for(const f of q.findings)for(const i of f.items){assert(i.go||i.id,f.key+' '+i.name);assert.match(await hitIt(i),/selected/)}
 console.log('ok  component: every row leads to something in Figma');
 const hid=cart.children[0].children.find(x=>x.name==='hid');assert.match(await hitIt(hid),/hidden/);assert.match((await go({type:'show',ids:['9:99']}))[0].note,/gone/);console.log('ok  clicking: hidden and deleted layers are explained');cur=parts;
 ok('component: unclear names, colours set by hand and weak icons',()=>{assert.deepEqual([qk('props').items[0].name,qk('values').items[0].note],['Property 1','Variant2']);assert.equal(qk('colour').items.length,2);assert.match(qk('colour').items[1].note,/text\/dark|no fitting/);assert.deepEqual(qk('contrast').items.map(i=>i.name),['Minus'])});
  for(const [n,t] of [[null,/first/],[parts.children[2],/isn’t a component/],[parts.children[1].children[1],/another file/]])assert.match((await one(n)).error,t);
 console.log('ok  component: clear message when it can’t be checked');
 cur=cart;const E=await check(parts.id);pages.push(E,q);
 ok('page: lists parts from another file and a match here',()=>assert.match(find(E,'external').items[0].note,/Lonely → also in this file/));
 const howTo=new Function("const clean=x=>x;"+part('const DOTS=','const DONE=')+'return howTo')();
 ok('every page problem says where to click',()=>{let n=0;for(const x of pages)for(const f of x.findings){const s=howTo(f,2);assert(s&&s.length>1,f.key);assert(!/undefined|null/.test(s.join()),f.key+s);n++}assert(n>10)});
 ok('steps name the suggested variable and the right section',()=>{assert.match(howTo({key:'color:#5260FF:stroke:cta',to:'cta'},3).join(' '),/all 3 .*Stroke.*cta/);assert.match(howTo({key:'color:rule:#5260FF:surface:v4',to:'cta'},0).join(' '),/Fill/)});
 ok('every step has a question',()=>{const q=new Function(part('const ASKS=','\n')+';return ASKS')();assert.equal(q.length,STEPS.length);assert(q.every(x=>x.endsWith('?')))});
 ok('words: main component and instance, as in Token Bridge',()=>{const seen=JSON.stringify(pages)+part('const HELP=','const SAFE=')+part('const DOTS=','const DONE=');assert(!/\boriginal\b|\bcop(y|ies) of (a |deleted )?component|\bany copy\b|every copy\b/i.test(seen),(seen.match(/.{30}(original|every copy|any copy).{20}/i)||[])[0])});
 ok('every step has help',()=>{for(const k of [...STEPS.map((_,i)=>i+1),'library','component']){const [title,todo,faq]=HELP[k];assert(title&&todo.length&&faq.length);assert(faq.every(x=>x.length===2&&x[0].endsWith('?')&&x[1]))}});
 // Rules 1 to 5 in real checks, on pages added at the end so that the tests above keep their numbers.
 const inner=T('inner','#8B898C',{textStyleId:'S1'}),card=N('COMPONENT','Card',{layoutMode:'VERTICAL'},[inner]),dep=N('COMPONENT','Badge (deprecated)'),arch=N('COMPONENT','Chip');
 const R1=N('PAGE','Rules',{},[card,dep,N('FRAME','uses',{layoutMode:'VERTICAL'},[I('c1',card),I('c2',card),N('FRAME','ghost border',{strokes:[sol('#000000',null,0)],fills:[sol('#ABCDEF',null,0)]}),N('RECTANGLE','grey',{fills:[sol('#F5F5F5')]}),N('RECTANGLE','nearly white',{fills:[sol('#FAFAFA')]}),N('RECTANGLE','twin',{fills:[sol('#00AA88')]}),I('ext',N('COMPONENT','Chip',{remote:true}))])]),R2=N('PAGE','Archive',{},[arch]);
 vars[1].valuesByMode={m:{...RGB('#FFFFFF'),a:1}}; // a test above made it grey
 figma.root.children.push(R1,R2);vars.push(V('k1','Surface/Teal','#00AA88'),V('k2','surface/teal','#00AA88'));
 const lib2=await check('library');r=await check(R1.id);const all=JSON.stringify(r);
 ok('rule: invisible colours are not reported',()=>assert(!/ghost border|ABCDEF/.test(all)));
 ok('rule: #FAFAFA is almost white, #F5F5F5 is not',()=>{assert.deepEqual(find(r,'color:near').items.map(i=>i.name),['nearly white']);assert(find(r,'color:none').items.some(i=>i.name==='grey'))});
 ok('rule: equal variables, the name for code wins',()=>assert.equal(find(r,'color:#00AA88:surface').to,'surface/teal'));
 ok('rule: a component in the Archive is not offered as a replacement',()=>assert.match(find(r,'external').items[0].note,/not in this file/));
 ok('rule: a name that says old is a hint, with an answer',()=>{const f=find(lib2,'says-old');assert.deepEqual(f.items.map(i=>i.name),['Badge (deprecated)']);assert.match(f.action,/OLD/)});
 const D2=(await go({type:'decide',scope:R1.id})).find(x=>x.decisions).decisions;
 ok('rule: step 2 leaves out invisible colours and does not call #F5F5F5 a clear match',()=>{assert(!D2.items.some(x=>/ABCDEF|000000/.test(x.h)));const g=D2.items.find(x=>x.h==='#F5F5F5');assert(g&&!sortRules([g]).same.length)});
 await go({type:'rule',rules:{'color:#8B898C:text':{id:'v3',name:'text/muted'}}});
 const l9=fixGroups((await check(R1.id)).findings,f=>f.items).flatMap(g=>g.layers).find(l=>l.id===inner.id);
 ok('rule: the AI sees the main component and its instances, and must ask',()=>{assert.deepEqual(l9.mainComponent,{id:card.id,name:'Card',instances:2});assert.match(part('const AI_STEPS=','function fixGroups'),/only after they say yes to that component/)});
 await go({type:'rule',rules:{'color:#8B898C:text':null}});
 console.log('All tests passed');
})().catch(e=>{console.error('FAILED',e);process.exit(1)});
