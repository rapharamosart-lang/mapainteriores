// Supabase Edge Function: o gerente cria e gerencia os acessos da equipe pelo Studio.
// Deploy com "Verify JWT" desligado (--no-verify-jwt): a sessão é conferida abaixo.
// Só usuários com app_metadata.role = "manager" podem usar. A chave de serviço
// (SUPABASE_SERVICE_ROLE_KEY) existe só no servidor do Supabase, nunca no site.
const allowedOrigins=['https://interioresbartz.com.br','https://www.interioresbartz.com.br','https://rapharamosart-lang.github.io'];
const TEAM_DOMAIN='equipe.interioresbartz.com.br';
const cors={'Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
function json(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json'}});}
const userRe=/^[a-z0-9][a-z0-9._-]{1,39}$/;
function loginOf(email:string){return email.endsWith('@'+TEAM_DOMAIN)?email.slice(0,-(TEAM_DOMAIN.length+1)):email;}
function view(u:any){return {id:u.id,login:loginOf(u.email||''),name:u.user_metadata?.name||'',role:u.app_metadata?.role==='manager'?'manager':'member',createdAt:u.created_at,lastSignIn:u.last_sign_in_at||null};}

async function handle(req:Request):Promise<Response>{
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});
 if(req.method!=='POST')return json({error:'Método não permitido.'},405);
 const url=Deno.env.get('SUPABASE_URL'),service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||Deno.env.get('TEAM_ADMIN_KEY');
 if(!url||!service)return json({error:'Função não configurada.'},503);
 const authorization=req.headers.get('authorization')||'';
 if(!authorization.startsWith('Bearer '))return json({error:'Entre na sua conta.'},401);
 // Chaves novas (sb_secret_...) vão só no apikey; a chave antiga (JWT) vai também no Authorization.
 const admin:Record<string,string>=service.startsWith('sb_secret_')?{apikey:service,'Content-Type':'application/json'}:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'};
 // Quem está chamando?
 const me=await fetch(url+'/auth/v1/user',{headers:{apikey:service,Authorization:authorization}});
 if(!me.ok)return json({error:'Sessão inválida. Entre novamente.'},401);
 const caller=await me.json();
 if(caller.app_metadata?.role!=='manager')return json({error:'Apenas o gerente pode gerenciar acessos.'},403);
 const raw=await req.text();if(raw.length>4096)return json({error:'Solicitação muito grande.'},413);
 let body:any;try{body=JSON.parse(raw);}catch{return json({error:'Solicitação inválida.'},400);}

 if(body.action==='list'){
  const r=await fetch(url+'/auth/v1/admin/users?per_page=200',{headers:admin});
  if(!r.ok)return json({error:'Não foi possível listar os acessos.'},502);
  const data=await r.json();
  return json({users:(data.users||[]).map(view).sort((a:any,b:any)=>a.login.localeCompare(b.login))});
 }
 const password=typeof body.password==='string'?body.password:'';
 if(body.action==='create'){
  const login=String(body.login||'').trim().toLowerCase();
  if(!userRe.test(login))return json({error:'Usuário inválido: use letras minúsculas, números e ponto (2 a 40 caracteres).'},400);
  if(password.length<6||password.length>72)return json({error:'A senha precisa ter de 6 a 72 caracteres.'},400);
  const name=String(body.name||'').slice(0,120);
  const role=body.role==='manager'?'manager':'member';
  const r=await fetch(url+'/auth/v1/admin/users',{method:'POST',headers:admin,body:JSON.stringify({email:login+'@'+TEAM_DOMAIN,password,email_confirm:true,user_metadata:{name},app_metadata:{role}})});
  const data=await r.json().catch(()=>({}));
  if(!r.ok)return json({error:/already|registered|exists/i.test(JSON.stringify(data))?'Esse usuário já existe.':'Não foi possível criar o acesso.'},400);
  return json({user:view(data)});
 }
 const id=String(body.id||'');
 if(!/^[0-9a-f-]{36}$/i.test(id))return json({error:'Acesso inválido.'},400);
 if(body.action==='password'){
  if(password.length<6||password.length>72)return json({error:'A senha precisa ter de 6 a 72 caracteres.'},400);
  const r=await fetch(url+'/auth/v1/admin/users/'+id,{method:'PUT',headers:admin,body:JSON.stringify({password})});
  return r.ok?json({ok:true}):json({error:'Não foi possível trocar a senha.'},400);
 }
 if(body.action==='role'){
  if(id===caller.id)return json({error:'Você não pode mudar o seu próprio papel.'},400);
  const role=body.role==='manager'?'manager':'member';
  const r=await fetch(url+'/auth/v1/admin/users/'+id,{method:'PUT',headers:admin,body:JSON.stringify({app_metadata:{role}})});
  return r.ok?json({ok:true}):json({error:'Não foi possível mudar o papel.'},400);
 }
 if(body.action==='delete'){
  if(id===caller.id)return json({error:'Você não pode remover o seu próprio acesso.'},400);
  const r=await fetch(url+'/auth/v1/admin/users/'+id,{method:'DELETE',headers:admin});
  return r.ok?json({ok:true}):json({error:'Não foi possível remover o acesso.'},400);
 }
 return json({error:'Ação desconhecida.'},400);
}

Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 let res:Response;
 try{res=await handle(req);}catch{res=json({error:'Erro inesperado.'},500);}
 if(allowedOrigins.includes(origin))res.headers.set('Access-Control-Allow-Origin',origin);
 res.headers.set('Vary','Origin');
 return res;
});
