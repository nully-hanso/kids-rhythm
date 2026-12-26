/* 별점의 그림. 둥근 별 셋을 한 줄로 그린다. 끝난 화면과 첫 화면의 동그라미가 같은 별을 쓴다. 움직임과 크기는 star.css */
import{HUE}from'./bg.js';
/* 별 하나, 100×100 칸. 선 이음을 둥글게 굵게 그려 끝이 뾰족하지 않다 */
export const STAR='M'+Array.from({length:10},(_,i)=>{const a=Math.PI*(i/5-.5),r=i%2?21:33;return(50+r*Math.cos(a)).toFixed(1)+' '+(52+r*Math.sin(a)).toFixed(1)}).join('L')+'Z';
const one=(i,on)=>`<g transform="translate(${i*92} ${i===1?0:14})"><g class="star${on?' on':''}" style="--i:${i}"><path class="hole" d="${STAR}"/>${on?`<g class="lit"><path class="edge" d="${STAR}"/><path class="gold" d="${STAR}"/><path class="shine" d="M36 40Q41 30 49 28"/></g>`:''}</g></g>`;
/* n 받은 별 0~3 */
export const stars=n=>`<svg class="stars" viewBox="0 0 284 114" aria-hidden="true">${[0,1,2].map(i=>one(i,i<n)).join('')}</svg>`;
/* 연주하기의 단계 도 개 걸 윷 모: 세모, 네모, 오각형, 육각형, 별에 글자 한 자. 한 가지 색으로만 채운다 */
const poly=(n,y,R,r=R)=>Array.from({length:r<R?n*2:n},(_,i,m=r<R?n*2:n)=>{const a=Math.PI*(2*i/m-.5)+(n===4?Math.PI/4:0),q=i%2?r:R;return(50+q*Math.cos(a)).toFixed(1)+','+(y+q*Math.sin(a)).toFixed(1)}).join(' ');
const SHAPE=[['도',poly(3,63,57),67,38],['개',poly(4,50,64),50,46],['걸',poly(5,53,50),54,42],['윷',poly(6,50,50),50,44],['모',poly(5,54,53,31),55,40]];
export const badge=i=>{const[c,p,y,z]=SHAPE[i];return`<svg class="badge" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${p}"/><text x="50" y="${y}" dy=".36em" font-size="${z}">${c}</text></svg>`};
/* 소개하는 그림: 쿵, 덕, 덩 하나를 크게. k 0 쿵, 1 덕, 2 덩 */
export const signPic=(k,look)=>{const on=[k!==1,k!==0];return`<svg class="sign" viewBox="0 0 100 100" aria-hidden="true">${look==='음표'?`<path d="M64 8V${on[0]?78:42}" stroke="#13284c" stroke-width="5"/>`+[78,42].map((y,i)=>on[i]?`<ellipse cx="46" cy="${y}" rx="20" ry="14" transform="rotate(-18 46 ${y})" fill="${HUE[i]}"/>`:'').join(''):(on[0]?`<circle cx="50" cy="50" r="33" fill="none" stroke="${HUE[0]}" stroke-width="13"/>`:'')+(on[1]?`<rect x="42" y="2" width="16" height="96" fill="${HUE[1]}"/>`:'')}</svg>`};
/* 끝난 화면에 들어온 뒤 별이 켜지는 때(초). 합주의 둘째, 셋째, 넷째 박에 하나씩. 소리도 이때 낸다 */
export const lightAt=(n,spb)=>[1,2,3].slice(0,n).map(b=>b*spb);
