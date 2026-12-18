const $=id=>document.getElementById(id),board=$('board'),pop=$('pop'),key='retro84v1',rules=['고정','아래로','위로','왼쪽으로','오른쪽으로','좌우 모으기','상하 모으기','좌우 나누기','상하 나누기','중앙 모으기']
let g,W,H,pick=-1,active=false,tick,last=0,combo=0,busy=false
function shuffle(a){for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// 통수 대신 쓰는 단일 그림 9종과 보너스 금괴
const motifs=[
 ['하트','#ed344c','#8e1437','M25 50C19 44 3 33 3 22C3 9 18 5 25 17C32 5 47 9 47 22C47 33 31 44 25 50Z','M9 23Q9 16 15 16'],
 ['복주머니','#ffbd21','#953c11','M17 18L11 7L23 10L32 5L39 9L33 18C56 42 43 51 25 51S-6 42 17 18Z','M10 33Q12 27 17 25','<path stroke="#ba252a" stroke-width="5" d="M16 18H34"/><path fill="#d64221" d="M25 25L35 35L25 45L15 35Z"/>'],
 ['종이학','#4099fa','#173883','M2 16L11 9L21 27L42 6L36 29L48 23L27 49L13 33L10 16Z','M14 33L36 29L27 47M21 27L26 43'],
 ['복숭아','#ff829e','#af2856','M25 7C29 15 46 17 45 33Q44 48 25 48Q5 48 5 32Q5 21 25 7Z','M12 30Q13 24 20 21','<path fill="#52af49" stroke="#176238" stroke-width="2" d="M25 47Q8 35 2 38Q6 53 25 50Q44 54 48 37Q35 39 25 47Z"/><path stroke="#d33969" stroke-width="2" fill="none" d="M26 11Q36 25 28 36"/>'],
 ['홍등','#e6351a','#912311','M16 8H34V13C50 16 50 39 34 41V46H16V41C0 39 0 16 16 13Z','M16 13H34M16 41H34M21 14Q12 26 21 40M29 14Q38 26 29 40','<path stroke="#e48a0a" stroke-width="4" d="M25 48V54"/>'],
 ['찻주전자','#11b5ab','#005563','M14 22L3 16L9 35L15 39Q19 52 36 45L40 40Q51 38 47 22Q44 16 37 21L29 17V11H22V17Z M38 26Q46 20 41 34H39Z','M16 22H35M19 30Q17 35 22 39'],
 ['보자기','#9862df','#522780','M24 16Q6 -1 9 16L20 22Q-8 43 11 49H39Q56 43 30 22Q49 8 36 7Q30 7 24 16Z','M18 22H31M21 26L13 40M27 26Q34 37 33 44'],
 ['복고양이','#ff9933','#762d12','M6 25L7 8L19 16Q25 14 31 16L43 8L44 25Q54 49 25 49Q-4 49 6 25Z','M10 36L4 35M40 36L46 35','<path d="M11 29Q15 22 19 29M31 29Q35 22 39 29M19 36Q22 41 25 35Q28 41 31 36" fill="none" stroke="#542311" stroke-width="3"/>'],
 ['정자','#13955f','#064835','M3 18Q14 20 25 6Q36 20 47 18L40 27H36V43H42V49H8V43H14V27H10Z M20 27V43H30V27Z','M10 23H40M14 46H36'],
 ['금괴','#f4a616','#8d4109','M3 21 14 26Q16 8 25 8T36 26L47 21Q44 39 36 44H14Q6 39 3 21Z','M11 29Q25 36 39 29M20 20Q21 14 26 14']
]
function picture(n){
let ink='#162856',red='#ba1c16',green='#086b3d',s=''
function glyph(t,y,size,c){s+='<text x="25" y="'+y+'" font-family="Malgun Gothic, Apple SD Gothic Neo, Noto Sans CJK KR, Microsoft YaHei, sans-serif" text-anchor="middle" font-weight="900" stroke="'+c+'" stroke-width="'+(t==='萬'||t==='發'?size*.026:size*.045)+'" stroke-linejoin="round" font-size="'+size+'" fill="'+c+'">'+t+'</text>'}
if(n<=9){glyph('一二三四五六七八九'[n-1],25,28,ink);glyph('萬',54,29,red)}
else if(n<=18||n===36){
const [name,color,line,d,detail,extra=""]=motifs[n===36?9:n-10]
s='<title>'+name+'</title><g stroke-linejoin="round" stroke-linecap="round"><path fill="'+color+'" stroke="'+line+'" stroke-width="2.6" d="'+d+'"/><path fill="none" stroke="#fff4b7" stroke-width="2.4" d="'+detail+'"/>'+extra+'</g>'
}
else if(n<=27){
let k=(n-1)%9+1,rows=[0,[1],[1,1],[1,1,1],[2,2],[2,1,2],[2,2,2],[1,3,3],[2,2,2,2],[3,3,3]][k]
rows.forEach((m,r)=>{for(let j=0;j<m;j++){
let x=25+(j-(m-1)/2)*(m==2?20:14)+(k==3?(r-1)*11:0),y=29+(r-(rows.length-1)/2)*Math.min(23,54/rows.length),size=Math.min(20,24/rows.length,20/m),c=(k%2&&r==0||k==5&&r==1)?red:green
s+='<g transform="translate('+x+' '+y+')" fill="'+c+'">'+'<rect x="-5" y="-'+size+'" width="10" height="'+size*2+'" rx="3"/><path d="M-3 0h6" stroke="#fff998" stroke-width="2"/></g>'
}})
}else glyph(['東','南','西','北','□','發','中','福'][n-28],43,40,n==33?green:n>=34?red:ink)
return '<svg viewBox="0 0 50 60">'+s+'</svg>'
}
function path(a,b){
let x=a%W,y=Math.floor(a/W),u=b%W,v=Math.floor(b/W)
function clear([i,j],[k,l]){
let dx=Math.sign(k-i),dy=Math.sign(l-j)
while(i!=k||j!=l){i+=dx;j+=dy;let p=j*W+i;if(i>=0&&i<W&&j>=0&&j<H&&p!=a&&p!=b&&g.a[p])return false}return true}
let A=[x,y],B=[u,v]
for(let z of [true,false])for(let t=-1;t<=(z?W:H);t++){
let C=z?[t,y]:[x,t],D=z?[t,v]:[u,t]
if(clear(A,C)&&clear(C,D)&&clear(D,B))return [A,C,D,B]
}}
function pair(){for(let i=0;i<g.a.length;i++)if(g.a[i])for(let j=i+1;j<g.a.length;j++)if(g.a[i]==g.a[j]&&path(i,j))return [i,j]}
function stacked(l){return [2,4,6,8].includes(l)}
function restoreBoard(){
 if(!stacked(g.l)&&g.under?.some(Boolean)){
  const empty=g.a.flatMap((n,i)=>n?[]:[i])
  for(const n of g.under)if(n)g.a[empty.shift()]=n
  g.under.fill(0)
 }
 resume()
}
function stackTiles(){
 g.under=g.a.map(()=>0)
 if(!stacked(g.l))return
 const depth=g.l<5?1:2
 for(let side of [0,1])for(let edge of [0,1])for(let y=0;y<depth;y++)for(let x=0;x<3;x++){
  const at=(r,c)=>(edge?H-1-r:r)*W+(side?W-1-c:c)
  g.under[at(H/2-1-y,2+x)]=g.a[at(y,x)]
  g.a[at(y,x)]=0
 }
}
function uncover(i){g.a[i]=g.under[i];g.under[i]=0}
function ensure(force=false){
if(!g.a.some(Boolean))return
if(!force&&pair())return
let ids=g.a.map((n,i)=>n?i:-1).filter(i=>i>=0),nums=ids.map(i=>g.a[i])
for(let k=0;k<15;k++){shuffle(nums);ids.forEach((i,j)=>g.a[i]=nums[j]);if(pair())break}
if(!pair()){
 // Include buried tiles when no exposed pair can be connected.
 const i=ids[0]
 if(ids.length===1){g.a[i?0:1]=g.under[i];g.under[i]=0}
 else{
  const j=ids[1],k=ids.find(p=>p!==i&&g.a[p]===g.a[i])
  if(k!==undefined){[g.a[j],g.a[k]]=[g.a[k],g.a[j]]}
  else{const h=g.under.indexOf(g.a[i]);[g.a[j],g.under[h]]=[g.under[h],g.a[j]]}
 }
}
$('msg').textContent=force?'패를 섞었어':'연결할 패가 없어 자동으로 섞었어'
}
function shift(){
if(stacked(g.l))return
function pack(vertical,mode){
let len=vertical?H:W
for(let i=0;i<(vertical?W:H);i++){
let ids=Array.from({length:len},(_,j)=>vertical?j*W+i:i*W+j)
function move(ix,end){
 const piles=ix.filter(p=>g.a[p]).map(p=>[g.a[p],g.under[p]])
 const offset=end?ix.length-piles.length:0
 ix.forEach((p,j)=>{[g.a[p],g.under[p]]=piles[j-offset]||[0,0]})
}
if(mode<2)move(ids,mode);else{move(ids.slice(0,len/2),mode==2);move(ids.slice(len/2),mode==3)}
}}
let l=g.l
if(l==1||l==2)pack(true,l==1)
if(l==3||l==4)pack(false,l==4)
if(l>=5)pack(l==6||l==8,l==7||l==8?3:2)
if(l==9)pack(true,2)
}
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function save(){try{localStorage.setItem(key,JSON.stringify(g))}catch{$('msg').textContent='저장 불가 · 브라우저 설정 확인'}}
function clock(){
let t=Math.ceil(g.t)
$('bar').value=g.t
$('time').textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
}
function draw(){
pick=-1
W=g.w;H=g.h;g.under??=g.a.map(()=>0)
board.style.gridTemplateColumns='repeat('+W+',minmax(0,1fr))'
board.style.gridTemplateRows='repeat('+H+',minmax(0,1fr))'
board.style.setProperty('--ratio',W/(H*1.23))
board.innerHTML=g.a.map((n,i)=>n?'<button class="tile'+(g.under[i]?' stack':'')+'" aria-label="'+(g.under[i]?'두 겹 ':'')+'패 '+n+'" data-i="'+i+'">'+picture(n)+'</button>':'<div></div>').join('')
$('stage').textContent=String(g.l+1).padStart(2,'0')
$('score').textContent=String(g.s).padStart(5,'0')
$('left').textContent=(g.a.filter(Boolean).length+g.under.filter(Boolean).length)+'장'
$('rule').textContent=stacked(g.l)?'2층 고정':rules[g.l]
$('hint').innerHTML='<i>🔍</i>힌트 '+g.hints
$('mix').innerHTML='<i>⤨</i>섞기 '+g.mix
$('hint').disabled=!g.hints;$('mix').disabled=!g.mix;clock()
}
function modal(title,body,opts,hide=true){
active=false;last=0;board.classList.toggle('hidden',hide)
pop.querySelector('h2').textContent=title;pop.querySelector('p').innerHTML=body
pop.classList.remove("levels")
let d=pop.querySelector('div');d.replaceChildren()
for(let [name,f] of opts){let b=document.createElement('button');b.textContent=name;b.onclick=()=>{pop.close();f()};d.append(b)}
pop.showModal()
}
function resume(){draw();board.classList.remove('hidden');active=true;tick=performance.now();save()}
function start(l=0,s=0,hints=3,mix=3){
let w=[14,16,18,14,16,16,18,18,18,18][l],h=l<3?6:8
let types=shuffle(Array.from({length:36},(_,i)=>i+1)).slice(0,w*h/4)
g={w,h,l,s,base:s,hints,mix,t:300,a:shuffle([...types,...types,...types,...types])}
W=w;H=h;stackTiles();$('msg').textContent='같은 패 두 장을 골라줘 · 스페이스바로 일시정지'
if(stacked(l))$('msg').textContent='②는 두 장이 겹친 패야 · 맨 위 그림끼리 연결해 줘'
ensure();resume()
}
function retry(){start(g.l,g.base,g.hints,g.mix)}
function chooseStage(hasSave){
 const options=rules.map((rule,l)=>[(l+1)+'단계',()=>start(l)])
 options.push(['돌아가기',menu])
 modal('단계 선택','0점 · 힌트 3개 · 섞기 3개로 시작해.'+(hasSave?'<br>단계를 고르면 기존 이어하기가 바뀌어.':''),options,false)
 pop.classList.add('levels')
 const buttons=pop.querySelector('div').children
 rules.forEach((rule,l)=>{
  const label=document.createElement('small')
  label.textContent=stacked(l)?'2층 · 고정':'평면 · '+rule
  if(stacked(l))buttons[l].classList.add('double')
  buttons[l].append(label)
 })
}
function menu(){
let prev=JSON.parse(read(key)||'null'),opts=[]
if(prev?.next)opts.push(["이어하기 "+(prev.l+2)+"단계",()=>advance(prev)])
else if(prev&&!prev.free&&prev.t>0&&prev.a.some(Boolean))opts.push(['이어하기 '+(prev.l+1)+'단계',()=>{g=prev;restoreBoard()}])
const hasSave=opts.length>0
opts.push(['새 게임',()=>start()],['단계 선택',()=>chooseStage(hasSave)])
modal('🏮 복고 사천성','같은 패를 두 번 이하로 꺾어 연결해 봐.<br>판 바깥으로도 연결할 수 있어!<br>첫판 84장 · 총 10단계 · 단계마다 5분<br>단계 완료 시 힌트와 섞기 각각 +1<br>최고 점수 '+(read(key+'best')||0),opts,false)
}
function pause(){if(!active||busy)return;save();modal('잠깐 쉬는 중','현재 기록을 저장했어.',[['계속하기',resume],['처음 화면',menu]])}
function advance(result){start(result.l+1,result.s,result.hints,result.mix)}
function finish(win){
if(win&&!g.next){g.hints++;g.mix++;g.next=g.l<9;draw()}
active=false;save()
if(g.s>Number(read(key+'best')))try{localStorage.setItem(key+'best',g.s)}catch{}
modal(win?(g.l==9?'축하해! 10단계 완료':'단계 성공!'):'시간 종료',g.s+'점'+(win?'<br>힌트 +1 · 섞기 +1':''),win&&g.l<9?[['다음 단계',()=>advance(g)]]:[[win?'새 게임':'다시 도전',win?()=>start():retry],['처음 화면',menu]],false)
}
board.onclick=e=>{
let b=e.target.closest('.tile');if(!active||busy||!b)return
let i=+b.dataset.i
board.querySelectorAll('.hint,.sel').forEach(t=>t.classList.remove('hint','sel'))
if(i==pick){pick=-1;return}
let route=pick>=0&&g.a[pick]==g.a[i]&&path(pick,i)
if(!route){pick=i;b.classList.add('sel');return}
busy=true
let a=pick,pts=route.map(([x,y])=>[(x<0?-.18:x>=W?W+.18:x+.5)*100/W,(y<0?-.15:y>=H?H+.15:y+.5)*100/H].join(',')).join(' ')
board.insertAdjacentHTML('beforeend','<svg id="trace" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+pts+'" stroke="#fff536" stroke-width=".75" fill="none"/></svg>')
uncover(a);uncover(i)
let now=performance.now();combo=last&&now-last<3000?combo+1:1;last=now
g.s+=100+20*(combo-1);g.t=Math.min(300,g.t+1)
$('msg').textContent=(combo>1?combo+' 콤보 · ':'')+'+'+(100+20*(combo-1))+'점'
shift();ensure();save()
setTimeout(()=>{busy=false;draw();if(!g.a.some(Boolean))finish(true);else if(document.hidden)pause()},165)
}
$('hint').onclick=()=>{if(!active||busy||!g.hints)return;g.hints--;draw();pair().forEach(i=>board.children[i].classList.add('hint'));save()}
$('mix').onclick=()=>{if(!active||busy||!g.mix)return;g.mix--;ensure(true);draw();save()}
$('pause').onclick=pause
$('reset').onclick=()=>{if(active&&!busy)modal('다시 시작할까?','이번 단계에서 얻은 점수는 사라져.',[['취소',resume],['다시 시작',retry]])}
pop.oncancel=e=>e.preventDefault()
document.onkeydown=e=>{if(e.code!='Space'||e.repeat||pop.classList.contains('levels'))return;e.preventDefault();if(active)pause();else if(pop.open&&pop.querySelector('h2').textContent=='잠깐 쉬는 중'){pop.close();resume()}}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
setInterval(()=>{if(!active)return;let now=performance.now(),old=g.t;tick??=now;if(!busy)g.t=Math.max(0,g.t-(now-tick)/1000);tick=now;clock();if(!g.t)finish(false);else if(Math.floor(old)!=Math.floor(g.t))save()},100)
let stored=read(key);g={w:14,h:6,l:0,s:0,t:300,mix:3,hints:3,a:Array.from({length:84},(_,i)=>1+i%21)};draw();menu()
