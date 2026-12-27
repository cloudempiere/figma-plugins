import re,shutil
A='/Users/norbertbede/github/figma-plugin-token-bridge/docs/figma/alignment/index.html'
S='/private/tmp/claude-501/s/667685547078/scratchpad/'
import os
if not os.path.exists(S+'v5.html'): shutil.copy(A,S+'v5.html')
a=open(S+'v5.html').read()
P={m.group(1):m.group(2) for m in re.finditer(r'(?s)<section class="band(?: tintband)?" id="(\w+)"><div class="in">(.*?)</div></section>',a)}
def sub(k,x,y=''):
    assert P[k].count(x)==1,(k,P[k].count(x),x[:60]);P[k]=P[k].replace(x,y)
def cut(k,start,end=None):
    i=P[k].index(start);j=P[k].index(end,i) if end else len(P[k]);r=P[k][i:j];P[k]=P[k][:i]+P[k][j:];return r
def tb(heads,rows,w):
    return '<table class="stack"><thead><tr>'+''.join(f'<th style="width:{w[i]}">{h}</th>' if w[i] else f'<th>{h}</th>' for i,h in enumerate(heads))+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td data-l="{heads[i]}">{"<b>"+c+"</b>" if i==0 else c}</td>' for i,c in enumerate(r))+'</tr>' for r in rows)+'</tbody></table>'
# ---- tidy reference parts
cut('shop','<h3 style="margin-top:34px">The old bridge still points to MDB')
P['shop']=P['shop'].replace('The table above covers the MDB base parts. This one compares','This table compares')
cut('audit','<h3 style="margin-top:34px">Where to start</h3>','<p><small>Based on')
docs=cut('audit','<h3 style="margin-top:34px">The documents need tidying too</h3>','<h3 style="margin-top:34px">Rules for working through MCP')
sub('audit','Name them as the code does:','Name them as PrimeNG does:')
theme=cut('code','<h3 style="margin-top:34px">Two bugs in the shared theme')
conf=cut('map','<h3 style="margin-top:34px">Fix these rules before relying on them</h3>')
ex=P['example'];ex_opts=ex[ex.index('<h3 style="margin-top:36px">Options'):ex.index('<h3 style="margin-top:36px">How one change travels')]
ex_gate=ex[ex.index('<h3 style="margin-top:36px">Would it pass'):]
strip=lambda k:re.sub(r'(?s)^\s*<h2>.*?</h2>','',P[k])
P['made']=P['made'].replace('<h3>Built and checked the page</h3>','<h3>Tested it on three readers</h3><p>Three AI readers, as designer, project manager and developer, read an earlier version without any background. The page was simplified from what they did not understand. Real people have not tested it yet.</p><p class="soft">Reader check</p></li>\n<li><h3>Built and checked the page</h3>')
def det(i,title,body,who):return f'<details id="{i}"><summary><span>{title}</span><small>{who}</small></summary><div class="dt">{body}</div></details>'

flow='''<section class="band" id="layers"><div class="in"><h2>Five layers, from the drawing to the customer</h2>
<p>Our shop is made like a fitted kitchen. Here is one real part, the quantity selector, passing through all five layers.</p>
<div class="flow" id="flow">
<div class="ly f1"><h3><span>1</span> Drawing</h3><p class="an">The designer's kitchen plan</p><div class="vz"><div class="qs qf" aria-hidden="true"><span>−</span><span>10</span><span>+</span></div></div><p><b>Where:</b> Figma, component <code>Qty button</code></p><p><b>Owner:</b> UX designer</p></div>
<div class="ly f2"><h3><span>2</span> Named values</h3><p class="an">The list of finishes</p><div class="vz val"><code>inputnumber.<wbr>button.color</code><div><i style="background:#25252e"></i>Figma #25252e</div><div><i class="live"></i>Code <span id="lv">#b2bcc7</span></div></div><p><b>Where:</b> variables in Figma, theme file in code. The names should be the same</p><p><b>Owner:</b> designer chooses, developer enters</p></div>
<div class="ly f3"><h3><span>3</span> Standard parts</h3><p class="an">Cabinets from the factory</p><div class="vz"><div class="qs qp" aria-hidden="true"><span></span><span></span><span></span></div></div><p><b>Where:</b> PrimeNG, part <code>p-inputnumber</code></p><p><b>Owner:</b> PrimeNG's makers. We do not edit it</p></div>
<div class="ly f4"><h3><span>4</span> Shop components</h3><p class="an">The cabinet, fitted to your kitchen</p><div class="vz"><div class="qs qn" id="qn"><button type="button" aria-label="Less" data-d="-1">−</button><output id="qv">10</output><button type="button" aria-label="More" data-d="1">+</button></div></div><p><b>Where:</b> our code, component <code>ec-ui-quantity-selector</code></p><p><b>Owner:</b> developer</p></div>
<div class="ly f5"><h3><span>5</span> Shop screens</h3><p class="an">The kitchen you cook in</p><div class="vz"><div class="crt" aria-hidden="true"><b>Your cart</b><div><span>Item</span><div class="qs qn"><span>−</span><span>10</span><span>+</span></div></div></div></div><p><b>Where:</b> our code, the shops Demoshop and AquaSeed</p><p><b>Owner:</b> developer</p></div>
</div>
<p style="margin-top:26px"><b>Try it:</b> change the value in layer 2. Layers 4 and 5 follow, and nobody edits them.</p>
<div class="tools" role="group" aria-label="Value of the plus and minus color in code"><button type="button" class="tg" data-c="#b2bcc7" aria-pressed="true">Code today</button><button type="button" class="tg" data-c="#25252e" aria-pressed="false">Use the Figma value</button></div>
<p class="soft" id="qm" role="status">Today plus and minus are pale grey in the shop and hard to see.</p>
<p><b>Broken today:</b> layer 1 still uses MDB, and layer 2 differs on each side. So design changes stop there.</p></div></section>'''

