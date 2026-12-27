/* 별점의 그림. 둥근 별 셋을 한 줄로 그린다. 끝난 화면과 첫 화면의 동그라미가 같은 별을 쓴다. 움직임과 크기는 star.css */
import{HUE}from'./bg.js';
/* 별 하나, 100×100 칸. 선 이음을 둥글게 굵게 그려 끝이 뾰족하지 않다 */
export const STAR='M'+Array.from({length:10},(_,i)=>{const a=Math.PI*(i/5-.5),r=i%2?21:33;return(50+r*Math.cos(a)).toFixed(1)+' '+(52+r*Math.sin(a)).toFixed(1)}).join('L')+'Z';
const one=(i,on)=>`<g transform="translate(${i*92} ${i===1?0:14})"><g class="star${on?' on':''}" style="--i:${i}"><path class="hole" d="${STAR}"/>${on?`<g class="lit"><path class="edge" d="${STAR}"/><path class="gold" d="${STAR}"/><path class="shine" d="M36 40Q41 30 49 28"/></g>`:''}</g></g>`;
/* n 받은 별 0~3 */
export const stars=n=>`<svg class="stars" viewBox="0 0 284 114" aria-hidden="true">${[0,1,2].map(i=>one(i,i<n)).join('')}</svg>`;
/* 연주하기의 단계 도 개 걸 윷 모: 세모, 네모, 오각형, 육각형, 하트. 글자 없이 한 가지 색으로만 채운다. 아이 화면에서는 도형으로만 부르고 도개걸윷모라는 이름은 쓰지 않는다 */
const poly=(n,y,R)=>Array.from({length:n},(_,i)=>{const a=Math.PI*(2*i/n-.5)+(n===4?Math.PI/4:0);return(50+R*Math.cos(a)).toFixed(1)+','+(y+R*Math.sin(a)).toFixed(1)}).join(' ');
const SHAPE=[['세모',poly(3,63,57)],['네모',poly(4,50,64)],['오각형',poly(5,53,50)],['육각형',poly(6,50,50)],['하트',Array.from({length:48},(_,i)=>{const a=i*Math.PI/24;return(50+3.1*16*Math.sin(a)**3).toFixed(1)+','+(47-3.1*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))).toFixed(1)}).join(' ')]];
export const shapeOf=i=>SHAPE[i][0],badge=i=>`<svg class="badge" viewBox="0 0 100 100" role="img" aria-label="${shapeOf(i)}"><polygon points="${SHAPE[i][1]}"/></svg>`;
/* 소개하는 그림: 쿵, 덕, 덩 하나를 크게. k 0 쿵, 1 덕, 2 덩. 음표는 바로 뒤 시범의 음(한 박)과 같은 찬 머리 */
export const signPic=(k,look)=>{const on=[k!==1,k!==0];return`<svg class="sign" viewBox="0 0 100 100" aria-hidden="true">${look==='음표'?`<path d="M64 8V${on[0]?78:42}" stroke="#13284c" stroke-width="5"/>`+[78,42].map((y,i)=>on[i]?`<ellipse cx="47" cy="${y}" rx="20" ry="14" transform="rotate(-18 47 ${y})" fill="${HUE[i]}"/>`:'').join(''):(on[0]?`<circle cx="50" cy="50" r="33" fill="none" stroke="${HUE[0]}" stroke-width="13"/>`:'')+(on[1]?`<rect x="42" y="2" width="16" height="96" fill="${HUE[1]}"/>`:'')}</svg>`};
/* 카드에 넣는 치는 것 한 마디: 동그라미 쿵, 막대 덕, 겹치면 덩, 점은 쉼. 나눈 박은 조금 작게 그리고 자리를 더 준다 */
const mk=c=>'·~'.includes(c)?'<circle cx="10" cy="20" r="2.6" fill="#8ba0bd"/>':(c!=='덕'?'<circle cx="10" cy="20" r="7.4" fill="none" stroke="#e0282c" stroke-width="4"/>':'')+(c!=='쿵'?'<rect x="7.5" y="5" width="5" height="30" rx="1" fill="#1264e6"/>':'');
export const barPic=s=>{let x=0;const g=s.split(' / ').map(b=>{const k=b.length>1?.75:1,at=x;x+=20*k*b.length;return[...b].map((c,i)=>`<g transform="translate(${at+20*k*i} ${20-20*k}) scale(${k})">${mk(c)}</g>`).join('')}).join('');return`<svg class="bar" viewBox="0 0 ${x} 40" aria-hidden="true">${g}</svg>`};
/* 카드의 별 셋 */
export const starRow=n=>[0,1,2].map(i=>`<s${i<n?' class="on"':''}><svg viewBox="0 0 24 24"><path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.8l-6.1 3.3 1.2-6.9-5-4.8 6.9-.9z"/></svg></s>`).join('');
/* 끝난 화면에 들어온 뒤 별이 켜지는 때(초). 합주의 둘째, 셋째, 넷째 박에 하나씩. 소리도 이때 낸다 */
export const lightAt=(n,spb)=>[1,2,3].slice(0,n).map(b=>b*spb);
/* 임시: 연습의 상자. 그림이 오면 이것만 바꾼다 */
export const CHEST='<svg class="chest" viewBox="0 0 200 170" aria-hidden="true"><path d="M18 78 30 14Q32 4 44 4H156Q168 4 170 14L182 78Z" fill="#f4c95d"/><path d="M14 80H186V156Q186 166 176 166H24Q14 166 14 156Z" fill="#ffd978"/><path d="M88 80V108H112V80Z" fill="#fff"/></svg>';
