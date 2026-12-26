/* 별점의 그림. 둥근 별 셋을 한 줄로 그린다. 끝난 화면과 첫 화면의 동그라미가 같은 별을 쓴다. 움직임과 크기는 star.css */
/* 별 하나, 100×100 칸. 선 이음을 둥글게 굵게 그려 끝이 뾰족하지 않다 */
export const STAR='M'+Array.from({length:10},(_,i)=>{const a=Math.PI*(i/5-.5),r=i%2?21:33;return(50+r*Math.cos(a)).toFixed(1)+' '+(52+r*Math.sin(a)).toFixed(1)}).join('L')+'Z';
const one=(i,on)=>`<g transform="translate(${i*92} ${i===1?0:14})"><g class="star${on?' on':''}" style="--i:${i}"><path class="hole" d="${STAR}"/>${on?`<g class="lit"><path class="edge" d="${STAR}"/><path class="gold" d="${STAR}"/><path class="shine" d="M36 40Q41 30 49 28"/></g>`:''}</g></g>`;
/* n 받은 별 0~3 */
export const stars=n=>`<svg class="stars" viewBox="0 0 284 114" aria-hidden="true">${[0,1,2].map(i=>one(i,i<n)).join('')}</svg>`;
/* 끝난 화면에 들어온 뒤 별이 켜지는 때(초). 합주의 둘째, 셋째, 넷째 박에 하나씩. 소리도 이때 낸다 */
export const lightAt=(n,spb)=>[1,2,3].slice(0,n).map(b=>b*spb);