tools='''<section class="band" id="tools"><div class="in"><h2>The tools, in plain words</h2>'''+tb(['Tool','What it does','Layer','Who uses it','Ready?'],[
('Figma','Where the shop is drawn','1, 2','Designer','Yes'),
('Token Bridge','Our own Figma plugin. Finds loose colors and spacing, suggests the right named value, and waits for your yes','1, 2','Designer','Built, not yet tried in real Figma'),
('PrimeOne','A ready-made Figma kit with the PrimeNG parts, sold by PrimeNG\'s makers','1, 2','Designer','To buy, $249. The preview is only for looking'),
('Theme file','The code\'s list of colors, corners and sizes: <code>primeng-preset.ts</code>','2','Developer','Yes, needs fixes'),
('PrimeNG','The set of standard parts the shop is built from: buttons, inputs, dialogs','3','Developer','Yes'),
('Tailwind','Short codes for spacing and arrangement on a page','4, 5','Developer','Yes'),
('Figma MCP','Lets the AI assistant read the Figma file. It can also change it, only if we allow that','1, 2','Whoever works with the assistant','Yes, about 20 reads a month on the free plan'),
('PrimeNG MCP','Lets the AI assistant look up PrimeNG\'s manual and check that a name exists','3','Developer','Yes, tested'),
('Check scripts','Compare Figma with the code and list the differences','2, 3','Developer','To build in phase 1'),
],['13%','39%','8%','17%',None])+'''
<h3 style="margin-top:36px">Other names on this page</h3>
<dl class="wd"><div><dt>MDB</dt><dd>The old set of parts. Gone from the code, still in Figma.</dd></div><div><dt>Nx</dt><dd>The one big folder with the code of all our shops.</dd></div><div><dt>MCP</dt><dd>A connection that lets an AI assistant use another tool directly.</dd></div><div><dt>Demoshop</dt><dd>Our base shop. Others are made from it.</dd></div><div><dt>AquaSeed</dt><dd>A second shop, with its own Figma project.</dd></div><div><dt>Variable</dt><dd>A named value in Figma, such as "muted text".</dd></div></dl></div></section>'''

words='''<section class="band" id="words"><div class="in"><h2>Two languages for the same things</h2>
<p>Designers do not need to know Nx. Developers do not need to know how to draw in Figma. Each needs just enough to talk to the other.</p>
<div class="two"><div><h3>For the designer: our code in one minute</h3>
<p>Nx is one big folder with the code of all our shops. Think of it as a Figma team. One part is the shared library. Each shop is a file that uses it. Change something in the library, and every shop that uses it changes.</p>
<p><b>You never need to</b> open the code or learn its commands.</p>
<p><b>You can ask the developer:</b> What is this called in code? Where is it used? Can I see a picture before and after?</p></div>
<div><h3>For the developer: Figma in one minute</h3>
<p>A Figma file is like a small app. Pages hold screens, screens hold components, and each component has one original and many copies. Change the original, and the copies follow.</p>
<p><b>You never need to</b> draw or move anything.</p>
<p><b>When you click an element,</b> look at its values. If a value has a name, use that name. If it is only a number or a color code, ask the designer. Do not copy it.</p></div></div>
<h3 style="margin-top:34px">Dictionary</h3>'''+tb(['Plain words','In Figma','In code'],[
('A reusable part','Component','Component'),
('One use of that part','Instance','Its tag in a page, <code>&lt;ec-ui-quantity-selector&gt;</code>'),
('A choice, such as small or disabled','Variant or property','Input, such as <code>size</code> or <code>disabled</code>'),
('A named value','Variable','Theme value, also called a token'),
('A loose value, not named','A typed number or color','Hardcoded value, such as <code>text-[11px]</code>'),
('Items that arrange themselves','Auto layout','Flexbox, such as <code>flex gap-4</code>'),
('Space of 16px','Gap or padding 16','<code>gap-4</code> or <code>p-4</code>, when the base size is 16px'),
('Parts shared by all shops','Published library','Shared library, the <code>libs</code> folder'),
('One shop','A file with screens','An app, in the <code>apps</code> folder'),
('A copy that no longer gets changes','Detached instance','Copied code'),
('A saved point to go back to','Named version','Commit'),
('A change waiting for approval','Branch review, on larger plans','Pull request'),
],['30%','30%',None])+'''</div></section>'''

