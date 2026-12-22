// Webcam chỉ bật theo yêu cầu. Vị trí dựa trên ảnh gương, không dựa vào nhãn thuận tay.
let handKeys={},stream=null,detector=null,session=0,camOn=false,aligning=false,modelReady=null;
let anchor=null,stableAt=0,home=null,smooth=null,lastSeen=0,lastCmd='',since=0,armed=false,lastResult=0;
const cameraFiles={};
function handFile(name){return cameraFiles[name]||new URL('hands/'+name,location.href).href}
function loadHands(){
 if(!modelReady)modelReady=new Promise((ok,fail)=>{
 if(window.Hands)return ok();
 const script=document.createElement('script');script.src=handFile('hands.js');
 script.onload=ok;script.onerror=()=>fail(Error('Không tải được mô hình. Mở bằng Live Server.'));document.head.append(script)
 }).then(async()=>{
 let model=new Hands({locateFile:handFile});
 model.setOptions({useCpuInference:true,maxNumHands:2,modelComplexity:0,minDetectionConfidence:.58,minTrackingConfidence:.52});
 await model.initialize();return model
 }).catch(e=>{modelReady=null;throw e});
 return modelReady
}
function clearHands(){handKeys={};smooth=null;lastCmd='';armed=false;anchor=null;stableAt=0}
function cameraStatus(s){$('#camStatus').textContent=s}
function calibrate(){
 if(!camOn||!started||(!aligning&&paused))return;
 clearHands();auto=false;home=null;keys={};aligning=true;paused=true;
 $('#camTip').hidden=false;$('#camTip').textContent='Giữ hai bàn tay mở ngang vai';
 cameraStatus('Mỗi tay ở một nửa khung hình')
}
function stopCamera(message='Đã tắt webcam'){
 if(!camOn)return;
 session++;camOn=false;clearHands();
 if(stream)stream.getTracks().forEach(tr=>tr.stop());
 stream=null;$('#feed').srcObject=null;
 $('#camTip').hidden=true;$('#preview').hidden=true;document.body.classList.remove('tracking');
 $('#cameraButton').textContent='C · Webcam';
 if(aligning){aligning=false;resume()}
 if(message)say(message)
}
let cameraChoice='';
function pickCamera(reason=''){
 if(camOn)stopCamera('');
 if(!started||!p.hp)return;
 modal('<h2>Chọn camera</h2><p id="cameraMessage"></p><select id="cameraList" aria-label="Camera"></select><p id="cameraHelp">Đang tìm camera…</p><button id="connectCam" class="gold" disabled>Kết nối</button><button onclick="pickCamera()">Quét lại</button><button onclick="resume()">Dùng bàn phím</button>');
 $('#cameraMessage').textContent=reason;
 const list=$('#cameraList'),go=$('#connectCam');
 list.add(new Option('Camera mặc định của trình duyệt',''));
 go.onclick=()=>{cameraChoice=list.value;resume();toggleCamera(true)};
 navigator.mediaDevices.enumerateDevices().then(devices=>{
 if($('#cameraList')!==list)return;
 const inputs=devices.filter(d=>d.kind==='videoinput');
 inputs.forEach((d,i)=>{if(d.deviceId)list.add(new Option(d.label||'Camera '+(i+1),d.deviceId))});
 const droid=inputs.find(d=>/droidcam/i.test(d.label));
 const plain=inputs.find(d=>d.label&&!/OBS|virtual/i.test(d.label));
 list.value=droid?.deviceId||plain?.deviceId||'';
 const hidden=!inputs.some(d=>d.label);
 $('#cameraHelp').textContent=hidden?'Nhấn Kết nối và cho phép dùng camera. Bấm Đổi camera nếu cần chọn lại sau khi cấp quyền.':droid?'Mở DroidCam Client và kiểm tra đã thấy hình iPhone trước khi bấm Kết nối.':inputs.every(d=>/OBS Virtual Camera/i.test(d.label))?'Chỉ thấy OBS Virtual Camera. Nếu dùng OBS, hãy bật Start Virtual Camera trong OBS. Nếu dùng iPhone, kiểm tra DroidCam Client rồi mở lại trình duyệt.':'Chưa thấy DroidCam. Chọn webcam có sẵn hoặc kiểm tra DroidCam Client rồi quét lại.';
 go.disabled=false
 }).catch(()=>{if($('#cameraList')===list){$('#cameraHelp').textContent='Không lấy được danh sách. Có thể thử camera mặc định.';go.disabled=false}})
}
async function toggleCamera(connect=false){
 if(camOn)return stopCamera();
 if(!started||paused)return;
 if(!navigator.mediaDevices?.getUserMedia)return modal('<h2>Webcam chưa khả dụng</h2><p>Mở game bằng Chrome hoặc Edge trên localhost. Bạn vẫn có thể dùng bàn phím.</p>'+closeBtn);
 if(!connect)return pickCamera();
 const id=++session;camOn=true;$('#preview').hidden=false;document.body.classList.add('tracking');
 $('#cameraButton').textContent='C · Tắt cam';calibrate();cameraStatus('Đang chờ cấp quyền…');
 let timer;
 try{
 const local=await navigator.mediaDevices.getUserMedia({video:cameraChoice?{deviceId:{exact:cameraChoice}}:true,audio:false});
 if(id!==session){local.getTracks().forEach(tr=>tr.stop());return}
 stream=local;$('#sourceName').textContent=local.getVideoTracks()[0].label||'Camera mặc định';let video=$('#feed');video.srcObject=stream;
 local.getVideoTracks()[0].onended=()=>{if(session===id)stopCamera('Camera đã ngắt kết nối')};
 await Promise.race([video.play(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new DOMException('No video','NotReadableError')),9000)})]);clearTimeout(timer);if(id!==session)return;
 cameraStatus('Đang tải bộ nhận diện…');
 const model=await Promise.race([loadHands(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Tải quá lâu')),25000)})]);
 clearTimeout(timer);if(id!==session)return;
 detector=model;let busy=false,previous=-100;
 detector.onResults(r=>{if(session===id)processHands(r.multiHandLandmarks||[],performance.now())});
 async function capture(now){
 if(session!==id)return;
 if(!busy&&now-previous>=42&&video.readyState>=2){
 busy=true;previous=now;
 try{await model.send({image:video})}catch(e){if(session===id)stopCamera('Không xử lý được ảnh webcam. Hãy thử lại.')}
 finally{busy=false}
 }
 if(id===session)requestAnimationFrame(capture)
 }
 requestAnimationFrame(capture)
 }catch(e){
 clearTimeout(timer);if(id!==session)return;stopCamera('');
 const reason=({NotAllowedError:'Hãy cho phép trang dùng camera rồi bấm C lần nữa.',NotFoundError:'Không tìm thấy webcam.',NotReadableError:'Không đọc được hình từ nguồn đã chọn. Hãy đóng tab khác đang dùng camera hoặc chọn nguồn khác.',OverconstrainedError:'Camera đã ngắt kết nối. Hãy chọn lại thiết bị.'})[e.name]||'Không khởi tạo được mô hình. Thử Chrome hoặc Edge với tăng tốc đồ họa và mở bản ZIP bằng Live Server.';
 pickCamera(e.name+' · '+reason)
 }
}
function pose(h){
 const dist=(a,b)=>Math.hypot(h[a].x-h[b].x,h[a].y-h[b].y);
 const fingers=[8,12,16,20].map(i=>dist(i,0)>dist(i-2,0)*1.15);
 const [a,b,c,d]=fingers;
 if(a&&b&&c&&d)return 'open';
 if(!a&&!b&&!c&&!d)return 'j';
 if(a&&b&&c&&!d)return 'f';
 if(a&&b&&!c&&!d)return 'k';
 if(a&&!b&&!c&&!d)return 'l';
 return ''
}
function processHands(raw,now){
 const marks=$('#marks'),pen=marks.getContext('2d');
 pen.clearRect(0,0,320,240);pen.lineWidth=2;
 const hands=raw.filter(h=>h?.length===21).map(h=>({x:1-h[9].x,y:h[9].y,cmd:pose(h),h})).sort((a,b)=>a.x-b.x);
 for(const {x,h} of hands){
 pen.strokeStyle=x<.5?'#42ffce':'#ffcd5a';
 for(const [a,b] of HAND_CONNECTIONS){pen.beginPath();pen.moveTo((1-h[a].x)*320,h[a].y*240);pen.lineTo((1-h[b].x)*320,h[b].y*240);pen.stroke()}
 pen.fillStyle='white';for(const pt of h)pen.fillRect((1-pt.x)*320-2,pt.y*240-2,4,4)
 }
 if(!aligning&&paused){clearHands();cameraStatus('Tạm dừng');return}
 if(now-lastResult>450)clearHands();lastResult=now;
 const [left,right]=hands;
 if(!right||left.x>.47||right.x<.53){
 clearHands();cameraStatus('Đưa đủ hai tay vào khung');if(aligning)$('#camTip').textContent='Mở hai tay, mỗi tay một bên';return
 }
 lastSeen=now;
 if(aligning){
 if(left.cmd!=='open'||right.cmd!=='open'){
 clearHands();cameraStatus('Xòe cả hai bàn tay');$('#camTip').textContent='Xòe cả hai bàn tay';return}
 if(!anchor||hands.some((v,i)=>Math.hypot(v.x-anchor[i].x,v.y-anchor[i].y)>.065)){anchor=hands;stableAt=now}
 const elapsed=now-stableAt;
 let status=elapsed<1200?'Giữ yên '+Math.floor(elapsed/12)+'%':'Bắt đầu sau '+Math.ceil((4200-elapsed)/1000);
 cameraStatus(status);$('#camTip').textContent=status;
 if(elapsed>=4200){home={x:left.x,y:left.y};aligning=false;$('#camTip').hidden=true;armed=true;resume();tone(440,880);cameraStatus('Sẵn sàng')}
 return
 }
 if(!home)return;
 smooth=smooth?{x:smooth.x*.4+left.x*.6,y:smooth.y*.4+left.y*.6}:left;
 let dx=smooth.x-home.x,dy=smooth.y-home.y;
 pen.strokeStyle='#fff';pen.strokeRect(home.x*320-19,home.y*240-21,38,42);
 handKeys={a:dx<-.06,d:dx>.06,w:dy<-.09,s:dy>.09};
 const cmd=right.cmd;
 if(cmd!==lastCmd){lastCmd=cmd;since=now}
 if(cmd==='open'&&now-since>=100)armed=true;
 if(armed&&now-since>=85){
 if(cmd==='j'||cmd==='k')handKeys[cmd]=true;
 if(cmd==='f'&&now-since>=460){armed=false;press('f')}
 if(cmd==='l'&&now-since>=650){press('l');armed=false}
 }
 cameraStatus((handKeys.a?'← ':handKeys.d?'→ ':'')+(handKeys.w?'Bay · ':handKeys.s?'Hạ · ':'')+(!armed?'Xòe tay phải để sẵn sàng':({open:'Nghỉ',j:'Đánh',k:'Chưởng',l:'Hóa thân',f:'Tương tác'})[cmd]||'Nghỉ'))
}
function checkHands(now){
 if(!camOn)return;
 if(now-lastSeen>320)handKeys={};
 if(!aligning&&paused)clearHands()
}
