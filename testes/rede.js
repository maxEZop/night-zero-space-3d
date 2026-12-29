// uso: node rede.js PORTA
const C=require('colyseus.js');const port=process.argv[2];const w=ms=>new Promise(r=>setTimeout(r,ms));
let falhas=0;const ok=(n,c,x='')=>{if(!c)falhas++;console.log(c?'OK   ':'FALHA',n,x)};
const novo=()=>new C.Client('ws://localhost:'+port);
async function entra(cod,modo,nick,extra={},cap=1){const c=novo(),r=await c.joinOrCreate('nz',{codigo:cod,modo,cap,nick,p:0,...extra});const s={c,r,m:null,bytes:0,n:0,acertos:[]};lig(s,r);return s}
function lig(s,r){s.r=r;r.onMessage('mundo',m=>{s.m={...m,inimigos:m.inimigos===undefined?s.m?.inimigos:m.inimigos};s.n++;s.temIni=(s.temIni||0)+(m.inimigos!==undefined)});r.onMessage('acerto',m=>s.acertos.push(m));r.onLeave(c=>s.saiu=c);r.onError((c,m)=>s.erro=[c,m]);
  const ws=r.connection.transport.ws,o=ws.onmessage;ws.onmessage=e=>{s.bytes+=e.data.byteLength||e.data.length;o(e)}}
