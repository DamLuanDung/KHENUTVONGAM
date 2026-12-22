const fs=require('fs'),vm=require('vm'),assert=require('assert');
let el={getContext:()=>new Proxy({},{get:()=>()=>{}})};
const env={assert,console,$:()=>el,HAND_CONNECTIONS:[],paused:false,started:true,auto:true,keys:{},tone(){},resume(){env.paused=false},press(k){env.trigger=k}};
vm.runInNewContext(fs.readFileSync('camera.js','utf8')+`
function hand(x,cmd='open',y=.5){
 const points=Array.from({length:21},()=>({x:1-x,y}));
 points[0].y=y+.15;
 [8,12,16,20].forEach((k,i)=>points[k].y=y+(i<({open:4,j:0,k:2,l:1,f:3})[cmd]?-.14:.06));
 return points
}
const pair=(cmd='open',x=.26,y=.5)=>[hand(x,'open',y),hand(.75,cmd)];
camOn=true;calibrate();assert(paused&&!auto);
for(let n=100;n<=5000;n+=100)processHands(pair('j'),n);
assert(aligning&&paused&&!handKeys.j);
for(let n=5100;n<=9300;n+=100)processHands(pair(),n);
assert(!aligning&&!paused);
processHands(pair('j',.39),9400);processHands(pair('j',.39),9500);assert(handKeys.d&&handKeys.j);
processHands(pair('k',.13,.29),9600);processHands(pair('k',.13,.29),9700);assert(handKeys.a&&handKeys.w&&handKeys.k);
processHands([],9800);assert(!handKeys.a&&!handKeys.j&&!handKeys.k);
processHands(pair('j'),9900);processHands(pair('j'),10000);assert(!handKeys.j);
processHands(pair(),10100);processHands(pair(),10200);
for(let n=10300;n<=11100;n+=100)processHands(pair('l'),n);
assert.equal(trigger,'l');assert(!armed);
processHands(pair(),11200);processHands(pair(),11300);processHands(pair('j'),11400);processHands(pair('j'),11500);assert(handKeys.j);
checkHands(11900);assert(!handKeys.j);
processHands(pair(),12000);processHands(pair(),12100);for(let n=12200;n<=12800;n+=100)processHands(pair('f'),n);assert.equal(trigger,'f');
`,env);
console.log('Camera gestures PASS');
