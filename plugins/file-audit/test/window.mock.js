// A made-up Figma file for the browser, see window.js. Everything in it is invented.
// Any attempt of the plugin to change a layer throws an error.
// In the console: nodesByName('Banner'), and byAI(()=>{...}) to change a layer the way an AI would.
window.photo=async n=>{const c=document.createElement('canvas');c.width=600;c.height=320;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,600,320);x.fillStyle='#4F4F4F';x.font='30px sans-serif';x.fillText('Your cart',30,50);x.font='18px sans-serif';x.fillText('Product name          2 pcs',30,110);x.fillText(window.aiDone?'Total 24.90 EUR':'Total  24.90 EUR',30,160);x.fillStyle='#5260FF';x.fillRect(30,220,220,56);x.fillStyle='#fff';x.fillText('Pay now',100,254);return new Uint8Array(await (await new Promise(r=>c.toBlob(r,'image/jpeg',.9))).arrayBuffer())};

const mixed=Symbol('mixed');const nodes=new Map();let id=0;
const RGB=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const sol=(h,v,o=1)=>({type:'SOLID',color:RGB(h),opacity:o,visible:true,boundVariables:v?{color:{id:v}}:{}});
let ai=false;const byAI=f=>{ai=true;f();ai=false};const guard=o=>new Proxy(o,{get(t,k){return t[k]},set(t,k,v){if(!ai&&!['selection','parent'].includes(k))throw new Error('WRITE '+String(k));t[k]=v;return true}});
function N(type,name,p={},kids){const o={id:'1:'+(++id),type,name,visible:true,opacity:1,fills:[],strokes:[],absoluteBoundingBox:{x:0,y:0,width:100,height:50},...p};
 if(kids||['FRAME','COMPONENT','COMPONENT_SET','PAGE','GROUP'].includes(type)){o.children=kids||[];if(type!='PAGE'&&type!='GROUP'&&!o.layoutMode)o.layoutMode='NONE'}
 const g=guard(o);(o.children||[]).forEach(k=>k.parent=g);if(type=='PAGE'){o.loadAsync=async()=>{};o.selection=[];o.findAllWithCriteria=({types})=>{const r=[];(function w(n){(n.children||[]).forEach(c=>{if(types.includes(c.type))r.push(c);w(c)})})(g);return r}}
 o.exportAsync=()=>window.photo(g);nodes.set(o.id,g);return g}
const T=(name,h,p={})=>N('TEXT',name,{characters:'abc',fontSize:14,fontName:{family:'Poppins',style:'Regular'},textStyleId:'',fills:[sol(h)],...p});
const I=(name,m)=>N('INSTANCE',name,{getMainComponentAsync:async()=>m});
const n1=N('COMPONENT','Navbar / 1'),n2=N('COMPONENT','Navbar / 2'),old=N('COMPONENT','Navbar/Old'),solo=N('COMPONENT','Lonely'),btn=N('COMPONENT_SET','Button',{},Array.from({length:35},(_,i)=>N('COMPONENT','v'+i)));
const lib=N('PAGE','❖ Library',{},[n1,n2,solo,btn]);
const uses=N('PAGE','Uses',{},[N('FRAME','u',{layoutMode:'VERTICAL'},[N('FRAME','p',{fills:[sol('#5260FF','v1')]}),N('FRAME','p',{fills:[sol('#5260FF','v1')]}),N('FRAME','q',{fills:[sol('#5260FF','v4')]}),T('w','#FFFFFF',{fills:[sol('#FFFFFF','w2')],textStyleId:'S1'}),T('m','#757575',{fills:[sol('#757575','v3')],textStyleId:'S1'}),I('n',n2),I('n',n2),T('odd','#000000',{fontSize:14.4}),T('huge','#000000',{fontSize:61})])]);
const kit=N('PAGE','❖ MDB kit',{},[N('COMPONENT','Kit thing')]);
const cart=N('PAGE','↳ Cart',{},[N('FRAME','Cart',{layoutMode:'VERTICAL',fills:[sol('#FFFFFF','v2')],paddingTop:13,itemSpacing:16},[
 T('Tax note','#4F4F4F',{fontSize:10,textStyleId:'S1'}),T('Total price','#4F4F4F',{fontSize:14.4}),T('Page title','#4F4F4F',{fontSize:61}),I('Voucher',N('COMPONENT','Voucher box')),T('Delivery note','#9F9F9F'),T('Product name','#4F4F4F',{textStyleId:'S1'}),T('Discount','#8A8A8A',{fontSize:24,textStyleId:'S1'}),T('Button disabled','#CCCCCC',{textStyleId:'S1'}),
 N('FRAME','Button',{fills:[sol('#5260FF')],detachedInfo:{type:'local',componentId:btn.children[0].id}},[T('Pay now','#FFFFFF',{textStyleId:'S1'})]),
 N('RECTANGLE','Banner',{fills:[sol('#5361FF')]}),N('FRAME','Logo Visa',{},[N('VECTOR','x',{fills:[sol('#123456')]}),N('RECTANGLE','y',{fills:[sol('#123456')]})]),
 N('FRAME','photo card',{fills:[{type:'IMAGE',visible:true,opacity:1}]},[T('on photo','#EEEEEE',{textStyleId:'S1'})]),
 N('FRAME','Old promo',{visible:false}),N('FRAME','prop hid',{visible:false,componentPropertyReferences:{visible:'x#1'}}),
 N('RECTANGLE','Overlay',{boundVariables:{opacity:{id:'gone'}}}),I('Navbar',old),I('Navbar mobile',old),I('nav c',n1),I('btn',btn.children[3])])]);
