const C=ctx,pi=Math.PI,seed=i=>Math.abs(Math.sin(i*873.53)*967.74)%1;
function box(x,y,w,h,c,r=0){C.fillStyle=c;C.beginPath();C.roundRect(x,y,w,h,r);C.fill()}
function oval(x,y,w,h,c){C.fillStyle=c;C.beginPath();C.ellipse(x,y,w,h,0,0,pi*2);C.fill()}
function poly(c,...a){C.fillStyle=c;C.beginPath();for(let i=0;i<a.length;i+=2)C.lineTo(a[i],a[i+1]);C.closePath();C.fill()}
function line(c,w,...a){C.beginPath();C.strokeStyle=c;C.lineWidth=w;for(let i=0;i<a.length;i+=2)C.lineTo(a[i],a[i+1]);C.stroke()}
function label(s,x,y,size=16,c='#fff',align='center'){C.textAlign=align;C.font='bold '+size+'px Arial';C.fillStyle='#06132899';C.fillText(s,x+1,y+2);C.fillStyle=c;C.fillText(s,x,y)}
function place(x,y,s=1,d=1){C.save();C.translate(x,y);C.scale(s*d,s)}
function pixelOval(x,y,w,h,c){
 for(let i=-h;i<=h;i+=4){let a=Math.round(w*Math.sqrt(1-i*i/h/h)/4)*4;if(a)box(x-a,y+i,a*2,4,c)}
}
const atmos=[
 ['#030b25','#30397d','#50e4fc','#3273db','#10235b'],
 ['#0f0828','#684589','#ffa4f0','#ae52c4','#351659'],
 ['#210d26','#aa474d','#ffb76f','#e34e37','#592140'],
 ['#090d22','#22676f','#aaffcc','#25a597','#10394e']];
