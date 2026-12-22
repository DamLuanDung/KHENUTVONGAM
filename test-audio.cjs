const fs=require('fs'),vm=require('vm'),assert=require('assert');
let memory={},voices=[],config={},state={},noop=()=>{};
const param=()=>({value:0,setTargetAtTime(x){this.value=x},setValueAtTime:noop,linearRampToValueAtTime:noop,exponentialRampToValueAtTime:noop});
class AudioContext{
 constructor(){this.state='running';this.currentTime=1}
 createGain(){return {gain:param(),connect:noop}}
 createDynamicsCompressor(){return {threshold:param(),ratio:param(),knee:param(),attack:param(),release:param(),connect:noop}}
 createOscillator(){return {frequency:param(),connect:noop,start(t){voices.push(t)},stop:noop}}
}
const env={audio:null,assert,console,AudioContext,voices,localStorage:{setItem:(k,v)=>memory[k]=v,getItem:k=>memory[k]},clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),p:{zone:0,x:0},mobs:Array(10).fill({x:300}),active:()=>true,paused:false,$:()=>state,closeBtn:'',modal:s=>config.text=s};
const source=fs.readFileSync('sound.js','utf8');
vm.runInNewContext(source+`
soundMenu();tone(300,85);assert.equal(voices.length,1);impact();assert.equal(voices.length,3);
score();assert(voices.length>3);let n=voices.length;
setMix('mute',true);tone(300,85);assert.equal(masterBus.gain.value,0);assert.equal(voices.length,n);
setMix('mute',false);setMix('music',0);audio.currentTime++;score();assert.equal(voices.length,n);
setMix('sfx',81);assert.equal(fxBus.gain.value,.81);setMix('music',32);
paused=true;score();assert.equal(voices.length,n);testBus('music');assert.equal(voices.length,n+4);
chime(true);assert.equal(voices.length,n+10);
`,{...env});
vm.runInNewContext(source+"assert.equal(mix.sfx,81);assert.equal(mix.music,32)",{...env});
console.log('Audio logic PASS');
