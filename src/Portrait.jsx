import { memo } from 'react';

const COAT = { red: ['#cc2f3b', '#a11f2b'], blue: ['#2f63d0', '#1f48a3'], green: ['#23894f', '#176539'], yellow: ['#f2cb2f', '#cfa50f'] };
const HAIR = { black: '#1f1b26', ginger: '#cf5f1c', blonde: '#edd06a', grey: '#a5adb8' };
const SKIN = [['#f6d3bd', '#e2b196'], ['#e8b48f', '#cf946c'], ['#c98a5f', '#aa6d45'], ['#a26a42', '#84512f'], ['#7d4c2f', '#623820'], ['#5c3623', '#452616']];
const INK = '#14262b';
const JAW = [
  'M30 44C30 27 38 21 50 21S70 27 70 44C70 62 62 74 50 74S30 62 30 44Z',
  'M29 44C29 27 38 21 50 21S71 27 71 44L69 61C67 71 59 75 50 75S33 71 31 61Z',
  'M29 45C29 28 38 21 50 21S71 28 71 45C71 63 57 77 50 77S29 63 29 45Z',
];

function Portrait({ s, wall = true, className = '', close }) {
  const [coat, coatD] = COAT[s.coat];
  const hair = HAIR[s.hair];
  const [skin, skinD] = SKIN[s.skin];
  const delay = { animationDelay: `-${(s.name.charCodeAt(1) * 0.37 + s.mouth) % 7}s` };
  return (
    <svg viewBox={close ? '11 -3 78 103' : '0 0 100 112'} preserveAspectRatio="xMidYMax meet" className={className} style={{ overflow: 'visible' }} aria-hidden="true">
      {wall && [14, 38, 62, 86].map((y) => <path key={y} d={`M-250 ${y}H350`} stroke="#b3cad7" strokeWidth="1.2" />)}

      {/* long hair falls behind the shoulders */}
      {s.long && <path d="M25 46C23 22 36 14 50 14S77 22 75 46C75 62 80 76 77 91H23C20 76 25 62 25 46Z" fill={hair} />}

      {/* coat */}
      <path d="M6 113C6 95 18 87 39 82H61C82 87 94 95 94 113Z" fill={coat} />
      <path d="M39 82 50 108 61 82 57 77H43Z" fill="#fff" />
      <path d="M39 81 30 88 37 95 34 98 49 113H50V108ZM61 81 70 88 63 95 66 98 51 113H50V108Z" fill={coatD} />
      {s.coat === 'green' && <path d="M16 97V113M24 92V113M76 92V113M84 97V113" stroke={coatD} strokeWidth="2.4" />}
      {s.coat === 'blue' && [[20, 100], [80, 100], [26, 107], [74, 107]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="#fff" opacity=".85" />)}
      {s.coat === 'yellow' && <path d="M10 104H34M66 104H90" stroke={coatD} strokeWidth="3" />}

      {/* neck and head */}
      <path d="M42 66H58V80C56 86 44 86 42 80Z" fill={skinD} />
      <ellipse cx="29" cy="48" rx="4.5" ry="6" fill={skinD} />
      <ellipse cx="71" cy="48" rx="4.5" ry="6" fill={skinD} />
      <path d={JAW[s.jaw]} fill={skin} />

      {/* beard sits under the mouth */}
      {s.face === 'beard' && <path d="M29 47C32 55 36 57 41 57C45 54 55 54 59 57C64 57 68 55 71 47C73 68 62 83 50 83S27 68 29 47Z" fill={hair} />}

      {/* fringe */}
      {s.long
        ? <path d="M28 47C26 25 36 15 50 15S74 25 72 47C69 39 65 33 56 28C48 34 35 34 28 47Z" fill={hair} />
        : <path d="M28 43C24 24 36 14 52 15C68 14 76 26 72 43C70 37 69 33 66 30C56 33 42 33 35 29C31 32 30 37 28 43Z" fill={hair} />}

      {/* face */}
      <path d={['M36 41Q41 38 45 41M55 41Q59 38 64 41', 'M36 39 45 42M55 42 64 39', 'M36 42 45 39.5M55 39.5 64 42'][s.brow]} stroke={s.hair === 'blonde' || s.hair === 'grey' ? skinD : hair} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <ellipse cx="41" cy="48" rx="4.6" ry="3.8" fill="#fff" />
      <ellipse cx="59" cy="48" rx="4.6" ry="3.8" fill="#fff" />
      <g className="gaze" style={delay}><circle cx="41" cy="48" r="2.3" fill={INK} /><circle cx="59" cy="48" r="2.3" fill={INK} /></g>
      <g className="lids" style={delay}><ellipse cx="41" cy="48" rx="5" ry="4.2" fill={skinD} /><ellipse cx="59" cy="48" rx="5" ry="4.2" fill={skinD} /></g>
      <path d="M50 48C49 52 47 55 47.5 56.5Q50 58.5 53 56.5" stroke={skinD} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d={['M43 65Q50 69 57 65', 'M43 66H57', 'M44 67Q50 63 56 67', 'M44 65Q52 69 58 63'][s.mouth]} stroke={s.face === 'beard' ? '#fff' : '#7a2430'} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {s.face === 'moustache' && <path d="M50 58C45 56 38 58 34 64C40 66 47 65 50 62C53 65 60 66 66 64C62 58 55 56 50 58Z" fill={hair} stroke={skinD} strokeWidth=".6" />}

      {/* eyewear */}
      {s.eyes === 'glasses' && (
        <g fill="#fff" fillOpacity=".28" stroke={INK} strokeWidth="2">
          <circle cx="40.5" cy="48" r="7.6" /><circle cx="59.5" cy="48" r="7.6" /><path d="M48 47Q50 45 52 47M33 47 28 45M67 47 72 45" fill="none" />
        </g>
      )}
      {s.eyes === 'sunglasses' && (
        <g fill={INK}>
          <path d="M28 43H72V46L69 47C69 54 66 56 60 56S52 54 51.5 48H48.5C48 54 46 56 40 56S31 54 31 47L28 46Z" />
          <path d="M35 47 39 46 36 52ZM55 47 59 46 56 52Z" fill="#7f98a0" />
        </g>
      )}

      {/* neckwear */}
      {s.neck === 'tie' && <path d="M46 82H54L52.6 88 56 104 50 111 44 104 47.4 88Z" fill={INK} />}
      {s.neck === 'bow' && <path d="M50 84.5 37 77V95L50 88 63 95V77ZM46.5 82H53.5V90H46.5Z" fill={INK} />}
      {s.neck === 'scarf' && (
        <g><path d="M33 76C40 84 60 84 67 76L71 86C62 97 38 97 29 86Z" fill="#fff" stroke={INK} strokeWidth="1.4" /><path d="M56 90 67 87 71 111H59Z" fill="#fff" stroke={INK} strokeWidth="1.4" />
          <path d="M38 80 35 91M47 83 46 94M57 82 58 93M59 98 69 96M60 104 70 102" stroke="#7a4bb0" strokeWidth="3" /></g>
      )}

      {/* headwear */}
      {s.hat === 'fedora' && (
        <g><path d="M30 28C29 10 36 3 43 5Q50 9 57 5C64 3 71 10 70 28Z" fill="#4b4e63" /><path d="M30 21H70V29H30Z" fill={INK} /><path d="M15 29C26 24 74 24 85 29C80 37 20 37 15 29Z" fill="#4b4e63" /></g>
      )}
      {s.hat === 'beanie' && (
        <g><circle cx="50" cy="4" r="6" fill="#7a4bb0" /><path d="M27 31C26 13 37 7 50 7S74 13 73 31Z" fill="#fff" stroke={INK} strokeWidth="1.2" /><path d="M31 19H69" stroke="#7a4bb0" strokeWidth="4" />
          <rect x="25" y="25" width="50" height="10" rx="4" fill="#7a4bb0" /></g>
      )}
      {s.hat === 'cap' && (
        <g><path d="M28 32C27 14 36 7 50 7S73 14 72 32Z" fill="#6f7f88" /><path d="M42 32C41 20 45 12 50 10S59 20 58 32Z" fill="#fff" /><path d="M26 31C34 26 66 26 74 31C78 37 72 39 50 36C28 39 22 37 26 31Z" fill="#3d4a52" /><circle cx="50" cy="7" r="2.4" fill="#3d4a52" /></g>
      )}
    </svg>
  );
}
export default memo(Portrait);
