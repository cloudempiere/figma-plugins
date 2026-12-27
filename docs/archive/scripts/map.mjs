import fs from 'fs';
const T='/Users/norbertbede/.claude/projects/-Users-norbertbede-github-figma-plugin/0e2290aa-8269-433a-829c-4b2d979053ac.jsonl';
let A;const walk=o=>{if(typeof o==='string'){if(o.startsWith('{"ms":'))try{const j=JSON.parse(o);if(j.data)A=j}catch{}}else if(o&&typeof o==='object')Object.values(o).forEach(walk)};
for(const l of fs.readFileSync(T,'utf8').split('\n'))if(l.includes('\\"ms\\":'))try{walk(JSON.parse(l))}catch{}
const g=A.data.find(p=>/MDB/.test(p.page)).groups;
const R=1,N=0;
const rules=[
[/^Placeholder/,'p-skeleton',R],[/Autocomplete/,'p-autocomplete',R],[/^Toggle buttons/,'p-selectbutton',N],[/checkbox/i,'p-checkbox',R],[/date|timepicker|timpicker/i,'p-datepicker',R],[/^File/,'p-fileupload',R],[/^Input group/,'p-inputgroup',R],[/^Search input/,'p-iconfield + pInputText',N],[/^Code input/,'p-inputotp',N],[/^Chips within input/,'p-autocomplete, multiple',N],[/^(Input|Readonly)/,'p-floatlabel + pInputText',R],[/range/i,'p-slider',R],[/^Select/,'p-select',R],[/^Switch/,'p-toggleswitch',R],[/radio/i,'p-radiobutton',R],
[/^Icon/,'Lucide icon',R],[/^(Display|Heading|Paragraph)/,'Text style',N],[/^Link/,'Text style + link color',N],[/^(_Swatch|_Spac|Spacer|Container spacer|_Container|Design note)/,'Remove, use variables',N],
[/^Accordion/,'p-accordion',R],[/^Alert/,'p-message',R],[/^Alternative badges/,'p-tag',N],[/^Badge/,'p-badge',R],[/^Social button/,'p-button + brand icon',N],[/^Button-floating/,'p-button, rounded',R],[/^Button group/,'p-buttongroup',R],[/^Button/,'p-button',R],[/^Toolbar/,'p-toolbar',N],[/^Card/,'p-card',R],[/^Chip/,'p-chip',R],[/^Collapse/,'p-panel, toggleable',R],[/carousel/i,'p-carousel',R],[/^Dropdown/,'p-menu',R],[/^Lightbox/,'p-galleria',R],[/^List group/,'sl-ui-list-row',N],[/^Modal/,'p-dialog',R],[/^Popconfirm/,'p-confirmpopup',R],[/^Popover/,'p-popover',R],[/^Progress/,'p-progressbar',R],[/^Rating/,'p-rating',R],[/^Spinner/,'p-progressspinner',R],[/stepper/i,'p-stepper',R],[/^Toast/,'p-toast',R],[/^Tooltip/,'pTooltip',R],[/^Overlay/,'Part of p-dialog',N],
[/^Bra?e?adcrumb/,'p-breadcrumb',R],[/^Footer/,'sl-ft-ecommerce-footer',N],[/^Header/,'sl-ft-page-hero',N],[/^Navbar/,'p-menubar',R],[/^Pagination/,'p-paginator',R],[/^(Pills|Tabs)/,'p-tabs',R],[/^Scrollspy/,'No match, build only if used',N],[/^MDB Navigation/,'Remove after check',N],[/^Sidenav/,'p-drawer',R],[/^(Datatable|Table)/,'p-table',R],[/chart/i,'p-chart',R],[/^Label/,'Remove after check',N]];
const out=[];let un=[];for(const[k,s]of Object.entries(g))for(const x of s.split(' | ')){const m=x.match(/^(.*?)(?: \[(\d+)\])?( x(\d+))?$/);const n=m[1].trim(),r=rules.find(r=>r[0].test(n));if(!r){un.push(n);continue}out.push([k,n,+(m[2]||1),r[1],r[2],+(m[4]||1)])}
if(un.length)throw new Error('unmapped: '+un.join(', '));
const total=out.reduce((a,x)=>a+x[5],0),rule=out.filter(x=>x[4]).reduce((a,x)=>a+x[5],0);
const by={};out.forEach(x=>{const b=by[x[3]]??={v:0,c:0};b.v+=x[2]*x[5];b.c+=x[5]});
console.error({total,rule,own:total-rule,targets:Object.keys(by).length,top:Object.entries(by).sort((a,b)=>b[1].v-a[1].v).slice(0,9).map(x=>x[0]+':'+x[1].v+'/'+x[1].c)});
console.log(JSON.stringify(out.map(x=>x.slice(0,5))));
