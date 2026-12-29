const {chromium}=require('playwright');const fs=require('fs');
exports.w=ms=>new Promise(r=>setTimeout(r,ms));
exports.abre=async(arq,n=1,port=0,opts={})=>{const br=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessChecks,BlockInsecurePrivateNetworkRequests']});const ps=[];
 for(let i=0;i<n;i++){const cx=await br.newContext({viewport:{width:640,height:360},...opts});const p=await cx.newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(e.message.slice(0,200)));
  await cx.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://jogo.teste/')||u.endsWith('/jogo'))return r.fulfill({contentType:'text/html',body:fs.readFileSync(arq,'utf8')});
   if(/colyseus\.js/.test(u))return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(__dirname+'/node_modules/colyseus.js/dist/colyseus.js','utf8')});if(u.includes('localhost:'))return r.continue();return r.abort()});
  await cx.addInitScript(()=>{const W=WebSocket;window.WS=[];window.WebSocket=class extends W{constructor(...x){super(...x);WS.push(this)}}});if(port)await cx.addInitScript(p=>localStorage.nzServidor='http://localhost:'+p,port);
  await p.goto(port?'http://localhost:'+port+'/jogo':'http://jogo.teste/');await p.waitForFunction('typeof mostrar==="function"&&typeof liga==="function"');ps.push(p)}
 return{br,ps}};
exports.placar=()=>{let f=0;const ok=(n,c,x='')=>{if(!c)f++;console.log(c?'OK   ':'FALHA',n,x===''?'':String(typeof x==='object'?JSON.stringify(x):x).slice(0,220))};ok.f=()=>f;return ok};