roles='''<section class="band" id="roles"><div class="in"><h2>Your part</h2>
<div class="rl">
<div><h3>UX designer</h3><p>You own layer 1 and choose the values in layer 2. Your style stays yours.</p>
<h4>Start with</h4><ol><li>Open the <a href="https://www.figma.com/design/iKOqMjb5gBhqMQ0bZyzD0Y/">PrimeOne preview</a>. Check Button, Input and Dialog: is anything missing for our shops?</li><li>In the Demoshop file, mark each page as current or old.</li><li>Prepare your view on the decisions below.</li></ol>
<h4>Done when</h4><p>A component passes the <a href="#r-gate">six checks</a>.</p><p>New to code? <a href="#r-words">Read the dictionary</a>.</p></div>
<div><h3>Project manager</h3><p>You keep the order, the decisions and the budget.</p>
<h4>Start with</h4><ol><li>Get the seven decisions made. Primary color comes first.</li><li>Name one designer and one developer for the project.</li><li>Create one task per phase from the plan below.</li></ol>
<h4>Done when</h4><p>Each phase has reached its result.</p><p>See also <a href="#r-cost">cost, risks and the way back</a>.</p></div>
<div><h3>Frontend developer</h3><p>You own layers 4 and 5 and enter the values in layer 2. Never edit PrimeNG itself.</p>
<h4>Start with</h4><ol><li>Fix two theme bugs in <code>libs/shared/ui/theme/src/primeng-preset.ts</code>: <a href="#r-dev">the grey order and the chip settings</a>. No decision is needed.</li><li>Settle the <a href="#r-dev">conflicting rows</a> in <code>component-mapping.md</code>.</li><li>Build the script that compares Figma values with the theme.</li></ol>
<h4>Done when</h4><p>The <a href="#r-gate">six checks</a> pass and no page changed by accident.</p><p>New to Figma? <a href="#r-words">Read the dictionary</a>.</p></div>
</div></div></section>'''

plan='''<section class="band" id="phases"><div class="in"><h2>The plan: eight phases</h2>
<p>A phase starts when the one before it has reached its result.</p>'''+tb(['Phase','What happens','Who','Result you can check'],[
('0. Prepare','Make the seven decisions. Decide on PrimeOne. Copy the Demoshop file','Project manager','Decisions are written down'),
('1. Values','Same names and values in Figma and in the theme. Fix the theme. Build the compare script','Designer, developer','The script finds no unexplained difference'),
('2. Pilot: Button','Take one component through all six checks. Try it on one copied screen','Designer, developer','Button passes, and the steps are clear'),
('3. Standard parts','Input, select, checkbox, badge, dialog, then the rest','Designer','No MDB left among the standard parts'),
('4. Shop components','Product card, cart line, filters, order summary','Designer, developer','Each one names its partner in code'),
('5. Screens','Cart, then catalog, then account. Clean the code of the same pages','Designer, developer','No MDB on current screens'),
('6. Handover','Archive MDB. Start a weekly comparison','Developer','Figma leads the design'),
('7. AquaSeed','Same components, its own brand values','Designer, developer','Two shops, one system'),
],['16%','42%','18%',None])+'''
<p style="margin-top:18px"><b>Figma leads again</b> for each component once it passes the checks, and for the whole design after phase 6. <a href="#r-master">How a change then reaches the shop</a>.</p>'''+'</div></section>'
cost=tb(['Question','Answer'],[
('What does it cost?','PrimeOne: $249 for one designer or $990 for up to five, paid once. A paid Figma plan, only when Demoshop and AquaSeed share one library. Working time has not been estimated; the pilot will show it'),
('What can stop it?','No decision on color or base size. The Demoshop file turns out not to be the current one. PrimeOne does not fit PrimeNG 22; its makers do not say'),
('How do we protect the design?','Work on a copy. One component family at a time. The new part is approved before the old one is archived. Nothing is deleted'),
('How do we go back?','In Figma, return to the version named before the step. In code, undo the pull request'),
],['24%',None])

gate='''<section class="band" id="gate"><div class="in"><h2>Six checks before a component counts as done</h2>'''+tb(['Check','Passes when','Who','Works today?'],[
('It has a match','The matching list names it in Figma, in PrimeNG and in our code','Developer','By hand'),
('Its options are real','PrimeNG knows every option name','Developer, with PrimeNG MCP','Yes'),
('Its values are linked','No loose color, spacing or corner in Figma','Designer, with Token Bridge','After the first plugin test'),
('Its values match','Figma and theme file hold the same values','Compare script','To build in phase 1'),
('It can be used by everyone','Text contrast is at least 4.5:1, icons 3:1, and all states are drawn: hover, focus, disabled, error','Designer','By hand'),
('It looks right','Figma and the running component, side by side','Designer and developer','Needs a test page for each component'),
],['20%','40%','21%',None])+'''<p style="margin-top:16px">If a check fails, go back to the last version, fix the cause and try again. The quantity selector does not pass yet: <a href="#r-example">see why</a>.</p></div></section>'''

