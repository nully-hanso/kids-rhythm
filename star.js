/* 별점의 그림. 둥근 별 셋을 한 줄로 그린다. 끝난 화면과 첫 화면의 동그라미가 같은 별을 쓴다. 움직임과 크기는 star.css */
import{HUE}from'./bg.js';
/* 별 하나, 100×100 칸. 선 이음을 둥글게 굵게 그려 끝이 뾰족하지 않다 */
export const STAR='M'+Array.from({length:10},(_,i)=>{const a=Math.PI*(i/5-.5),r=i%2?21:33;return(50+r*Math.cos(a)).toFixed(1)+' '+(52+r*Math.sin(a)).toFixed(1)}).join('L')+'Z';
const one=(i,on)=>`<g transform="translate(${i*92} ${i===1?0:14})"><g class="star${on?' on':''}" style="--i:${i}"><path class="hole" d="${STAR}"/>${on?`<g class="lit"><path class="edge" d="${STAR}"/><path class="gold" d="${STAR}"/><path class="shine" d="M36 40Q41 30 49 28"/></g>`:''}</g></g>`;
/* n 받은 별 0~3 */
export const stars=n=>`<svg class="stars" viewBox="0 0 284 114" aria-hidden="true">${[0,1,2].map(i=>one(i,i<n)).join('')}</svg>`;
/* 윷가락 넷. 배(밝은 쪽)가 위로 온 것의 수: 도 1, 개 2, 걸 3, 윷 4, 모 0. i 단계 0~4 */
export const yut=i=>`<svg class="yut" viewBox="0 0 68 52" aria-hidden="true">${[0,1,2,3].map(k=>k<(i+1)%5?`<rect class="flat" x="${k*17+2}" y="2" width="13" height="48" rx="6"/>`:`<rect class="back" x="${k*17+2}" y="2" width="13" height="48" rx="6"/><path d="${[13,26,39].map(y=>`M${k*17+5.5} ${y-3}l6 6m0-6l-6 6`).join('')}"/>`).join('')}</svg>`;
/* 리듬의 이름 자리: 한 마디를 악보의 기호로. name은 읽어 주는 소리(core.js의 soundOf) */
export const pat=(p,name)=>`<svg class="pat" viewBox="0 0 250 44" role="img" aria-label="${name}"><rect width="250" height="44" rx="8" fill="#edf2f7"/>${p[0].map(b=>`<circle cx="${14+b*60}" cy="22" r="9" fill="none" stroke="${HUE[0]}" stroke-width="5"/>`).join('')}${p[1].map(b=>`<rect x="${11+b*60}" y="4" width="6" height="36" fill="${HUE[1]}"/>`).join('')}</svg>`;
/* 소개하는 그림: 쿵, 덕, 덩 하나를 크게. k 0 쿵, 1 덕, 2 덩 */
export const signPic=(k,look)=>{const on=[k!==1,k!==0];return`<svg class="sign" viewBox="0 0 100 100" aria-hidden="true">${look==='음표'?`<path d="M64 8V${on[0]?78:42}" stroke="#13284c" stroke-width="5"/>`+[78,42].map((y,i)=>on[i]?`<ellipse cx="46" cy="${y}" rx="20" ry="14" transform="rotate(-18 46 ${y})" fill="${HUE[i]}"/>`:'').join(''):(on[0]?`<circle cx="50" cy="50" r="33" fill="none" stroke="${HUE[0]}" stroke-width="13"/>`:'')+(on[1]?`<rect x="42" y="2" width="16" height="96" fill="${HUE[1]}"/>`:'')}</svg>`};
/* 끝난 화면에 들어온 뒤 별이 켜지는 때(초). 합주의 둘째, 셋째, 넷째 박에 하나씩. 소리도 이때 낸다 */
export const lightAt=(n,spb)=>[1,2,3].slice(0,n).map(b=>b*spb);
