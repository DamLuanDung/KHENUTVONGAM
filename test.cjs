const fs=require('fs'),vm=require('vm'),assert=require('assert');
let els={},mem={},noop=()=>{},canvas=new Proxy({createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
function el(id){return els[id]??={style:{},append:noop,getContext:()=>canvas,classList:{remove:noop},value:'Test'}}
let env={document:{querySelector:el,createElement:el,querySelectorAll:()=>[]},localStorage:{setItem:(k,v)=>mem[k]=v,getItem:k=>mem[k]},performance,console,requestAnimationFrame:noop,confirm:()=>true,onkeydown:null,onkeyup:null,onblur:null,onpagehide:null,assert};
vm.runInNewContext(['gear.js','game.js','sound.js','art.js','camera.js','ui.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
draw();create();selectClan(2);begin();assert.equal(hp(),200);update(.02);draw();press('f');assert(paused);assert(dialog.innerHTML.includes('Nhận nhiệm vụ'));p.quest=1;resume();
keys.d=true;for(let i=0;i<25;i++)update(.02);keys={};assert(action==='Cửa hàng');interact();assert(paused);buy('pots',20,'gold');assert.equal(p.pots,5);resume();
press(' ');update(.02);assert(p.y<G);press('q');update(.02);assert(p.dash);press('l');assert(p.power);draw();
for(let i=0;i<4;i++){
 assert.equal(p.zone,i);
 p.x=1510;update(.02);interact();assert(p.chests&(1<<i));assert(!active(mobs[9]));
 for(let j=0;j<target();j++)hit(mobs[j],9999);
 assert(active(mobs[9]));p.x=2390;p.y=G;p.v=0;p.power=0;keys={};
 for(let j=0;j<120;j++){update(.02);draw()}
 assert(mobs[9].cd>0);hit(mobs[9],99999);assert.equal(p.quest,i+2);
 if(i<3)travel(i+1)
}
assert(paused);assert(dialog.innerHTML.includes('bảo vệ cả bốn trạm'));resume();buy('pet',180,'gold');buy('rank',5,'shards');buy('blade',6,'shards');buy('atk',1,'points');assert(p.pet&&p.rank&&p.blade&&p.atk);
bag();upgrade();atlas();menu();save();let data=read();assert.equal(data.quest,5);start(data);p.inv=0;hurt(9999);assert(locked&&paused);rest();spawn();resume();assert(!paused);
start(fresh());p.x=620;p.quest=1;keys.j=true;for(let i=0;i<55;i++)update(.02);assert(mobs[0].dead);keys={k:true};update(.02);assert(p.ki<100);assert(bolts.length);draw();
start(fresh());keys={};p.x=560;press(' ');for(let i=0;i<36;i++)update(.016);assert.equal(p.y,419);assert(onFloor());
keys.s=true;for(let i=0;i<24;i++)update(.016);assert.equal(p.y,G);keys={};
p.quest=1;press('r');for(let i=0;i<110;i++)update(.016);assert(mobs[0].dead);assert(p.gold>=74);press('r');p.x=mobs[0].x;update(.016);assert(!drops.length);assert(p.gold>=79);
localStorage.setItem('thienvuc_02',JSON.stringify({...fresh(),lv:9,quest:4,zone:3,blade:6}));localStorage.setItem('thienvuc_03','');localStorage.setItem('thienvuc_04','');localStorage.setItem('cbkg_01','');assert.equal(read().blade,6);assert.equal(read().zone,3);
for(let i=0;i<4;i++)bag(i);
let migrated=decode(JSON.stringify({name:'An',lv:9,xp:25,gold:123,quest:4,zone:3,blade:6}));
assert.equal(migrated.sm,1465);assert.equal(migrated.gold,123);assert.equal(migrated.blade,6);
start(fresh());gain(54,0);assert.equal(p.points,0);gain(1,0);assert.equal(p.points,1);
assert(!('lv' in p)&&!('xp' in p));assert.equal(p.sm,155);p.gold=10000;p.shards=999;
for(let i=0;i<5;i++){gearAction(i,'buy');gearAction(i,'wear');assert.equal(p.wear[i],i)}
assert.equal(suit(),5);assert.equal(ki(),122);assert.equal(hp(),174);let oldHit=dmg();
for(let i=0;i<6;i++)gearAction(0,'forge');assert.equal(p.forge[0],5);assert(dmg()>oldHit);
gearAction(0,'wear');assert.equal(suit(),4);assert.equal(p.wear[0],-1);
p.quest=5;gearAction(5,'buy');gearAction(5,'wear');assert.equal(p.wear[0],-1);
gain(445,0);gearAction(5,'wear');assert.equal(p.wear[0],5);resume();keys={k:true};update(.02);assert.equal(bolts.length,3);save();
let back=read();assert.equal(back.wear[0],5);assert.equal(back.forge[0],5);assert.equal(back.sm,600);
start(fresh());keys={};for(let i=0;i<3;i++)hit(mobs[i],9999);assert.equal(p.owned.filter(Boolean).length,1);
assert.equal(mobs.length,13);assert.equal(mobs[3].kind,3);p.x=mobs[3].x-120;mobs[3].cd=0;update(.02);assert(mobs[3].aim>0);
start(fresh());p.x=700;mobs[1].cd=0;update(.02);assert(bolts.some(b=>b.enemy));draw();
start(fresh());keys={};p.gold=200;p.shards=3;p.x=340;update(.02);press('f');assert(dialog.innerHTML.includes('Tiệm Mộc An'));gear(0,'store');
gearAction(0,'buy','store');assert.equal(p.gold,120);assert(p.owned[0]);gearAction(0,'wear','store');
gearAction(0,'sell','store');assert.equal(p.gold,120);assert(p.owned[0]);
resume();p.x=478;update(.02);assert.equal(action,'Thợ rèn');press('f');assert(dialog.innerHTML.includes('Sau rèn +7 công'));
gearAction(0,'forge','smith');assert.equal(p.shards,0);assert.equal(p.forge[0],1);assert.equal(bonus(0),7);
gearAction(0,'forge','smith');assert.equal(p.forge[0],1);assert.equal(read().forge[0],1);
resume();p.x=340;update(.02);press('f');gearAction(0,'wear','store');gearAction(0,'sell','store');assert(p.owned[0]);
gearAction(1,'buy','store');assert.equal(p.gold,40);confirm=()=>false;gearAction(1,'sell','store');assert(p.owned[1]);assert.equal(p.gold,40);
confirm=()=>true;gearAction(1,'sell','store');assert(!p.owned[1]);assert.equal(p.gold,80);assert.equal(read().gold,80);
resume();p.quest=5;for(let z=0;z<4;z++){p.zone=z;spawn();p.x=478;update(.02);assert.equal(action,'Thợ rèn');p.x=340;update(.02);assert.equal(action,'Cửa hàng')}
console.log('PASS');
`,env)