master='''<section class="band" id="master"><div class="in"><h2>When Figma leads again</h2>
<p>Figma leads for a component as soon as it passes the six checks. After phase 6 it leads for the whole design. Until then, an old Figma value goes into the code only after someone has decided it is the right one.</p>
<h3 style="margin-top:26px">Then every change takes the same road</h3>
<ol class="n"><li><b>The designer</b> changes a value or component in Figma and names the version.</li><li><b>The script</b> lists each changed name with its old and new value.</li><li><b>The developer</b> puts the list into the theme file, as a pull request with before and after pictures.</li><li><b>The designer</b> approves the look, <b>the developer</b> the code. Then it is released.</li><li><b>Every week</b> the script reports any new difference.</li></ol>
<p style="margin-top:16px">If a developer needs a new color or variant, they ask the designer first instead of adding it in code.</p></div></section>'''

decide='''<section class="band" id="decide"><div class="in"><h2>Seven decisions, all needed in phase 0</h2>
<p>Pick an answer for each, then copy the result into the chat.</p>
<form id="f"></form>
<div class="tools"><button type="button" id="copy">Copy my decisions</button><span id="msg" role="status" style="align-self:center"></span></div></div></section>'''

h4=lambda s:s.replace('style="margin-top:34px"','style="margin-top:28px"')
dev=h4(theme+conf+docs)+strip('code')
inn=lambda x:re.sub(r'(?s)^.*?<h2>.*?</h2>','',x).rsplit('</div></section>',1)[0]
ref='''<section class="band" id="ref"><div class="in"><h2>Reference: open what you need</h2><p>Dictionary, tools, checks and the full findings.</p>'''+''.join([
det('r-words','Dictionary: Figma and code in plain words',inn(words),'Designer, developer'),
det('r-tools','The tools, in plain words',inn(tools),'Everyone'),
det('r-gate','Six checks before a component counts as done',inn(gate),'Designer, developer'),
det('r-master','When Figma leads: how a change reaches the shop',inn(master),'Everyone'),
det('r-cost','Cost, risks and the way back',cost,'Project manager'),
det('r-dev','Fixes and findings in the code',dev,'Developer'),
det('r-audit','Audit of the Figma file, and how to organise it better',strip('audit'),'Designer'),
det('r-example','Quantity selector in detail',ex_opts+ex_gate,'Designer, developer'),
det('r-map','MDB to PrimeNG: all 119 components',strip('map'),'Designer, developer'),
det('r-shop','Shop components: what is in Figma, in Nx, or in both',strip('shop'),'Everyone'),
det('r-values','Values side by side',strip('values'),'Designer, developer'),
det('r-figma','How much of Figma is linked to named values',strip('figma'),'Designer'),
det('r-kit','PrimeOne: preview, buy or build',strip('kit'),'Project manager, designer'),
det('r-options','Three ways to bring Figma and code in line',strip('options'),'Project manager'),
det('r-limits','What we do not know yet',strip('limits'),'Everyone'),
det('r-made','How this page was made',strip('made'),'Everyone')])+'</div></section>'

hero='''<header class="band" style="padding-bottom:clamp(24px,3vw,40px)"><div class="in">
<h1>Demoshop is blue in Figma and orange in code</h1>
<p style="font-size:18px">Our shop is built from ready-made parts, such as buttons and inputs. The code moved from an old set of parts, MDB, to a new one, PrimeNG. The Figma file did not. So designers and developers now work with different parts, colors and sizes.</p>
<p style="font-size:18px"><b>The goal:</b> when a designer changes something in Figma, the same change reaches the shop, without anyone guessing.</p>
<p><b>Needed first:</b> <a href="#decide">seven decisions</a>, starting with the primary color.</p>
</div></header>'''
i=a.index('<header class="band"');j=a.index('<section class="split"')
split=a[j:a.index('</section>',j)+10]
for x in ['<div><dt>Small text</dt><dd>14px</dd></div>','<div><dt>Body text</dt><dd>14px</dd></div>','<div><dt>Large breakpoint</dt><dd>992px</dd></div>','<div><dt>Large breakpoint</dt><dd>1024px</dd></div>']:
    assert split.count(x)==1,x;split=split.replace(x,'')
split=split.replace('Nx code</h2>','Code</h2>').replace('Base components','Built from').replace('Heading 1','Largest heading')
nav='<nav aria-label="Sections"><div class="scroll">'+''.join(f'<a href="#{k}">{v}</a>' for k,v in [('layers','Layers'),('roles','Your part'),('phases','Plan'),('decide','Decisions'),('ref','Reference')])+'</div></nav>'
k=a.index('<script>',i)

hero="""<header class="band" style="padding-bottom:32px"><div class="in"><h1>Demoshop is blue in Figma and orange in code</h1>
<p style="font-size:19px">The shop's code got new building parts. The Figma file still has the old ones. We want a change in Figma to reach the shop without guessing.</p></div></header>"""
split="""<section class="split" aria-label="Primary color in Figma and in code"><div class="f"><h2>Figma</h2><span class="btn">Add to cart</span></div><div class="n"><h2>Code</h2><span class="btn">Add to cart</span></div></section>"""
lay=re.sub(r'<p><b>Where:</b>.*?</p>','',flow)
lay=re.sub(r'<p><b>Owner:</b> (.*?)</p>',r'<p class="ow">\1</p>',lay)
lay=re.sub(r'<p><b>Broken today:</b>.*?</p>','<p><b>The problem today:</b> steps 1 and 2 do not match the rest.</p>',lay)
for x,y in [('designer chooses, developer enters','Designer and developer'),("PrimeNG's makers. We do not edit it",'Bought in: PrimeNG'),('>UX designer<','>Designer<'),('>developer<','>Developer<'),
 ('Our shop is made like a fitted kitchen. Here is one real part, the quantity selector, passing through all five layers.','Like a fitted kitchen: from the plan to the room you cook in.'),
 ('Five layers, from the drawing to the customer','How a design becomes the shop'),
 ('<b>Try it:</b> change the value in layer 2. Layers 4 and 5 follow, and nobody edits them.','<b>Try it:</b> change the color in step 2 and watch steps 4 and 5.')]:
    assert x in lay,x;lay=lay.replace(x,y)
