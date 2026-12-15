import type { MotionRuntime } from './site-motion';
import './method-process.css';

const stages = [
  ['History', 'One task creates a mixed history.', 'Views, plans, actions, results and experience accumulate over time. These five numbered views come from the supplied Dual-Franka recording.'],
  ['Score', 'Score records within each modality.', 'This image example gives frame 03 a relevance score of 0.90 and a novelty score of 0.70. Their equal-weight mean is 0.80.'],
  ['Select', 'Stop when cumulative coverage reaches ρ.', 'This example isolates image selection. SKIM applies the same coverage rule separately to each modality. Adjust ρ to see which frames enter the request.'],
  ['Render', 'Rebuild the next request in time order.', 'Keep the stable prefix first, restore selected records to their original order, then append the full current observation.'],
  ['Repeat', 'Feed the action result back into history.', 'The frozen agent acts on the compact request. The illustrative policy trace raises retention during recovery, then returns to routine levels.'],
] as const;

const scores = [{id:1,value:.43},{id:2,value:.88},{id:3,value:.80},{id:4,value:.17},{id:5,value:.78}];
const ranked = [...scores].sort((a,b)=>b.value-a.value);
const total = scores.reduce((sum,item)=>sum+item.value,0);
const asset = (name:string) => './assets/method-robot/'+name;
const two = (n:number) => String(n).padStart(2,'0');
const historyFrames = scores.map((item,index) => '<figure class="method-history-frame" style="--order:'+index+'"><img src="'+asset('rank-'+(item.id-1)+'.jpg')+'" width="258" height="142" loading="lazy" decoding="async" alt="Frame '+two(item.id)+' from the robot recording"><figcaption><b>Frame '+two(item.id)+'</b></figcaption></figure>').join('');
const rankedFrames = ranked.map((item,index) => '<figure class="method-rank-card" data-image-id="'+item.id+'"><small>'+two(index+1)+' · frame '+two(item.id)+'</small><img src="'+asset('rank-'+(item.id-1)+'.jpg')+'" width="258" height="142" loading="lazy" decoding="async" alt="Frame '+two(item.id)+' in score order"><figcaption><b>'+item.value.toFixed(2)+'</b><small data-selection-mark></small></figcaption></figure>').join('');
const policyValues = [34,36,32,36,89,90,84,65,39,35,34,33];
const policyLine = policyValues.map((v,i)=>(32+i*47)+','+(148-v*1.12)).join(' ');
const policyPoints = policyValues.map((v,i)=>'<circle cx="'+(32+i*47)+'" cy="'+(148-v*1.12)+'" r="3" class="method-policy-point"></circle>').join('');
const policyStacks = policyValues.map((v,i)=>{
  const keep = Math.max(1, ranked.findIndex((_,index)=>
    ranked.slice(0,index+1).reduce((sum,row)=>sum+row.value,0)/total>=v/100)+1);
  const x=55+i*42;
  return [0,1,2,3,4].filter(n=>n<keep).map(n=>'<rect x="'+x+'" y="'+(195-n*6)+'" width="18" height="4" rx="2" class="method-policy-stack"'+(v>=80?' data-high-retention="true"':'')+'></rect>').join('');
}).join('');
const keptRecord = (item:{id:number,value:number}) =>
  '<li class="method-request-record" data-history-id="'+item.id+'" style="--order:'+item.id+'"><span class="method-request-frame-id">'+two(item.id)+'</span><img src="'+asset('rank-'+(item.id-1)+'.jpg')+'" width="92" height="51" alt="" aria-hidden="true"><small>IMAGE</small><strong>'+(
    item.id===2?'Grip begins':item.id===3?'Package placed':item.id===5?'Table check':'Image history'
  )+'</strong></li>';