function halo(x,y,r,color){
 const light=C.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,color);light.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,light)
}
function cosmos(intro=false){
 const [top,bottom,lit,mid,night]=atmos[p.zone],sky=C.createLinearGradient(0,0,0,675);
 sky.addColorStop(0,top);sky.addColorStop(1,bottom);box(0,0,1200,675,sky);
 halo(610,310,450,'#8736e343');halo(1120,160,410,mid+'96');
 for(let i=0;i<225;i++){
 let x=(seed(i*7)*1250+2500-cam*.08-t*(1+i%5)*1.7)%1250,y=seed(i*3+2)*670;
 C.globalAlpha=.55+.39*Math.sin(t*1.5+i*4);box(x,y,1+i%2,1+i%2,i%4?'#fff':lit);
 if(i%29===0){line('#ccfaff',1,x-5,y,x+5,y);line('#ccfaff',1,x,y-5,x,y+5)}
 }
 C.globalAlpha=1;
 let x=intro?879:858-cam*.08,y=intro?259:186,r=intro?234:103;
 place(x,y,r/200);C.rotate(-.32);
 halo(0,0,306,lit+'99');
 function orbit(front){
 for(let [a,w,col] of [[374,3,'#aff6ff8a'],[354,22,lit+'57'],[337,6,'#fdfbffcc'],[303,37,lit+'53'],[272,3,'#ffffff88']]){
 C.beginPath();C.ellipse(0,0,a,a*.215,0,front?0:pi,front?pi:2*pi);C.strokeStyle=col;C.lineWidth=w;C.stroke()}
 }
 orbit(false);
 const shade=C.createRadialGradient(102,-134,1,60,-94,301);
 shade.addColorStop(0,'#fbffff');shade.addColorStop(.21,lit);shade.addColorStop(.51,mid);shade.addColorStop(.85,night);shade.addColorStop(1,'#030e2a');
 oval(0,0,202,202,lit);oval(0,0,200,200,shade);
 C.save();C.beginPath();C.arc(0,0,200,0,pi*2);C.clip();
 for(let i=0;i<37;i++){let b=seed(i+52)*400-200;oval(50*Math.sin(i),b,130+seed(i)*155,1+seed(i+7)*10,i%2?'#e7ffff15':'#18226124')}
 C.restore();orbit(true);C.restore();
 for(let i=0;i<3;i++){let q=(t*180+i*413)%1690-120,h=80+i*145-q*.28;line('#bffaff44',1,q-125,h+35,q,h);line('#fff',2,q-13,h+4,q,h)}
}
function fighter(x,y,s){
 place(x,y,s);C.rotate(-.51);
 for(let side of [-1,1]){
 place(0,0,1,1);C.scale(1,side);
 let len=245+12*Math.sin(26*t);
 poly('#24bfff40',-81,21,-len-92,38,-78,54);
 poly('#39edff',-91,25,-len,38,-87,47);
 poly('#fff',-89,29,-len+83,37,-93,42);
 poly('#070f2b',105,3,-95,131,-134,123,-81,32,-119,23,-90,0);
 poly('#566694',92,7,-98,120,-121,118,-56,21);
 poly('#bfdaf1',97,3,-94,104,-114,108,-44,22);
 poly('#eefcff',92,4,-70,74,-23,15);
 poly('#ff6f48',-49,66,-103,109,-117,111,-80,59);
 poly('#213760',-31,49,-108,99,-89,69);
 poly('#1d294b',-72,79,-20,82,-88,91,-118,87);
 line('#76ffff',2,-103,84,-45,83);
 box(-98,20,86,31,'#101c3b',5);box(-88,23,85,17,'#819abb',3);
 box(-99,26,9,19,'#9effff',2);
 poly('#dce9ff',-44,14,-98,8,-137,62,-79,43);
 poly('#293e65',-62,15,-105,38,-91,12);
 poly('#ff7b54',-99,9,-120,39,-111,34,-91,8);
 C.restore()
 }
 poly('#111b37',-98,0,-68,-33,60,-29,187,0,60,29,-68,33);
 poly('#a6b7dc',-91,0,-52,-28,67,-24,184,0,67,24,-52,28);
 poly('#eefaff',-91,0,-52,-28,67,-24,184,0);
 poly('#ff693c',72,-12,174,0,72,12,93,0);
 poly('#152646',-47,0,-3,-22,47,-17,88,0,47,17,-3,22);
 poly('#38d9fa',-31,0,5,-17,44,-13,73,0,36,12,7,14);
 poly('#fff',8,-15,43,-11,62,-3,26,-6);
 poly('#214675',-23,0,7,1,36,11,7,14);
 line('#efffff',3,-6,-19,4,0,-6,19);
 halo(-105,0,38,'#30dcffbb');C.restore()
}
function ledge(x,y,w,h,z){
 box(x,y,w,h,'#090e24');box(x,y,w,6,z[2]);box(x,y+7,w,7,'#37517a');
 for(let i=0;i<w-15;i+=78){
 let u=x+i,a=Math.min(74,w-i-2);
 box(u,y+16,a,h-19,'#1b2845');box(u+3,y+18,a-6,8,'#344866');
 box(u+6,y+29,Math.min(a-10,25),3,z[2]);if(h>50){
 line('#35496b',3,u+5,y+42,u+26,y+59,u+26,y+130);box(u+40,y+52,21,55,'#08152e');
 for(let j=0;j<5;j++)box(u+44,y+57+j*10,13,3,'#253c60')
 }}
}
function scene(){
 cosmos();const z=atmos[p.zone];
 fighter(1290-(t*75%1600),175+42*Math.cos(t*.57),.21);
 for(let layer=0;layer<2;layer++)for(let i=0;i<40;i++){
 let x=i*65-cam*(.22+layer*.35),y=290+seed(i+layer*9)*147+layer*57;
 if(x< -100||x>1250)continue;
 let c=layer?'#121e3b':z[4];box(x,y,78,535-y,c);box(x+11,y-14,40,16,c);
 if(i%3===0){line(c,4,x+19,y,x+19,y-64);box(x+16,y-67,6,6,'#ff8965')}
 for(let j=0;j<4;j++)for(let k=0;k<3;k++)if(seed(i+j*7+k*5)>.4)box(x+8+k*16,y+12+j*13,7,4,z[2]+'8a')
 }
 place(-cam,0);
 for(let x of [68,296,1520,2350]){
 box(x-32,393,64,137,'#1c2a47');box(x-28,401,56,121,'#415779');box(x-21,413,42,107,'#13243a');box(x-15,419,30,4,z[2]);
 for(let i=0;i<4;i++)box(x-27+i*16,397,6,6,'#ff8855')
 }
 ledge(-8,G,END+16,160,z);
 for(let [x,y,w] of platforms)if(x+w>cam&&x<cam+1200)ledge(x,y,w,47,z);
 for(let a of drops){let y=a.y+Math.sin(t*5)*4;pixelOval(a.x,y,10,10,'#b26e29');pixelOval(a.x,y-2,8,8,'#ffdc46');box(a.x-2,y-7,4,10,'#fff7be')}
 if(!(p.chests&(1<<p.zone))){box(1482,G-40,56,40,'#9f542d',7);box(1482,G-26,56,6,'#ffd15b');box(1505,G-25,10,12,'#ffec99');label('✦',1510,G-50+5*Math.sin(t*4),25,'#ffdb78')}
 for(let x of [60,END-83]){
 if(x===60&&!p.zone||x!==60&&p.zone===3)continue;
 let c=x===60||p.quest>p.zone+1?'#86ffed':'#b0a3a3';
 oval(x,G-62,36,62,'#153c577d');for(let j=0;j<14;j++)oval(x+36*Math.cos(t+j*.45),G-62+61*Math.sin(t+j*.45),5,6,c);
 label(x===60?'Trở về':'Cổng sao',x,G-134,16,c)}
 C.restore()
}
const hair=[
['...#......#....','...##...##..#..','.#.##..##..##..','.#######.####..','..##########.#.','###+##########.','.##++##++####..','..###########..','..###..##..#...','..##...#.......'],
['.....###.......','...##++##..##..','..#++#######...','..########..##.','.##+++#########','.############..','..##+####++###.','..###..###..#..','..##....#......'],
['.....#####.....','....#+++++#....','.....#####.....','...#########...','..##++#######..','.####++##+####.','.#############.','.###..###..###.','.##....#....##.']];
function hero(x,y,d,co,n=0){
 let dark='#191c31',skin='#ffca8c',walk=!n&&(handKeys.a||handKeys.d||keys.a||keys.d||keys.arrowright||keys.arrowleft),step=walk?Math.round(Math.sin(t*17)*2):0;
 const dye=(i,fallback)=>!n&&equipped(i)?tint[tier(p.wear[i])]:fallback;
 let powered=!n&&p.power,armor=!n&&p.armor>0,hit=!n&&p.swing;
 place(Math.round(x),Math.round(y),3,d);
 if(powered){for(let j=0;j<13;j++){let u=Math.round(Math.sin(j*6.8)*10);box(u,-(t*40+j*8)%29,1,5,co)}pixelOval(0,-10,11,16,'#fff29433')}
 if(!n&&p.inv&&Math.sin(t*30)>0)C.globalAlpha=.7;
 for(let a of [-1,1]){let u=a*(3+step);box(u-2,-6,5,6,dark);box(u-1,-5,3,3,'#425884');box(u-1,-2,3,1,dye(3,'#bd6440'))}
 box(-5,-12,11,8,dark);box(-4,-11,9,6,dye(1,armor?'#a4c9db':co));box(-2,-11,4,5,armor?'#44618a':'#374269');
 box(-5,-6,11,2,'#752f28');box(-1,-6,3,2,'#ffcf59');
 box(-9,-12,8,2,co);box(-12,-11+Math.round(Math.sin(t*7)),5,2,co);
 for(let a of [-1,1]){let u=a*5+(a>0&&hit?6:0);box(Math.min(u,4),-10,a>0?u-2:3,4,dark);box(u-1,-10,4,4,dark);box(u,-9,2,2,dye(2,!n&&p.atk?'#f08736':skin))}
 if(hit&&p.combo===3){box(2,-5,10,4,dark);box(10,-6,3,4,'#984732')}
 if(!n&&equipped(4))box(-1,-6,3,2,dye(4,co));
 if(!n&&(p.blade||equipped(0))){place(hit?11:6,-9);C.rotate(hit?1.2:.5);box(-2,-2,5,1,'#ffd15a');box(0,-13,2,11,dye(0,'#bbfff4'));box(1,-14,1,12,'#fff');C.restore()}
 if(hit){C.strokeStyle=co;C.lineWidth=1;C.beginPath();C.arc(4,-11,14,-1.2,1);C.stroke()}
 C.translate(0,Math.round(Math.sin(t*4)*.55));
 box(-5,-20,12,9,dark);box(-4,-19,10,7,skin);box(-5,-16,2,3,'#ef985e');box(-3,-12,8,1,'#d68859');
 for(let a of [0,4]){box(a,-16,2,3,'#fff');box(a+1,-16,1,3,dark);box(a,-17,2,1,dark)}
 let rows=hair[n?2:p.clan];
 rows.forEach((row,i)=>[...row].forEach((q,j)=>{if(q!=='.')box(j-7,i-24,1,1,n===1?'#f5e9cf':powered?(q==='+'?'#fffbd3':'#ffb52e'):q==='+'?['#405777','#ba4544','#725245'][p.clan]:dark)}));
 if(!n){
 box(-6,-22,13,10,'#101832');box(-5,-23,10,2,'#afcef4');box(-6,-21,13,4,'#eaf5ff');box(-4,-17,12,5,'#081b35');box(-3,-17,10,3,powered?'#fff067':co);
 box(-1,-17,3,1,'#fff');box(-7,-18,3,6,'#58749c');box(-7,-17,2,3,co);
 box(-1,-13,7,2,'#a0bcde');box(-1,-22,3,5,co);box(-7,-12,5,3,'#dcefff');
 if(p.y<G-3){box(-6,-4,2,5+Math.sin(t*37)*2,co);box(3,-4,2,5+Math.cos(t*31)*2,co)}
 }
 if(n===1){box(-3,-14,9,2,'#fff2da');box(-1,-12,6,3,'#fff2da');box(8,-16,1,16,'#6a422c');box(7,-18,3,3,'#ffbd4e')}
 if(n===3){
 box(-5,-12,10,7,'#724131');box(-3,-11,6,4,'#bd6636');box(-4,-14,10,3,'#5c3329');box(-2,-12,6,3,'#5c3329');
 box(-6,-19,13,2,'#e3592c');box(-7,-18,3,4,'#ee8436');
 place(7,-9);C.rotate(.2+Math.sin(t*4)*.53);box(-1,-11,2,14,'#71442d');box(-5,-14,10,6,dark);box(-4,-13,8,4,'#7891a3');box(-4,-13,8,1,'#e6f6ff');C.restore()
 }
 if(n===2){for(let i=0;i<6;i++)box(-i*2,-23+i,2+i*4,1,'#ffd670');box(-10,-18,22,1,'#7e4331')}
 C.restore()
}
function monster(m){
 let z=p.zone,col=m.hit?'#fff':['#a5e765','#d196ff','#ff8957','#ffdca2'][z],dark='#202342';
 if(m.aim>0){line('#ff5b45',5,m.x,G-9,m.x+m.dir*173,G-9);label('!',m.x,G-100,23,'#ffce58')}
 if(m.wind>0){C.globalAlpha=.65;for(let a of [-.24,0,.24])line('#ff4f52',5,m.x,G-70,m.x+780*Math.cos(m.angle+a),G-70+780*Math.sin(m.angle+a));C.globalAlpha=1}
 oval(m.x,G+3,m.boss?64:33,8,'#10274466');
 place(m.x,G+Math.sin(t*4+m.i)*3,m.boss?1.85:.76,m.dir);
 if(m.kind===1){
 C.translate(0,-13+Math.sin(t*6)*5);
 for(let d of [-1,1]){let y=-42+Math.sin(t*25)*12;poly(dark,0,-27,44*d,y,33*d,-14,15*d,-7);poly('#dceeff',0,-25,39*d,y+4,30*d,-17,15*d,-10)}
 pixelOval(0,-18,21,18,dark);pixelOval(0,-19,17,14,col);
 box(-13,-24,26,10,dark);box(-3,-24,10,10,'#fff797');box(1,-24,4,10,dark);
 }else if(m.kind===2){
 for(let a of [-1,1]){box(a*32-8,-24,16,24,dark);box(a*32-6,-21,12,12,col)}
 pixelOval(0,-25,37,28,dark);pixelOval(0,-26,33,24,col);
 box(-32,-34,64,19,dark);for(let a of [-1,1])box(a*12-5,-30,12,6,'#ffde61');
 if(m.hp>m.max/2)for(let i=-2;i<=2;i++){box(i*14-6,-48+Math.abs(i)*4,12,14,'#759eba');box(i*14-6,-48+Math.abs(i)*4,12,4,'#ecffff')}
 }else if(m.kind===3){
 poly(col,-19,-12,-50,-39,-38,-12,-20,-5);
 box(-26,-30,49,23,dark);box(-25,-28,47,17,col);
 for(let a of [-1,1]){box(a*18-5,-14,12,14,dark);poly(dark,6+a*15,-36,6+a*21,-58,20+a*15,-37)}
 box(-5,-41,36,28,dark);box(-2,-38,31,22,col);box(12,-31,14,5,dark);box(22,-31,4,5,'#ff4944');box(21,-22,16,9,'#fff3c9');box(33,-23,6,5,dark)
 }else{
 if(m.boss){for(let a of [-1,1])poly('#532f59',a*10,-19,a*45,-14,a*35,-34,a*53,-59,a*20,-48);
 poly('#ffcd59',-17,-45,-20,-69,-8,-60,0,-77,9,-60,21,-69,17,-45)}
 if(z===0)poly('#419654',-6,-35,-23,-66,-6,-61,0,-51,16,-70,21,-56,5,-35);
 if(z===1||z===3)for(let a of [-1,1])poly(col,a*5,-43,a*26,-68,a*27,-26);
 if(z===2){box(-30,-51,60,48,dark,8);box(-25,-46,50,39,col,7);for(let a of [-1,1])box(a*34-9,-32,18,29,'#743c48',5)}
 else{pixelOval(0,-26,32,28,dark);pixelOval(0,-27,28,24,col);box(-16,-44,16,5,'#ffffff88');box(-20,-21,7,4,'#f58d79');box(13,-21,7,4,'#f58d79')}
 for(let a of [-1,1]){box(a*13-5,-34,11,10,dark,3);box(a*13,-33,4,5,'#fff');box(a*15-6,-8,13,8,dark,3)}
 poly('#fff9ce',-6,-19,6,-19,1,-13)}C.restore();
 if(!m.boss){box(m.x-50,G-89,100,28,'#172335d6',4);label(variants[z][m.kind],m.x,G-74,13);box(m.x-30,G-69,60,6,dark);box(m.x-30,G-69,60*m.hp/m.max,5,'#fa7569')}
}
function draw(){
 if(!started){cosmos(true);fighter(856,328+Math.sin(t*1.5)*10,1.17);fighter(1105,459+8*Math.sin(t),.27);fighter(716,175+Math.sin(t)*9,.23);return}
 C.save();C.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);scene();
 place(-cam,0);
 for(let [x,n,s,role] of [[180,1,'Chỉ huy Vân','Chỉ huy'],[340,2,'Mộc An · Mua bán','Cửa hàng'],[478,3,'Thiết Sơn · Rèn','Thợ rèn']]){
 let focus=action===role;
 hero(x,G,p.x>x?1:-1,n===1?'#ecb054':'#ff764b',n);
 if(n===3){
 box(x+26,G-24,40,9,'#39405a');box(x+26,G-24,40,3,'#bbc8d1');box(x+37,G-16,17,12,'#4a4b57');box(x+30,G-5,32,5,'#343143');
 for(let j=0;j<5;j++){let a=(t*1.25+j/5)%1;box(x+43+Math.sin(j*8)*a*20,G-26-a*34,3,4,'#ffb13b')}
 }
 box(x-65,G-151,130,23,focus?'#8c4514':'#241e2ae8',5);label(s,x,G-135,13,focus?'#fff7c1':'#ffe7a5');
 if(n===1&&!p.quest)label('!',x,G-159+Math.sin(t*4)*5,32,'#ffdc57')}
 for(let m of mobs)if(active(m)&&Math.abs(m.x-cam-600)<750)monster(m);
 oval(p.x,p.y+3,19,7,'#16283855');hero(p.x,p.y,p.dir,colors[p.clan]);let nameW=16+p.name.length*9;box(p.x-nameW/2,p.y-118,nameW,21,'#182136dd',5);label(p.name,p.x,p.y-102,15,'#ffffff');
 if(p.pet){place(p.x-p.dir*54,p.y-45+6*Math.sin(t*4));poly('#ffd386',-18,0,-20,-28,0,-12,18,-28,18,0);oval(0,0,19,15,'#ffd386');for(let a of [-1,1])oval(a*8,0,3,4,'#172c44');C.restore()}
 for(let b of bolts){place(b.x,b.y);C.rotate(Math.atan2(b.vy,b.vx));C.shadowBlur=22;C.shadowColor=b.c;poly(b.c,-72,0,0,-16,0,16);oval(0,0,19,19,b.c);oval(2,0,11,11,'#fff');C.restore()}
 for(let f of fx){C.globalAlpha=Math.min(1,f.life*5);box(f.x,f.y,6,6,f.c)}
 for(let a of texts){C.globalAlpha=Math.min(1,a.life*3);label(a.s,a.x,a.y,21,a.c)}
 C.restore();C.restore();
 for(let i=0;i<39;i++){let x=(seed(i)*1300+t*22+2000-cam*.6)%1300-50,y=(seed(i+55)*650+t*23)%650;oval(x,y,4,2,'#fff3b8a3')}
 if(started)hud()
}
function hud(){
 box(18,14,314,120,'#267095',7);box(20,16,310,116,'#081830',6);oval(72,73,35,35,'#2b5062');place(72,98,.77);hero(0,0,1,colors[p.clan]);C.restore();label(clans[p.clan],72,119,13,'#ffdc84');
 label(p.name.length>10?p.name.slice(0,9)+'…':p.name,119,45,16,'#ffedbe','left');label('◆ '+p.gold,310,45,14,'#ffcd70','right');
 function bar(y,v,max,c,s){box(119,y,191,19,'#061622',6);box(119,y,191*v/max,19,c,6);label(s+'  '+Math.ceil(v)+' / '+max,214,y+15,14)}
 bar(54,p.hp,hp(),'#d74f58','HP');bar(78,p.ki,ki(),'#2c95c9','KI');label('Sức mạnh  '+fmt(p.sm),119,119,16,'#ffdf79','left');
 box(22,140,306,76,'#0a2036dc',13);label('›  '+objective(),38,169,15,'#ffe195','left');
 label('Công '+fmt(dmg())+'  •  Tiềm năng '+fmt(p.points),38,196,15,'#c4e8eb','left');
 box(462,20,276,43,'#0a2036dd',22);label('✦   '+zones[p.zone]+'   ✦',600,48,18,'#ffedba');
 box(462,72,276,6,'#0b2037');box(462,72,276*p.x/END,6,'#5df6cc');oval(462+276*p.x/END,75,6,6,'#fff7c5');
 let m=mobs[9];if(active(m)&&Math.abs(m.x-p.x)<740){label(bosses[p.zone],600,112,20,'#ffefd1');box(410,122,380,12,'#122339');box(410,122,380*m.hp/m.max,12,'#f35060')}
 if(ttl>0){box(354,145,492,36,'#0b2038dd',10);label(msg,600,169,16,'#ffe6a2')}
 if(p.power)label('BỘC PHÁT  '+Math.ceil(p.power)+'s',p.x-cam,p.y-133,17,'#ffda65');
 label(auto?'R • Tự đánh BẬT':'R • Tự đánh TẮT',444,622,16,auto?'#82ffdc':'#fff2cd');
 $('#h small').textContent='H · '+p.pots;
 for(let k of ['q','h','k','l']){let a=$('#'+k+' em');a.style.display=p[k]?'grid':'none';if(p[k])a.textContent=p[k]>1?Math.ceil(p[k]):p[k].toFixed(1)}
}