lay=lay.replace('Bought in: PrimeNG','Ready-made: PrimeNG')
first="""<section class="band" id="first"><div class="in"><h2>Your first step</h2><div class="rl">
<div><h3>Designer</h3><p>Look at Button, Input and Dialog in the <a href="https://www.figma.com/design/iKOqMjb5gBhqMQ0bZyzD0Y/">new Figma kit</a>. Do they suit our shops?</p></div>
<div><h3>Project manager</h3><p>Get the main color decided. Name one designer and one developer.</p></div>
<div><h3>Developer</h3><p>Fix <a href="#r-dev">two small bugs</a> in the shop's color file.</p></div></div></div></section>"""
steps="""<section class="band" id="steps"><div class="in"><h2>Then four steps</h2><ol class="fs">
<li><b>Agree</b> on colors and sizes.</li><li><b>Try</b> it with one part: Button.</li><li><b>Replace</b> the other old parts, one by one.</li><li><b>Let Figma lead</b> the design again.</li></ol></div></section>"""
ask="""<section class="band" id="decide"><div class="in"><h2>One question to start</h2><form id="f1"></form>
<div class="tools"><button type="button" id="copy">Copy my answer</button><span id="msg" role="status" style="align-self:center"></span></div></div></section>"""
inside=ref.split('</p>',1)[1].rsplit('</div></section>',1)[0]
more="""<section class="band" id="ref"><div class="in"><details id="all"><summary><span>Details for the team</span><small>plan, dictionary, tools, checks, findings</small></summary><div class="dt">"""+det('r-roles','First three steps for each role',inn(roles),'Everyone')+det('r-plan','The plan: eight phases',inn(plan),'Project manager')+det('r-decide','Six more decisions','<form id="f"></form>','Everyone')+inside+'</div></details></div></section>'
more=more.replace('href="#decide"','href="#r-decide"')

hero="""<header class="band" style="padding-bottom:28px"><div class="in"><h1>Make Figma and the shop match</h1><p style="font-size:19px">Three actions can start now.</p></div></header>"""
act=lambda n,who,what:f'<p class="who"><b>{n}</b> {who}</p><h2>{what}</h2>'
split="""<section aria-label="Action 1: choose the color"><div class="band" style="padding-block:8px 20px"><div class="in">"""+act(1,'Project manager','Choose one color')+"""</div></div><div class="split"><div class="f"><h3>Figma today</h3><button type="button" class="btn pk" data-v="1" aria-pressed="false">Choose blue</button></div><div class="n"><h3>Shop code today</h3><button type="button" class="btn pk" data-v="0" aria-pressed="false">Choose orange</button></div></div>
<div class="band" style="padding-block:0"><div class="in ch"><button type="button" class="pk pl" data-v="2" aria-pressed="false">Another color</button><button type="button" id="copy" hidden>Copy the answer</button><span id="msg" role="status"></span></div></div></section>"""
g=lambda c:''.join(f'<i style="background:{x}"></i>' for x in c)
two="""<section class="band" id="next"><div class="in a2"><div>"""+act(2,'Designer','Check three parts')+"""<div class="vz kit" aria-hidden="true"><span class="kb">Button</span><span class="ki">Input</span><span class="kd"><b>Dialog</b><span class="kb">OK</span></span></div><a class="go" href="https://www.figma.com/design/iKOqMjb5gBhqMQ0bZyzD0Y/">Open the new kit in Figma</a><p class="dn">Done when you can say: fits our shops, or not.</p></div>
<div>"""+act(3,'Developer','Fix the grey order')+"""<div class="vz gr"><span>Today</span><div>"""+g(['#4b566b','#5f6674','#242020'])+"""</div><span>Fixed</span><div>"""+g(['#4b566b','#373f50','#242020'])+"""</div></div><button type="button" id="task">Copy the task</button> <span id="tm" role="status"></span><p class="dn">Done when each grey is darker than the one before.</p></div></div></section>"""
track="""<section class="band" id="track"><div class="in"><h2>What comes next</h2><ol class="tr"><li class="on"><b>Now</b>Actions 1 to 3</li><li><b>Values</b>Same colors and sizes</li><li><b>Button</b>First part, as a test</li><li><b>Other parts</b>One by one</li><li><b>Figma leads</b>Design first, then code</li></ol></div></section>"""
lay=re.sub(r'<p><b>The problem today:</b>.*?</p>','',lay)
lay=lay.replace('<p>Like a fitted kitchen: from the plan to the room you cook in.</p>','').replace('<b>Try it:</b> change the color in step 2 and watch steps 4 and 5.','<b>Try it:</b> change step 2, watch 4 and 5.')
lay=lay.replace('<p class="ow">Designer</p>','<p class="ow">Designer <span class="fx">Fix first</span></p>').replace('<p class="ow">Designer and developer</p>','<p class="ow">Designer and developer <span class="fx">Fix first</span></p>')
for rid in ['r-master','r-example','r-figma','r-kit','r-options','r-limits','r-made']:
    inside,n1=re.subn(r'(?s)<details id="%s">.*?</details>'%rid,'',inside);assert n1==1,rid
