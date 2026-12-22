const panel=$('section'),dialog=$('article'),closeBtn='<br><button class="gold" onclick="resume()">Tiếp tục</button>',slot='cbkg_01';
let useWebcam=false,locked=true,chosen=0;
function serialize(){return JSON.stringify(Object.fromEntries(Object.keys(fresh()).map(k=>[k,p[k]])))}
function decode(s){
 try{
 let raw=JSON.parse(s),data=fresh();
 if(!raw||typeof raw.name!=='string'||!raw.name.trim()||(!Number.isInteger(raw.lv)&&!Number.isInteger(raw.sm)))return null;
 data.name=raw.name.slice(0,14);data.pet=raw.pet===true;
 for(let k in data)if(typeof data[k]==='number'&&Number.isFinite(raw[k]))data[k]=clamp(Math.floor(raw[k]),0,999999);
 let old=clamp(Math.floor(raw.lv||1),1,99999);
 data.sm=clamp(Math.floor(Number.isInteger(raw.sm)?raw.sm:100+(old-1)*(80+(old-2)*12.5)+Math.max(0,Number(raw.xp)||0)),100,1e12);
 for(let i=0;i<20;i++)if(raw.owned?.[i]===1){data.owned[i]=1;data.forge[i]=clamp(Math.floor(Number(raw.forge?.[i])||0),0,5)}
 for(let i=0;i<5;i++){let id=raw.wear?.[i];if(Number.isInteger(id)&&id%5===i&&data.owned[id]&&data.sm>=req[tier(id)])data.wear[i]=id}
 data.clan=Math.min(2,data.clan);data.quest=Math.min(5,data.quest);
 data.zone=Math.min(3,data.zone,Math.max(0,data.quest-1));data.x=clamp(data.x,30,END-30);data.hp=Math.max(1,data.hp);
 return data
 }catch{return null}
}
function save(){if(!started)return false;try{localStorage.setItem(slot,serialize());return true}catch{return false}}
function read(){try{return decode(localStorage.getItem(slot))||decode(localStorage.getItem('thienvuc_04'))||decode(localStorage.getItem('thienvuc_03'))||decode(localStorage.getItem('thienvuc_02'))||decode(localStorage.getItem('thienvuc_01'))}catch{return null}}
function exportSave(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([serialize()],{type:'application/json'}));a.download='ChienBinhKhongGian-SM'+p.sm+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('input[type=file]').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return;
 let data=f.size<100000?decode(await f.text()):null;
 if(!data)return alert('Không đọc được bản lưu.');
 if(confirm('Nạp nhân vật có '+fmt(data.sm)+' sức mạnh và thay thế tiến trình hiện tại?'))start(data)
};
function modal(html,lock=false){
 paused=true;locked=lock;keys={};panel.className='';panel.style.display='grid';dialog.innerHTML=html;
 document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))
}
function resume(){if(started&&p.hp>0){paused=false;locked=false;panel.style.display='none';keys={}}}
function start(data){
 p=data;started=true;p.hp=Math.min(p.hp,hp());p.ki=Math.min(p.ki,ki());spawn();resume();tone(350,880,.36);if(useWebcam&&!camOn)toggleCamera();
 say(save()?(p.quest?'Hành trình tiếp tục':'Nhấn F để gặp chỉ huy'):'Không thể tự lưu • Hãy xuất file từ menu')
}
function mode(web){
 useWebcam=web;tone(420,840,.12);
 $('#modeKeys').className=web?'':'picked';
 $('#modeCam').className=web?'picked':'';
 $('#modeText').textContent=web?'Cho phép camera khi vào trận. Giữ hai tay mở để căn chỉnh.':'A / D di chuyển · J đánh · K bắn · L hóa thân';
}
function controls(){
 modal('<h2>Điều khiển phi công</h2><p>Chọn Webcam ở menu hoặc bấm C trong trận. Đưa mỗi bàn tay vào một nửa khung hình và xòe trong 1,2 giây rồi giữ qua đếm ngược.</p><p>Tay trái điều hướng. Tay phải nắm để đánh, chữ V để bắn, giơ một ngón trỏ để hóa thân. Giơ ba ngón trỏ, giữa, áp út để tương tác. Xòe tay phải để nghỉ.</p><p>A D chạy · W S bay và hạ · J K L chiến đấu<br>F tương tác · Q né · H hồi máu · V âm thanh</p><button class="gold" onclick="mainMenu()">Quay lại</button>',true)
}
function mainMenu(){
 if(camOn)stopCamera('');
 started=false;p=fresh();spawn();let old=read();
 modal('<div class="tag"><i></i> PHI ĐỘI 07　 /　 HỆ ORION</div><h1>CHIẾN BINH<br><span>KHÔNG GIAN</span></h1>'+
 '<div class="chooseMode"><button id="modeKeys" onclick="mode(false)">Bàn phím</button><button id="modeCam" onclick="mode(true)">Webcam hai tay</button></div><p id="modeText"></p>'+
 (old?'<button class="gold launch" id="continue">Tiếp tục · '+fmt(old.sm)+' SM　→</button><button onclick="create()">Tạo mới</button>':'<button class="gold launch" onclick="create()">Tạo chiến binh　→</button>')+
 '<div class="links"><button onclick="controls()">Hướng dẫn</button><button onclick="soundMenu()">Âm thanh</button><button id="import">Nhập bản lưu</button></div>',true);
 panel.className='start';if(old)$('#continue').onclick=()=>start(old);
 $('#import').onclick=()=>$('input[type=file]').click();
 $('#modeKeys').className=useWebcam?'':'picked';$('#modeCam').className=useWebcam?'picked':'';
 $('#modeText').textContent=useWebcam?'Cho phép camera khi vào trận. Giữ hai tay mở để căn chỉnh.':'A / D di chuyển · J đánh · K bắn · L hóa thân'
}
function create(){
 modal('<h2>Chọn chiến binh</h2><input id="nick" maxlength="14" value="Phi công"><p>'+clans.map((n,i)=>'<button id="c'+i+'" onclick="selectClan('+i+')">'+n+'</button>').join('')+'</p><p id="desc"></p><button onclick="mainMenu()">Quay về</button><button class="gold" onclick="begin()">Bắt đầu →</button>',true);selectClan(chosen)
}
function selectClan(i){chosen=i;clans.forEach((s,j)=>$('#c'+j).className=j===i?'gold':'');$('#desc').textContent=['Chạy nhanh hơn 25%','Sát thương tăng 20%','Tăng 60 HP tối đa'][i]}
function begin(){
 if(read()&&!confirm('Thay thế tiến trình hiện tại bằng nhân vật mới?'))return;
 start({...fresh(),name:$('#nick').value.trim()||'Phi công',clan:chosen,hp:chosen===2?200:140})
}
function objective(){
 if(!p.quest)return 'Gặp chỉ huy • F';
 if(p.quest===5)return 'Đã chinh phục thiên hà';
 if(p.quest>p.zone+1)return 'Qua cổng bên phải →';
 return p.kills<target()?'Hạ quái trong vùng  '+p.kills+'/'+target():'Hạ '+bosses[p.zone]+' →'
}
function interact(){
 if(paused)return;
 if(action==='Chỉ huy'){
 modal('<h2>Chỉ huy Vân</h2><p>'+(p.quest?objective():'Hãy hạ 5 quái bất kỳ gần trạm rồi đánh bại Robot Atlas ở cuối đường. Mỗi thủ lĩnh giữ một cánh cổng liên sao.')+'</p>'+
 (!p.quest?'<button class="gold" onclick="p.quest=1;save();resume();say(objective())">Nhận nhiệm vụ</button>':'')+
 '<button onclick="rest();save();resume()">Hồi đầy HP và KI</button>'+closeBtn)
 }else if(action==='Cửa hàng'){auto=false;shop()}
 else if(action==='Thợ rèn'){auto=false;gear(p.zone,'smith')}
 else if(action==='Mở rương'&&!(p.chests&(1<<p.zone))){p.chests|=1<<p.zone;p.gold+=80;p.shards+=4;p.pots+=2;burst(1510,G-44,'#ffd34f',44);say('+80 vàng   •   +4 tinh thạch   •   +2 bình máu');tone(520,1200);save()}
 else if(action==='Qua cổng')travel(p.zone+1);
 else if(action==='Quay về')travel(p.zone-1)
}
function travel(i){
 if(i<0||i>=4||i>Math.max(0,p.quest-1))return say('Hoàn thành nhiệm vụ để mở cổng');
 if(i!==p.zone){p.zone=i;p.x=260;spawn();save();say(zones[i])}resume()
}
function atlas(){modal('<h2>Bản đồ thiên hà</h2>'+zones.map((z,i)=>'<div class="row">'+(i+1)+' · '+z+'<button '+(i>Math.max(0,p.quest-1)?'disabled':'')+' onclick="travel('+i+')">'+(i===p.zone?'Đang ở đây':i>Math.max(0,p.quest-1)?'Đang khóa':'Dịch chuyển')+'</button></div>').join('')+closeBtn)}
function menu(){modal('<h2>Tạm dừng</h2><p>C bật hoặc tắt webcam · A D chạy · W bay · S hạ xuống · Space nhảy<br>J đánh liên hoàn · K chưởng (14 KI) · Q lướt né<br>L bộc phát (50 KI) · H hồi máu · R tự tìm và đánh quái<br>F gặp Mộc An để mua bán, Thiết Sơn để nâng đồ<br>M bản đồ · B túi · T trang bị · U tu luyện</p><p>Giữ S để xuyên qua bục. Đi gần vàng để nhặt. Né đường đỏ của boss.</p><button onclick="soundMenu()">V · Âm thanh</button><button onclick="exportSave()">Xuất bản lưu</button><button id="load">Nhập bản lưu</button><br><button onclick="if(save()||confirm(\'Không thể lưu. Vẫn thoát?\'))mainMenu()">Về màn hình chính</button>'+closeBtn);$('#load').onclick=()=>$('input[type=file]').click()}
function bag(tab=0){
 let pages=['Túi đồ','Nhiệm vụ','Kỹ năng','Linh thú'];
 let cells=[['✚','Bình máu × '+p.pots],['✦','Đá × '+p.shards],['◆',p.gold+' vàng'],['⚔','Kiếm +'+p.blade],['✊','Găng +'+p.atk],['◈','Giáp +'+p.armor]];
 let content=[
 '<div class="items">'+cells.map(([i,n])=>'<div><strong>'+i+'</strong>'+n+'</div>').join('')+'</div><p>Công '+dmg()+' · HP '+hp()+' · KI '+ki()+'</p><button onclick="resume();drink()">Uống bình máu</button><button onclick="upgrade()">Huấn luyện</button><button onclick="gear()">T · Trang bị</button>',
 '<h2>'+zones[p.zone]+'</h2><p>'+objective()+'</p><p>Hạ đủ quái để gọi thủ lĩnh, sau đó tới cổng bên phải. Mỗi vùng có một rương. Nhấn F để mở.</p><button onclick="atlas()">Bản đồ</button>',
 '<p>Sức mạnh '+strength()+' · Tiềm năng '+p.points+'</p><p>Mỗi 55 SM nhận 1 tiềm năng. 600 SM mở thêm 2 tia phụ.<br>J • Liên hoàn quyền, đòn ba gây 170% sát thương<br>K • Pháo plasma +'+p.skill+' (14 KI)<br>L • Hóa thân trong 7 giây, tăng 55% sát thương<br>Q • Lướt né và miễn sát thương trong 0,27 giây</p><button onclick="upgrade()">Huấn luyện</button>',
 p.pet?'<h2>Hồ ly +'+(1+p.rank)+'</h2><p>Đòn hỗ trợ gây '+Math.round(dmg()*(.7+.14*p.rank))+' sát thương cơ bản<br>Tấn công mỗi '+Math.max(.6,1.5-.1*p.rank).toFixed(1)+' giây khi quái ở gần.</p><button onclick="upgrade()">Huấn luyện</button>':'<p>Đến gặp Mộc An ở đầu bản đồ để nhận nuôi hồ ly với 180 vàng.</p>'
 ];
 modal(pages.map((n,i)=>'<button class="'+(i===tab?'gold':'')+'" onclick="bag('+i+')">'+n+'</button>').join('')+'<hr>'+content[tab]+closeBtn)
}
function row(s,k,c,currency){
 let unit={points:'điểm',shards:'đá',gold:'vàng'}[currency];
 return '<div class="row">'+s+'<button '+(p[currency]<c?'disabled':'')+' onclick="buy(\''+k+'\','+c+',\''+currency+'\')">'+c+' '+unit+'</button></div>'
}
function buy(k,c,b){
 if(p[b]<c||k==='pet'&&p.pet)return;
 p[b]-=c;if(k==='pet')p.pet=true;else p[k]++;
 if(k==='armor')p.hp+=18;tone(450,920);save();if(b==='gold')shop();else upgrade()
}
function shop(){modal('<h2>Tiệm Mộc An</h2><p>◆ '+p.gold+ ' vàng</p><button class="gold" onclick="gear(p.zone,&quot;store&quot;)">Mua bán trang bị</button><p>Muốn nâng đồ? Tới gặp Thiết Sơn ngay bên phải.</p>'+row('Bình máu × 1','pots',20,'gold')+row('Găng +1','atk',90,'gold')+row('Giáp +1','armor',75,'gold')+(p.pet?'<p>Linh thú đang đồng hành</p>':row('Linh thú tự tấn công','pet',180,'gold'))+closeBtn)}
function upgrade(){modal('<h2>Huấn luyện & rèn kiếm</h2><p>'+p.points+' điểm tiềm năng · '+p.shards+' tinh thạch (đá)</p>'+row('Công '+dmg()+'  →  +5 cơ bản','atk',1,'points')+row('HP '+hp()+'  →  +18','armor',1,'points')+row('Pháo plasma +'+p.skill,'skill',2,'points')+row('Kiếm +'+p.blade+'  →  +9 công cơ bản','blade',6+p.blade*3,'shards')+(p.pet?row('Linh thú +'+(p.rank+1),'rank',5+p.rank*2,'shards'):'')+closeBtn)}
for(let [k,icon,s] of [['a','◀','A'],['d','▶','D'],['w','▲','W · Bay'],['s','▼','S · Hạ'],['r','↻','R · Luyện'],['q','»','Q · Né'],['h','✚','H'],['l','✹','L · Hóa'],['k','➤','K · Khí'],['j','✊','J · Đánh']]){
 let b=document.createElement('button');b.id=k;b.innerHTML=icon+'<small>'+s+'</small>'+('qhlk'.includes(k)?'<em></em>':'');
 $('awds'.includes(k)?'#move':'#skills').append(b);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true;press(k);b.classList.add('down')};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{keys[k]=false;b.classList.remove('down')}
}
onkeydown=e=>{
 if(e.target.tagName==='INPUT'&&e.key!=='Escape')return;
 let k=e.key.toLowerCase();
 if(k==='c'&&!e.repeat&&started){toggleCamera();return}
 if(aligning){if(k==='escape')stopCamera();return}
 if(k==='escape'&&started&&!e.repeat){if(paused&&!locked)resume();else if(!paused)menu();return}
 if(paused)return;
 if(k.startsWith('arrow')||k===' ')e.preventDefault();
 if(!e.repeat){openSound();keys[k]=true;press(k)}
};
onkeyup=e=>keys[e.key.toLowerCase()]=false;
onblur=()=>{keys={};save();if(!paused)menu()};
onpagehide=()=>{stopCamera('');save()};
if(document.addEventListener)document.addEventListener('visibilitychange',()=>{if(document.hidden&&camOn){stopCamera('');if(!paused)menu()}});
$('canvas').onpointerdown=e=>{if(paused)return;let r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)*1200/r.width+cam;p.dir=x>p.x?1:-1;if(action&&Math.abs(x-p.x)<150)interact();else{keys.j=true;setTimeout(()=>keys.j=false,120)}};
let camFrozen=false,last=performance.now();
function frame(now){
 let dt=Math.min(.04,(now-last)/1000);last=now;t+=dt;
 checkHands(now);if(!paused)update(dt);score();if(!aligning||!camFrozen){draw();camFrozen=aligning}requestAnimationFrame(frame)
}
mainMenu();requestAnimationFrame(frame);
