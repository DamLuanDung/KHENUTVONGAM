'use strict';
const $=s=>document.querySelector(s), ctx=$('canvas').getContext('2d');
const G=527, END=2940, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const zones=['Trạm Orion','Vành đai Vega','Lõi Helios','Tinh vân Nova'];
const enemies=['Bọ máy','Linh ảnh','Thạch thú','Hồ ly tinh'],bosses=['Robot Atlas','Đô đốc Vực Tối','Hộ Vệ Hư Không','Chúa tể Nova'];
const clans=['Tiên phong','Pháo thủ','Hộ vệ'],colors=['#63ffe1','#ff8861','#ffd574'];
const fresh=()=>({name:'Phi công',clan:0,sm:100,hunts:0,owned:Array(20).fill(0),forge:Array(20).fill(0),wear:Array(5).fill(-1),gold:60,pots:4,atk:0,armor:0,skill:1,points:0,zone:0,quest:0,kills:0,pet:false,x:260,hp:140,ki:100,shards:0,blade:0,chests:0,rank:0});
let p=fresh(),t=0,cam=0,paused=true,started=false,keys={},mobs=[],bolts=[],fx=[],texts=[],msg='',ttl=0,shake=0,action='',audio,auto=false,petCD=0,saveCD=0;
const hp=()=>140+Math.floor((p.sm-100)*.16)+bonus(1)+18*p.armor+(p.clan===2?60:0),ki=()=>100+Math.floor((p.sm-100)*.05)+(suit()>=3?20:0);
const dmg=()=>Math.round((20+Math.floor((p.sm-100)/38)+bonus(0)+bonus(2)+p.atk*5+p.blade*9)*(p.clan===1?1.2:1)*(suit()===5?1.15:1));
const target=()=>[5,6,5,6][p.zone];
const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const platforms=[[505,419,202],[812,330,200],[1140,415,215],[1440,317,185],[1740,412,235],[2070,323,213],[2375,414,156]];
let drops=[];
const strength=()=>p.sm;
const onFloor=()=>p.y===G||platforms.some(([x,y,w])=>p.x>=x&&p.x<=x+w&&p.y===y);
function say(s){msg=s;ttl=2.6}
function spawn(){
 drops=[];cam=clamp(p.x-480,0,END-1200);bolts=[];fx=[];texts=[];mobs=[];auto=false;action='';ttl=0;
 Object.assign(p,{y:G,v:0,dir:1,inv:1,j:0,k:0,l:0,h:0,q:0,dash:0,power:0,swing:0,combo:0,chain:0});
 for(let i=0;i<13;i++){
 let boss=i===9,x=boss?2640:680+(i>9?i-1:i)*161,max=boss?[285,580,1050,1800][p.zone]:[50,105,165,245][p.zone];
 let kind=boss?0:(i>9?i-1:i)%4;
 max=Math.round(max*[1,.85,1.4,1.05][kind]);
 mobs.push({kind,rush:0,aim:0,x,y:G,home:x,hp:max,max,boss,dead:0,hit:0,cd:1,wind:0,dir:-1,i});
 }
}
function burst(x,y,c,n=12){
 for(let i=0;i<n;i++)fx.push({x,y,c,vx:Math.random()*380-190,vy:Math.random()*360-260,life:.18+Math.random()*.45})
}
function text(x,y,s,c='#fff'){texts.push({x,y,s,c,life:1})}
function gain(x,g){
 let oldHP=hp(),oldKI=ki(),before=p.sm;
 p.sm+=x;p.gold+=g;
 p.points+=Math.floor((p.sm-100)/55)-Math.floor((before-100)/55);
 p.hp=Math.min(hp(),p.hp+hp()-oldHP+Math.ceil(x*.09));p.ki+=ki()-oldKI;
 if(before<600&&p.sm>=600)say('600 sức mạnh • Pháo plasma mở thêm hai tia phụ');
}
function kill(m){
 chime(m.boss);
 m.dead=m.boss?24:10;m.hp=0;m.wind=0;
 let x=m.boss?95+50*p.zone:23+13*p.zone,g=m.boss?105+45*p.zone:14+7*p.zone;
 if(!m.boss&&m.kind)x+=5+m.kind*2;
 gain(x,g);reward(m);drops.push({x:m.x,y:G-21,g:Math.ceil(g/3),life:24});p.shards+=m.boss?5:1;
 text(m.x,G-110,'+'+x+' SM   +'+g+' vàng','#ffe391');
 if(p.quest===p.zone+1){
 if(!m.boss&&p.kills<target()){p.kills++;if(p.kills===target())say('Đến cuối đường để hạ '+bosses[p.zone]+' →')}
 if(m.boss&&p.kills>=target()){
 p.quest++;p.kills=0;gain(60+p.zone*40,80+p.zone*40);save();
 if(p.quest===5){modal('<h2>Đã bảo vệ cả bốn trạm</h2><p>Bạn đã đánh bại cả bốn thủ lĩnh. Hãy trở lại các vùng để săn boss, thu thập tinh thạch và rèn vũ khí.</p>'+closeBtn);return}
 say('Đã mở '+zones[p.zone+1]+'!   Đi qua cổng →')
 }}
 save()
}
function hit(m,n){
 if(m.dead)return;
 let crit=Math.random()<(.14+bonus(4)/100);n=Math.round(n*(m.kind===2&&m.hp>m.max/2?.65:1)*(crit?1.7:1)*(p.power?1.55:1));
 impact(crit);m.hp-=n;m.hit=.12;burst(m.x,G-42,colors[p.clan],7);
 text(m.x+Math.random()*32-16,G-(m.boss?155:83),(crit?'✦ ':'')+n,crit?'#ffdc66':'#fff');
 if(m.hp<=0)kill(m)
}
function hurt(n){
 if(p.inv||paused)return;
 n=Math.max(2,n-Math.floor(p.armor*1.5));p.hp=Math.max(0,p.hp-n);p.inv=.65;shake=6;
 text(p.x,p.y-98,'−'+n,'#ff8678');tone(160,45);
 if(!p.hp){auto=false;modal('<h2>Chiến binh gục ngã</h2><p>Bạn vẫn giữ vàng và sức mạnh.</p><button class="gold" onclick="rest();p.x=260;spawn();resume()">Hồi sinh tại trạm</button>',true)}
}
function rest(){p.hp=hp();p.ki=ki()}
function drink(){
 if(p.h||p.hp>=hp())return say('Chưa thể dùng bình máu');
 if(!p.pots)return say('Hết bình máu • Ghé tiệm Mộc An');
 p.pots--;p.h=1.5;p.hp=Math.min(hp(),p.hp+Math.ceil(hp()*.55));burst(p.x,p.y-29,'#75ff9c');tone(420,840);save()
}
function press(k){
 if(paused)return;
 if(k===' '&&onFloor()){p.v=-510;tone(260,480)}
 if(k==='q'&&!p.q){p.q=1.7;p.inv=.27;p.dash=.2;tone(550,100)}
 if(k==='f')interact();
 if(k==='h')drink();
 if(k==='v')soundMenu();if(k==='t')gear();if(k==='b')bag();if(k==='u')upgrade();if(k==='m')atlas();
 if(k==='r'){auto=!auto;say(auto?'Tự luyện • Tự tìm và đánh quái':'Đã tắt tự đánh')}
 if(k==='l'&&!p.l){
 if(p.ki<50)return say('Cần 50 KI');
 p.ki-=50;p.l=18;p.power=7;shake=10;burst(p.x,p.y-42,colors[p.clan],55);tone(110,820,.5);
 for(let m of mobs)if(near(p,m)<255)hit(m,dmg()*2.5)
 }
}
function active(m){return !m.dead&&(!m.boss||p.quest>p.zone+1||(p.quest===p.zone+1&&p.kills>=target()))}
function update(dt){
 const input={...keys};for(let k in handKeys)if(handKeys[k])input[k]=true;
 ttl-=dt;shake=Math.max(0,shake-36*dt);petCD-=dt;
 if((saveCD+=dt)>5){saveCD=0;save()}
 for(let k of ['j','k','l','q','h','inv','power','dash','swing','chain'])p[k]=Math.max(0,p[k]-dt);
 let dx=+!!(input.d||input.arrowright)-!!(input.a||input.arrowleft);
 if(auto&&!dx&&!p.dash&&p.y===G&&!input.w&&!input.arrowup){
 let enemy=mobs.filter(active).sort((a,b)=>near(a,p)-near(b,p))[0];
 if(active(mobs[9])&&p.quest===p.zone+1&&p.kills>=target())enemy=mobs[9];
 if(enemy&&near(enemy,p)>75)dx=Math.sign(enemy.x-p.x)
 }
 if(dx&&!p.dash)p.dir=dx;
 p.x=clamp(p.x+dt*(p.dash?p.dir*980:dx*((p.clan===0?350:280)+bonus(3))),30,END-30);
 if(p.dash)burst(p.x,p.y-29,colors[p.clan],3);
 if((input.w||input.arrowup)&&p.ki>1){p.v=-230;p.ki-=14*dt}else p.v+=dt*1100;
 if(input.s||input.arrowdown)p.v=430;
 let oldY=p.y;
 p.y=clamp(p.y+p.v*dt,145,G);
 if(p.v>=0&&!input.s&&!input.arrowdown)for(let [x,y,w] of platforms){
 if(p.x>=x&&p.x<=x+w&&oldY<=y&&p.y>=y){p.y=y;p.v=0;break}}
 for(let d of drops){
 d.life-=dt;
 if(Math.hypot(d.x-p.x,p.y-22-d.y)<82){p.gold+=d.g;d.life=0;text(d.x,d.y-20,'+'+d.g+' ◆','#ffe667');tone(810,1080,.08)}}
 drops=drops.filter(d=>d.life>0);
 if(p.y===G||p.y===145)p.v=0;
 if(onFloor())p.ki=Math.min(ki(),p.ki+dt*13);
 if(p.x<510)p.hp=Math.min(hp(),p.hp+dt*7);
 cam+=(clamp(p.x-480,0,END-1200)-cam)*Math.min(1,dt*9);
 let foe=mobs.filter(active).sort((a,b)=>near(a,p)-near(b,p))[0];
 if(auto&&foe&&near(foe,p)<110&&!dx)p.dir=Math.sign(foe.x-p.x)||1;
 if((input.j||(auto&&foe&&near(foe,p)<106))&&!p.j){
 p.combo=p.chain?p.combo%3+1:1;p.chain=.85;p.j=.29;p.swing=.21;tone(300,85,.11);
 for(let m of mobs)if(active(m)&&Math.abs(m.x-p.x)<110&&Math.abs(m.y-p.y)<(m.boss?135:85)&&(m.x-p.x)*p.dir>=-30)hit(m,dmg()*(p.combo===3?1.7:1))
 }
 if(input.k&&!p.k&&p.ki>=14){
 p.k=.55;p.ki-=14;bolts.push({x:p.x+30*p.dir,y:p.y-29,vx:p.dir*670,vy:0,life:1.15,c:colors[p.clan]});if(p.sm>=600)for(let offset of [-1,1])bolts.push({x:p.x+30*p.dir,y:p.y-29+offset*10,vx:p.dir*615,vy:offset*50,life:1.1,c:'#ffd981',factor:.28});tone(730,130,.22)
 }
 if(p.pet&&foe&&near(foe,p)<335&&petCD<=0){petCD=Math.max(.6,1.5-.1*p.rank);hit(foe,dmg()*(.7+.14*p.rank));burst(foe.x,G-26,'#ffea93',8)}
 for(let m of mobs){
 if(paused)return;
 if(m.dead){m.dead=Math.max(0,m.dead-dt);if(!m.dead){m.hp=m.max;m.x=m.home;m.cd=1;m.rush=m.aim=0}continue}
 if(!active(m))continue;
 m.hit=Math.max(0,m.hit-dt);m.cd-=dt;
 let delta=p.x-m.x,r=Math.abs(delta);
 if(m.rush>0){
 m.rush-=dt;m.x=clamp(m.x+m.dir*480*dt,520,END-130);
 if(Math.abs(m.x-p.x)<48&&p.y>G-65)hurt(16+6*p.zone);
 }else if(m.aim>0){
 m.aim-=dt;if(m.aim<=0){m.rush=.36;m.cd=2.2}
 }else if(m.kind===1&&r<350&&p.x>515){
 m.dir=Math.sign(delta)||1;
 if(m.cd<=0){
 let a=Math.atan2(p.y-29-G+38,delta);
 bolts.push({x:m.x,y:G-38,vx:Math.cos(a)*225,vy:Math.sin(a)*225,life:1.9,c:'#d565fe',enemy:true,damage:8+5*p.zone});m.cd=2.1}
 }else if(m.kind===3&&r<230&&p.x>515&&m.cd<=0){
 m.dir=Math.sign(delta)||1;m.aim=.55
 }else if(m.wind>0){
 m.wind-=dt;
 if(m.wind<=0){
 for(let a of [-.24,0,.24])bolts.push({x:m.x,y:G-70,vx:330*Math.cos(m.angle+a),vy:330*Math.sin(m.angle+a),life:2.4,c:'#ff645d',enemy:true});
 tone(230,60,.3);m.cd=1.65}
 }else if(r<(m.boss?630:260)&&p.x>515){
 m.dir=Math.sign(delta)||1;
 if(r>(m.boss?80:43))m.x+=m.dir*(m.boss?84:55+p.zone*14)*dt;
 if(m.boss&&m.cd<=0){m.wind=.85;m.angle=Math.atan2(p.y-29-G+70,delta)}
 else if(!m.boss&&r<52&&p.y>G-59&&m.cd<=0){hurt(10+p.zone*6);m.cd=1.25}
 }else{m.x+=(m.home+Math.sin(t+m.i)*44-m.x)*dt;m.dir=Math.cos(t+m.i)>0?1:-1}
 }
 for(let b of bolts){
 b.x+=dt*b.vx;b.y+=dt*b.vy;b.life-=dt;
 if(b.enemy){if(Math.hypot(p.x-b.x,p.y-29-b.y)<37){hurt(b.damage||26+p.zone*10);b.life=0}}
 else for(let m of mobs)if(active(m)&&Math.abs(m.x-b.x)<(m.boss?58:34)&&Math.abs(G-(m.boss?65:32)-b.y)<(m.boss?78:46)){hit(m,dmg()*(1.5+.22*p.skill)*(b.factor||1));b.life=0;break}
 }
 bolts=bolts.filter(b=>b.life>0);
 for(let f of fx){f.x+=dt*f.vx;f.y+=dt*f.vy;f.vy+=dt*390;f.life-=dt}fx=fx.filter(f=>f.life>0);
 for(let a of texts){a.y-=dt*62;a.life-=dt}texts=texts.filter(a=>a.life>0);
 action='';
 if(p.y>G-100){
 if(Math.abs(p.x-180)<90)action='Chỉ huy';
 else if(p.x>=270&&p.x<410)action='Cửa hàng';
 else if(p.x>=410&&p.x<=515)action='Thợ rèn';
 else if(Math.abs(p.x-1510)<95&&!(p.chests&(1<<p.zone)))action='Mở rương';
 else if(p.x>END-170&&p.zone<3)action='Qua cổng';
 else if(p.x<90&&p.zone)action='Quay về';
 }
 $('#act').style.display=action?'block':'none';$('#act').textContent='F · '+(action==='Cửa hàng'?'Mộc An • Mua bán':action==='Thợ rèn'?'Thiết Sơn • Nâng đồ':action)
}
