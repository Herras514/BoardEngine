/* Presentation only: game coordinates and graph remain unchanged. */
const BoardCamera=(()=>{
 const modes=[['air','Aérea',0,1],['north','Norte',225,.68],['south','Sur',45,.68],['west','Oeste',135,.68],['east','Este',315,.68]];
 let mode=modes[2];try{mode=modes.find(m=>m[0]===localStorage.getItem('board.camera'))||mode}catch{}
 function projectAt(p,w,a,t){const x=p.x-w.x-w.w/2,y=p.y-w.y-w.h/2;return{x:x*Math.cos(a)-y*Math.sin(a),y:(x*Math.sin(a)+y*Math.cos(a))*t}}
 function inverseAt(p,w,a,t){const y=p.y/t;return{x:p.x*Math.cos(a)+y*Math.sin(a)+w.x+w.w/2,y:-p.x*Math.sin(a)+y*Math.cos(a)+w.y+w.h/2}}
 function spriteRect(x,y,w,h,ax=.5,ay=1){return {left:x-w*ax,top:y-h*ay}}
 function project(p,w){return projectAt(p,w,mode[2]*Math.PI/180,mode[3])}
 function bounds(w){const pts=[{x:w.x,y:w.y},{x:w.x+w.w,y:w.y},{x:w.x,y:w.y+w.h},{x:w.x+w.w,y:w.y+w.h}].map(p=>project(p,w));return{w:2*Math.max(...pts.map(p=>Math.abs(p.x)))+120,h:2*Math.max(...pts.map(p=>Math.abs(p.y)))+120}}
 function depth(p,w){return Math.max(0,Math.min(1,project(p,w).y/bounds(w).h+.5))}
 function transform(g,w){g.scale(1,mode[3]);g.rotate(mode[2]*Math.PI/180);g.translate(-w.x-w.w/2,-w.y-w.h/2)}
 function markers(g,w){const x=w.x+w.w/2,y=w.y+w.h/2;for(const [px,py,a,color] of [[x,w.y-30,0,'#39e568'],[w.x-30,y,-90,'#ad62ff'],[x,w.y+w.h+30,180,'#389aff'],[w.x+w.w+30,y,90,'#ff4949']]){g.save();g.translate(px,py);g.rotate(a*Math.PI/180);g.beginPath();g.moveTo(0,-22);g.lineTo(-19,14);g.lineTo(19,14);g.closePath();g.fillStyle=color;g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.restore()}}
 function mount(change){const bar=document.getElementById('cameraModes');for(const m of modes){const b=document.createElement('button');b.type='button';b.title=m[1];b.setAttribute('aria-label','Vista '+m[1]);b.dataset.mode=m[0];b.innerHTML=`<svg viewBox="0 0 36 30" aria-hidden="true"><g transform="translate(18 17) scale(1 ${m[3]}) rotate(${m[2]})"><rect x="-10" y="-10" width="20" height="20" rx="2" fill="#526985" stroke="currentColor"/><path d="M-8 0H8M0 -8V8" stroke="currentColor"/><path d="M0 -15L-4 -10H4Z" fill="#39e568"/></g><path d="M18 5V16" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="5" r="3" fill="currentColor"/></svg><span>${m[1]}</span>`;b.onclick=()=>{mode=m;try{localStorage.setItem('board.camera',m[0])}catch{}update();change()};bar.append(b)}function update(){for(const b of bar.children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode[0]))}update()}
 return {project,projectAt,inverseAt,spriteRect,bounds,depth,transform,markers,mount};
})();
