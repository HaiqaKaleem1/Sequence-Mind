(function(){
var KEY='sequencemind.best.v1',$=function(i){return document.getElementById(i)};
var COL=['#ff4d94','#1e7bff','#ffc400','#00c48c','#8f3dff','#ff7a1a','#00b8d9','#8fd100','#e5222b'];
var cv=$('paint'),g=cv.getContext('2d'),dpr=1,splats=[],raf=0;
var grid=$('grid'),brush=document.createElement('div');brush.id='brush';
brush.innerHTML='<svg viewBox="0 0 60 250"><rect x="22" y="0" width="16" height="152" rx="8" fill="#2a2f3a"/><rect x="26" y="10" width="3" height="120" rx="1.5" fill="#fff" opacity=".3"/><path d="M19 150h22l2 36H17z" fill="#c8cdd6"/><path d="M19 160h22M18 172h24" stroke="#9aa1ad" stroke-width="2"/><path d="M17 186h26C46 208 39 234 30 249 21 234 14 208 17 186z" style="fill:var(--bc)"/></svg>';
var seq=[],at=0,phase='title',run=0,tiles=4,cols=2,longest=0,mistakes=0,best=0,soundOn=false,ctx=null,amb=0;
try{best=parseInt(localStorage.getItem(KEY),10)||0}catch(e){}

function fit(){dpr=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;if(splats.length&&!raf)raf=requestAnimationFrame(frame)}
function ease(t){return 1-Math.pow(1-t,3)}
function back(t){return 1+2.9*Math.pow(t-1,3)+1.9*Math.pow(t-1,2)}
function rnd(a,b){return a+Math.random()*(b-a)}
function mk(x,y,col,r,life,tidy){
  var pts=[],n=16,i,d=[],st=[];
  for(i=0;i<n;i++){var a=i/n*6.283,k=rnd(.72,1.15)*(i%3===0?1.3:1);pts.push({x:Math.cos(a)*r*k,y:Math.sin(a)*r*k})}
  var nd=tidy?7:10+Math.round(r/6);
  for(i=0;i<nd;i++){var a2=rnd(0,6.283),dist=r*(tidy?rnd(1.2,2):rnd(1.3,3.2));d.push({x:Math.cos(a2)*dist,y:Math.sin(a2)*dist,r:Math.max(1.5,r*rnd(.05,.17)*(1.35-dist/(r*3.6)))})}
  for(i=0;i<(tidy?4:6);i++)st.push({a:rnd(0,6.283),len:r*(tidy?rnd(1.3,1.9):rnd(1.7,3)),w:r*rnd(.07,.14)});
  return {x:x,y:y,col:col,r:r,born:performance.now(),life:life,pts:pts,drops:d,st:st};
}
function drawSplat(s,now){
  var age=now-s.born,fd=s.fd||2200,fade=age>s.life-fd?(s.life-age)/fd:1;if(fade<=0)return false;
  var p=Math.min(1,age/340),sc=back(Math.min(1,age/220));
  g.save();g.globalAlpha=fade;g.translate(s.x,s.y);g.fillStyle=s.col;
  g.save();g.scale(sc,sc);
  s.st.forEach(function(t){g.save();g.rotate(t.a);g.beginPath();g.moveTo(0,-t.w);g.lineTo(t.len*ease(p),0);g.lineTo(0,t.w);g.fill();g.restore()});
  var q=s.pts,n=q.length;g.beginPath();g.moveTo((q[n-1].x+q[0].x)/2,(q[n-1].y+q[0].y)/2);
  for(var i=0;i<n;i++){var a=q[i],b=q[(i+1)%n];g.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2)}
  g.closePath();g.fill();
  g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(-s.r*.28,-s.r*.3,s.r*.3,s.r*.15,-.6,0,6.283);g.fill();
  g.restore();
  g.fillStyle=s.col;var e=ease(p);
  s.drops.forEach(function(d){g.beginPath();g.arc(d.x*e,d.y*e,d.r,0,6.283);g.fill()});
  g.restore();return true;
}
function frame(now){
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,innerWidth,innerHeight);
  splats=splats.filter(function(s){return drawSplat(s,now)});
  raf=splats.length?requestAnimationFrame(frame):0;
}
function splat(x,y,col,r,life){splats.push(mk(x,y,col,r,life));if(splats.length>80)splats.shift();if(!raf)raf=requestAnimationFrame(frame)}
function fadeGame(){var n=performance.now();splats.forEach(function(s){if(s.fd===600&&s.life>n-s.born+600)s.life=n-s.born+600})}
function gsplat(x,y,col,r,life,keep){if(!keep)fadeGame();var s=mk(x,y,col,r,life,true);s.fd=600;splats.push(s);if(!raf)raf=requestAnimationFrame(frame)}
function ambient(){splat(rnd(0,innerWidth),rnd(0,innerHeight),COL[Math.floor(rnd(0,9))],rnd(28,90),9000)}

