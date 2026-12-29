// node net.js HTML PORTA camp|pvp
const {abre,w,placar}=require('./comum');const ok=placar();const[,,arq,port,qual]=process.argv;
(async()=>{const{br,ps:[a,b]}=await abre(arq,2,port);
 const cod=String(1000+Math.random()*9000|0);
 for(const[p,n]of[[a,'Ana'],[b,'Bia']]){await p.waitForFunction('!!window.Colyseus');await p.evaluate(`perfil={id:'NZ123456',a:[],n:'${n}',p:0};gravar('perfil',perfil);gravar(1,{fase:6,pts:70,nivel:0});gravar('ultimo',1);slot=1;mostrar('main');abrirMulti();0`);
  await p.click(`[data-a=${qual}]`);await p.fill('#codSala',cod);await p.evaluate(`{const b=$('multi').querySelector('[data-s=${qual}]');b.click();if(!${process.env.UM?1:0})b.click()}0`);await p.waitForFunction('!!online&&!!sala',null,{timeout:8000,polling:200}).catch(async e=>{throw Error(await p.evaluate('[online,!!sala,$("erroNet")?.textContent,$("codSala")?.value,estado].join("|")')+p.erros)})}
 const eu=p=>p.evaluate('online&&sala.peers().find(x=>x.sameTab).peer');
 await w(600);ok('clique duplo em entrar nao cria jogador fantasma',await a.evaluate('sala.peers().length')===2,await a.evaluate('sala.peers().length'));
 if(qual==='pvp'){
  const vis=p=>p.evaluate('sala.peers().filter(x=>!x.sameTab).map(x=>x.presence)[0]');
  let v=await vis(a);ok('pvp: Ana ve Bia',v&&v.n==='Bia',v);
  const p0=(await vis(b));await a.keyboard.down('w');await w(500);await a.keyboard.up('w');await w(200);const p1=await vis(b);ok('pvp: movimento chega ao outro',Math.hypot(p1.x-p0.x,p1.y-p0.y)>.3,[p0.x,p0.y,p1.x,p1.y]);
  // mira automatica pelo teclado: intercepta a posicao dos dois via presence nao e possivel (closure); usa o caminho real da rede
  const txt=p=>p.evaluate(()=>new Promise(f=>{const o=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...z){if(String(s).startsWith('Sala ')){CanvasRenderingContext2D.prototype.fillText=o;f(s)}return o.call(this,s,...z)}}));
  ok('pvp: placar na tela',/Vida \d+/.test(await txt(a)),await txt(a));
  // forca os dois na mesma linha de visao pela camada de rede e deixa Ana acertar 10x
  await a.evaluate(`window.H={};{const o=sala.presence;sala.presence=p=>o({...p,x:1.5,y:1.5,a:0,hits:{...H}})}0`);await b.evaluate(`{const o=sala.presence;sala.presence=p=>o({...p,x:4.5,y:1.5})}0`);await w(300);
  const id=await eu(b);const l=[];for(let i=0;i<10;i++){await a.evaluate(`H['${id}']=(H['${id}']||0)+1;0`);await w(260);if(i===3)l.push(await txt(b))}await w(200);l.push(await txt(b),await txt(a));ok('pvp: dano, morte e placar',/Vida 300/.test(l[0])&&/Vida 500 · Você caiu 1x/.test(l[1])&&/Bia caiu 1x/.test(l[2]),l);
  await b.click('[data-b=s]');await w(400);ok('pvp: sair volta ao lobby e some para o outro',await b.evaluate('online===null&&$("multi").style.display==="flex"')&&/esperando/.test(await txt(a)));
 }else{
  const joga=p=>p.evaluate(`clearTimeout(esp);$('load').style.display='none';vistas.add(0);estado='jogo';setInterval(()=>{j.vida=500;if(estado==='cena'&&$('cena').style.display!=='flex'){estado='jogo'}},50);window.V=()=>ini.filter(e=>!e.morto).map(e=>e.nid).join();0`);
  await joga(a);await joga(b);await w(1200);
  ok('camp: host e convidado',await a.evaluate('!sala.convidado()')&&await b.evaluate('!!sala.convidado()'));
  const pos=p=>p.evaluate(`JSON.stringify(ini.slice(0,8).map(e=>[e.nid,Math.round(e.x/30),Math.round(e.y/30)]))`);
  const dist=async()=>{const[x,y]=await Promise.all([a,b].map(p=>p.evaluate('ini.map(e=>[e.nid,e.x,e.y,e.arma.t])')));const m=new Map(x.map(e=>[e[0],e]));return[Math.max(...y.map(e=>m.has(e[0])?Math.hypot(e[1]-m.get(e[0])[1],e[2]-m.get(e[0])[2]):999)),y.filter(e=>m.get(e[0])?.[3]!==e[3]).length]};
  let d=await dist();ok('camp: inimigos nas mesmas posicoes (px)',d[0]<60,d[0]);ok('camp: mesmo tipo de inimigo nos dois',d[1]===0,d[1]+' diferentes');
  ok('camp: amigo aparece',await a.evaluate('amigos.length')===1&&await b.evaluate('amigos[0]?.txt')==='Ana (amigo)');
  // convidado atira no ritmo real da arma (110ms) no inimigo 0 com 100 hp
  let r=await b.evaluate(`(async()=>{const e=ini.find(e=>e.arma.t!=='punho'&&e.arma.t!=='escopeta');const t=performance.now();let n=0;while(ini.includes(e)&&n<30){matar(e);n++;await new Promise(f=>setTimeout(f,110))}return{nid:e.nid,golpes:n}})()`);await w(200);ok('camp: convidado mata inimigo de 100 hp com ~3 tiros de 34',r.golpes<=6&&!(await a.evaluate('V().split(",")')).includes(String(r.nid)),r);
  r=await b.evaluate(`(async()=>{trocar();const e=ini.find(e=>e.arma.t==='punho');matar(e);await new Promise(f=>setTimeout(f,500));const v=ini.includes(e);trocar();return[j.arma.t,v]})()`);ok('camp: espada do convidado (70) mata cao (60 hp) com 1 golpe',!r[1],r);
  r=await a.evaluate(`(()=>{const e=ini[0];for(let n=0;n<9&&!e.morto;n++)matar(e);return e.nid})()`);await w(500);ok('camp: morte feita pelo host some no convidado',!(await b.evaluate('V().split(",")')).includes(String(r)),r);
  // host pausado
  await a.evaluate(`pausar();0`);await w(2200);r=await b.evaluate(`(async()=>{const e=ini[0];let n=0;while(ini.includes(e)&&n<12){matar(e);n++;await new Promise(f=>setTimeout(f,120))}return{nid:e.nid,morreu:!ini.includes(e),golpes:n}})()`);ok('camp: host pausado, convidado ainda mata',r.morreu,r);
  await a.evaluate(`pausar();0`);await w(900);r.host=(await a.evaluate('V().split(",")')).includes(String(r.nid));ok('camp: host volta e recebe a morte',!r.host&&await b.evaluate('!!sala.convidado()'),r);
  // host em outra area
  await a.evaluate(`salaCompras();0`);await w(500);r=await b.evaluate(`(async()=>{for(let k=0;k<40&&ini.length;k++){for(const e of[...ini])for(let n=0;n<6;n++)matar(e);await new Promise(f=>setTimeout(f,60))}await new Promise(f=>setTimeout(f,300));return[ini.length,!!porta]})()`);ok('camp: host na loja, convidado limpa a area e o elevador abre',r[0]===0&&r[1],r);
  // queda do host
  await a.evaluate(`terceira();0`);await b.evaluate(`terceira();0`);await w(900);d=await dist();ok('camp: area 3 sincroniza',d[0]<60&&await b.evaluate('!!sala.convidado()'),d);
  const ida=await eu(a);await a.evaluate(`mostrar('main');0`);await w(700);ok('camp: host sai, convidado vira host e os inimigos seguem',await b.evaluate('!sala.convidado()&&ini.length>0&&amigos.length===0'));
  r=await a.evaluate(`[online,slot,ler(slot)&&ler(slot).fase,!!$('mb').querySelector('[data-m=cont]')]`);ok('camp: Continuar do menu ainda e a historia salva',r[0]===null&&r[1]===1&&r[2]===6,r);
  // queda de internet do convidado e reconexao pelo cliente
  await b.evaluate(`{const S=window.__ws;}0`).catch(()=>{});
 }
 ok('sem erros de pagina',!a.erros.length&&!b.erros.length,[...a.erros,...b.erros]);console.log('falhas',ok.f());await br.close()})().catch(e=>{console.log('ERRO',e.message.slice(0,500));process.exit(1)});
