// Bộ trộn âm thanh ngoại tuyến. Khởi tạo sau thao tác của người chơi.
const mix={master:96,sfx:100,music:77,mute:false};
try{
 const oldMix=JSON.parse(localStorage.getItem('cbkg_mix'));
 if(oldMix){
 for(const k of ['master','sfx','music'])if(Number.isFinite(oldMix[k]))mix[k]=clamp(oldMix[k],0,100);
 mix.mute=oldMix.mute===true
 }
}catch{}
let masterBus,fxBus,musicBus,beat=0,nextBeat=0,lastHit=-1;
function openSound(){
 try{
 if(!audio){
 audio=new AudioContext();
 masterBus=audio.createGain();fxBus=audio.createGain();musicBus=audio.createGain();
 const guard=audio.createDynamicsCompressor();
 guard.threshold.value=-7;guard.ratio.value=12;guard.knee.value=5;
 guard.attack.value=.003;guard.release.value=.16;
 fxBus.connect(masterBus);musicBus.connect(masterBus);masterBus.connect(guard);guard.connect(audio.destination);
 applyMix(true)
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 return true
 }catch{return false}
}
function applyMix(initial=false){
 if(!audio)return;
 for(let [bus,v] of [[masterBus,mix.mute?0:mix.master*1.45],[fxBus,mix.sfx],[musicBus,mix.music]]){
 if(initial)bus.gain.value=v/100;
 else bus.gain.setTargetAtTime(v/100,audio.currentTime,.012)
 }
}
function setMix(k,v){
 mix[k]=k==='mute'?!!v:clamp(Number(v),0,100);
 try{localStorage.setItem('cbkg_mix',JSON.stringify(mix))}catch{}
 openSound();applyMix();
 let label=$('#val_'+k);if(label)label.textContent=mix[k]+'%';
}
function soundMenu(){
 const controls=[['master','Âm lượng tổng'],['sfx','Hiệu ứng'],['music','Nhạc nền']].map(([k,name])=>
 '<label class="slider">'+name+'<input type="range" min="0" max="100" value="'+mix[k]+'" oninput="setMix(&quot;'+k+'&quot;,this.value)" onchange="testBus(&quot;'+k+'&quot;)"><b id="val_'+k+'">'+mix[k]+'%</b></label>').join('');
 modal('<h2>Âm thanh</h2>'+controls+'<p>Kéo thanh để nghe thử. Nhấn V để mở trong trận.</p><button onclick="setMix(&quot;mute&quot;,!mix.mute);soundMenu()">'+(mix.mute?'Bật lại âm thanh':'Tắt âm thanh')+'</button><button onclick="testBus(&quot;sfx&quot;)">Thử tiếng đánh</button>'+(typeof started==='undefined'||started?closeBtn:'<button class="gold" onclick="mainMenu()">Quay lại</button>'))
}
function voice(bus,f,end,d,v,type,at){
 const osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=type;osc.frequency.setValueAtTime(f,at);osc.frequency.exponentialRampToValueAtTime(end,at+d);
 gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(v,at+.005);
 gain.gain.exponentialRampToValueAtTime(.0001,at+d);
 osc.connect(gain);gain.connect(bus);osc.start(at);osc.stop(at+d+.01)
}
function tone(f,end,d=.15){
 if(mix.mute||!openSound())return;
 voice(fxBus,f,end,d,.21,'triangle',audio.currentTime)
}
function impact(crit=false){
 if(mix.mute||!openSound()||audio.currentTime-lastHit<.055)return;
 lastHit=audio.currentTime;
 voice(fxBus,crit?240:170,52,.17,.25,'sine',lastHit);
 voice(fxBus,crit?1380:790,180,.075,.085,'square',lastHit)
}
function chime(boss){
 if(mix.mute||!openSound())return;
 (boss?[392,494,587,784,988,1175]:[587,784]).forEach((f,i)=>voice(fxBus,f,f,boss?.5:.18,.13,'triangle',audio.currentTime+i*.105))
}
function testBus(k){
 if(mix.mute||!openSound())return;
 if(k==='music')[392,494,587,784].forEach((f,i)=>voice(musicBus,f,f,.44,.16,'triangle',audio.currentTime+i*.15));
 else {tone(310,90,.13);impact(true)}
}
// Nhịp 4/4, một bước bằng một nốt móc kép.
let noiseBuffer;
function percussion(at,hat){
 if(!audio.createBuffer)return;
 if(!noiseBuffer){
 noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.28),audio.sampleRate);
 const wave=noiseBuffer.getChannelData(0);
 for(let i=0;i<wave.length;i++)wave[i]=Math.random()*2-1
 }
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),amp=audio.createGain();
 src.buffer=noiseBuffer;filter.type=hat?'highpass':'bandpass';filter.frequency.value=hat?7100:1750;
 let length=hat?.048:.16;
 amp.gain.setValueAtTime(hat?.099:.24,at);amp.gain.exponentialRampToValueAtTime(.0001,at+length);
 src.connect(filter);filter.connect(amp);amp.connect(musicBus);src.start(at);src.stop(at+length)
}
const lead=[
 [12,0,15,0,19,0,0,17,0,15,0,12,0,7,10,0],
 [8,0,12,0,15,0,19,0,20,0,19,0,15,0,12,0],
 [10,0,15,0,17,0,19,22,0,19,0,17,15,0,0,0],
 [14,0,17,0,19,0,0,14,0,12,0,10,7,0,10,0]
];
function score(){
 const lobby=typeof started!=='undefined'&&!started;
 if(!audio||audio.state!=='running'||(paused&&!lobby)||mix.mute||!mix.music||!mix.master)return;
 const boss=!lobby&&active(mobs[9])&&Math.abs(mobs[9].x-p.x)<660;
 const fight=boss||p.chain>0||p.power>0||p.k>0;
 const step=15/(lobby?112:boss?172:fight?156:136),base=[196,164.81,146.83,220][p.zone];
 if(nextBeat<audio.currentTime)nextBeat=audio.currentTime+.012;
 while(nextBeat<audio.currentTime+.16){
 let bar=Math.floor(beat/16)%4,i=beat%16,root=[0,-4,-9,-2][bar],at=nextBeat;
 const hz=n=>base*2**(n/12);
 if(i%4===0||boss&&i%8===7){
 voice(musicBus,175,43,.215,.4,'sine',at);
 voice(musicBus,1300,135,.032,.06,'triangle',at)
 }
 if(i%8===4){percussion(at,false);voice(musicBus,230,115,.14,.18,'triangle',at)}
 if(i%2===0||fight&&i>=12)percussion(at,true);
 if([0,3,6,8,10,14].includes(i)){
 let f=hz(root-12+(i===14?7:0));
 voice(musicBus,f*1.04,f,.24,.28,'triangle',at);
 voice(musicBus,f,f,.21,.18,'sine',at)
 }
 if(i%4===2)for(let offset of [0,bar?4:3,7]){
 let f=hz(root+offset);voice(musicBus,f,f,.22,.05,'square',at)
 }
 let n=lead[bar][i];
 if(n){
 const f=hz(n);
 voice(musicBus,f,f,step*3.7,.19,'triangle',at);
 voice(musicBus,f*.998,f,.22,.043,'square',at);
 voice(musicBus,f,f,.18,.047,'triangle',at+step*3)
 }
 if(i%4===1&&!lobby){
 const note=hz(root+[12,19,24,19][i>>2]);
 voice(musicBus,note,note*.997,step*1.75,.065,'triangle',at)
 }
 if(fight&&i%2===1){
 let f=hz(root+[0,7,12,7][(i>>1)%4]);
 voice(musicBus,f,f,step*1.7,boss?.09:.05,'sawtooth',at)
 }
 beat++;nextBeat+=step
 }
}
