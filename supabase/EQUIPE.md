# Acessos da equipe (usuário e senha, sem e-mail)

O gerente cria os acessos pelo próprio Studio: **Acessos da equipe → Criar acesso**.
Cada colaborador entra em interioresbartz.com.br/studio/ → **Entrar na nuvem** com usuário e senha.
Por trás, o usuário `maria` vira o endereço interno `maria@equipe.interioresbartz.com.br`, que não recebe e-mails.

## Ativação (uma vez)

### 1. Publicar a função `team-users`
Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**:
1. Nome: `team-users`.
2. Apague o exemplo e cole o conteúdo de `supabase/functions/team-users/index.ts`.
3. Clique em **Deploy function**.
4. Na função, em **Details / Settings**, desligue **Verify JWT** (a própria função confere a sessão) e salve.

A função usa a chave de serviço que o Supabase já fornece ao servidor (`SUPABASE_SERVICE_ROLE_KEY`).
Essa chave nunca vai para o site.

### 2. Tornar a sua conta gerente
**SQL Editor → New query** (troque pelo seu e-mail de login):
```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"manager"}'
where email = 'SEU-EMAIL-AQUI';
```
Depois saia e entre de novo no Studio para o papel valer.

## No dia a dia
- **Criar:** Acessos da equipe → Criar acesso → nome, usuário, senha inicial, papel.
- **Esqueceu a senha:** "Trocar senha" na linha da pessoa.
- **Saiu da equipe:** "Remover".
- **Outro gerente:** "Tornar gerente" (gerentes também podem criar acessos).

Também dá para criar direto no Supabase (Authentication → Users → Add user), com o e-mail
`usuario@equipe.interioresbartz.com.br` e **Auto Confirm User** marcado.
