// pvp de verdade: teclado gira/anda, espaco atira, dano pela imagem na tela
const {abre,w,placar}=require('./comum');const ok=placar();const[,,arq,port]=process.argv;
(async()=>{const{br,ps:[a,b]}=await abre(arq,2,port);const cod=String(1000+Math.random()*9000|0);
 for(const[p,n,r]of[[a,'Ana',.1],[b,'Bia',.6]]){await p.waitForFunction('!!window.Colyseus');await p.evaluate(`{perfil={id:'NZ123456',a:[],n:'${n}',p:0};mostrar('main');abrirMulti()}0`);await p.click('[data-a=pvp]');await p.fill('#codSala',cod);await p.evaluate(`{const R=Math.random;window.R0=R;Math.random=()=>${r};$('multi').querySelector('[data-s=pvp]').click()}0`);await p.waitForFunction('!!online&&!!sala',null,{polling:200});await w(200);await p.evaluate('{const p=sala.presence;sala.presence=q=>{window.UL=q;return p(q)}}0')}
 // Ana nasce em 1.5,1.5; Bia em 14.5,1.5 ; ambas vao para o corredor y=7.5 e se encaram
 await w(500); const vai=async(p,x,y)=>{const t=Date.now();while(Date.now()-t<9000){const u=await p.evaluate('UL');const d=Math.hypot(x-u.x,y-u.y);if(d<.35)break;const q=Math.atan2(y-u.y,x-u.x)-u.a,z=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(z)>.15){const k=z>0?'ArrowRight':'ArrowLeft';await p.keyboard.up('w');await p.keyboard.down(k);await w(Math.min(300,Math.abs(z)/2.5*1000));await p.keyboard.up(k)}else await p.keyboard.down('w');await w(20)}await p.keyboard.up('w')};
 const mira=async(p,x,y)=>{for(let i=0;i<25;i++){const u=await p.evaluate('UL'),q=Math.atan2(y-u.y,x-u.x)-u.a,z=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(z)<.05)break;const k=z>0?'ArrowRight':'ArrowLeft';await p.keyboard.down(k);await w(Math.min(300,Math.abs(z)/2.5*1000));await p.keyboard.up(k);await w(80)}};
 await Promise.all([(async()=>{await vai(a,2.5,3.5)})(),(async()=>{await vai(b,12.5,3.5);await vai(b,6.5,3.5)})()]);
 const pb=await b.evaluate('UL');await mira(a,pb.x,pb.y);const pa=await a.evaluate('UL');console.log('posicoes',pa,pb);
 await a.keyboard.down(' ');await w(1700);await a.keyboard.up(' ');await w(300);
 const f=await b.evaluate('UL'),h=await a.evaluate('Object.values(UL.hits)[0]||0'),sv=await a.evaluate('sala.peers().find(x=>!x.sameTab).presence.h');
 ok('pvp real: espaco atira e tira vida',h>2,`acertos na tela ${h}, vida no cliente da vitima ${f.h}, no servidor ${sv}`);ok('pvp real: os tres contam igual',500-50*h===f.h&&sv===f.h);
 ok('sem erros',!a.erros.length&&!b.erros.length,[...a.erros,...b.erros]);console.log('falhas',ok.f());await br.close()})().catch(e=>{console.log('ERRO',e.message.slice(0,500));process.exit(1)});
