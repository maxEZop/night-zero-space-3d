const {abre,w,placar}=require('./comum');const ok=placar();
(async()=>{const{br,ps:[p]}=await abre(process.argv[2]);const E=s=>p.evaluate(s);
 // laço proprio: congela o RAF do jogo e avanca na mao
 await E(`window.passos=(s,f)=>{for(let i=0;i<s*50;i++){if(f)f(i);if(estado==='jogo')atualizar(.02)}};0`);
 const inicia=(fase,extra='')=>E(`mostrar('main');gravar(1,{fase:${fase},pts:0,nivel:0});jogar(1);clearTimeout(esp);$('load').style.display='none';estado='jogo';vistas.add(0);atualizarReal=window.atualizarReal||atualizar;${extra};0`);
 const pausaRAF=()=>E(`window.lacoVivo=1;0`);
 // DEV
 await E(`mostrar('main');$('dev').click();$('cod').value='2012';0`);const er=p.erros.length;await E(`$('entrar').click()`).catch(e=>{});await w(50);
 ok('dev: senha certa libera',await E(`loja.m`)===999999999,p.erros.slice(er));await E(`loja.m=1000;0`);
 // teclas em campo de texto
 await E(`abrirMulti();0`);await p.click('#nick');const m0=await E('mira');await p.keyboard.type('c');ok('digitar "c" no nick nao liga a mira',await E('mira')===m0);await E(`$('multi').style.display='none';mira=0`);
 // ESPINGARDA por capitulo: troca
 for(const f of[0,4,9]){await inicia(f);const r=await E(`(()=>{const a=j.arma.t;trocar();const b=j.arma.t;j.cd=0;trocar();return[a,b,j.arma.t,arm().mun]})()`);ok('troca de arma cap '+(f+1),r[0]==='ak'&&r[1]==='faca'&&r[2]==='ak',r)}
 // tiro: gasta municao e mata
 await inicia(0);let r=await E(`(()=>{const y=j.y;ini=[{x:j.x+(j.x<480?150:-150),y,a:0,arma:arma('punho'),cd:9,alerta:0,tonto:0,vx:0,vy:0,nid:0},{x:480,y:290,a:0,arma:arma('punho'),cd:99,alerta:0,tonto:99}];j.a=j.x<480?0:Math.PI;const m=loja.m,M=j.arma.mun;mouse.b=1;passos(1.2,()=>{j.vida=500});mouse.b=0;return{vivos:ini.length,mun:M-j.arma.mun,din:loja.m-m,pts,corpos:mortos.length,itens:itens.length}})()`);ok('tiro mata e paga',r.vivos===1&&r.din===10&&r.mun>0,r);
 r=await E(`(()=>{j.arma.mun=5;j.res=20;recarregar();passos(1.6);const a=[j.arma.mun,j.res];recarregar();passos(1.6);j.res=100;recarregar();passos(1.6);return[a,j.arma.mun,j.res]})()`);ok('recarga',JSON.stringify(r)==='[[25,0],50,75]',r);
 r=await E(`(()=>{j.arma.mun=0;j.res=30;j.cd=0;mouse.b=1;passos(.1);mouse.b=0;passos(1.6);return[j.arma.mun,j.res]})()`);ok('recarga automatica ao atirar vazio',r[0]===30&&r[1]===0,r);
 r=await E(`(()=>{j.vida=350;j.ser=2;seringa();trocar();const t=j.arma.t;passos(2);const a=j.vida;seringa();passos(2);seringa();passos(2);const b=j.vida;j.vida=450;j.ser=1;seringa();passos(2);return[t,a,b,j.vida,j.ser]})()`);ok('seringa',JSON.stringify(r)==='["ak",450,500,500,0]',r);
 r=await E(`(()=>{trocar();ini=[{x:j.x+50,y:j.y,a:0,arma:arma('punho'),cd:99,alerta:0,tonto:99},{x:480,y:290,a:0,arma:arma('punho'),cd:99,alerta:0,tonto:99}];j.a=0;j.cd=0;j.anim=0;mouse.b=1;passos(.1);mouse.b=0;const n=ini.length;const t0=tiros.length;tiros.push({x:j.x+40,y:j.y,vx:-300,vy:0});j.anim=.3;const v=j.vida;atualizar(.02);const q=tiros[0];return{t:j.arma.t,n,parry:q&&q.meu,dv:v-j.vida}})()`);ok('espada mata e apara tiro',r.t==='faca'&&r.n===1&&r.parry===1&&r.dv===0,r);
 r=await E(`(()=>{const D=(k)=>{for(const q in tec)tec[q]=0;j.x=480;j.y=290;j.a=0;cdD=0;dash=0;if(k)tec[k]=1;dashar();const x=j.x,y=j.y;passos(.2);tec[k]=0;return[Math.round(j.x-x),Math.round(j.y-y)]};ini=[{x:100,y:100,a:0,arma:arma('punho'),cd:99,alerta:0,tonto:99}];return{w:D('w'),s:D('s'),d:D('d'),baixo:D('arrowdown'),cima:D('arrowup')}})()`);ok('dash nas 4 direcoes',r.w[0]>80&&r.s[0]<-80&&r.d[1]>80,r);ok('dash com seta para baixo vai para tras',r.baixo[0]<-80,r.baixo);
 r=await E(`(()=>{dash=.1;const v=j.vida;j.inv=0;morrer();const a=j.vida===v;dash=0;j.inv=0;morrer();return[a,v-j.vida]})()`);ok('dash da invulnerabilidade',r[0]&&r[1]===15,r);
 r=await E(`(()=>{mortos.push({x:j.x+20,y:j.y,k:'cao',t0:0});const m=loja.m;$('olho').onpointerdown();$('olho').onpointerdown();return loja.m-m})()`);ok('pegar olho paga 1x',r===25||r===50,r);
 await E(`liga(true);j.a=2;ini=[{x:j.x+150,y:j.y,a:0,arma:arma('punho'),cd:99,alerta:0,tonto:99}];0`);await w(900);r=await E('Math.abs(dif(j.a,Math.atan2(alvo?alvo.y-j.y:9,alvo?alvo.x-j.x:0)))');ok('lock on mira',r<.15,r);await E('liga(false);0');
 // capitulo inteiro, em varios
 for(const f of[0,4,12,13,14]){await E(`mostrar('main')`);await inicia(f);const log=[];let fim='';for(let k=0;k<60&&!fim;k++){const s=await E(`(()=>{if(estado==='jogo'){if(ini.length){for(const e of[...ini]){for(let n=0;n<200&&!e.morto;n++)matar(e)}passos(.04)}else if(porta){j.x=porta.x;j.y=porta.y;passos(.04)}else passos(.04)}else if(estado==='cena'&&$('cena').style.display==='flex')$('seg').click();return[estado,area,ini.length,!!porta]})()`);const t=s.join();if(log[log.length-1]!==t)log.push(t);if(s[0]==='proxima'||s[0]==='vitoria')fim=s[0];await w(250)}
  ok('capitulo '+(f+1)+' do inicio ao fim',fim===(f===14?'vitoria':'proxima'),fim?await E(`[$('titulo').textContent,$('ir').textContent]`):log.slice(-6).join(' > '));
  if(f===12){await E(`$('ir').click()`);ok('proximo capitulo salva',await E(`ler(1).fase`)===13)}}
 // municao/vida mantidas entre areas ja visto; morrer e tentar de novo
 await inicia(2);r=await E(`(()=>{j.inv=0;dash=0;j.vida=10;morrer();const e=estado;return[e,$('ir').textContent]})()`);await E(`$('ir').click()`);ok('morrer e tentar de novo',r[0]==='morto'&&await E('fase===2&&j.vida===500'),r);
 // loja
 await E(`mostrar('main')`);await inicia(1);r=await E(`(()=>{salaCompras();j.x=barraca.x+50;j.y=barraca.y+20;loja.m=500;const s=j.ser,q=j.res;lojaNaPartida();const C=t=>[...$('loja').querySelectorAll('button')].find(b=>b.textContent.includes(t)).click();C('Munição');C('Seringa');C('Katana');const e=[loja.m,j.res-q,j.ser-s,loja.esp,armas.faca.alc,estado,/Pistola/.test($('loja').querySelector('small').textContent)];C('Canhão');C('Fogo');e.push(loja.m,loja.esp);$('sai').click();e.push(estado);return e})()`);ok('loja: compra municao, seringa, espada; sem dinheiro recusa',JSON.stringify(r)==='[200,100,1,"Katana",82,"loja",false,200,"Katana","jogo"]',r);
 await inicia(5);ok('loja nao anuncia pistola que nao existe',await E(`(()=>{salaCompras();j.x=barraca.x+50;j.y=barraca.y+20;lojaNaPartida();const t=$('loja').querySelector('small').textContent;$('sai').click();return t})()`).then(t=>!/Pistola/.test(t)));
 // saves
 await E(`mostrar('main')`);r=await E(`(()=>{localStorage.removeItem('shm_2');mostrar('camp');$('mb').querySelector('[data-m=h2]').click();$('mb').querySelector('[data-m=comeca]').click();const a=[slot,fase,!!ler(2),ler('ultimo')];clearTimeout(esp);mostrar('camp');return[...a,$('mb').textContent]})()`);ok('novo jogo no slot 2',r[0]===2&&r[1]===0&&r[2]&&r[3]===2,r);
 // infinito
 r=await E(`(()=>{mostrar('main');lib=2;gravar('lib',2);mostrar('jogar');$('mb').querySelector('[data-m=inf]').click();clearTimeout(esp);$('load').style.display='none';estado='jogo';let presos=0,rondas=0,rec=[];for(let k=0;k<400;k++){estado='jogo';passos(.04);if(cabine)for(const e of ini)if(e.x>(cabine.L-3)*T&&Math.abs(e.y/T-cabine.r-.5)<1)presos++;ini=[];estado='jogo';inf=Math.min(inf,14);const a=fase;atualizar(.01);rondas++}return{presos,rondas,inf}})()`);ok('infinito: nenhum inimigo nasce preso no elevador',r.presos===0,r);
 r=await E(`(()=>{estado='jogo';inf=5;j.inv=0;dash=0;j.vida=10;tiros=[{x:j.x,y:j.y,vx:1,vy:1}];atualizar(.01);return[estado,!!$('nome'),$('titulo').textContent]})()`);ok('infinito: morte pede nome',r[0]==='morto'&&r[1],r);
 await E(`$('nome')&&$('nome').blur()`);await p.keyboard.press('r');r=await E('[estado,inf]');ok('infinito: R nao ressuscita',r[0]==='morto',r);
 if(r[0]==='morto'){await E(`$('nome').value='Zé';$('ok').click()`);ok('infinito: classificacao salva',await E(`$('mb').textContent.includes('ronda 5')&&inf===0`))}
 ok('sem erros de pagina',!p.erros.length,p.erros);console.log('falhas',ok.f());await br.close()})().catch(e=>{console.log('ERRO',e.message.slice(0,600));process.exit(1)});
