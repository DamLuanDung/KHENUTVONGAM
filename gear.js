// Mỗi bộ gồm 5 món. Mã vật phẩm = số thứ tự bộ × 5 + vị trí.
const sets=['Orion','Vega','Helios','Nova'];
const tint=['#78e68b','#9cbfff','#ff8353','#f8ce52'];
const slots=['Kiếm','Giáp','Găng','Giày','Nhẫn'];
const req=[100,400,900,1550];
const variants=[
 ['Bọ máy','Drone','Bọ thép','Sói máy'],
 ['Linh ảnh','Dơi tím','Cua đá','Sói sao'],
 ['Thạch thú','Hỏa nhãn','Rùa lửa','Hổ plasma'],
 ['Hồ ly tinh','Ưng mây','Vệ binh','Báo sấm']
];
const fmt=n=>n.toLocaleString('vi-VN');
const tier=id=>Math.floor(id/5);
const gearName=id=>slots[id%5]+' '+sets[tier(id)];
const equipped=i=>p.wear[i]>=0;
const countSet=z=>p.wear.filter(id=>tier(id)===z).length;
const suit=()=>Math.max(...sets.map((_,i)=>countSet(i)));
const value=(id,add=0)=>id<0?0:[5,26,3,12,3][id%5]*(tier(id)+1)+[2,10,2,5,1][id%5]*(p.forge[id]+add);
const bonus=i=>value(p.wear[i]);
const desc=(id,add=0)=>'+'+value(id,add)+[' công',' HP',' công',' tốc chạy','% chí mạng'][id%5];
function reward(m){
 if(!m.boss&&++p.hunts%3!==0)return;
 let choices=slots.map((_,i)=>5*p.zone+i).filter(id=>!p.owned[id]);
 if(!choices.length){p.shards+=3;text(m.x,G-140,'+3 tinh thạch','#ffdf89');return}
 let id=choices[Math.floor(Math.random()*choices.length)];p.owned[id]=1;
 text(m.x,G-150,'+ '+gearName(id)+'  [T]',tint[p.zone]);tone(520,980,.3)
}
function gearAction(id,op,mode='bag'){
 let z=tier(id),i=id%5,cost=3+2*p.forge[id]+2*z;
 if(op==='buy'&&!p.owned[id]&&p.gold>=80*(z+1)&&z<=Math.max(0,p.quest-1)){
 p.gold-=80*(z+1);p.owned[id]=1
 }else if(op==='wear'&&p.owned[id]&&p.sm>=req[z]){
 p.wear[i]=p.wear[i]===id?-1:id
 }else if(op==='forge'&&p.owned[id]&&p.forge[id]<5&&p.shards>=cost){
 p.shards-=cost;p.forge[id]++
 }else if(op==='sell'&&mode==='store'&&p.owned[id]&&p.wear[i]!==id&&!p.forge[id]){
 if(!confirm('Bán '+gearName(id)+' cho Mộc An với giá '+40*(z+1)+' vàng?'))return;
 p.owned[id]=0;p.gold+=40*(z+1)
 }else return;
 p.hp=Math.min(p.hp,hp());p.ki=Math.min(p.ki,ki());
 tone(440,830);save();
 const result={buy:'Đã mua ',sell:'Đã bán ',forge:'Đã rèn ',wear:p.wear[i]===id?'Đã mặc ':'Đã tháo '};
 gear(z,mode,result[op]+gearName(id)+(op==='forge'?' +'+p.forge[id]+' · '+desc(id):''))
}
function gear(z=p.zone,mode='bag',notice=''){
 const store=mode==='store',smith=mode==='smith',price=80*(z+1),sealed=z>Math.max(0,p.quest-1);
 const args='&quot;'+mode+'&quot;';
 let html='<div class="counter">';
 if(store||smith)html+='<h2>'+(store?'Mộc An · Mua bán':'Thiết Sơn · Lò rèn')+'</h2>';
 html+=sets.map((name,i)=>'<button class="'+(i===z?'gold':'')+'" onclick="gear('+i+','+args+')">'+name+'</button>').join('');
 html+='<p>SM '+fmt(p.sm)+' · '+fmt(p.gold)+' vàng · '+fmt(p.shards)+' đá<br>Công '+dmg()+' · HP '+hp()+' · KI '+ki()+' · Chí mạng '+(14+bonus(4))+'%</p>';
 html+='<div class="gearInfo">'+(notice||sets[z]+' ('+countSet(z)+'/5) · Cần '+fmt(req[z])+' SM để mặc')+'<br>'+(smith?'Rèn chắc chắn thành công · Tối đa +5':store?'Chỉ thu mua đồ đã tháo và chưa rèn.':'3 món cùng bộ +20 KI · 5 món cùng bộ +15% công')+'</div>';
 for(let i=0;i<5;i++){
 const id=z*5+i,on=p.wear[i]===id,owned=p.owned[id],cost=3+2*p.forge[id]+2*z,max=p.forge[id]>=5;
 const btn=(op,label,off=false)=>'<button '+(off?'disabled':'')+' onclick="gearAction('+id+',&quot;'+op+'&quot;,'+args+')">'+label+'</button>';
 const wear=btn('wear',on?'Tháo':p.sm<req[z]?'Thiếu SM':'Mặc',p.sm<req[z]);
 const forge=btn('forge',max?'Tối đa':p.shards<cost?'Thiếu '+(cost-p.shards)+' đá':'Rèn · '+cost+' đá',max||p.shards<cost);
 let info=on?'Đang mặc':owned?'Trong túi':'Chưa sở hữu';
 if(smith&&owned)info+=max?' · Đã rèn tối đa':' · Sau rèn '+desc(id,1);
 else if(!on&&equipped(i))info+=' · Đang dùng '+desc(p.wear[i]);
 html+='<div class="row gearRow"><div>'+(on?'✓ ':'')+slots[i]+' +'+p.forge[id]+' · '+desc(id)+'<br><small>'+info+'</small></div><div>';
 if(!owned)html+=smith?'<small>Ghé Mộc An</small>':btn('buy',sealed?'Chưa mở vùng':'Mua · '+price+' vàng',sealed||p.gold<price);
 else if(store)html+=wear+(!on&&!p.forge[id]?btn('sell','Bán · '+price/2+' vàng'):'');
 else html+=(smith?'':wear)+forge;
 html+='</div></div>'
 }
 if(store)html+='<button onclick="shop()">Về cửa hàng</button>';
 if(smith)html+='<button onclick="upgrade()">Huấn luyện</button>';
 if(!store&&!smith)html+='<small>Gặp Mộc An để bán đồ, Thiết Sơn để xem trước chỉ số sau rèn.</small>';
 modal(html+(mode==='bag'?closeBtn:'<button class="gold" onclick="resume()">Rời tiệm</button>')+'</div>');
 dialog.scrollTop=0
}