inside=re.sub(r'<p style="margin-top:16px">If a check fails.*?</p>','',inside)
pl=re.sub(r'<p style="margin-top:18px"><b>Figma leads again</b>.*?</p>','',inn(plan))
import json
IC=json.load(open('/Users/norbertbede/github/figma-plugin-token-bridge/docs/figma/data/icons.json'))
svg=lambda x:f'<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{x}</svg>'
tile=lambda q:f'<li>{svg(q["svg"])}<b>{q["name"]}</b><span>was {", ".join(q["mdb"])}</span><span>{q["uses"]:,} uses</span>'+('' if q['inCode'] else '<span class="fx">Not in code yet</span>')+'</li>'
used=[q for q in IC['rows'] if q['uses']]
icons=f"""<p>{sum(q['uses'] for q in IC['rows']):,} of {IC['total']:,} MDB icons in Figma have a Lucide twin. The shop code already uses Lucide.</p>
<ol class="fs i3"><li><b>Designer</b> opens Token Bridge on a copy of the file, tab Icons, and presses Find MDB icons.</li><li><b>Designer</b> ticks the matches that look right and swaps them. Main components first.</li><li><b>Developer</b> adds a missing icon when a screen needs it.</li></ol>
<ul class="ig">{''.join(tile(q) for q in used)}</ul>
<h3 style="margin-top:28px">No Lucide icon</h3>
<ul><li><b>Logos the code has:</b> {', '.join(b['mdb'] for b in sorted(IC['brand'],key=lambda b:-b['uses']))}. Use <code>sl-ui-brand-icon</code>.</li>
<li><b>Logos the code does not have:</b> {', '.join(n for n,u in sorted(IC['none'],key=lambda n:-n[1]) if u and n!='Wink')}. Keep only those the shop shows.</li>
<li><b>Wink</b>, 67 uses: looks like a placeholder. Check and remove.</li></ul>
<p><small>Counted in the whole Demoshop file, MDB page included. Lucide icons: ISC license.</small></p>"""
made='<p>Claude Code read the Figma file and the shop code on 25 December 2026, matched them with the MDB mapping rules in the Nx docs, and checked names against PrimeNG. Nothing was changed in either.</p><p><b>Not confirmed:</b> that the Figma copy we read is the current Demoshop. AquaSeed in Figma has not been read, and no component was compared by eye with the running shop.</p>'
more="""<section class="band" id="ref"><div class="in"><details id="all"><summary><span>Working lists</span><small>for when you need them</small></summary><div class="dt">"""+det('r-plan','Plan with eight phases',pl,'Project manager')+det('r-decide','Six more decisions','<form id="f"></form>','Everyone')+det('r-icons','Icons: MDB to Lucide',icons,'Designer, developer')+inside+det('r-made','How this page was made',made,'Everyone')+'</div></details></div></section>'
more=more.replace('href="#decide"','href="#r-decide"')
body='\n\n'.join([hero,split,two,track,lay,more])
n=[0]
def alt(m):n[0]+=1;return f'<section class="{"band" if n[0]%2 else "band tintband"}" id="{m.group(1)}">'
body=re.sub(r'<section class="band(?: tintband)?" id="(\w+)">',alt,body)
a=a[:i]+body+'\n'+a[k:]
def e(x,y):
    global a
    assert a.count(x)==1,(a.count(x),x[:70]);a=a.replace(x,y)