function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function say(t){$('status').textContent=t}
function stats(){$('level').textContent=seq.length;$('longest').textContent=longest;$('best').textContent=best;$('mistakes').textContent=mistakes}

function build(n){
  tiles=n;cols=n===4?2:3;grid.innerHTML='';grid.style.gridTemplateColumns='repeat('+cols+',1fr)';grid.classList.toggle('big',n>4);
  for(var i=0;i<n;i++){
    var b=document.createElement('button');
    b.className='hole';b.type='button';b.dataset.i=i;b.style.setProperty('--hc',COL[i]);b.style.setProperty('--d',(.08*i)+'s');
    b.setAttribute('aria-label','Hole '+(i+1));
    b.innerHTML='<span class="pit"></span><span class="blob"></span><span class="num mk">'+(i+1)+'</span>';
    grid.appendChild(b);
  }
  grid.appendChild(brush);
  document.body.classList.remove('in');void grid.offsetWidth;requestAnimationFrame(function(){document.body.classList.add('in')});
}

function tone(i,low){
  if(!soundOn)return;
  try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
    var o=ctx.createOscillator(),gn=ctx.createGain(),t=ctx.currentTime;
    o.type=low?'sine':'triangle';o.frequency.setValueAtTime(low?140:260*Math.pow(2,i*2/12*1.2),t);
    if(low)o.frequency.exponentialRampToValueAtTime(50,t+.18);
    gn.gain.setValueAtTime(low?.35:.12,t);gn.gain.exponentialRampToValueAtTime(.001,t+(low?.2:.2));
    o.connect(gn);gn.connect(ctx.destination);o.start();o.stop(t+.22);}catch(e){}
}
function center(h){var r=h.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height*.5,w:r.width}}
function pop(i,ms){
  var h=grid.children[i];if(!h)return;h.classList.add('up');tone(i);
  return sleep(ms).then(function(){h.classList.remove('up')});
}
function slam(i,col,ok){
  var h=grid.children[i],x=h.offsetLeft+h.offsetWidth/2,y=h.offsetTop+h.offsetHeight*.52,L=h.offsetHeight*1.2,w=Math.round(h.offsetWidth*.34);
  brush.style.setProperty('--bc',col);brush.querySelector('svg').style.width=w+'px';
  brush.getAnimations().forEach(function(a){a.cancel()});
  brush.animate([
    {transform:'translate('+(x+w*.5)+'px,'+(y-L)+'px) rotate(-26deg)',opacity:1,offset:0,easing:'cubic-bezier(.7,0,1,.6)'},
    {transform:'translate('+x+'px,'+y+'px) rotate(-12deg) scale(1.1,.86)',opacity:1,offset:.38,easing:'ease-out'},
    {transform:'translate('+x+'px,'+(y-w*.5)+'px) rotate(-16deg)',opacity:1,offset:.56},
    {transform:'translate('+(x+w*.5)+'px,'+(y-L)+'px) rotate(-26deg)',opacity:0,offset:1}
  ],{duration:440});
  setTimeout(function(){
    var c=center(h);
    gsplat(c.x,c.y,col,c.w*(ok?.42:.36),ok?1700:3500);
    if(!ok)gsplat(c.x,c.y,'#e5222b',c.w*.14,3500,true);
    h.classList.remove('thud');void h.offsetWidth;h.classList.add('thud');tone(i,true);if(ok)tone(i);
  },165);
}
function cheer(){}

