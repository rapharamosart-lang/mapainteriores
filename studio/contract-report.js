'use strict';

/* Contrato de compra e venda de móveis planejados — modelo baseado no contrato
   usado pela Interiores (2026), revisado para o Código de Defesa do Consumidor.
   Não contém dados de clientes: tudo vem dos campos preenchidos no Studio. */

const contractRoot=new URL('./',document.currentScript.src).href;

const CONTRACT_COMPANY={
 legalName:'INTERIORES COMÉRCIO DE MÓVEIS PLANEJADOS LTDA.',
 doc:'46.977.550/0001-66',
 address:'Av. Alm. Álvaro Calheiros, 956, Jatiúca, CEP 57035-510, Maceió-AL',
 instagram:'@interioresplanejadosoficial',
 maker:'BARTZ MÓVEIS LTDA., CNPJ 09.185.839/0001-16, Inscrição Estadual 017/0119459, com sede na Rua Aylton Ulguim Campos, 1837, Distrito Industrial, Camaquã-RS, CEP 96787-048'
};

function contractNode(doc,parent,tag,value,cls){const e=doc.createElement(tag);e.textContent=value??'';if(cls)e.className=cls;parent.append(e);return e;}

/* Valor por extenso em reais (até bilhões). */
function contractExtenso(cents){
 const u=['','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','catorze','quinze','dezesseis','dezessete','dezoito','dezenove'];
 const d=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
 const c=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
 const trio=n=>{if(n===100)return 'cem';const parts=[];if(n>=100)parts.push(c[Math.floor(n/100)]);const r=n%100;if(r<20){if(r)parts.push(u[r]);}else{parts.push(d[Math.floor(r/10)]);if(r%10)parts.push(u[r%10]);}return parts.join(' e ');};
 const words=n=>{if(n===0)return 'zero';const groups=[];let x=n;while(x>0){groups.push(x%1000);x=Math.floor(x/1000);}
  const names=[['',''],['mil','mil'],['milhão','milhões'],['bilhão','bilhões']],out=[];
  for(let i=groups.length-1;i>=0;i--){const g=groups[i];if(!g)continue;let t=i===1&&g===1?'mil':trio(g)+(names[i][0]?' '+(g===1?names[i][0]:names[i][1]):'');out.push({t,g,i});}
  return out.map((p,k)=>k===0?p.t:((k===out.length-1&&(p.g<100||p.g%100===0))?' e ':', ')+p.t).join('').replace(/^, /,'');};
 const reais=Math.floor(Math.abs(cents)/100),cent=Math.abs(cents)%100,parts=[];
 if(reais)parts.push(words(reais)+(reais%1000000===0&&reais>=1000000?' de':'')+(reais===1?' real':' reais'));
 if(cent)parts.push(words(cent)+(cent===1?' centavo':' centavos'));
 return (parts.join(' e ')||'zero reais').toUpperCase();
}

async function contractCode(data){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify({id:data.id,fields:data.fields,budget:data.budget})));
 const hex=[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
 return hex.slice(0,16).match(/.{4}/g).join('-');
}

