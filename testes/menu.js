const {chromium}=require('playwright');const [,,F,w,h,lg='pt']=process.argv,fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let falhas=0;
const abre=async(ls)=>{const c=await b.newContext({viewport:{width:+w,height:+h},hasTouch:true,isMobile:true});const p=await c.newPage();
 p.on('pageerror',e=>{falhas++;console.log(w,lg,'ERR',e.message)});
 await p.route(/^https?:/,r=>/fonts\.g/.test(r.request().url())?r.fulfill(/css2/.test(r.request().url())?{contentType:'text/css',body:fs.readFileSync('f.css')}:{contentType:'font/ttf',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync('f.ttf')}):r.abort());
 await p.addInitScript(l=>{if(!sessionStorage.x){sessionStorage.x=1;for(const k in l)localStorage['shm_'+k]=JSON.stringify(l[k])}},{lingua:lg,...ls});
 await p.goto(require('url').pathToFileURL(require('path').resolve(F)).href);await p.waitForTimeout(500);await p.evaluate(()=>{ligarSom();mostrar('main')});
 const o={p,ev:f=>p.evaluate(f),
 toca:async(sel,t=60)=>{const q=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return 0;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},sel);if(!q){falhas++;return console.log(w,lg,'SEM',sel)}await p.touchscreen.tap(...q);await p.waitForTimeout(t)},
 m:async(a,t)=>o.toca(`#mb [data-m="${a}"]`,t),
 e:async(f,q)=>{const v=await p.evaluate(f);if(v!==true){falhas++;console.log(w,lg,'FALHOU',q,JSON.stringify(v))}},
 s:async n=>{await p.waitForTimeout(650);await p.screenshot({path:`menu/${w}-${lg}-${n}.png`});const r=await p.evaluate(()=>{const m=$('mb'),M=m.getBoundingClientRect(),o=[];if(m.scrollHeight>m.clientHeight+1)o.push('rola '+m.scrollHeight+'>'+m.clientHeight);
  const B=[...m.querySelectorAll('button,h2,p')];for(const e of B){if(e.scrollWidth>e.clientWidth+1||[...e.children].some(x=>x.scrollWidth>x.clientWidth+1))o.push('corta '+e.textContent)}
  for(const e of B)if(e.getBoundingClientRect().right>M.right+2&&!$('jogo').className)o.push('passa '+e.textContent);B.push($('dev'));B.filter(e=>e.offsetWidth).forEach((x,i,l)=>l.slice(i+1).forEach(y=>{const A=x.getBoundingClientRect(),C=y.getBoundingClientRect();if(Math.min(A.right,C.right)-Math.max(A.left,C.left)>8&&Math.min(A.bottom,C.bottom)-Math.max(A.top,C.top)>8)o.push(x.textContent+' X '+y.textContent)}));return o});if(r.length){falhas++;console.log(w,lg,n,r.join(' | '))}},c};return o};