function timing(n){return {on:Math.max(220,640-n*24),gap:Math.max(110,270-n*10)}}
async function nextRound(){
  var id=++run,need=seq.length+1>=5?9:4,grew=need!==tiles;
  if(grew)build(need);
  seq.push(Math.floor(Math.random()*tiles));
  at=0;phase='show';stats();
  fadeGame();say(grew?'Nine holes now. Watch closely.':'Watch the paint.');
  await sleep(seq.length===1?700:850);
  var t=timing(seq.length);
  for(var k=0;k<seq.length;k++){
    if(id!==run)return;
    await pop(seq[k],t.on);await sleep(t.gap);
  }
  if(id!==run)return;
  phase='input';say('Your turn. Slam the brush, '+seq.length+' step'+(seq.length>1?'s':'')+'.');
}
function press(i){
  if(phase!=='input')return;
  if(i===seq[at]){
    slam(i,COL[i],true);at++;
    if(at===seq.length){
      longest=Math.max(longest,seq.length);
      var nb=longest>best;
      if(nb){best=longest;try{localStorage.setItem(KEY,String(best))}catch(e){}}
      phase='show';stats();say(nb&&best>1?'Splat! Longest run yet.':'Splat!');
      var id=run;setTimeout(cheer,350);setTimeout(function(){if(id===run)nextRound()},1100);
    }
  }else{
    phase='over';mistakes++;run++;stats();
    slam(i,'#2a2d36',false);
    var c=grid.children[seq[at]];c.classList.add('up','hint');
    say('Wrong hole. The paint was in hole '+(seq[at]+1)+'. '+(longest?'You got '+longest+' in a row.':'Try again.'));
    $('start').textContent='Play again';
  }
}
function start(){
  run++;seq=[];longest=0;at=0;$('start').textContent='Restart';
  if(phase==='title'){clearInterval(amb);document.body.classList.add('playing');var nw=performance.now();splats.forEach(function(s){s.life=nw-s.born+700})}
  build(4);nextRound();
}

var h1=$('h1');'SequenceMind'.split('').forEach(function(ch,i){var s=document.createElement('span');s.className='tl';s.textContent=ch;s.style.setProperty('--c',COL[i%9]);s.style.setProperty('--r',rnd(-7,7)+'deg');h1.appendChild(s)});
$('bestline').textContent=best?'Your best so far: '+best:'';
grid.addEventListener('pointerdown',function(e){var t=e.target.closest('.hole');if(!t)return;e.preventDefault();press(parseInt(t.dataset.i,10))});
$('play').addEventListener('click',start);$('start').addEventListener('click',start);
document.addEventListener('pointerdown',function(e){if(phase==='title'&&e.target.closest('#title')&&!e.target.closest('button'))splat(e.clientX,e.clientY,COL[Math.floor(rnd(0,9))],rnd(45,80),9000)});
$('snd').addEventListener('click',function(){soundOn=!soundOn;this.textContent='Sound '+(soundOn?'on':'off');this.setAttribute('aria-pressed',soundOn)});
document.addEventListener('keydown',function(e){
  if(e.repeat)return;
  if(e.key>='1'&&e.key<='9'){press(parseInt(e.key,10)-1);return}
  if((e.key==='Enter'||e.key===' ')&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();start()}
});
window.addEventListener('resize',fit);
fit();build(4);stats();
for(var k=0;k<7;k++)setTimeout(ambient,k*160);
amb=setInterval(ambient,320);
})();
