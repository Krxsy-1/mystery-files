import {buildCase,stillPossible,levelFor,scoreCase} from './src/engine.js';
const kinds={};let bad=0;
for(let n=1;n<=30;n++){let len=0,need=0,t0=performance.now(),mx=0;
 for(let r=0;r<300;r++){const t=performance.now();const c=buildCase(n);mx=Math.max(mx,performance.now()-t);
  const p=stillPossible(c,c.statements.length); if(p.length!==1||p[0]!==c.culprit)bad++;
  if(!c.liar){const q=stillPossible(c,c.needed);if(q.length!==1||q[0]!==c.culprit)bad++;
   for(let o=1;o<=c.statements.length;o++)if(!stillPossible(c,o).includes(c.culprit))bad++}
  else if(c.statements.filter(s=>!s.hits.includes(c.culprit)).length!==1)bad++;
  if(new Set(c.lineup.map(s=>s.name)).size!==c.lineup.length)bad++;
  c.statements.forEach(s=>kinds[s.kind]=(kinds[s.kind]||0)+1);len+=c.statements.length;need+=c.needed}
 console.log(n,levelFor(n).count,levelFor(n).liar?'LIAR':'',levelFor(n).time+'s','avg',(len/300).toFixed(1),'need',(need/300).toFixed(1),'max ms',mx.toFixed(1))}
console.log({bad,kinds});console.log(scoreCase({n:3,timeLeft:40.6,sealed:2,liar:false,streak:2}));