export const methodProcessMarkup = [
'<div class="method-scroll" data-method-scroll><div class="method-sticky">',
'<div class="method-story"><header class="method-heading"><p class="eyebrow">Method · A real-robot visual example</p><h2>From mixed history to the next request.</h2></header>',
'<nav class="method-step-nav" aria-label="Method process steps"><ol>',
stages.map((stage,i)=>'<li><button type="button" data-method-step="'+i+'" aria-current="'+(i===0?'step':'false')+'"><span>'+two(i+1)+'</span>'+stage[0]+'</button></li>').join(''),
'</ol></nav><div class="method-step-copy" aria-live="polite" aria-atomic="true"><h3 data-method-title>'+stages[0][1]+'</h3><p data-method-detail>'+stages[0][2]+'</p></div></div>',
'<section class="method-process" data-method-process data-stage="0" aria-label="Illustrative SKIM method process">',
'<header class="method-process-head"><span>DUAL-FRANKA · ARRANGE OBJECTS</span><span data-method-counter>01 / 05</span></header>',
'<section class="method-visual" data-method-visual="0" aria-label="Mixed history"><header><strong>Image history</strong><small>Five frames · original time order</small></header><div class="method-history-frames">'+historyFrames+'</div>',
'<div class="method-history-records"><article><small>TEXT PLAN</small><strong>Place the remaining items in the bin</strong></article><article><small>ACTION + RESULT</small><strong>grasp(item) → grip slipped</strong></article><article><small>EXPERIENCE</small><strong>Thin packages need a centered grip</strong></article></div></section>',
'<section class="method-visual" data-method-visual="1" aria-label="Image relevance and novelty scores" hidden><div class="method-score-layout">',
'<figure><div class="method-score-pair"><img src="'+asset('rank-1.jpg')+'" alt="Frame 02 before placement"><span aria-hidden="true">→</span><img src="'+asset('focus.jpg')+'" alt="Frame 03 after placement"></div><figcaption><span>02</span><span>03 · selected example</span></figcaption></figure>',
'<div class="method-score-signals"><div class="method-score-signal" style="--score-color:#a34832"><header><strong>Task relevance</strong><b>0.90</b></header><div><i style="--score:90%"></i></div><p>Does this view help with the current goal?</p></div>',
'<div class="method-score-signal" style="--score-color:#346b59"><header><strong>Novelty</strong><b>0.70</b></header><div><i style="--score:70%"></i></div><p>What changed since earlier views?</p></div>',
'<div class="method-score-equation"><span>(0.90 + 0.70) / 2</span><strong>= 0.80</strong></div><small>Equal-weight image-score example</small></div></div></section>',
'<section class="method-visual" data-method-visual="2" aria-label="Interactive cumulative image coverage" hidden>',
'<header><strong>Image modality · ranked by score</strong><small>Bars · share of score total &nbsp; Line · cumulative coverage</small></header><div class="method-ranked-images">'+rankedFrames+'</div>',
'<svg class="method-coverage-chart" viewBox="0 0 600 210" role="img" aria-labelledby="method-coverage-title method-coverage-description">',
'<title id="method-coverage-title">Cumulative coverage of ranked image scores</title><desc id="method-coverage-description" data-coverage-description></desc>',
'<line x1="24" y1="176" x2="584" y2="176" class="method-chart-axis"></line><text x="27" y="13" class="method-chart-axis-label">Cumulative coverage</text>',
'<line data-threshold-line x1="24" y1="56" x2="584" y2="56" class="method-chart-threshold"></line><text data-threshold-label x="580" y="49" text-anchor="end" class="method-chart-threshold-label"></text>',
'<g data-score-bars></g><polyline data-coverage-line points="" class="method-chart-coverage"></polyline><g data-coverage-points></g></svg>',
'<div class="method-selection-summary" aria-live="polite"><strong data-selection-result></strong><span data-selection-minimum></span><b data-selection-math></b></div>',
'<div class="method-threshold-control"><label for="method-coverage">Coverage threshold ρ</label><input id="method-coverage" data-method-coverage type="range" min="10" max="100" step="1" value="75" aria-describedby="method-coverage-note"><output data-threshold-output for="method-coverage">75%</output></div>',
'<p class="method-coverage-note" id="method-coverage-note">Frame scores illustrate the selection rule. They are not recorded model outputs.</p></section>',
'<section class="method-visual" data-method-visual="3" aria-label="Next request composition" hidden>',
'<div class="method-request-prefix"><small>STABLE PREFIX</small><strong>System instructions <span>+</span> tool schema <span>+</span> task goal</strong><em>Reusable KV cache</em></div>',
'<section class="method-request-history"><header><strong>Selected history · original time order</strong><small data-request-frame-order></small></header><ol data-selected-history></ol></section>',
'<p class="method-request-context-label">Other illustrative history records</p><div class="method-request-context"><article><small>TEXT PLAN</small><strong>Place remaining items in the bin</strong></article><article><small>ACTION + RESULT</small><strong>grasp(item) → grip slipped</strong></article><article><small>EXPERIENCE</small><strong>Grip the thin package at its center</strong></article></div>',
'<figure class="method-current-observation"><figcaption><span>Current observation</span><small>Appended last · not filtered with history</small></figcaption><img src="'+asset('now.jpg')+'" width="854" height="478" loading="lazy" decoding="async" alt="Current view of the items and robot arms"></figure></section>',
'<section class="method-visual" data-method-visual="4" aria-label="Adaptive retention and robot feedback"><div class="method-repeat-layout">',
'<figure class="method-policy-chart"><header><strong>Retention policy</strong><small>Illustrative task stages</small></header><svg viewBox="0 0 560 200" role="img" aria-label="Illustrative adaptive threshold rises during recovery">',
'<line x1="32" y1="148" x2="548" y2="148" class="method-chart-axis"></line><line x1="32" y1="28" x2="32" y2="148" class="method-chart-axis"></line>',
'<line x1="32" y1="82" x2="548" y2="82" class="method-policy-fixed"></line><text x="34" y="75" class="method-chart-threshold-label">SKIM-Zero · preset ρ</text>',
'<polyline points="'+policyLine+'" class="method-policy-adaptive"></polyline>'+policyPoints+
'<text x="207" y="27" class="method-policy-event">Slip → recovery</text><text x="520" y="170" text-anchor="end" class="method-chart-axis-label">Task progress</text>'+policyStacks+
'</svg><figcaption>Keep more history during recovery. Reduce retention after the task returns to routine.</figcaption></figure>',
'<figure class="method-repeat-video"><video controls playsinline preload="none" poster="'+asset('late.jpg')+'"><source src="'+asset('end.webm')+'" type="video/webm">Video playback is unavailable.</video><figcaption><span>Robot feedback</span><strong>9 / 12 → 10 / 12 objects placed</strong></figcaption></figure></div>',
'<div class="method-loop-result"><span aria-hidden="true">↩</span><strong>Action + result + new observation → next history</strong></div></section>',
'<p class="method-process-note">Robot images and the video clip come from the supplied recording. Frame scores, history records and policy trace are illustrative.</p></section></div></div>',
].join('');

