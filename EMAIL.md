# E-mail orcamentos@interioresbartz.com.br

O formulário do site envia cada pedido de orçamento para **orcamentos@interioresbartz.com.br**
pelo serviço gratuito FormSubmit. O endereço fica numa linha só, em `assets/site.js`
(`LEAD_EMAIL`). Antes de publicar, a caixa de e-mail precisa existir.

## 1. Criar a caixa de e-mail (Zoho Mail, plano gratuito)

1. Acesse zoho.com/mail, escolha o plano **Forever Free** (até 5 contas; confira a página de preços)
   e cadastre o domínio `interioresbartz.com.br`.
2. O Zoho mostra um registro **TXT** de verificação (`zoho-verification=...`).
   No Registro.br → Zona DNS → **Nova entrada**: Tipo `TXT`, Nome vazio, Dados = o texto do Zoho.
   Salve e clique em **Verificar** no Zoho.
3. Crie a conta `orcamentos`. Pode criar também `contato`, `financeiro` etc.
4. Na mesma zona DNS, adicione (Nome vazio em todos):

| Tipo | Prioridade | Dados |
|---|---|---|
| MX | 10 | mx.zoho.com |
| MX | 20 | mx2.zoho.com |
| MX | 50 | mx3.zoho.com |
| TXT | — | `v=spf1 include:zoho.com ~all` |

5. No Zoho, siga o passo de **DKIM** (outro TXT) para os e-mails não caírem no spam.
   Não apague os 4 registros A nem o CNAME `www` do site.

O e-mail pode ser lido no navegador (mail.zoho.com) ou no app Zoho Mail do celular.

## 2. Ativar o formulário

1. Publique o site. Faça um pedido de teste pelo formulário em interioresbartz.com.br.
2. O FormSubmit manda um e-mail **"Confirm your email"** para orcamentos@. Clique em **Activate**.
   Esse primeiro pedido não é entregue; a partir daí todos chegam.
3. Opcional: o FormSubmit envia um código (ex.: `a1b2c3...`). Trocar `LEAD_EMAIL` por esse código
   esconde o endereço do código do site e reduz spam.

Se o envio falhar, o visitante vê o resumo pronto para copiar e o endereço de e-mail.