const V=(i,name,h)=>({id:i,name,resolvedType:'COLOR',variableCollectionId:'c',scopes:[],valuesByMode:{m:typeof h=='string'?{...RGB(h),a:1}:h}});
const vars=[V('v1','Primary/500','#5260FF'),V('v2','surface/0','#FFFFFF'),V('v3','text/muted','#757575'),V('v4','cta','#5260FF'),V('w1','other/Timepicker-disabled','#FFFFFF'),V('w2','text/inverse','#FFFFFF'),V('v6','text/dark','#4F4F4F'),V('v5','btn',{type:'VARIABLE_ALIAS',id:'v1'}),{id:'s1',name:'Spacing/md',resolvedType:'FLOAT',variableCollectionId:'c',scopes:[],valuesByMode:{m:12}}];
const big=N('PAGE','Big',{},[N('FRAME','root',{},Array.from({length:20},(_,i)=>N('FRAME','f'+i,{visible:i%50!==0},[N('RECTANGLE','r',{fills:[sol('#5260FF')]})])))]);
const qtyV=(name,h)=>N('COMPONENT',name,{layoutMode:'HORIZONTAL',fills:[sol('#FFFFFF','v2')]},[N('VECTOR','Minus',{fills:[sol(h)],absoluteBoundingBox:{x:0,y:0,width:10,height:10}}),T('10','#4F4F4F',{absoluteBoundingBox:{x:20,y:0,width:20,height:10},textStyleId:'S1',fills:[sol('#4F4F4F','v6')]})]);
const qty=N('COMPONENT_SET','Qty button',{componentPropertyDefinitions:{State:{type:'VARIANT',variantOptions:['Default','Hover']},'Property 1':{type:'VARIANT',variantOptions:['Variant2']}}},[qtyV('State=Default','#B2BCC7'),qtyV('State=Hover','#4F4F4F')]);
const parts=N('PAGE','Components',{},[N('SECTION','🟡 WIP · Qty button',{},[qty]),N('COMPONENT','Badge (deprecated)')]);
const colours=N('PAGE','Many colours',{},[N('FRAME','Many colours',{layoutMode:'VERTICAL'},[...['#4F4F4F','#8B898C','#777777','#3B71CA','#DC4C64','#14A44D','#E4A11B','#332D2D'].map((c,i)=>T('text '+(i+1),c)),...['#5260FF','#5361FF','#FFFFFF','#FAFAFA','#F5F5F5','#D9D9D9','#112233'].map((c,i)=>N('FRAME','box '+(i+1),{fills:[sol(c)]})),N('FRAME','Invisible border',{strokes:[sol('#000000',null,0)]})])]);
parts.selection=[qty];
const mem={};let cur=cart;
const figma={mixed,root:{name:'Made-up shop',type:'DOCUMENT',children:[lib,uses,kit,cart,colours,parts,big]},get currentPage(){return cur},setCurrentPageAsync:async p=>{cur=p},viewport:{scrollAndZoomIntoView(){}},loadAllPagesAsync:async()=>{},getNodeByIdAsync:async i=>nodes.get(i)||null,
 variables:{getLocalVariablesAsync:async()=>vars,getLocalVariableCollectionsAsync:async()=>[{id:'c',name:'C',defaultModeId:'m',modes:[{modeId:'m',name:'M'}]}],getVariableByIdAsync:async i=>vars.find(v=>v.id==i)||null},
 getStyleByIdAsync:async i=>i=='S1'?{name:'Paragraph/sm'}:null,
 getLocalPaintStylesAsync:async()=>[],getLocalTextStylesAsync:async()=>[{id:'S1',name:'Paragraph/sm',fontName:{family:'Poppins',style:'Regular'},fontSize:14,lineHeight:{unit:'AUTO'},letterSpacing:{}}],
 clientStorage:{getAsync:async k=>mem[k],setAsync:async(k,v)=>{mem[k]=v}},showUI(h,o){},ui:{postMessage:m=>window.postMessage({pluginMessage:structuredClone(m)},'*')}};
Object.assign(window,{figma,sol,byAI,nodesByName:n=>[...nodes.values()].filter(x=>x.name===n)});
addEventListener('message',e=>{const m=e.data.pluginMessage;if(m&&m.type)figma.ui.onmessage(m)});