export function mountMethodProcess(root: HTMLElement, motion: MotionRuntime) {
  const host = root.querySelector<HTMLElement>('[data-method-scroll]')!;
  const get = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const sticky = get('.method-sticky');
  const process = get('[data-method-process]');
  const buttons = [...host.querySelectorAll<HTMLButtonElement>('[data-method-step]')];
  const visuals = [...host.querySelectorAll<HTMLElement>('[data-method-visual]')];
  const slider = get('[data-method-coverage]') as HTMLInputElement;
  let previous = -1;

  function chosenFrames(coverage: number) {
    const chosen: typeof ranked[number][] = [];
    let mass = 0;
    for (const frame of ranked) {
      chosen.push(frame);
      mass += frame.value;
      if (mass / total >= coverage / 100) break;
    }
    return { chosen, mass };
  }

  function applyCoverage() {
    const coverage = Number(slider.value);
    const result = chosenFrames(coverage);
    const { chosen, mass } = result;
    const selectedIds = new Set(chosen.map(frame => frame.id));
    const chronological = [...chosen].sort((a,b)=>a.id-b.id);
    get('[data-threshold-output]').textContent = coverage + '%';
    slider.setAttribute('aria-valuetext', coverage + '% coverage');
    get('[data-selection-result]').textContent = 'Keep '+chosen.length+' of 5 frames · '+(mass/total*100).toFixed(1)+'% coverage';
    const prior = chosen.length===1 ? 0 : (mass-chosen[chosen.length-1].value)/total*100;
    get('[data-selection-minimum]').textContent = 'One fewer · '+prior.toFixed(1)+'% < '+coverage+'%';
    get('[data-selection-math]').textContent = mass.toFixed(2)+' / '+total.toFixed(2)+' = '+(mass/total*100).toFixed(1)+'%';
    get('[data-request-frame-order]').textContent = chronological.map(frame=>two(frame.id)).join(' → ');

    host.querySelectorAll<HTMLElement>('[data-image-id]').forEach(card=>{
      const keep=selectedIds.has(Number(card.dataset.imageId));
      card.dataset.selected=String(keep);
      card.querySelector<HTMLElement>('[data-selection-mark]')!.textContent=keep?'KEEP':'OUT';
    });
    get('[data-selected-history]').innerHTML=chronological.map(frame=>keptRecord(frame)).join('');

    const svg=host.querySelector<SVGSVGElement>('.method-coverage-chart')!;
    const bars=svg.querySelector<SVGGElement>('[data-score-bars]')!;
    const points=svg.querySelector<SVGGElement>('[data-coverage-points]')!;
    const line=svg.querySelector<SVGPolylineElement>('[data-coverage-line]')!;
    const thresholdLine=svg.querySelector<SVGLineElement>('[data-threshold-line]')!;
    const thresholdLabel=svg.querySelector<SVGTextElement>('[data-threshold-label]')!;
    const baseline=176,height=160,left=45,step=106,width=36;
    let cumulative=0;
    const coords:string[]=[];
    const barMarkup:string[]=[];
    const pointMarkup:string[]=[];
    const chartDescription:string[]=[];
    ranked.forEach((frame,index)=>{
      const x=left+index*step;
      const barHeight=frame.value/total*height;
      const kept=index<chosen.length;
      if(kept){
        cumulative+=frame.value;
        const y=baseline-cumulative/total*height;
        coords.push((x+width/2)+','+y);
        pointMarkup.push('<circle cx="'+(x+width/2)+'" cy="'+y+'" r="4.5" class="method-coverage-point"></circle><text x="'+(x+width/2)+'" y="'+(y-10)+'" text-anchor="middle" class="method-chart-value">'+(cumulative/total*100).toFixed(1)+'%</text>');
      }
      chartDescription.push('Frame '+two(frame.id)+': '+(frame.value/total*100).toFixed(1)+'% of the score total, '+(index<chosen.length?'selected':'omitted')+'.');
      barMarkup.push('<rect x="'+x+'" y="'+(baseline-barHeight)+'" width="'+width+'" height="'+barHeight+'" rx="3" class="method-chart-bar"'+(kept?'':' data-omitted="true"')+'></rect><text x="'+(x+width/2)+'" y="'+(baseline+16)+'" text-anchor="middle" class="method-chart-frame">'+two(frame.id)+'</text>');
    });
    bars.innerHTML=barMarkup.join('');
    points.innerHTML=pointMarkup.join('');
    line.setAttribute('points',coords.join(' '));
    get('[data-coverage-description]').textContent=chartDescription.join(' ');
    const y=baseline-coverage/100*height;
    thresholdLine.setAttribute('y1',String(y));
    thresholdLine.setAttribute('y2',String(y));
    thresholdLabel.setAttribute('y',String(Math.min(Math.max(y-7,22),baseline-8)));
    thresholdLabel.textContent='ρ = '+coverage+'%';
  }

  function render(index:number) {
    if(index===previous)return;
    previous=index;
    process.dataset.stage=String(index);
    get('[data-method-title]').textContent=stages[index][1];
    get('[data-method-detail]').textContent=stages[index][2];
    get('[data-method-counter]').textContent=two(index+1)+' / 05';
    visuals.forEach((visual,i)=>{
      visual.hidden=i!==index;
      visual.setAttribute('aria-hidden',String(i!==index));
    });
    buttons.forEach((button,i)=>button.setAttribute('aria-current',i===index?'step':'false'));
  }

  slider.addEventListener('input',applyCoverage);
  slider.addEventListener('change',applyCoverage);
  applyCoverage();

  const manual=()=>motion.reduced||getComputedStyle(sticky).position!=='sticky';
  const offset=()=>Number.parseFloat(getComputedStyle(sticky).top)||0;
  const travel=()=>Math.max(1,host.offsetHeight-sticky.offsetHeight);
  buttons.forEach((button,index)=>button.addEventListener('click',()=>{
    if(manual()){render(index);return}
    if(motion.paused)render(index);
    window.scrollTo({
      top:window.scrollY+host.getBoundingClientRect().top-offset()+travel()*((index+.35)/stages.length),
      behavior:motion.paused?'instant':'smooth',
    });
  }));
  render(0);
  motion.watch(host,()=>{
    if(motion.paused||manual())return;
    const progress=(offset()-host.getBoundingClientRect().top)/travel();
    render(Math.min(stages.length-1,Math.max(0,Math.floor(progress*stages.length))));
  });
}
