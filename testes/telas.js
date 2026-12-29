const {chromium}=require('playwright');const [,,file,out]=process.argv;
(async()=>{const so=process.argv[4];const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
for(const [n,w,h] of [['port',390,844],['land',844,390],['small',667,375],['ipad',1024,768],['mini',568,320]].filter(x=>!so||x[0]===so)){
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const p=await c.newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message));
 await p.route(/^https?:/,r=>r.abort());
 await p.goto(require('url').pathToFileURL(require('path').resolve(file)).href);await p.waitForTimeout(1500);
 await p.screenshot({path:`${out}/${n}-intro.png`});
 await p.evaluate(()=>{ligarSom();mostrar('main')});await p.waitForTimeout(500);
 await p.screenshot({path:`${out}/${n}-menu.png`});
 await p.evaluate(()=>{noMenu=false;$('menu').style.display='none';entrando=false;fase=1;carregar();$('load').style.display='none';estado='jogo'});
 await p.waitForTimeout(3100);
 await p.evaluate(()=>{estado='jogo';$('load').style.display='none';j.inv=1e9;ini.forEach(e=>{e.cd=1e9});barraca={x:j.x+20,y:j.y};mortos.push({x:j.x+20,y:j.y,k:'cao',t0:0})});await p.waitForTimeout(900);
 await p.screenshot({path:`${out}/${n}-jogo.png`});
 const r=await p.evaluate(()=>{const v=[...document.querySelectorAll('#jogo button,#ana,#info,#pts')].filter(e=>e.checkVisibility({visibilityProperty:true})&&e.getBoundingClientRect().width).map(e=>{const q=e.getBoundingClientRect();return[e.id||e.textContent,q.left,q.top,q.right,q.bottom]});const o=[];
 v.forEach((a,i)=>{if(a[1]<-1||a[2]<-1||a[3]>innerWidth+1||a[4]>innerHeight+1)o.push('FORA '+a[0]);v.slice(i+1).forEach(b=>{const x=Math.min(a[3],b[3])-Math.max(a[1],b[1]),y=Math.min(a[4],b[4])-Math.max(a[2],b[2]);if(x>1&&y>1)o.push(`${a[0]} x ${b[0]} ${x|0}x${y|0}`)})});return{o,estado,n:v.length}});
 const extra=n==='port'?await p.evaluate(async()=>{const r=[];const d=async(b,g)=>{dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:b,gamma:g}));await new Promise(f=>setTimeout(f,100));const J=$('jogo').getBoundingClientRect();r.push([b,g,typeof lado==='undefined'?'-':lado,$('jogo').className,J.x,J.y,J.width,J.height].join())};await d(0,80);await d(0,10);await d(0,-80);await d(170,85);await d(0,70);return r}):'';if(extra){console.log(extra.join('\n'));await p.screenshot({path:`${out}/port-outro-lado.png`})}
 const f=await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();(function q(){n++;performance.now()-t<2000?requestAnimationFrame(q):r(n/2)})()}));
 const d=await p.evaluate(()=>{const t=performance.now();for(let i=0;i<20;i++)desenhar(performance.now());return (performance.now()-t)/20});
 console.log(n,JSON.stringify(r),'fps',f,'desenhar ms',d.toFixed(1));await c.close()}
await b.close()})()
