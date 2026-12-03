# PALANCÃO — tu queres, nós temos.

Marketplace de descoberta e contacto para produtos e serviços digitais em Angola. O frontend é HTML, CSS e JavaScript vanilla, publicado no GitHub Pages e ligado ao projecto Supabase PALANCÃO.

## Funcionalidades ligadas

- Catálogo público de anúncios publicados, pesquisa, filtros, destaques aprovados e perfis públicos de vendedores.
- Registo, início de sessão, recuperação e redefinição de palavra-passe pelo Supabase Auth.
- Perfil público do utilizador, anúncios próprios pendentes de moderação e upload de imagens para Storage.
- Favoritos, conversas privadas por anúncio, notificações, denúncias e pedidos opcionais de apoio de agente para produtos digitais.
- Painel de moderação restrito a administradores autenticados; a aprovação de agentes atribui o papel no servidor numa operação atómica.

As funcionalidades continuam sujeitas à configuração de Auth descrita abaixo e a testes com contas e dados de teste antes da utilização pública. O painel de administração não concede permissões por si só.

## Configuração Supabase

O cliente usa `js/supabase-config.js`, que contém apenas a URL do projecto e a chave publicável. Essa chave pode estar no frontend e não substitui as políticas RLS. Nunca adicionar `service_role`, palavras-passe, tokens privados ou credenciais de utilizador a este repositório.

No Dashboard Supabase, em **Authentication → URL Configuration**, configurar:

- **Site URL:** `https://agostinhomucunda.github.io/Palancao/`
- **Redirect URLs permitidos:** `https://agostinhomucunda.github.io/Palancao/` e `https://agostinhomucunda.github.io/Palancao/**`

A configuração do URL de Auth não está disponível pelo conector usado nesta integração, por isso tem de ser confirmada no Dashboard. O registo e a recuperação usam `authRedirectUrl` em `js/supabase-config.js`, fixado na raiz pública do GitHub Pages, mesmo quando o formulário é aberto em `localhost`. O Supabase só aceita esse destino se estiver na lista de URLs permitidos. Um link com `otp_expired` já não é reutilizável; depois de confirmar esta configuração, deve ser solicitado um novo email de confirmação. Não partilhar o URL completo do email, pois contém o token de uso único. Ver [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) e [Password-based Auth](https://supabase.com/docs/guides/auth/passwords).

A página `#/reenviar-confirmacao` permite pedir uma nova mensagem de confirmação para uma conta ainda não confirmada. O fluxo usa `supabase.auth.resend` e envia o redireccionamento público permitido no Dashboard; ver a [referência JavaScript de resend](https://supabase.com/docs/reference/javascript/auth-resend).

As migrações SQL versionadas estão em `supabase/migrations/`. As funções auxiliares `SECURITY DEFINER` residem no schema `private`, que deve continuar fora da lista de schemas expostos pelo PostgREST. A RPC pública de aprovação é `SECURITY INVOKER`; a implementação privada valida o papel de administrador e só então altera candidatura, papel e perfil verificado do agente.

### Primeiro administrador

O primeiro papel `admin` tem de ser atribuído manualmente no **SQL Editor** do Supabase, depois de a conta proprietária existir no Auth. Substitui o endereço pelo e-mail da conta proprietária e executa o comando apenas uma vez, depois de confirmar que a consulta devolve exactamente a conta pretendida:

```sql
select id, email from auth.users where lower(email) = lower('SUBSTITUIR_PELO_EMAIL_DO_PROPRIETARIO');

insert into public.user_roles (user_id, role, granted_by)
select id, 'admin', id
from auth.users
where lower(email) = lower('SUBSTITUIR_PELO_EMAIL_DO_PROPRIETARIO');
```

Não há botão de auto-promoção no site. A conta inicial deve ser protegida com palavra-passe forte e confirmação de e-mail.

## Regras de produto e pagamentos

“Eu quero” abre o catálogo; não cria pedidos nem propostas. Qualquer utilizador autenticado pode anunciar, mas os anúncios ficam pendentes até serem aprovados. Anúncios administrativos surgem como anúncios normais, sem etiqueta pública de administração.

O apoio de agente é opcional e só se aplica a produtos digitais. O PALANCÃO regista pedidos e atribuições, mas quaisquer condições, transferências ou comissões são acordadas fora do site. A plataforma não processa, regista nem guarda pagamentos, transferências, comprovativos, vendas ou comissões. Para serviços, comprador e profissional combinam directamente o trabalho e o pagamento; não há agente.

Os métodos PayPay AO e Multicaixa Express são apenas opções indicadas pelo vendedor. Esta versão não recolhe nem guarda números de conta ou outros dados de recebimento. Os textos jurídicos e o enquadramento da actividade de agentes devem ser revistos antes do lançamento.

## Segurança e validação

As tabelas têm RLS; papéis de `admin` e `agent` são verificados no servidor. Imagens de anúncios e avatares têm limites de tamanho e tipo. Mensagens e anexos dependem de participação autorizada. Não usar dados reais sensíveis nos testes.

Verificações locais:

```bash
node --check js/app.js
node --check js/supabase-client.js
node --check js/supabase-config.js
python3 -m http.server 8000
```

Abrir `http://localhost:8000/`. Confirmar redirects Auth no Supabase e testar registo, login, recuperação, publicação pendente, uploads, mensagens, denúncias, favoritos e permissões administrativas antes de produção. Os termos e a política de privacidade permanecem provisórios.

## Ficheiros principais

- `js/supabase-config.js`: endpoint e chave publicável.
- `js/supabase-client.js`: adaptadores Supabase Auth, dados e Storage.
- `js/app.js`: navegação, páginas e handlers do frontend.
- `supabase/migrations/`: esquema, RLS e funções auxiliares versionadas.
- `SUPABASE_HANDOFF.md`: regras de produto, privacidade e limites de integração.