const T=m=>`modo==='${m}'&&estado==='menu'&&noMenu===true`;
// 1: primeiro uso
let q=await abre({});await q.e(`!document.querySelector('#mb [data-m=cont]')&&document.querySelector('#mb .forte').dataset.m==='jogar'`,'inicio sem save');await q.s('1-inicio-novo');
await q.ev(()=>{window.__t=tocando;window.__t0=t0});
await q.m('jogar');await q.e(T('jogar'),'jogar');await q.s('2-jogar-bloqueado');await q.toca('#mb [aria-disabled]');await q.e(T('jogar')+'&&inf===0','inf bloqueado');
await q.m('camp');await q.e(T('camp'),'camp');await q.s('3-campanha-vazia');await q.m('h2');await q.e(T('dif')+'&&hist_n===2','dif');await q.s('4-dificuldade-bloqueada');await q.toca('#mb [aria-disabled]');await q.e(`escolha===0&&modo==='dif'`,'dif bloq');
await q.m('volta',10);await q.m('volta',10);await q.m('volta',60);await q.e(T('main'),'volta x3 rapida');await q.e(`window.__t0===t0&&window.__t===tocando`,'sem reinicio de musica/heroina');
await q.m('opcoes');await q.s('5-opcoes');await q.m('som');await q.e('vol===0','som');await q.m('som');await q.m('som');await q.e('vol===1','som1');await q.m('sens');await q.e('sens===1.5&&ler("sens")===1.5','sens');
await q.m('lingua');await q.e(`lingua!=='${lg}'&&modo==='opcoes'`,'lingua');await q.m('lingua');await q.m('lingua');await q.e(`lingua==='${lg}'`,'lingua volta');
await q.toca('#dev');await q.s('5b-desenvolvedor');await q.toca('#dev');
await q.m('hud',300);await q.e(`estado==='hud'&&editando`,'hud');await q.toca('#aj [data-a=ok]',200);await q.e(T('opcoes'),'hud volta');await q.m('volta');
await q.m('multi',300);await q.e(`$('multi').style.display!=='none'`,'multi');await q.toca('#multi [data-a=sair]');await q.e(T('main'),'multi volta');
await q.m('jogar');await q.m('camp');await q.m('h1');await q.m('comeca',150);await q.e(`!noMenu&&slot===1&&fase===0&&nivel===0&&ler(1).fase===0`,'comecar');await q.c.close();
// 2: com saves, inclusive antigo sem nivel
q=await abre({1:{fase:4,pts:900,nivel:1},3:{fase:14,pts:50},ultimo:1,lib:1});await q.s('1-inicio-save');await q.m('cont',150);await q.e(`fase===4&&pts===900&&nivel===1&&slot===1&&!noMenu`,'continuar');await q.p.waitForTimeout(5600);
await q.ev(()=>{estado='jogo';pausar()});await q.toca('#pausa [data-p=menu]',200);await q.e(T('main'),'pausa->menu');
await q.m('jogar');await q.m('camp');await q.s('3-campanha-save');await q.m('h1');await q.e(T('hist'),'hist');await q.s('3b-historia');await q.m('apagar');await q.s('3c-recomecar');await q.m('hist');await q.e(T('hist')+'&&ler(1).fase===4','cancelou');
await q.m('apagar');await q.m('dif');await q.e(T('dif')+'&&ler(1).fase===4','confirmou sem apagar ainda');await q.m('volta');await q.e(T('hist'),'volta dif->hist');await q.m('apagar');await q.m('dif');await q.m('d1');await q.m('comeca',150);await q.e(`ler(1).fase===0&&ler(1).nivel===1&&nivel===1`,'recomecou');await q.c.close();
q=await abre({3:{fase:14,pts:50},ultimo:2,lib:0});await q.e(`!!document.querySelector('[data-m=cont]')`,'acha outra historia');await q.m('jogar');await q.m('camp');await q.m('h3');await q.m('segue',150);await q.e('fase===14&&slot===3','save antigo');await q.c.close();
// 3: tudo liberado
q=await abre({1:{fase:9,pts:1,nivel:3},2:{fase:2,pts:1,nivel:0},3:{fase:14,pts:1,nivel:4},ultimo:3,lib:5,rank:[1,2,3,4,5,6,7,8].map(r=>({n:'Jogador '+r,r:20-r}))});await q.m('jogar');await q.s('2-jogar-liberado');await q.m('rank');await q.s('6-classificacao');await q.m('volta');
await q.m('camp');await q.s('3-campanha-cheia');await q.m('h2');await q.m('apagar');await q.m('dif');await q.m('d4');await q.e(`escolha===4&&document.querySelectorAll('[aria-pressed=true]').length===1`,'escolha');await q.s('4-dificuldade-liberada');await q.m('volta');await q.m('volta');await q.m('volta');
await q.m('terror',300);await q.e(`!!document.querySelector('.modo')&&!noMenu`,'terror');await q.toca('.modo>[data-b=s]',150);await q.e(T('jogar'),'terror volta');
await q.m('inf',150);await q.e('inf===1&&nivel===1&&!noMenu','infinito');await q.c.close();
// 4: teclado
q=await abre({1:{fase:4,pts:900,nivel:1},ultimo:1,lib:2});const k=async x=>{await q.p.keyboard.press(x);await q.p.waitForTimeout(50)},F2=`document.activeElement.dataset.m`;
await k('ArrowDown');await q.e(F2+`==='cont'`,'foco inicial');await k('ArrowDown');await k('Enter');await q.e(T('jogar')+`&&${F2}==='camp'`,'enter');await q.s('7-teclado');await k('Enter');await k('ArrowDown');await k('Enter');await q.e(T('dif')+'&&hist_n===2','tecl dif');await k('Escape');await q.e(T('camp'),'esc');await k('Escape');await q.e(T('jogar')+`&&${F2}==='camp'`,'esc foco');await k('Escape');await k('Escape');await q.e(T('main'),'esc fim');await q.c.close();
console.log(w,lg,'falhas',falhas);await b.close()})()