async function renderContract(doc,data){
 doc.documentElement.lang='pt-BR';
 doc.title='Contrato Interiores — '+(data.fields?.clientName||'Minuta');
 doc.body.replaceChildren();
 const css=doc.createElement('link');css.rel='stylesheet';css.href=contractRoot+'contract-report.css?v=2';
 const styled=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=()=>reject(new Error('Falha ao carregar o contrato.'));});
 doc.head.append(css);

 const n=(p,t,v,c)=>contractNode(doc,p,t,v,c),f=data.fields||{},b=data.budget||{};
 const value=(k,label)=>f[k]||'[PREENCHER: '+(label||k)+']';
 const cash=c=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(c/100);
 const date=v=>v?v.split('-').reverse().join('/'):'[DATA]';
 const longDate=v=>{if(!v)return '[DATA]';const [y,m,d]=v.split('-').map(Number);return d+' de '+['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][m-1]+' de '+y;};
 const company=f.companyLegalName||CONTRACT_COMPANY.legalName;
 const programmed=/programada/i.test(f.purchaseType||'');
 const code=await contractCode(data);

 const toolbar=n(doc.body,'div','','contract-toolbar');
 const print=n(toolbar,'button','Imprimir / salvar PDF');print.disabled=true;print.onclick=()=>doc.defaultView.print();
 n(toolbar,'span','A4 · desative “cabeçalhos e rodapés” do navegador ao imprimir');

 const sheet=n(doc.body,'main','','contract-sheet');
 /* Cabeçalho e rodapé no padrão anterior do Studio (repetem em cada página impressa). */
 const header=n(sheet,'header','','contract-header');
 const logo=doc.createElement('img');logo.src=new URL('../assets/brand/logo-horizontal.svg',contractRoot).href;logo.alt='Interiores Bartz';header.append(logo);
 n(header,'span','CONTRATO · '+(f.number||'MINUTA'));
 const footer=n(sheet,'footer','','contract-footer');
 n(footer,'span','INTERIORES BARTZ · '+(data.id?String(data.id).slice(0,8).toUpperCase():'MODELO'));
 n(footer,'span','Código '+code);

 /* Tabela só para a impressão: thead/tfoot reservam o espaço do cabeçalho e do rodapé em cada página. */
 const table=n(sheet,'table','','contract-print'),spaceTop=n(n(n(table,'thead',''),'tr',''),'td','');n(spaceTop,'div','','contract-space-top');
 const cell=n(n(n(table,'tbody',''),'tr',''),'td','');const spaceBottom=n(n(n(table,'tfoot',''),'tr',''),'td','');n(spaceBottom,'div','','contract-space-bottom');
 const body=n(cell,'div','','contract-body');
 n(body,'p',data.draft?'MINUTA PARA REVISÃO · NÃO ASSINAR':'VERSÃO PARA ASSINATURA · AINDA NÃO ASSINADA','contract-status');
 n(body,'h1','Contrato de compra e venda'+(programmed?' programada':'')+' de móveis planejados','contract-heading');
 if(data.draft)n(body,'div','Modelo-base preenchido pelo Studio. Confira os dados e faça a revisão jurídica antes de assinar.','contract-warning');

 /* Quadro-resumo */
 const grid=(rows)=>{const t=n(body,'div','','contract-grid');for(const row of rows){const r=n(t,'div','','contract-row');for(const [label,val,wide] of row){const cell=n(r,'div','',wide?'wide':'');n(cell,'small',label);n(cell,'strong',val);}}};
 grid([
  [['Nº do contrato',value('number','número')],['Consultor(a) de vendas',f.salesConsultant||'—'],['Data',date(f.contractDate)],['Loja','Interiores Móveis Planejados']],
  [['Contratante',value('clientName','nome'),true],['RG / IE',f.clientId||'—'],['CPF / CNPJ',value('clientDoc','CPF/CNPJ')]],
  [['Endereço do contratante',value('clientAddress','endereço'),true]],
  [['Celular / telefone',value('clientPhone','telefone')],['E-mail',value('clientEmail','e-mail'),true]],
  [['Situação da compra',(f.purchaseType||'Prazo padrão (60 dias úteis)')+(programmed&&f.programmedFor?' para '+f.programmedFor:''),true]],
  [['Endereço de entrega e instalação',value('siteAddress','endereço da instalação'),true]]
 ]);

 /* Produtos adquiridos (por ambiente) e valores negociados */
 const items=b.items||[],rooms=new Map();
 for(const i of items){const total=Math.round(i.quantity*i.unitCents);rooms.set(i.room||'Ambiente',(rooms.get(i.room||'Ambiente')||0)+total);}
 const subtotal=[...rooms.values()].reduce((s,v)=>s+v,0),discount=b.discountCents||0,total=subtotal-discount;
 n(body,'p','Nº do orçamento: '+(b.details?.reference||'[ORÇAMENTO]')+(b.details?.revision?' · revisão '+b.details.revision:''),'contract-ref');
 const products=n(body,'section','','contract-box');
 n(products,'h3','Produto(s) adquirido(s)');
 const list=n(products,'dl','','contract-list');
 for(const [room,v] of rooms){n(list,'dt',room);n(list,'dd',cash(v));}
 if(!rooms.size){n(list,'dt','[AMBIENTES DO ORÇAMENTO]');n(list,'dd','R$ —');}
 if(discount){n(list,'dt','Desconto concedido');n(list,'dd','− '+cash(discount));}
 const values=n(body,'section','','contract-box');
 n(values,'h3','Valores negociados');
 n(values,'p','Valor total: '+cash(total)+' ('+contractExtenso(total)+').','contract-total');
 const payments=b.payments||[];
 if(payments.length&&typeof quotePaymentAmounts==='function'){const amounts=quotePaymentAmounts(total,payments);const ul=n(values,'ul','');payments.forEach((r,i)=>n(ul,'li',cash(amounts[i])+' — '+r.label+(r.when?' · '+r.when:'')));}
 else n(values,'p','[PREENCHER VALORES, FORMAS DE PAGAMENTO E VENCIMENTOS]');
 if(b.details?.payment)n(values,'p','Forma de pagamento: '+b.details.payment);

 /* Condições gerais */
 n(body,'h2','Condições gerais','contract-title');
 n(body,'p','O(A) CONTRATANTE, qualificado(a) no quadro acima, e '+company+', inscrita no CNPJ '+(f.companyDoc||CONTRACT_COMPANY.doc)+', situada na '+(f.companyAddress||CONTRACT_COMPANY.address)+', doravante denominada CONTRATADA'+(f.companySigner?', neste ato representada por '+f.companySigner+(f.companyRole?', '+f.companyRole:''):'')+', têm entre si justo e acertado o presente contrato de compra e venda de móveis planejados, que se regerá pelo Código Civil, pelo Código de Defesa do Consumidor (Lei 8.078/1990), no que couber, e pelas cláusulas seguintes:','contract-intro');

 let count=0;
 const ord=['PRIMEIRA','SEGUNDA','TERCEIRA','QUARTA','QUINTA','SEXTA','SÉTIMA','OITAVA','NONA','DÉCIMA','DÉCIMA PRIMEIRA','DÉCIMA SEGUNDA','DÉCIMA TERCEIRA','DÉCIMA QUARTA','DÉCIMA QUINTA','DÉCIMA SEXTA','DÉCIMA SÉTIMA','DÉCIMA OITAVA','DÉCIMA NONA','VIGÉSIMA','VIGÉSIMA PRIMEIRA','VIGÉSIMA SEGUNDA','VIGÉSIMA TERCEIRA','VIGÉSIMA QUARTA','VIGÉSIMA QUINTA'];
 const ref={};
 const section=t=>n(body,'h3',t,'contract-section');
 const clause=(key,title,text,paragraphs=[])=>{const p=n(body,'p','','contract-clause');const name='CLÁUSULA '+ord[count++];ref[key]=name.toLowerCase().replace('cláusula','Cláusula');n(p,'strong',name+(title?' – '+title:'')+': ');p.append(doc.createTextNode(text));
  paragraphs.forEach((t,i)=>{const q=n(body,'p','','contract-paragraph');n(q,'strong',(paragraphs.length===1?'Parágrafo único':'Parágrafo '+['primeiro','segundo','terceiro','quarto'][i])+': ');if(Array.isArray(t)){q.append(doc.createTextNode(t[0]));const ol=n(body,'ol','','contract-items');t[1].forEach(x=>n(ol,'li',x));}else q.append(doc.createTextNode(t));});};

 section('Do objeto');
 clause('objeto','Do objeto','O presente contrato tem como objeto a venda e a instalação de móveis planejados fabricados por '+CONTRACT_COMPANY.maker+', que serão montados e instalados pela CONTRATADA no endereço de entrega indicado no quadro-resumo, de acordo com o projeto apresentado e aprovado pelo(a) CONTRATANTE.',[
  'O objeto compreende os produtos descritos no projeto e no orçamento anexos, rubricados ou aprovados pelo(a) CONTRATANTE, que declara ter recebido e conferido as medidas, dimensões, especificações, materiais, cores e acabamentos neles indicados. Alterações seguem a cláusula seguinte.',
  'Objetos de decoração, quadros, vasos, luminárias, tapetes, mesas, cadeiras, sofás, eletrodomésticos, eletroeletrônicos, vidros e espelhos decorativos, pedras, gesso e demais itens que aparecem nas imagens do projeto são meramente ilustrativos, salvo se constarem expressamente do orçamento. Este contrato compreende exclusivamente os móveis planejados e os itens nele descritos, e a CONTRATADA não instala peças ou equipamentos que não tenham sido adquiridos dela.']);

 section('Das alterações do projeto');
 clause('alteracao','Das alterações','O(A) CONTRATANTE poderá fazer 01 (uma) alteração no projeto por ambiente, sem custo, '+(programmed?'até 07 (sete) dias corridos antes de solicitar a conferência':'no prazo de até 05 (cinco) dias corridos após a assinatura deste contrato e antes da conferência')+', mediante aditivo elaborado em conjunto com a CONTRATADA.',[
  'Alterações posteriores, ou que mudem materiais, medidas ou quantidades, serão orçadas previamente e só serão executadas após a aprovação, por escrito, do novo valor e do novo prazo pelo(a) CONTRATANTE. Na falta de aprovação, prevalece o projeto original.']);

 section('Do pagamento');
 clause('pagamento','Do pagamento','O pagamento será realizado pelo(a) CONTRATANTE na forma, nos valores e nas datas descritos no quadro “Valores negociados”, livremente pactuados entre as partes.');
 clause('cessao','Da cessão de crédito','Nas vendas parceladas, o(a) CONTRATANTE declara-se ciente e autoriza que o crédito correspondente às parcelas seja cedido a instituição financeira, que ficará sub-rogada no direito de receber as parcelas nas datas pactuadas. O(A) CONTRATANTE será comunicado(a) da cessão e conserva, perante o cessionário, as defesas que tiver contra a CONTRATADA (arts. 290 e 294 do Código Civil).');

 section('Do cancelamento');
 const pct=f.cancelPercent||'[%]';
 clause('cancelamento','Do cancelamento da compra','Caso o(a) CONTRATANTE desista da compra antes da conferência técnica e do envio do pedido à fábrica, serão devolvidos os valores pagos, deduzidos os custos de projeto, administrativos e financeiros da venda, limitados a '+pct+'% ('+(f.cancelPercent?contractPercent(f.cancelPercent):'[POR EXTENSO]')+' por cento) do valor do contrato.',[
  'Se a contratação tiver ocorrido fora do estabelecimento comercial (por telefone, internet, WhatsApp ou no domicílio do(a) CONTRATANTE), fica assegurado o direito de arrependimento no prazo de 07 (sete) dias contados da assinatura, com devolução integral dos valores pagos, nos termos do art. 49 do Código de Defesa do Consumidor.',
  'Após o envio do pedido à fábrica, por se tratar de produto produzido sob medida e exclusivamente para o(a) CONTRATANTE, o cancelamento implicará o pagamento dos produtos já produzidos ou encomendados e das despesas comprovadas até a data do pedido, com a devolução do saldo eventualmente pago a maior.']);

 section('Das obrigações do contratante');
 clause('plantas','Das plantas do imóvel','O(A) CONTRATANTE obriga-se a fornecer à CONTRATADA a planta hidráulica, com o detalhe isométrico, a indicação da instalação do ar-condicionado split e a planta elétrica do imóvel, para evitar danos a encanamentos e fiações na fixação dos móveis. Na falta dessas informações, a CONTRATADA adotará os cuidados técnicos usuais, mas não responderá por danos a tubulações ou fiações ocultas que não lhe tenham sido informadas, salvo culpa de sua equipe.',[
  ['Não fazem parte deste contrato, salvo se previstos expressamente no orçamento, os serviços de:',['elétrica e hidráulica;','instalação de fogões, coifas, iluminação ou eletrodomésticos em geral;','instalação de suporte para televisão;','tubulações de água e esgoto;','sifões de pias de cozinha ou banheiros;','alvenaria, colocação de pedras e mármores ou reparos em granitos e similares;','adaptações e/ou adequações no local onde serão instalados os produtos.']]]);
 clause('local','Do local da montagem','O(A) CONTRATANTE deverá deixar o local das instalações limpo, livre de móveis ou objetos que impeçam a montagem e com energia elétrica disponível.');
 clause('inalterado','Do ambiente após a conferência','Após a conferência, o(a) CONTRATANTE obriga-se a manter inalterado o ambiente onde os móveis serão montados. Mudanças no local que inviabilizem a montagem ou modifiquem o projeto aprovado serão tratadas por aditivo contratual, com novo valor e prazo previamente informados.');
 clause('montadores','Dos pedidos aos montadores','No momento da montagem, o(a) CONTRATANTE não deverá solicitar diretamente aos montadores modificações no projeto aprovado.',[
  'Se for necessária alguma modificação no ato da montagem, a CONTRATADA deverá ser comunicada por escrito, inclusive por e-mail ou WhatsApp, para ajuste do projeto e, se for o caso, do valor, mediante aditivo.']);

 section('Da conferência, entrega e instalação');
 clause('conferencia','Da conferência','A conferência técnica do projeto no imóvel será agendada em até 10 (dez) dias corridos após o(a) CONTRATANTE informar que o ambiente está pronto, isto é, após a assinatura, o pagamento da entrada e a conclusão das obras que alterem medidas, como gesso, bancadas, revestimentos e piso.',[
  'A conferência será realizada pela CONTRATADA, por meio do consultor de vendas ou de técnico da fábrica, na presença do(a) CONTRATANTE ou de pessoa por ele(a) indicada, que atestará a data e prestará os esclarecimentos necessários.']);
 clause('entrega','Da entrega dos produtos e prazo','A CONTRATADA compromete-se a entregar os produtos descritos neste contrato no endereço de entrega, no prazo de '+(f.deliveryDeadline||'até 45 (quarenta e cinco) dias úteis, contados da data da conferência')+'.',[
  'A montagem tem duração '+(f.assemblyDeadline||'média de 03 (três) dias úteis por ambiente')+', contada do início da instalação, e não se confunde com o prazo de entrega desta cláusula. Ajustes necessários por imperfeições estruturais do ambiente poderão prolongar a montagem, o que será comunicado ao(à) CONTRATANTE. Em caso de atraso imputável à CONTRATADA, ficam preservados os direitos previstos no Código de Defesa do Consumidor.']);
 clause('instalacao','Da instalação','A instalação será feita em horário comercial, de segunda a sexta-feira, conforme programação combinada previamente entre as partes, com o ambiente pronto e sem restrições, nos termos da '+ref.inalterado+'.',[
  'Os montadores não estão autorizados a prestar serviços extras, como instalação de equipamentos, mudança de pontos elétricos ou atividades semelhantes.']);
 clause('estrutura','Da estrutura do imóvel','A CONTRATADA não se responsabiliza por adaptações na estrutura do imóvel necessárias para receber as modulações, como paredes de gesso, blocos estruturais ou divisórias incompatíveis com a fixação. Eventuais incompatibilidades identificadas na conferência serão informadas por escrito ao(à) CONTRATANTE.');

 section('Da garantia');
 clause('garantia','Da garantia dos produtos','Os móveis fabricados pela Bartz e montados pela CONTRATADA têm garantia contratual de 05 (cinco) anos contra defeitos de fabricação e/ou montagem, desde que a montagem seja feita por técnicos credenciados pela CONTRATADA, conforme o projeto e este contrato. Ferragens, puxadores, dobradiças, vidros das portas de alumínio, componentes e acessórios têm garantia de funcionalidade de 05 (cinco) anos e de 01 (um) ano contra oxidação; espelhos fornecidos pela CONTRATADA têm garantia de 03 (três) meses.',[
  'A garantia contratual é complementar à garantia legal (art. 50 do Código de Defesa do Consumidor) e não reduz os prazos e direitos previstos em lei para vícios aparentes ou ocultos. Assistência técnica: '+(f.supportContact||'pelos canais da loja')+'.']);
 clause('limpeza','Da conservação','O(A) CONTRATANTE declara estar ciente de que a limpeza dos móveis deve ser feita apenas com pano umedecido com água e sabão líquido neutro, podendo a água ser morna em áreas engorduradas, passando em seguida um pano seco para a completa secagem.');
 clause('exclusoes','Das exclusões da garantia','Não estão cobertos pela garantia contratual os danos comprovadamente causados por agentes da natureza (sol, chuva, alagamentos, fogo, raios etc.), uso indevido, descuido ou falta de manutenção, infiltrações por vazamentos internos ou externos, cupins ou outras pragas, e pela transferência dos móveis para outro cômodo, outro imóvel ou terceiros quando não realizada por técnicos credenciados pela CONTRATADA.',[
  'Cabe ao(à) CONTRATANTE adotar os cuidados de manutenção descritos neste contrato. A exclusão só se aplica quando o dano decorrer de uma das causas acima.']);

 if(programmed){
  section('Da venda programada');
  clause('programada','Da venda programada','A venda programada consiste em uma negociação diferenciada, com parcelamento e desconto de pagamento à vista. Nesse formato, o(a) CONTRATANTE só poderá solicitar a conferência para início da produção após a quitação dos ambientes adquiridos.');
  clause('planta','Dos projetos feitos pela planta baixa','O(A) CONTRATANTE declara estar ciente de que projetos feitos a partir da planta baixa podem divergir da realidade do imóvel. Se a conferência exigir mudanças, a CONTRATADA apresentará o ajuste de projeto e de valor, que dependerá da aprovação do(a) CONTRATANTE.');
  clause('foradelinha','Dos materiais fora de linha','Madeirados, espelhos, vidros, ferragens e puxadores que deixarem de ser fabricados até a produção poderão ser substituídos por equivalentes de mesma qualidade e valor, mediante comunicação prévia e concordância do(a) CONTRATANTE.');
  clause('setembro','Do prazo para entrega no ano','Para a entrega dos móveis no ano vigente, o(a) CONTRATANTE deverá agendar a conferência até o último dia útil de setembro do mesmo ano.');
 }

 section('Dos dados pessoais');
 clause('dados','Dos dados pessoais','Os dados do(a) CONTRATANTE serão usados apenas para executar este contrato, organizar a entrega, a montagem e a assistência técnica e cumprir obrigações legais, nos termos da Lei Geral de Proteção de Dados (Lei 13.709/2018), sendo compartilhados somente com a fábrica, montadores, transportadores e instituições financeiras na medida do necessário. Pedidos sobre os dados podem ser feitos pelo contato '+(f.privacyContact||'da loja')+'. Fotos do ambiente só serão divulgadas com autorização específica do(a) CONTRATANTE.');
 if(f.additional){section('Das condições adicionais');clause('adicionais','Das condições adicionais',f.additional);}

 section('Da assinatura e do foro');
 clause('assinatura','Da assinatura eletrônica','As partes admitem a assinatura deste contrato e de seus aditivos por meio eletrônico, inclusive pela assinatura digital da plataforma gov.br, reconhecendo sua validade e integridade (art. 10, § 2º, da MP 2.200-2/2001 e Lei 14.063/2020). A autenticidade das assinaturas pode ser verificada em https://validar.iti.gov.br. Comunicações entre as partes poderão ser feitas por '+(f.communication||'e-mail e WhatsApp informados neste contrato')+'.');
 clause('foro','Do foro','Fica eleito o foro da Comarca de Maceió, capital do estado de Alagoas, para dirimir questões oriundas deste contrato, ressalvado ao(à) CONTRATANTE consumidor(a) o direito de propor ação no foro de seu domicílio (art. 101, I, do Código de Defesa do Consumidor).');
 n(body,'p','Por estarem assim justos e contratados, firmam o presente instrumento.','contract-intro');
 n(body,'p',(f.city?f.city.split('/')[0].trim():'Maceió')+', '+longDate(f.contractDate)+'.','contract-date');

 const signs=n(body,'div','','contract-signatures');
 for(const [who,sub] of [[company,'CONTRATADA'],[f.clientName||'CONTRATANTE','CONTRATANTE']]){const s=n(signs,'div','');n(s,'div','Espaço para a assinatura digital gov.br ou assinatura à mão','contract-seal');n(s,'strong',who);n(s,'span',sub);}

 /* Bloco de verificação no final do documento */
 const verify=n(body,'section','','contract-verify');
 const vt=n(verify,'div','');
 n(vt,'strong','Verificação do documento');
 n(vt,'p','Código do documento: '+code+(data.id?' · versão '+String(data.id).slice(0,8).toUpperCase():' · minuta'));
 n(vt,'p','Assine pelo gov.br (gov.br/assinatura) e confira as assinaturas digitais em https://validar.iti.gov.br. O código acima identifica esta versão no Studio: qualquer alteração nos dados gera um novo código.');
 const badge=n(verify,'div','','contract-govbr');n(badge,'b','gov.br');n(badge,'span','Documento para assinatura digital');

 /* Anexo: memorial técnico do orçamento */
 if(items.length){
  const annex=n(body,'section','','contract-annex');
  n(annex,'h2','Anexo · memorial técnico do orçamento','contract-title');
  n(annex,'p','Projeto: '+(data.project||'—')+' · Orçamento '+(b.details?.reference||'—')+(b.details?.revision?' · revisão '+b.details.revision:''));
  for(const i of items){const box=n(annex,'div','','contract-item');n(box,'strong',(i.room?i.room+' · ':'')+(i.description||'Item'));
   n(box,'p','Quantidade: '+i.quantity+' · Total: '+cash(Math.round(i.quantity*i.unitCents))+(i.dimensions?' · Medidas: '+i.dimensions:'')+(i.material?' · Material: '+i.material:'')+(i.finish?' · Acabamento: '+i.finish:'')+(i.hardware?' · Ferragens: '+i.hardware:''));}
  if(b.details?.included)n(annex,'p','Incluso: '+b.details.included);
  if(b.details?.excluded)n(annex,'p','Não incluso: '+b.details.excluded);
 }

 await styled;await doc.fonts.ready;await Promise.all([...doc.images].map(i=>i.decode().catch(()=>{})));
 print.disabled=false;
}

function contractPercent(v){const x=parseInt(v,10);return Number.isFinite(x)?contractExtenso(x*100).replace(/ REAIS?$/,'').toLowerCase():String(v);}
