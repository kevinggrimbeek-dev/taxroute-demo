import { assess, plans, fields, samples } from './engine.mjs';
const $ = id => document.getElementById(id);
const usd = n => n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const number = n => n.toLocaleString('en-US',{maximumFractionDigits:0});
let selected = 'simple', submitted = false, original = null;
const scenarioNames = {simple:'Simple return', standard:'Cross-border',complex:'Complex case'};
for (const key of Object.keys(samples)) {
  const b = document.createElement('button'); b.type='button'; b.className='scenario';b.textContent=scenarioNames[key];b.dataset.key=key;b.addEventListener('click',()=>load(key));$('scenario-buttons').append(b);
}
for (const [id, title, level] of fields) {
  const label = document.createElement('label');label.className='check';
  const box=document.createElement('input');box.type='checkbox';box.id=id;
  const copy=document.createElement('span');copy.textContent=title;
  const flag=document.createElement('span');flag.className='flag-level';flag.textContent=level==='complex'?'Specialist':'CPA';
  label.append(box,copy,flag);$('flags').append(label);box.addEventListener('change',change);
}
function read() {
  const input={ income:$('income').valueAsNumber,withholding:$('withholding').valueAsNumber,documents:$('documents').checked };
  for(const [id] of fields) input[id]=$(id).checked;
  // A mock tax liability is only valid for the unmodified fictional sample.
  input.mockLiability = selected==='simple' && original && Object.keys(input).every(k=>input[k]===original[k]) ? original.mockLiability : null;
  return input;
}
function load(key) {
  selected=key;original={...samples[key]};submitted=false;
  $('client-title').textContent=original.title;$('client-description').textContent=original.description;
  for(const id of ['income','withholding']) $(id).value=original[id];
  for(const id of ['documents',...fields.map(f=>f[0])]) $(id).checked=original[id];
  document.querySelectorAll('.scenario').forEach(b=>{const active=b.dataset.key===key;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  render();
}
function change(){submitted=false;render()}
function render(){
  const input=read(), result=assess(input);
  const labels={auto:'Low complexity',cpa:'Professional review',complex:'High complexity'};
  $('tier-tag').className='tag '+result.tier;$('tier-tag').textContent=labels[result.tier];
  $('tier-title').textContent=result.plan.title;$('tier-price').textContent=usd(result.plan.price)+(result.tier==='complex'?'+':'');
  $('reasons').replaceChildren(...result.reasons.map(r=>{const li=document.createElement('li');li.textContent=r;return li}));
  $('status').textContent=submitted?'Demo case routed: '+result.plan.turnaround:result.status;
  $('advance').textContent=submitted?'Case routed (simulation)':'Route to '+(result.tier==='auto'?'light review':result.tier==='cpa'?'CPA queue':'specialist queue');
  $('advance').disabled=submitted;
  $('workflow-note').textContent=submitted?'The demo workflow updated locally. No case was sent or filed.':'Simulate an internal case handoff. No external system is connected.';
  const entries=[['Reported gross income',Number.isFinite(input.income)&&input.income>=0?usd(input.income):'Not confirmed'],['Tax withheld',Number.isFinite(input.withholding)&&input.withholding>=0?usd(input.withholding):'Not confirmed'],['Escalation flags',String(result.flags)],['Mock tax liability',result.mockReady?usd(input.mockLiability):'Not calculated']];
  const list=document.createElement('dl');for(const [k,v] of entries){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;list.append(dt,dd)}
  $('draft-content').replaceChildren(list);
  const box=document.createElement('div');box.className='draft-result';
  if(result.mockReady){const title=document.createElement('span'),value=document.createElement('strong');title.textContent=result.mockBalance>0?'Illustrative refund':result.mockBalance<0?'Illustrative amount due':'Illustrative zero balance';value.textContent=usd(Math.abs(result.mockBalance));box.append(title,value);}
  else box.textContent='Assessment amount withheld pending validated preparation.';
  const note=document.createElement('small');note.textContent=result.mockReady?'Sample-only result: withheld tax minus fictional precomputed liability. This is not a tax calculation.':'A real liability requires a validated tax engine and complete information. The demo does not estimate it.';
  $('draft-content').append(box,note);
  document.querySelectorAll('.plan-item').forEach(p=>p.classList.toggle('chosen',p.dataset.tier===result.tier));
}
const descriptions={auto:'Complete routine intake; assisted preparation and light human approval.',cpa:'Professional preparation, additional fact finding and individual review.',complex:'Specialist analysis, custom scope and pricing confirmation.'};
for(const [key,plan] of Object.entries(plans)){const div=document.createElement('div');div.className='plan-item';div.dataset.tier=key;div.innerHTML='<span class="kicker">'+plan.turnaround+'</span><h3>'+plan.title+'</h3><div class="plan-price">'+usd(plan.price)+(key==='complex'?'+':'')+'</div><p>'+descriptions[key]+'</p>'; $('plan-grid').append(div)}
for(const id of ['income','withholding','documents']) $(id).addEventListener('input',change);
$('reset').addEventListener('click',()=>load(selected));$('advance').addEventListener('click',()=>{submitted=true;render()});
function model(){
  const volume=Math.max(0,Math.min(1000000,Math.floor($('volume').valueAsNumber||0)));
  const autoShare=Number($('mix').value)/100;const auto=Math.round(volume*autoShare);const cpa=Math.round((volume-auto)*.75);const complex=volume-auto-cpa;
  const counts={auto,cpa,complex};
  const revenue=Object.keys(counts).reduce((sum,k)=>sum+counts[k]*plans[k].price,0);
  const hours=Object.keys(counts).reduce((sum,k)=>sum+counts[k]*plans[k].minutes/60,0);
  $('mix-label').textContent=Math.round(autoShare*100)+'%';
  const metrics=[['Illustrative revenue',usd(revenue)],['Estimated review hours',number(hours)],['Average case fee',usd(volume?revenue/volume:0)]];
  $('metrics').replaceChildren(...metrics.map(([label,value])=>{const d=document.createElement('div');d.className='metric';const small=document.createElement('small'),strong=document.createElement('strong');small.textContent=label;strong.textContent=value;d.append(small,strong);return d;}));
  $('mix-bar').replaceChildren(...Object.entries(counts).map(([k,n])=>{const s=document.createElement('span');s.className=k+'-color';s.style.width=(volume?n/volume*100:0)+'%';return s}));
  $('mix-legend').replaceChildren(...Object.entries(counts).map(([k,n])=>{const s=document.createElement('span');const i=document.createElement('i');i.className=k+'-color';s.append(i,plans[k].title+': '+number(n));return s}));
}
$('mix').addEventListener('input',model);$('volume').addEventListener('input',model);
load('simple');model();
