# Ativar tratamento OpenAI

A implementação foi testada com respostas controladas. Ainda requer deploy, credencial real e validação no Supabase/OpenAI.

1. Aplique as migrações anteriores e `supabase/migrations/202611090001_generation_limits.sql` no SQL Editor do projeto.
2. No Supabase, abra **Edge Functions → Secrets** e configure `OPENAI_API_KEY` com uma chave do projeto OpenAI com saldo e acesso a `gpt-image-1`. Nunca coloque essa chave no HTML, Git ou chat.
3. Publique a função `enhance-image` a partir de `index.ts`. Com Supabase CLI autenticada: `supabase functions deploy enhance-image --project-ref moerbwpubdgjnenczgoq --no-verify-jwt`. A opção desabilita apenas a verificação antiga do gateway; a função valida o JWT consultando Auth antes de acessar dados ou gastar créditos.
4. No Studio, entre na nuvem, salve um projeto no modo Melhorar realismo, abra-o e clique em Melhorar imagem com IA. A função usa o prompt salvo no projeto, mantém o original e substitui o resultado.
5. Confira uma geração real, salvamento, novo login e isolamento com uma segunda conta antes de liberar para toda a equipe.

Limites: sem limite diário (migração 202612180001). As tentativas continuam registradas por conta; o teto de gasto fica na conta da OpenAI (Settings → Limits).

CORS permite interioresbartz.com.br (com e sem www) e o GitHub Pages antigo; outro domínio exige incluí-lo em `allowedOrigins`. Nenhuma service role é usada: leituras, uploads e atualizações usam JWT do usuário e RLS. A função SQL só reserva cota do próprio auth.uid().
