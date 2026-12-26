/* node test.mjs */
import{stars,lightAt,STAR}from'./star.js';import assert from'node:assert/strict';
for(const n of[0,1,2,3]){const s=stars(n);assert.equal(s.split('class="hole"').length-1,3);assert.equal(s.split('class="gold"').length-1,n);assert.equal(lightAt(n,.7).length,n)}
assert.deepEqual(lightAt(3,1),[1,2,3]);
const p=STAR.match(/-?[\d.]+/g).map(Number);assert(p.length===20&&p.every(v=>v>=16&&v<=84)); /* 선 두께 16을 더해도 칸 안 */
console.log('별점 모두 통과');
