# PALANCÃO — Handoff para Supabase (Etapa B)

## Produto e regras de negócio

O PALANCÃO é um marketplace de descoberta e contacto para produtos digitais e serviços digitais. O botão e lema **“Eu quero”** leva ao catálogo; não cria um pedido de compra. Os anúncios são publicados por utilizadores e pela administração. Os anúncios de administrador aparecem como anúncios normais, sem indicação pública de que pertencem à administração, podendo ser destacados na ordem do catálogo.

A plataforma não processa nem guarda pagamentos. Não implementar no site:
- checkout, carteira ou processamento de pagamentos;
- recolha, validação ou armazenamento de comprovativos de transferência;
- registo ou histórico de vendas/transacções;
- confirmação de pagamentos, entregas ou libertação de fundos;
- cálculo, cobrança ou painel financeiro de comissões;
- estados financeiros de uma compra.

**Ajuda opcional de agente em produtos:** o fluxo operacional descrito pelo proprietário é externo ao site: comprador e vendedor podem pedir um agente verificado; o comprador transfere directamente para o agente, o agente aguarda a confirmação do comprador de que recebeu o produto digital e, depois, transfere ao vendedor, retendo 5% do valor. O PALANCÃO não movimenta nem regista esses fundos. O Supabase poderá gerir o pedido de assistência, a atribuição do agente e as mensagens relacionadas, mas não deverá guardar montantes transferidos, comprovativos ou estados de pagamento. Antes do lançamento, o proprietário deve validar os termos, a verificação dos agentes e o enquadramento jurídico desta operação externa.

Para serviços, comprador e profissional combinam directamente âmbito, prazo e preço. A intermediação de agente não se aplica; a avaliação da experiência deve ser possível depois de um fluxo real e verificável de serviço.

## O que integrar

1. Supabase Auth: registo, início de sessão, recuperação de palavra-passe e sessão persistente.
2. Perfis e papéis: utilizador, vendedor, agente e administrador.
3. Vendedor: qualquer utilizador autenticado pode activar o modo vendedor, sem aprovação manual.
4. Agente: a administração aprova candidaturas e é a única parte que atribui o papel de agente. O utilizador não pode atribuir esse papel a si próprio. Após aprovação, o agente completa nome, fotografia e áreas de actuação.
5. Catálogo: categorias, produtos digitais, serviços, imagens, pesquisa, filtros, anúncios em destaque e perfis públicos de vendedores.
6. Mensagens privadas e notificações, incluindo contexto de anúncio e pedido de assistência a agente.
7. Denúncias, avaliações elegíveis, banners e ferramentas administrativas.
8. Storage para imagens e anexos autorizados.

Não criar um quadro de pedidos “Eu quero” nem propostas/respostas a pedidos nesta versão do produto.

## Área do agente

A área deve permitir gerir perfil, disponibilidade, pedidos de assistência atribuídos, contacto necessário, mensagens/notificações e atalhos para WhatsApp. A interface não deve apresentar painel financeiro, transacções, comprovativos, pagamento, entrega ou comissão calculada pelo sistema. O agente deve ser verificado e atribuído pela administração.

## Métodos de pagamento informados pelo vendedor

Na publicação de um produto, o vendedor pode seleccionar PayPay AO, Multicaixa Express ou ambos e preencher os dados de recebimento. Esses dados são privados e não devem ser expostos publicamente nem disponibilizados sem contexto/permissão apropriados. O site apenas os apresenta às partes autorizadas para contacto; não inicia, processa ou confirma pagamentos. Não inventar APIs ou requisitos dos fornecedores. Preservar os logótipos PayPay e Multicaixa já existentes.

## Contratos frontend

Centralizar o acesso a dados nos adaptadores em `js/app.js`, separando consultas dos componentes visuais. O esquema futuro deve mapear os campos do frontend para os nomes de coluna definidos na migração, sem espalhar consultas Supabase pelos templates.

