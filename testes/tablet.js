const {chromium}=require('playwright');const [,,arq,nome,w,h,caso]=process.argv;(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:+w,height:+h},hasTouch:true,isMobile:true,deviceScaleFactor:2,javaScriptEnabled:caso!=='semjs'});const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/^https?:/,r=>r.abort());
if(caso==='antigo')await p.addInitScript(()=>{delete EventTarget.prototype.x;const o=window.matchMedia;window.matchMedia=q=>{const m=o.call(window,q);return{matches:m.matches,media:m.media,addListener:f=>m.addListener(f)}}});
if(caso==='semstorage')await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('x','SecurityError')}}));
if(caso!=='semjs'){const s=await c.newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate:4})}
await p.goto(require('url').pathToFileURL(require('path').resolve(arq)).href);await p.waitForTimeout(1200);const L=[];const foto=n=>p.screenshot({path:`n-${nome}-${caso}-${n}.png`,scale:'css'});
const est=async n=>{if(caso==='semjs')return;L.push(n+': '+await p.evaluate(()=>new Promise(r=>{let k=0;const z=performance.now();(function q(){k++;performance.now()-z<700?requestAnimationFrame(q):r(JSON.stringify({estado:typeof estado==='undefined'?'?':estado,modo:typeof modo==='undefined'?'?':modo,fps:Math.round(k/.7),laco:typeof ant==='undefined'?'?':(performance.now()-ant|0),tela:document.getElementById('tela').style.display,fs:!!document.fullscreenElement,vp:innerWidth+'x'+innerHeight}))})()})).catch(e=>'ERRO '+e.message.slice(0,90)))};
await foto('0');await est('aberto');
if(caso==='semjs'){await p.touchscreen.tap(w/2,h/2).catch(()=>{});await p.waitForTimeout(500);await foto('1')}
else{await p.touchscreen.tap(w/2,h/2);await p.waitForTimeout(2800);await est('1o toque');await p.touchscreen.tap(w/2,h/2);await p.waitForTimeout(500);await est('2o toque');await foto('menu');
 for(const s of['[data-m=jogar]','[data-m=camp]','[data-m=h1]','[data-m=comeca]']){const q=await p.locator(s).boundingBox({timeout:2000}).catch(()=>null);if(!q){L.push('sem '+s);continue}await p.touchscreen.tap(q.x+q.width/2,q.y+q.height/2);await p.waitForTimeout(300)}
 await est('novo jogo');await p.waitForTimeout(5500);await est('historia');await foto('hist');
 const q=await p.locator('#seg').boundingBox({timeout:1500}).catch(()=>null);if(q){await p.touchscreen.tap(q.x+q.width/2,q.y+q.height/2);await p.waitForTimeout(4600)}else L.push('SEM botao Continuar');await est('jogo');await foto('jogo')}
console.log(`== ${nome} ${caso}\n${L.join('\n')}\nerros: ${err.join(' ; ')||'nenhum'}`);await b.close()})()
