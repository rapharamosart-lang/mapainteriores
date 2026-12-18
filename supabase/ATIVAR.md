# Ativar o Supabase — passo a passo rápido

O Supabase é o **back-end** do Studio: login da equipe, banco de dados e
armazenamento dos renders. Ele **não hospeda as páginas** do site; isso
continua com Cloudflare ou GitHub Pages, no seu domínio.

O Studio já aponta para o projeto `moerbwpubdgjnenczgoq` (`studio/cloud.js`).
Falta apenas preparar o banco. Leva uns 10 minutos.

## 1. Criar as tabelas (uma vez)

1. Entre em https://supabase.com/dashboard e abra o projeto `moerbwpubdgjnenczgoq`.
2. Menu lateral **SQL Editor → New query**.
3. Abra `supabase/APLICAR-TUDO.sql` aqui no GitHub, clique em **Copy raw file**,
   cole no editor e clique em **Run**.
4. Deve aparecer **Success. No rows returned**.
   Se aparecer `relation "bartz_projects" already exists`, a primeira parte já foi aplicada antes:
   rode então `supabase/APLICAR-RESTANTE.sql`, que aplica só o que falta e pode rodar mais de uma vez.

## 2. Fechar o cadastro público

**Authentication → Sign In / Providers**:
- **Email** ligado.
- **Allow new users to sign up** desligado (só quem você criar entra).

## 3. Criar as contas da equipe

**Authentication → Users → Add user → Create new user**: e-mail e senha de
cada pessoa, com **Auto Confirm User** marcado. Nunca mande senhas pelo chat.

## 4. Autorizar o endereço do site

**Authentication → URL Configuration → Site URL**: coloque o endereço final do
site, `https://interioresbartz.com.br/studio/`. Em **Redirect URLs**, adicione
`https://interioresbartz.com.br/**` e `https://www.interioresbartz.com.br/**`
(enquanto o domínio não estiver no ar, use o endereço do github.io).

## 5. Testar

Abra o Studio, clique em **Entrar na nuvem**, entre com uma das contas e salve
um projeto. Ele deve aparecer em **Table Editor → bartz_projects**.

## Opcional: tratamento de imagens com IA

Exige chave da OpenAI e a publicação da função `enhance-image`.
Veja `functions/enhance-image/README.md`.
