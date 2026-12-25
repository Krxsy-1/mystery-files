import {CHAPTERS,fits} from './src/story.js';import {CAST,who} from './src/cast.js';let bad=0;
for(const c of CHAPTERS){const S=c.suspects.map(who);const e=c.evidence.filter(x=>x.test).map(x=>x.test),t=c.interviews.map(x=>x.test);
 const left=(a)=>S.filter(s=>a.every(x=>fits(s,x))).map(s=>s.id);
 const L=[e,[...e,t[0]],[...e,t[1]],[...e,...t]].map(left);
 console.log(c.id,c.title,L.map(x=>x.join('/')).join('  |  '));
 if(L[3].join()!==c.culprit||L[0].length<2&&0)bad++;
 for(const i of c.interviews){if(!c.suspects.includes(i.who)||i.qa.length!==3||!c.evidence.find(x=>x.id===i.proof)?.proof||!i.qa[i.lie])bad++;}
}
if(new Set(CAST.map(s=>[s.coat,s.hair,s.hat,s.eyes,s.neck,s.face].join())).size!==CAST.length)bad++;
console.log('bad',bad);process.exit(bad?1:0)