- `api.listItems()` → `Item[]` com identificador, tipo produto/serviço, título, categoria, preço, imagem, vendedor, estado de verificação, avaliação real e destaque aprovado.
- `api.signIn(email, password)` / `api.signOut()` → sessão e perfil autenticados; nunca simular login aceitando qualquer palavra-passe.
- `api.findAgent()` → agentes verificados/disponíveis elegíveis para pedido de assistência, sem atribuir uma transacção financeira.

Formulários a ligar: `login`, `signup`, `recover`, `seller`, `listing`, `report`, `filter`, `search`, candidatura/atribuição de agente e perfil de agente.

Serviços esperados: `authService`, `profileService`, `listingService`, `categoryService`, `messagingService`, `notificationService`, `agentService`, `reportService`, `reviewService`, `adminService` e `storageService`.

Não criar `transactionService`, `paymentService`, `commissionService` ou entidades equivalentes.

## Imagens

O frontend limita o ficheiro original a 3 MB, valida JPEG/PNG/WebP pela assinatura, redimensiona para no máximo 1600 px e converte para WebP. O backend deve repetir validação e autorização. Buckets sugeridos: `avatars`, `listing-images`, `portfolio`, `message-attachments`, `admin-assets`.

## Segurança

- Aplicar RLS às tabelas.
- Validar papel de administrador/agente no backend; nunca confiar apenas no frontend.
- Proteger dados de recebimento do vendedor e limitar o acesso ao contexto necessário.
- Impedir que o utilizador atribua a si próprio papéis de agente ou administrador.
- Não expor `service_role` no browser.
- Validar uploads e limitar o acesso a mensagens/anexos.
- Não armazenar detalhes de transferências, comprovativos, pagamentos, vendas ou comissões.
- Não activar formulários reais até Auth, permissões, políticas e mensagens estarem testadas.

## Ordem de implementação

1. Fechar o esquema e políticas RLS para Auth, perfis, anúncios, mensagens e pedidos de assistência.
2. Criar migrações e configurar Auth/Storage.
3. Integrar por módulos, começando por registo/login e catálogo.
4. Implementar perfil de vendedor, publicação, mensagens, denúncias, avaliações e área administrativa.
5. Implementar aprovação e acesso restrito dos agentes e testar todos os papéis.
6. Documentar variáveis de ambiente e publicação.

O texto jurídico, a política de privacidade e os termos da intermediação externa do agente devem ser revistos antes de produção.

## Estado da integração (2026-12-04)

- Projecto Supabase PALANCÃO (`lshiwaxtezhlekldwhes`) activo em `eu-west-1`; migrações `20261203194500_initial_marketplace`, `20261203195600_harden_definer_functions`, `20261203200300_secure_agent_approval`, `20261204000800_hide_agent_approval_definer` e `20261204001000_unique_conversation_per_listing_buyer` aplicadas.
- As 14 tabelas do schema `public` têm RLS activo. A auditoria Supabase não reporta avisos de segurança depois de mover helpers `SECURITY DEFINER` para `private`; a RPC pública de aprovação de agente é `SECURITY INVOKER` e delega para uma função privada que exige papel `admin`.
- Os avisos actuais de performance são informativos: chaves estrangeiras sem índices de cobertura e índices ainda não usados num projecto sem volume de dados. Reavaliar com tráfego real, sem apagar índices às cegas.
- O frontend liga catálogo público, Auth, perfis, anúncios pendentes, favoritos, conversas, notificações, denúncias, pedidos de assistência, moderação e atribuição de agentes. Não existe checkout, pagamento, carteira, registo de transferência ou tratamento de comissão.
- Verificações feitas: `node --check` nos módulos, `git diff --check`, resposta HTTP local, renderização da home/login/registo/catálogo e leitura pública do catálogo. Não foi criada uma conta de teste nem submetidos dados de Auth.
- Antes de produção: configurar manualmente no Dashboard Auth o Site URL e os redirects GitHub Pages documentados no README; atribuir o primeiro papel `admin` pelo SQL Editor apenas após validar a conta proprietária; testar com contas de teste os fluxos Auth, RLS, Storage, mensagens e papéis. O conector usado não expõe a configuração da URL de Auth.
- Manter o schema `private` fora da lista de schemas expostos pelo PostgREST. Não adicionar chaves privadas ao frontend.
