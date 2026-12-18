// Supabase Edge Function. Deploy with --no-verify-jwt: authentication is verified below.
// Sites autorizados a chamar a função: domínio próprio e o endereço antigo do GitHub Pages.
const allowedOrigins = ['https://interioresbartz.com.br','https://www.interioresbartz.com.br','https://rapharamosart-lang.github.io'];
const cors = {'Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
function json(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json'}});}
// Modelo de imagem: use o secret OPENAI_IMAGE_MODEL para fixar um; sem ele, a função
// escolhe o modelo de edição de imagem mais recente disponível na conta da OpenAI.
async function imageModel(key:string):Promise<string>{
 const fixed=(Deno.env.get('OPENAI_IMAGE_MODEL')||'').trim();if(fixed)return fixed;
 try{
  const r=await fetch('https://api.openai.com/v1/models',{headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(15000)});
  if(r.ok){
   const list=((await r.json())?.data||[]).filter((m:any)=>typeof m?.id==='string'&&/image/i.test(m.id)&&!/dall-e|audio|realtime|transcri|tts|preview/i.test(m.id));
   list.sort((a:any,b:any)=>(/mini/i.test(a.id)?1:0)-(/mini/i.test(b.id)?1:0)||(b.created||0)-(a.created||0));
   if(list[0])return list[0].id;
  }
 }catch{}
 return 'gpt-image-1';
}
async function handle(req:Request):Promise<Response>{
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});
 if(req.method!=='POST')return json({error:'Método não permitido.'},405);
 const url=Deno.env.get('SUPABASE_URL'),anon=Deno.env.get('SUPABASE_ANON_KEY'),key=Deno.env.get('OPENAI_API_KEY');
 if(!url||!anon||!key)return json({error:'Processamento ainda não configurado pelo administrador.'},503);
 const authorization=req.headers.get('authorization')||'';
 if(!authorization.startsWith('Bearer '))return json({error:'Entre na sua conta.'},401);
 const headers={apikey:anon,Authorization:authorization};
 try{
  const auth=await fetch(url+'/auth/v1/user',{headers});
  if(!auth.ok)return json({error:'Sessão inválida. Entre novamente.'},401);
  const user=await auth.json();
  if(Number(req.headers.get('content-length')||0)>2048)return json({error:'Solicitação muito grande.'},413);
  const input=await req.text();if(input.length>2048)return json({error:'Solicitação muito grande.'},413);
  let body;try{body=JSON.parse(input);}catch{return json({error:'Solicitação inválida.'},400);}
  if(typeof body.projectId!=='string'||!/^[0-9a-f-]{36}$/i.test(body.projectId))return json({error:'Projeto inválido.'},400);
  const read=await fetch(url+'/rest/v1/bartz_projects?id=eq.'+body.projectId+'&select=*',{headers});
  if(!read.ok)return json({error:'Não foi possível consultar o projeto.'},502);
  const [project]=await read.json();
  if(!project||project.owner_id!==user.id)return json({error:'Projeto não encontrado.'},404);
  if(project.mode==='upscale')return json({error:'Ampliação exata de resolução ainda não disponível. Use realismo.'},400);
  if(!project.prompt||project.prompt.length>12000)return json({error:'Salve uma direção criativa válida no projeto.'},400);
  const originalPath=user.id+'/'+project.id+'/original';
  if(project.original_path!==originalPath)return json({error:'Arquivo inválido.'},400);
  const original=await fetch(url+'/storage/v1/object/authenticated/bartz-renders/'+originalPath,{headers});
  if(!original.ok)return json({error:'Não foi possível ler a imagem original.'},502);
  const blob=await original.blob();
  if(!['image/png','image/jpeg'].includes(blob.type)||blob.size>20*1024*1024)return json({error:'Use PNG ou JPG de até 20 MB.'},400);
  // Atomic user-based reservation: max 5 attempts / UTC day, at least 3 minutes apart.
  const reserve=await fetch(url+'/rest/v1/rpc/bartz_reserve_generation',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:'{}'});
  if(!reserve.ok)return json({error:'O administrador precisa aplicar a migração de geração.'},503);
  if(await reserve.json()!==true)return json({error:'Limite de 5 tentativas por dia ou intervalo de 3 minutos atingido.'},429);
  const model=await imageModel(key);
  const send=(full:boolean)=>{const form=new FormData();form.append('model',model);form.append('image',blob,blob.type==='image/png'?'original.png':'original.jpg');form.append('prompt',project.prompt);form.append('n','1');if(full){form.append('size','auto');form.append('quality','medium');form.append('output_format','png');}
   return fetch('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+key},body:form,signal:AbortSignal.timeout(180000)});};
  let generated=await send(true);
  // Se um modelo novo não aceitar tamanho/qualidade/formato, tenta de novo só com o essencial.
  if(generated.status===400){const peek=await generated.clone().json().catch(()=>({}));if(/size|quality|output_format|parameter/i.test(String(peek?.error?.param||'')+' '+String(peek?.error?.message||''))&&!/model/i.test(String(peek?.error?.param||''))){console.warn('OpenAI: repetindo sem parâmetros opcionais',model);generated=await send(false);}}
  if(!generated.ok){
   // Mostra o motivo sem expor a chave: só o status e o código de erro da OpenAI.
   const info=await generated.json().catch(()=>({}));const code=String(info?.error?.code||info?.error?.type||'');const msg=String(info?.error?.message||'');
   console.error('OpenAI',model,generated.status,code,msg.replace(/sk-[A-Za-z0-9_*-]+/g,'sk-***').slice(0,300));
   let reason='A OpenAI não concluiu a geração ('+generated.status+(code?' · '+code:'')+'). Tente novamente mais tarde.';
   if(generated.status===401)reason='A chave da OpenAI (OPENAI_API_KEY) foi recusada. Gere uma chave nova na OpenAI e salve em Edge Functions → Secrets.';
   else if(code==='insufficient_quota'||/billing|quota/i.test(msg))reason='A conta da OpenAI está sem saldo. Adicione créditos em platform.openai.com → Billing.';
   else if(/model/i.test(msg)&&/exist|not found|access/i.test(msg))reason='O modelo de imagem “'+model+'” não está disponível nesta conta da OpenAI. Em Supabase → Edge Functions → Secrets, crie OPENAI_IMAGE_MODEL com o nome de um modelo de imagem da sua conta.';
   else if(generated.status===403||/verif/i.test(msg))reason='A conta da OpenAI ainda não tem acesso ao modelo de imagem ('+model+'). Verifique a organização em platform.openai.com → Settings → Organization → Verify.';
   else if(generated.status===429)reason='A OpenAI limitou as requisições agora. Aguarde alguns minutos e tente de novo.';
   else if(code==='moderation_blocked'||/safety|moderation/i.test(msg))reason='A OpenAI recusou esta imagem ou direção criativa pelo filtro de segurança. Ajuste o texto e tente de novo.';
   return json({error:reason},502);
  }
  const data=await generated.json();const encoded=data.data?.[0]?.b64_json;
  if(typeof encoded!=='string'||encoded.length>28*1024*1024)return json({error:'A resposta da geração está inválida ou excede o limite do armazenamento.'},502);
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  const path=user.id+'/'+project.id+'/result';
  const upload=await fetch(url+'/storage/v1/object/bartz-renders/'+path,{method:'POST',headers:{...headers,'Content-Type':'image/png','x-upsert':'true'},body:bytes});
  if(!upload.ok)return json({error:'Imagem gerada, mas não foi possível armazená-la. Não gere novamente antes de verificar o armazenamento.'},502);
  const patch=await fetch(url+'/rest/v1/bartz_projects?id=eq.'+project.id,{method:'PATCH',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({result_path:path})});
  if(!patch.ok)return json({error:'Imagem salva, mas o vínculo com o projeto falhou. Contate o administrador.'},502);
  return json({ok:true});
 }catch{return json({error:'A operação não terminou. Aguarde e confira o projeto antes de tentar novamente.'},502);}
}
Deno.serve(async req=>{
 const res=await handle(req);
 const origin=req.headers.get('Origin')??'';
 if(allowedOrigins.includes(origin)){res.headers.set('Access-Control-Allow-Origin',origin);res.headers.set('Vary','Origin');}
 return res;
});
