// Original line icons and drink artwork, entirely local.
const icons={
 sale:'M3 21h18M4 17h16l-1-9H5zM8 8V3h8v5M8 12h3m4 0h1M7 17v4m10-4v4',
 tables:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 bills:'M5 3l2 1.5L9.5 3 12 4.5 14.5 3 17 4.5 19 3v18l-2-1.5-2.5 1.5-2.5-1.5L9.5 21 7 19.5 5 21zM9 9h6m-6 4h6',
 stats:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',
 menu:'M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-6 3v4',
 gear:'M9.5 3l.6-1h3.8l.8 2.5 2 .9 2.3-1.1 2.6 3.1-1.5 2.3.4 2.1 2 1.4-1 3.8-2.5.1-1.6 1.6-.2 2.5-3.8.9-1.4-2.1-2.4-.3-2 1.4-3.1-2.6 1-2.4-.8-2L2 13V9l2.5-.6 1.1-2.1-.8-2.1L8 2.6l1.5.4M15.7 12a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 0 1 7.4 0',
 search:'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M6 18L18 6',
 cash:'M2 5h20v14H2zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 12h.5m13 0h.5',
 bank:'M3 8h18L12 3zM5 11v6m5-6v6m4-6v6m5-6v6M3 20h18',
 card:'M2 5h20v14H2zM2 10h20M6 15h4',
 mix:'M4 7h16l-4-4M20 17H4l4 4',
 table:'M3 7h18v5H3zM6 12l-2 8m14-8 2 8M9 12v4h6v-4',
 users:'M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4a4 4 0 0 1 0 7m1 3q4 0 4 6',
 down:'M6 9l6 6 6-6',next:'M9 6l6 6-6 6',back:'M15 6l-6 6 6 6',
 edit:'M4 20l4-1 12-12-3-3L5 16zM14 7l3 3M12 20h8',
 note:'M20 13l-7 7H4V4h16zM13 20v-7h7M8 8h8M8 12h2',
 print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6zM18 11h.2',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 check:'M4 12l5 5 11-11',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
 cup:'M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1-2 6M7 3v2m4-3v3m4-2v2',
 cocktail:'M3 5h18l-9 10zM12 15v6m-4 0h8M7 9h10M13 9l5-7',
 star:'M12 2l2.8 7 7.2 3-7.2 3-2.8 7-2.8-7L2 12l7.2-3z',
 save:'M12 2L4 5v7q0 6 8 10 8-4 8-10V5zM8 12l3 3 5-6',
 dots:'M5 12h.05M12 12h.05M19 12h.05',
 discount:'M5 19L19 5M10 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
};
function icon(name,size=19){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${name==='dots'?4:1.8}"><path d="${icons[name]}"/></svg>`}
const lantern=`<svg width="35" height="46" viewBox="0 0 40 54" fill="none" stroke="#efc781" stroke-width="1.55" aria-hidden="true"><path d="M20 0v6m-7 0h14v4H13zM13 10C-3 16 1 32 15 37h10C39 32 43 16 27 10zM16 10Q3 23 17 37m7-27q13 13-1 27M20 10v27M14 38h12v3H14zM20 41v12m-3-9v7m6-7v7"/><path d="M5 20q15 5 30 0M5 27q15 5 30 0" opacity=".55"/></svg>`;
const palettes=[
 ['#ecdace','#b1612a','#381716',0],['#e1e8ce','#f7e291','#afbe66',1],['#f5e3b9','#ffe785','#ee951f',2],['#d4e8da','#dfeb72','#75ad45',0],
 ['#f6e9ce','#fffee1','#efcb7e',2],['#f6d7cc','#ffa124','#c92332',0],['#f7dec1','#ffce38','#ef531c',3],['#ecdbca','#dc7331','#9a2630',1],
 ['#f2d5d9','#ff987a','#cb3150',4],['#d5e6ea','#62d9dc','#0b81a9',2],['#eee1c5','#ffc958','#c06f21',1],['#e1e5d1','#c6e39b','#57945b',3],
 ['#eee1d4','#b97d4d','#572d22',5]];
function artwork(index,key){
 const i=index<0?12:index,[bg,a,b,shape]=palettes[i],p='d'+key;
 const [outline,liquidTop,base]=[
  ['M42 29L46 98Q64 103 82 98L86 29Z',36,95],
  ['M34 47L39 98Q64 104 89 98L94 47Z',54,94],
  ['M43 28C45 48 27 62 43 76Q64 92 85 76C101 62 83 48 85 28Z',34,86],
  ['M27 38Q35 68 64 68Q93 68 101 38Z',43,68],
  ['M24 33L64 70L104 33Z',38,70],
  ['M32 43L37 79Q38 93 63 93Q88 93 89 79L94 43Z',46,93]][shape];
 const y=liquidTop;
 const fruit=(x,y,r,orange=false)=>`<g transform="translate(${x} ${y}) rotate(-22)"><circle r="${r}" stroke="${orange?'#df7a13':'#659339'}" stroke-width="2.6" fill="${orange?'#ffb436':'#c5df67'}"/><circle r="${r-2}" stroke="#fff4cc" stroke-width="1.7" fill="none"/>${Array.from({length:8},(_,k)=>`<path d="M0 0L0 -${r-2}" stroke="#fffee1" stroke-width="1.1" transform="rotate(${k*45})"/>`).join('')}<circle r="2.1" fill="#fffbe2"/></g>`;
 const leaf=(x,y,r,c)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0Q-12-12 0-27Q12-14 0 0" fill="${c}"/><path d="M0 0L0-23m0 14 5-6m-5 2-4-5" stroke="#dfef9e" opacity=".65" fill="none" stroke-width="1"/></g>`;
 const mint=(x,y)=>leaf(x,y,-60,'#44864a')+leaf(x,y,8,'#217057')+leaf(x,y,54,'#71a73d');
 const cherry=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0Q-4-14 12-21" stroke="#607039" stroke-width="1.7" fill="none"/><circle r="7" fill="#b32e37"/><circle cx="-2" cy="-2" r="2" fill="#ff9b87"/></g>`;
 const pineapple=`<g transform="translate(83 38) rotate(24)"><path d="M-3 4L1-30 9 0 22-25 11 4" fill="#2e7151"/><path d="M-11-8L14-18 5 14Z" fill="#ffc842"/><path d="M-11-8L14-18" stroke="#b27a2d" stroke-width="4"/></g>`;
 const star=`<g transform="translate(76 39)" fill="#844528">${Array.from({length:8},(_,j)=>`<path transform="rotate(${j*45})" d="M0 0Q-6-6 0-13Q6-6 0 0" stroke="#bb7542"/>`).join('')}</g>`;
 const ice=Array.from({length:8},(_,k)=>`<g transform="translate(${48+((k*17)%32)} ${y+7+Math.floor(k/2)*14}) rotate(${k*31-20})"><rect x="-7" y="-7" width="14" height="14" rx="3" stroke="#fff" fill="#fff" stroke-opacity=".5" fill-opacity=".24"/><path d="M-5 3v-8h7" fill="none" stroke="#fff" opacity=".58" stroke-width="1.7"/></g>`).join('');
 const garnish=[fruit(84,32,13),fruit(42,48,14)+mint(73,53),pineapple+fruit(42,35,11),mint(53,33)+fruit(81,32,12),pineapple+cherry(48,30),fruit(43,32,14,true)+cherry(77,28),fruit(88,37,13,true)+leaf(94,35,12,'#478961'),mint(50,50)+cherry(83,49),cherry(84,34)+cherry(72,32),fruit(81,33,16,true)+leaf(47,32,-32,'#528944'),fruit(86,49,14)+leaf(47,50,-24,'#477749'),star, ''][i];
 const stem=shape>=2&&shape!==5;
 return `<div class="picture" style="background:${bg}"><svg aria-hidden="true" viewBox="0 0 128 112">
 <defs><linearGradient id="${p}liquid" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
 <linearGradient id="${p}glass"><stop stop-color="#fff" stop-opacity=".8"/><stop offset=".21" stop-color="#fff" stop-opacity=".06"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".6"/></linearGradient>
 <clipPath id="${p}clip"><path d="${outline}"/></clipPath></defs>
 <ellipse cx="65" cy="102" rx="${stem?29:33}" ry="4" fill="#653c1d" opacity=".12"/>
 ${stem?`<path d="M64 ${base-6}V99" stroke="white" stroke-width="5"/><path d="M66 ${base-6}V99" stroke="#928b77" opacity=".55"/><ellipse cx="64" cy="99" rx="19" ry="3" fill="#ffffff9c" stroke="white"/>`:''}
 ${shape===5?'<path d="M89 51Q119 51 105 72Q99 79 88 79" stroke="white" fill="none" stroke-width="7"/>':''}
 ${[0,2,3,4,5,9].includes(i)?'<path d="M65 75L73 15 86 9" fill="none" stroke="#42483e" stroke-width="3.2" stroke-linejoin="round"/>':''}
 <path d="${outline}" fill="#ffffff50" stroke="#988a7666" stroke-width="2.5"/>
 <g clip-path="url(#${p}clip)"><path d="M18 ${y}H110V${base}H18Z" fill="url(#${p}liquid)"/>
 ${[4,6,8,11,12].includes(i)?'':ice}
 ${i===3?fruit(59,64,13)+leaf(78,90,-20,'#448449')+leaf(57,80,-80,'#589847'):''}
 <ellipse cx="64" cy="${y}" rx="39" ry="${i===11||i===4||i===12?6:2.8}" fill="${i===11||i===4?'#fffce8':'#ffffff65'}"/>
 <path d="${outline}" fill="url(#${p}glass)"/>
 <path d="${outline}" fill="none" stroke="#ffffffc9" stroke-width="3.5"/>
 ${shape<3?`<path d="M${shape===1?42:49} ${y+3}l1 18m2 6v6" stroke="white" stroke-width="2.8" stroke-linecap="round" opacity=".78"/>`:''}
 </g>${garnish}</svg></div>`;
}