(async()=>{
  // PVP
  let a=await entra('1111','pvp','Ana'),b=await entra('1111','pvp','Bia');await w(200);
  ok('pvp: mesma sala',a.r.roomId===b.r.roomId);ok('pvp: host e o primeiro',a.m.host===a.r.sessionId);
  a.r.send('estado',{x:1.5,y:1.5,a:0,anim:''});b.r.send('estado',{x:4.5,y:1.5,a:0,anim:''});await w(150);
  const B=()=>a.m.jogadores[b.r.sessionId];
  ok('pvp: posicao chega',B().x===4.5);
  a.r.send('tiro',{alvo:b.r.sessionId});await w(120);ok('pvp: tiro tira 50',B().h===450,B().h);
  for(let i=0;i<5;i++)a.r.send('tiro',{alvo:b.r.sessionId});await w(120);ok('pvp: rajada impossivel e limitada',B().h>=350,B().h);
  const h0=B().h;await w(300);a.r.send('estado',{x:1.5,y:1.5,a:3.1,anim:''});await w(60);a.r.send('tiro',{alvo:b.r.sessionId});await w(120);ok('pvp: tiro de costas recusado',B().h===h0,B().h);
  a.r.send('estado',{x:1.5,y:1.5,a:0,anim:''});b.r.send('estado',{x:9.5,y:1.5,a:0,anim:''});await w(300);a.r.send('tiro',{alvo:b.r.sessionId});await w(120);ok('pvp: parede bloqueia',B().h===h0,B().h);
  b.r.send('estado',{x:4.5,y:1.5,a:0,anim:''});await w(300);
  // cadencia real do cliente: 1 tiro a cada 250ms com jitter
  const antes=B().h,ka=B().k;let n=0;for(let i=0;i<8;i++){a.r.send('tiro',{alvo:b.r.sessionId});n++;await w(i%2?330:170)}await w(100);
  const dano=(ka*500-antes)*-1; const tot=(B().k-ka)*500+(antes-B().h);ok('pvp: 8 tiros com jitter de rede (170/330ms) contam',tot===400,'dano '+tot);
  while(B().k<1){a.r.send('tiro',{alvo:b.r.sessionId});await w(260)}ok('pvp: morte conta e vida volta a 500',B().k===1&&B().h===500,JSON.stringify([B().k,B().h]));
  // entradas invalidas
  for(const m of[null,undefined,5,'x',[],{x:NaN,y:Infinity,a:'z'},{x:{},y:[],anim:{a:1}}])a.r.send('estado',m);
  for(const m of[null,{alvo:'__proto__'},{alvo:'constructor'},{alvo:{}},{alvo:a.r.sessionId}])a.r.send('tiro',m);
  a.r.send('inimigos',null);a.r.send('acerto',null);await w(200);ok('entradas invalidas nao derrubam',a.saiu===undefined&&b.saiu===undefined,JSON.stringify([a.saiu,a.erro]));
  a.r.send('estado',{x:1.5,y:1.5,a:0});await w(100);a.r.send('estado',{x:3.5,y:2.5,a:0});await w(100);ok('pvp: posicao dentro da parede e recusada',b.m.jogadores[a.r.sessionId].x!==3.5);
  await a.r.leave(true);await w(200);ok('pvp: quem sai some',!b.m.jogadores[a.r.sessionId]);await b.r.leave(true);
  // CAMP
  a=await entra('2222','camp','Ana',{v:2});b=await entra('2222','camp','Bia',{v:2});let c=await entra('2222','camp','Velho');await w(200);
  const lista=k=>Array.from({length:22},(_,i)=>[i,300+i+k,400+i,1.57,100,null,'taco']);
  a.r.send('inimigos',{f:0,ar:1,total:22,lista:lista(0)});await w(200);ok('camp: inimigos chegam ao convidado',b.m.inimigos?.lista?.length===22);
  ok('camp: convidado antigo recebe',c.m.inimigos?.lista?.length===22);
  b.r.send('inimigos',{f:0,ar:1,total:1,lista:[]});await w(150);ok('camp: so o host manda inimigos',b.m.inimigos.lista.length===22);
  b.r.send('acerto',{id:3,d:70});await w(120);ok('camp: acerto chega ao host',a.acertos.length===1,JSON.stringify(a.acertos));
  b.r.send('acerto',{id:3,d:1e9});await w(120);ok('camp: dano absurdo limitado',!(a.acertos[1]?.d>300),JSON.stringify(a.acertos[1]));
  b.r.send('estado',{x:9,y:9,a:0,f:0,ar:1,h:300,d:[1,2]});await w(150);ok('camp: mortos do convidado chegam',a.m.jogadores[b.r.sessionId].d?.length===2);
  a.r.send('inimigos',{f:0,ar:1,total:3,lista:[{x:'y'.repeat(3000)}]});await w(150);ok('camp: lista suja e filtrada',JSON.stringify(b.m.inimigos).length<500,JSON.stringify(b.m.inimigos).length);
  // banda em jogo ativo
  for(const s of[a,b])s.bytes=s.n=s.temIni=0;let t=Date.now();while(Date.now()-t<5000){const k=(Date.now()-t)/20|0;a.r.send('inimigos',{f:0,ar:1,total:22,lista:lista(k)});for(const s of[a,b])s.r.send('estado',{x:k,y:200,a:k/9,f:0,ar:1,h:500,anim:'anda',d:[]});await w(100)}
  console.log('BANDA ativo   KB/s por cliente:',(b.bytes/5120).toFixed(1),'msgs/s',b.n/5,'com inimigos/s',b.temIni/5);
  for(const s of[a,b])s.bytes=s.n=s.temIni=0;await w(4000);console.log('BANDA parado  KB/s por cliente:',(b.bytes/4096).toFixed(1),'msgs/s',b.n/4);
  ok('camp: host mudo > 1,5 s libera convidados (inimigos null)',!b.m.inimigos);
  // host cai (sem aviso) e reconecta
  const tk=a.r.reconnectionToken;a.r.connection.transport.ws.close();await w(300);ok('host caiu: outro assume',b.m.host===b.r.sessionId&&b.m.jogadores[a.r.sessionId]?.on===false);
  const r2=await a.c.reconnect(tk).catch(e=>e);ok('reconecta com mesmo id',r2.sessionId===a.r.sessionId,r2.message||'');if(r2.sessionId){lig(a,r2);await w(200);ok('reconectado aparece on, host segue estavel',a.m.jogadores[a.r.sessionId].on&&a.m.host===b.r.sessionId);
   const tk2=a.r.reconnectionToken;a.r.connection.transport.ws.close();await w(200);const r3=await a.c.reconnect(tk2).catch(e=>e);ok('segunda reconexao',!!r3.sessionId,r3.message||'');if(r3.sessionId)lig(a,r3)}
  await b.r.leave(true);await w(200);ok('host sai de vez: outro assume',a.m.host&&a.m.host!==b.r.sessionId&&!a.m.jogadores[b.r.sessionId]);
  // todos caem e o primeiro volta
  c.r.leave(true);await w(100);const tk4=a.r.reconnectionToken;a.r.connection.transport.ws.close();await w(300);const r4=await a.c.reconnect(tk4).catch(e=>e);if(r4.sessionId)lig(a,r4);await w(200);ok('sozinho cai e volta como host',a.m?.host===a.r.sessionId&&!!r4.sessionId,r4.message||'');
  // limites de sala
  const g=[];for(let i=0;i<5;i++)g.push(await entra('0000','camp','J'+i));ok('5o jogador vai para outra sala',new Set(g.slice(0,4).map(s=>s.r.roomId)).size===1&&g[4].r.roomId!==g[0].r.roomId);
  const x=await entra('0000','camp','cap2',{},2);ok('capitulo diferente = outra sala',x.r.roomId!==g[0].r.roomId);
  const y=await entra('9x','camp','<b>x</b>'.repeat(5)).then(s=>w(100).then(()=>s),e=>e);ok('codigo invalido recusado',!y.r,y.message||'entrou');
  // inundacao
  const f=g[0];for(let i=0;i<3000;i++)f.r.send('estado',{x:i,y:1,a:0});await w(500);const h=await fetch('http://localhost:'+port+'/health').then(r=>r.json());ok('servidor vivo apos inundacao',h.ok,'cliente desconectado: '+f.saiu);
  for(const u of['/','/jogo','/health']){const r=await fetch('http://localhost:'+port+u);const q=await r.text();ok('GET '+u,r.status===200,r.headers.get('content-type')+' '+q.length)}
  console.log('falhas:',falhas);process.exit()
})().catch(e=>{console.log('ERRO',e);process.exit(1)});
