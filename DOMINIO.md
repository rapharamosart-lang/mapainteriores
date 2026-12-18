# Colocar o site em interioresbartz.com.br

Hospedagem: **GitHub Pages** (gratuita, com HTTPS automático). O site já é
publicado por ela a cada alteração no `main`; aqui só ligamos o domínio.

Endereços finais:
- Site: https://interioresbartz.com.br
- Studio: https://interioresbartz.com.br/studio/
- Mapa: https://interioresbartz.com.br/mapa.html

## 1. DNS no Registro.br

Domínios `.com.br` são administrados em https://registro.br (se comprou por
outra empresa, faça o mesmo na área de DNS dela).

1. Entre em registro.br → **Meus domínios** → `interioresbartz.com.br`.
2. Em **DNS**, use os servidores do próprio Registro.br e clique em
   **Configurar zona DNS** (ou **Editar zona**).
3. Adicione estes registros:

| Tipo  | Nome  | Valor                          |
|-------|-------|--------------------------------|
| A     | (vazio / @) | 185.199.108.153          |
| A     | (vazio / @) | 185.199.109.153          |
| A     | (vazio / @) | 185.199.110.153          |
| A     | (vazio / @) | 185.199.111.153          |
| CNAME | www   | rapharamosart-lang.github.io   |

4. Salve. A propagação costuma levar de alguns minutos a algumas horas.

## 2. Ligar o domínio no GitHub

1. Repositório → **Settings → Pages**.
2. Confirme **Source: GitHub Actions**.
3. Em **Custom domain**, digite `interioresbartz.com.br` e clique em **Save**.
4. Quando a verificação ficar verde, marque **Enforce HTTPS**
   (o certificado pode levar até 1 hora para ser emitido).

Recomendado: em **Settings (do seu perfil) → Pages → Add a domain**, verifique
o domínio para impedir que outra conta o use.

Faça o passo 2 **depois** do passo 1: se o domínio for ligado antes do DNS,
o endereço antigo do github.io já passa a redirecionar para um domínio que
ainda não responde.

## 3. Supabase

Em **Authentication → URL Configuration**:
- **Site URL**: `https://interioresbartz.com.br/studio/`
- **Redirect URLs**: adicione `https://interioresbartz.com.br/**` e
  `https://www.interioresbartz.com.br/**`

A função de IA (`enhance-image`) já aceita chamadas do domínio novo; ela
precisa ser publicada de novo para que essa mudança valha (veja
`supabase/functions/enhance-image/README.md`).

## Conferir

- https://interioresbartz.com.br abre o site com cadeado (HTTPS).
- https://www.interioresbartz.com.br redireciona para o endereço sem www.
- https://interioresbartz.com.br/studio/ → **Entrar na nuvem** funciona.
