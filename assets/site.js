'use strict';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function closeMenu(){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
if('IntersectionObserver' in window){document.documentElement.classList.add('motion');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));}
const kineticBands=[];
for(const selector of ['#essencia','#ambientes','#processo']){const section=document.querySelector(selector);if(!section)continue;const band=document.createElement('div');band.className='kinetic-band';band.setAttribute('aria-hidden','true');for(let i=0;i<48;i++){const bar=document.createElement('i');bar.style.height='100px';bar.dataset.speed=String((i%2===0?-1:1)*(75+(i%5)*18));band.append(bar);}section.after(band);kineticBands.push(band);}
function moveBands(){for(const band of kineticBands){const rect=band.getBoundingClientRect();if(!reduced.matches&&(rect.bottom<0||rect.top>innerHeight))continue;const progress=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height)));const eased=progress*progress*(3-2*progress);for(const bar of band.children){bar.style.transform=reduced.matches?'none':`translate3d(0,${eased*Number(bar.dataset.speed)}px,0)`;}}}
const layers=[...document.querySelectorAll('[data-parallax]')];let scheduled=false;
function paint(){moveBands();for(const layer of layers){const rect=layer.parentElement.getBoundingClientRect();if(reduced.matches){layer.style.transform='none';continue;}if(rect.bottom>0&&rect.top<innerHeight){const offset=Math.max(-100,Math.min(100,-rect.top*Number(layer.dataset.parallax)));layer.style.transform=`translate3d(0,${offset}px,0)`;}}scheduled=false;}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(paint);}}
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);reduced.addEventListener('change',schedule);schedule();
const rooms={salas:['01','O melhor lugar<br>para estar.','Integração, conforto e marcenaria que valoriza cada encontro. Uma sala com espaço para tudo o que faz você se sentir em casa.','Planejar minha sala','Sala'],cozinhas:['02','Onde os encontros<br>ganham sabor.','Organização inteligente, superfícies bem escolhidas e espaço para criar. Uma cozinha desenhada em torno da sua rotina.','Planejar minha cozinha','Cozinha'],dormitorios:['03','Seu espaço<br>de desacelerar.','Armários que organizam e detalhes que acolhem. Soluções para transformar o descanso em parte do seu dia.','Planejar meu dormitório','Dormitório'],banheiros:['04','Cuidado em<br>cada detalhe.','Marcenaria funcional e materiais adequados para uma rotina leve. Um olhar atento até para os menores espaços.','Planejar meu banheiro','Banheiro'],completo:['05','Uma casa inteira.<br>A sua identidade.','Ambientes que conversam, materiais em harmonia e um planejamento integrado para sua casa ou apartamento.','Planejar meu imóvel','Imóvel completo']};
const tabs=[...document.querySelectorAll('[role=tab]')];
const roomImages={
 salas:['sala-conceito.png','Sala com painel e móveis planejados — conceito gerado por IA'],
 cozinhas:['cozinha-conceito.png','Cozinha com armários planejados e ilha — conceito gerado por IA'],
 dormitorios:['dormitorio-conceito.png','Dormitório com armário e cabeceira planejados — conceito gerado por IA'],
 banheiros:['banheiro-conceito.png','Banheiro com bancada, gabinete planejado e box — conceito gerado por IA'],
 completo:['apartamento-conceito.png','Apartamento com sala, jantar e cozinha integrados — conceito gerado por IA']
};
function selectRoom(tab){const visual=document.querySelector('.room-visual img');const [file,description]=roomImages[tab.dataset.room];visual.src='assets/'+file;visual.alt=description;tabs.forEach(t=>{t.setAttribute('aria-selected',String(t===tab));t.tabIndex=t===tab?0:-1;});const room=rooms[tab.dataset.room];document.querySelector('.room-number').textContent=`${room[0]} / 05`;document.querySelector('.room-copy h3').innerHTML=room[1];document.querySelector('.room-copy p').textContent=room[2];document.querySelector('.room-link').innerHTML=`${room[3]} <span>↗</span>`;document.querySelector('#room').value=room[4];document.querySelector('#environment-panel').setAttribute('aria-labelledby',tab.id);}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>selectRoom(tab));tab.addEventListener('keydown',e=>{let target;if(e.key==='ArrowRight')target=(i+1)%tabs.length;if(e.key==='ArrowLeft')target=(i+tabs.length-1)%tabs.length;if(e.key==='Home')target=0;if(e.key==='End')target=tabs.length-1;if(target!==undefined){e.preventDefault();tabs[target].focus();selectRoom(tabs[target]);}});});
/* Pedido de orçamento: envia ao e-mail da equipe pelo FormSubmit. Troque o endereço só aqui. */
const LEAD_EMAIL='orcamentos@interioresbartz.com.br';
document.querySelector('#briefing').addEventListener('submit',async e=>{e.preventDefault();const form=e.target,button=form.querySelector('#briefing-send'),result=form.querySelector('#form-result'),message=form.querySelector('#form-message'),fallback=form.querySelector('#form-fallback');
if(!form.checkValidity()){form.reportValidity();return;}
const data=new FormData(form);if(data.get('_honey'))return;
const text=`INTERIORES BARTZ — Pedido de orçamento\nNome: ${data.get('name').trim()}\nWhatsApp: ${data.get('phone').trim()}\nE-mail: ${data.get('email').trim()||'não informado'}\nLocal: ${data.get('city').trim()}\nAmbiente: ${data.get('room')}\nIdeias: ${data.get('details').trim()||'Gostaria de conversar sobre as possibilidades.'}`;
button.disabled=true;button.firstChild.textContent='Enviando… ';result.hidden=true;fallback.hidden=true;
try{const r=await fetch('https://formsubmit.co/ajax/'+LEAD_EMAIL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:'Novo pedido de orçamento — '+data.get('name').trim(),_template:'table',_captcha:'false',...(data.get('email').trim()?{_replyto:data.get('email').trim()}:{}),Nome:data.get('name').trim(),WhatsApp:data.get('phone').trim(),'E-mail':data.get('email').trim()||'não informado',Local:data.get('city').trim(),Ambiente:data.get('room'),Ideias:data.get('details').trim()||'—'})});
const j=await r.json().catch(()=>({}));if(!r.ok||String(j.success)!=='true')throw new Error(j.message||'falha');
form.reset();result.className='is-sent';message.textContent='Pedido enviado! ✓ Nossa equipe vai falar com você em breve pelo WhatsApp informado.';}
catch{result.className='is-error';message.textContent='Não conseguimos enviar agora. Copie o resumo abaixo e mande para '+LEAD_EMAIL+'.';form.querySelector('#summary').value=text;fallback.hidden=false;}
finally{button.disabled=false;button.firstChild.textContent='Pedir meu orçamento ';result.hidden=false;message.focus?.();}});
document.querySelector('#copy-summary').addEventListener('click',async e=>{const button=e.currentTarget;const field=document.querySelector('#summary');try{await navigator.clipboard.writeText(field.value);button.textContent='Resumo copiado ✓';}catch{field.focus();field.select();button.textContent='Selecione e copie o resumo acima';}});
document.querySelector('#year').textContent=new Date().getFullYear();