css='''.flow{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:auto auto auto auto;gap:0 10px;margin-top:28px}.ly{display:grid;grid-template-rows:subgrid;grid-row:span 4;padding-bottom:6px}.ly h3{margin:0;padding:12px 14px;display:flex;gap:10px;align-items:baseline;background:var(--orange);color:#2a0e02;font-size:17px;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 50%,calc(100% - 14px) 100%,0 100%)}.f1 h3{background:var(--blue);color:#fff}.f2 h3{background:linear-gradient(90deg,#3f4be0 0 50%,#f58220 50%);color:#fff}.f2 h3{background:#25252e;color:#fff}.ly p{font-size:15px;margin:0;padding:5px 0}.ly .an{color:var(--soft);padding:10px 0}.vz{background:#f4f4f8;color:#25252e;min-height:124px;display:grid;place-items:center;padding:12px;margin-bottom:8px}.val{justify-items:start;align-content:center;gap:7px;font-size:14px}.val i{display:inline-block;width:18px;height:18px;border-radius:4px;vertical-align:-4px;margin-inline-end:7px}.live{background:var(--q,#b2bcc7)}.qp{border-style:dashed;border-color:#8a8a98;border-radius:4px}.qp>*{width:28px}.qp>:nth-child(2){width:38px;border-inline:1px dashed #8a8a98}.crt{background:#fff;border:1px solid #dcdce4;padding:10px;font-size:13px;width:100%;max-width:190px}.crt>div{display:flex;justify-content:space-between;align-items:center;margin-top:8px}.crt .qn>span{width:26px;color:var(--q,#b2bcc7);border-radius:6px}.crt .qn>:nth-child(2){width:32px;color:#4b566b;border-inline:1px solid #c9d1d8;border-radius:0;font-size:14px}.brg{margin-top:18px;padding:14px 18px;background:var(--tint);font-size:15px}
.rl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px;margin-top:22px}.rl h3{font-size:22px}.rl h4{font-size:15px;font-weight:600;margin:18px 0 4px}.rl p,.rl li{font-size:15px}.rl ol{margin:0;padding-inline-start:20px}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px 56px;margin-top:22px}.two p{font-size:15px}.val code{font-size:13.5px;overflow-wrap:normal}.ow{font-weight:500}.fx{display:inline-block;background:var(--ink);color:var(--bg);font-size:13px;padding:1px 8px;border-radius:4px;white-space:nowrap}.ig{list-style:none;padding:0;margin:26px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:26px 18px}.ig li{margin:0;display:grid;gap:2px;justify-items:start;align-content:start;font-size:14px}.ig svg{margin-bottom:6px}.ig b{font-size:15px}.ig span:not(.fx){color:var(--soft)}.fs.i3{grid-template-columns:repeat(3,minmax(0,1fr))}@media(max-width:760px){.fs.i3{grid-template-columns:minmax(0,1fr)}}.who{margin:0 0 4px;font-size:16px}.who b{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--ink);color:var(--bg);margin-inline-end:8px}.ac1{padding-top:8px;padding-bottom:20px}.split h3{margin:0 0 14px;font-size:20px}.split .btn{margin:0;border:0;min-height:52px;font-size:18px;cursor:pointer}.pk[aria-pressed=true]::before{content:"\\2713  "}.f .pk[aria-pressed=true],.n .pk[aria-pressed=true]{outline:4px solid #25252e;outline-offset:3px}.ch{display:flex;flex-wrap:wrap;gap:14px;align-items:center;padding-top:18px}.ch [hidden]{display:none}.pl{background:transparent;color:var(--ink);border:1px solid var(--soft)}.a2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:56px}.a2 .vz{min-height:190px;margin:18px 0}.kit{grid-template-columns:auto auto auto;gap:18px;justify-content:center;align-items:center;font-size:15px}.kb{background:#25252e;color:#fff;padding:8px 16px;border-radius:6px}.ki{background:#fff;border:1px solid #8a8a98;padding:8px 14px;border-radius:6px;min-width:90px}.kd{background:#fff;border-radius:8px;box-shadow:0 3px 14px #0003;padding:14px;display:grid;gap:14px;justify-items:end}.kd b{justify-self:start}.gr{grid-template-columns:auto auto;gap:12px 18px;justify-content:center;align-content:center}.gr div{display:flex}.gr i{width:72px;height:48px}.go,#task{display:inline-flex;align-items:center;min-height:52px;padding:10px 22px;border-radius:6px;background:var(--blue);color:#fff;font-weight:600;font-size:17px;text-decoration:none}.dn{color:var(--soft);font-size:15px;margin:12px 0 0}.tr{list-style:none;margin:26px 0 0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}.tr li{margin:0;padding:22px 12px 0 0;border-top:4px solid var(--line);position:relative;font-size:15px}.tr li::before{content:"";position:absolute;top:-12px;left:0;width:20px;height:20px;border-radius:50%;background:var(--bg);border:4px solid var(--soft);box-sizing:border-box}.tr .on::before{background:var(--blue);border-color:var(--blue)}.tr b{display:block;font-size:18px}@media(max-width:760px){.a2{grid-template-columns:minmax(0,1fr)}.gr i{width:58px}.kit{gap:10px;padding:12px 6px}.ki{min-width:0}.kb,.ki{padding:8px 10px}.tr{grid-template-columns:minmax(0,1fr)}.tr li{border-top:0;border-inline-start:4px solid var(--line);padding:0 0 22px 22px}.tr li::before{top:0;left:-12px}}.fs{list-style:none;counter-reset:s;margin:22px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px}.fs li{counter-increment:s;margin:0}.fs li::before{content:counter(s);display:block;font-size:34px;font-weight:600;line-height:1.1;margin-bottom:6px}@media(max-width:760px){.fs{grid-template-columns:minmax(0,1fr);gap:16px}}.wd{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 32px;margin:12px 0 0}.wd dt{font-weight:600}.wd dd{margin:0;font-size:15px}
details{border-top:1px solid var(--line)}details:last-child{border-bottom:1px solid var(--line)}summary{cursor:pointer;padding:14px 0;min-height:44px;font-weight:500;font-size:17px}summary span{margin-inline-end:12px}.dt{padding:6px 0 34px}
@media(max-width:980px){.flow{grid-template-columns:minmax(0,1fr);grid-template-rows:none;gap:22px}.ly{display:block;grid-row:auto}.ly h3{clip-path:none}.vz{min-height:90px}}@media(max-width:760px){.rl,.wd,.two{grid-template-columns:minmax(0,1fr)}}
.tintband{background'''
e('.tintband{background',css)
a=a.replace('.f2 h3{background:linear-gradient(90deg,#3f4be0 0 50%,#f58220 50%);color:#fff}','')
a=a.replace('.f2 h3{background:#25252e;color:#fff}','.f2 h3{background:var(--ink);color:var(--bg)}').replace('#example .why{','#r-example .why{')
e("$('qn').style.setProperty('--q',b.dataset.c);","$('flow').style.setProperty('--q',b.dataset.c);$('lv').textContent=b.dataset.c;")
a=re.sub(r"\$\('qm'\)\.textContent=`inputnumber.*?\)\}\);","$('qm').textContent=b.dataset.c==='#25252e'?'Now plus and minus are clear in the component and in the cart, as drawn in Figma.':'Today plus and minus are pale grey in the shop and hard to see.'});",a)
e("Only you can answer this. The code uses orange today.","A brand decision, for the shop owner. The code uses orange today.")
e("Figma\\'s spacing names already count 16px as 1rem. Choosing 16 means switching the PrimeNG preset to its 16px version. The PrimeOne kit starts at 14px, so test 16px on Button first.","The size all others are measured from. 16px is easier to read and matches Figma\\'s spacing names. The theme and PrimeOne start at 14px, so 16px needs a change in both. Test it on Button.")
e("The preview is view-only. Buy the kit if Button, Input and Dialog fit your shops.","The designer checks Button, Input and Dialog in the preview first. If they fit, buy the kit.")
e("'Buy PrimeOne 4'","'Buy PrimeOne, if the check is good'")
e("Which breakpoints?","At which screen widths does the layout change?")
e("PrimeNG layouts here are built with Tailwind.","The shop pages are built with Tailwind, so its widths need no code change.")
e("The code sizes are standard Tailwind steps.","The code sizes are standard steps and slightly smaller.")
e("Shared names let both sides keep what they do well.","Both sides use PrimeNG names, and we pick the better value for each.")
e("\nconst w=h=>","""
const op=h=>{const d=h&&document.querySelector(h);if(d&&d.tagName==='DETAILS'){$('all').open=true;d.open=true;d.scrollIntoView()}};
for(const l of document.querySelectorAll('a[href^="#r-"]'))l.addEventListener('click',v=>{v.preventDefault();op(l.getAttribute('href'))});
if(/^#r-\\w+$/.test(location.hash))op(location.hash);
const w=h=>""")
a=a.replace('nav .scroll{display:flex;gap:20px','nav .scroll{display:flex;gap:26px')
e("$('f').innerHTML=Q.map(q=>","const fm=l=>l.map(q=>")
e("</fieldset>`).join('');\n$('f').addEventListener('submit',v=>v.preventDefault());\n$('f').addEventListener('change',","</fieldset>`).join('');\n$('f').innerHTML=fm(Q.filter(q=>q[0]!=='primary'));\nfor(const k of['f'])$(k).addEventListener('submit',v=>v.preventDefault());\nfor(const k of['f'])$(k).addEventListener('change',")
e("Q.map(q=>`- ${q[1]}","Q.filter(q=>q[0]==='primary'||S[q[0]]!==undefined).map(q=>`- ${q[1]}")
e("$('copy').addEventListener('click',","""const pks=document.querySelectorAll('.pk'),pd=()=>{for(const b of pks)b.setAttribute('aria-pressed',b.dataset.v===String(S.primary));$('copy').hidden=S.primary===undefined};
for(const b of pks)b.addEventListener('click',()=>{S.primary=b.dataset.v;try{localStorage.setItem(K,JSON.stringify(S))}catch{}$('msg').textContent='';pd()});pd();
const TK=`File: libs/shared/ui/theme/src/primeng-preset.ts
1. Line 1123: grey 800 is #5f6674, lighter than grey 700 (#4b566b). Suggested value: #373f50, already used on line 651.
2. Chip: PrimeNG does not read padding and fontSize. Use paddingX, paddingY and label.fontSize.
Done when each grey is darker than the one before and chips look right.`;
$('task').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(TK);$('tm').textContent='Copied.'}catch{$('tm').textContent=TK}});
$('copy').addEventListener('click',""")
a=re.sub(r"\$\('bars'\)\.innerHTML=.*\n",'',a)
a=re.sub(r'(<meta name="claude:search" content=")[^"]*','\\1A guide for a UX designer, a project manager and a frontend developer on moving a shop design from MDB to PrimeNG. It shows the five layers from the Figma drawing to the shop screen, the tools in plain words, first steps for each role, phases, checks and decisions, with full comparison tables folded at the end. Five-column layer picture with a live color switch. Also: design system plan, migration guide.',a)
open(A,'w').write(a)
main=re.sub(r'<[^>]+>',' ',body[:body.index('id="ref"')]);print('main words',len(main.split()),'all',len(re.sub(r'<[^>]+>',' ',body).split()))
hrefs=set(re.findall(r'href="#([\w-]+)"',a));ids=set(re.findall(r'id="([\w-]+)"',a));print('dead',hrefs-ids)
