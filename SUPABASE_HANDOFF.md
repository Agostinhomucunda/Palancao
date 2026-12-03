# PALANCÃO — Handoff para Supabase (Etapa B)

## Regra de negócio prioritária

O PALANCÃO é um marketplace de descoberta e contacto para produtos digitais e serviços digitais. **Não é uma plataforma de pagamentos e não gere transações.** Esta regra prevalece sobre qualquer texto antigo ou referência residual nos documentos.

É expressamente proibido implementar no PALANCÃO:
- checkout, carteira ou processamento de pagamentos;
- recolha/validação de comprovativos ou confirmação de transferências;
- registo ou histórico de vendas/transações;
- gestão de entregas;
- comissões, saldos ou painel financeiro;
- estados de pagamento ou de transação.

Comprador e vendedor negoceiam e pagam diretamente, fora do site. O PALANCÃO não recebe, movimenta, retém nem confirma dinheiro. O agente apenas facilita a comunicação e, se necessário, encaminha as partes para um canal externo como WhatsApp.

## O que integrar

1. Supabase Auth: registo, início de sessão, recuperação de palavra-passe e sessão.
2. Perfis e papéis: utilizador, vendedor, agente e administrador.
3. Vendedor: qualquer utilizador autenticado pode ativar o modo vendedor; não exige aprovação manual.
4. Agente: apenas a administração cria/atribui o papel de agente após seleção fora da plataforma. O utilizador não pode atribuir esse papel a si próprio.
5. Catálogo: categorias, produtos digitais, serviços, imagens, pesquisa e filtros.
6. Pedidos «Eu quero» e propostas/respostas de vendedores.
7. Portefólios e perfis públicos de vendedores.
8. Mensagens, notificações e pedidos de assistência a agente.
9. Denúncias, avaliações elegíveis, banners, destaques e ferramentas administrativas.
10. Storage para imagens e anexos autorizados.

## Agente: âmbito limitado

A área do agente deve ser simples: perfil, disponibilidade, pedidos de assistência atribuídos, informação de contacto necessária, mensagens/notificações e atalho para WhatsApp. O agente ajuda comprador e vendedor a comunicar e coordenar a negociação. Não existe painel de transações, verificação de pagamento, entrega, histórico financeiro ou comissão calculada pelo sistema.

## Métodos de pagamento informados pelo vendedor

Na publicação de um produto, o vendedor pode selecionar PayPay AO, Multicaixa Express ou ambos e preencher os seus dados de recebimento. Esses dados são privados e não devem ser expostos publicamente nem disponibilizados a utilizadores sem contexto/permissão apropriados. O site apenas apresenta a informação para contacto; não inicia, processa ou confirma pagamentos. Não inventar APIs, campos ou requisitos dos fornecedores. O logótipo PayPay atual deve ser preservado sem alterações.

## Contratos frontend atuais

O acesso aos dados deve ficar centralizado nos adaptadores em `js/app.js`. Substituir os dados DEMO por serviços Supabase sem misturar consultas com componentes visuais.

- `api.listItems()` → `Item[]` `{id,k:'produto'|'servico',t,c,p}`.
- `api.signIn(email)` / `api.signOut()` → sessão/perfil autenticado.
- `api.findAgent()` → agentes disponíveis para pedidos de assistência (não atribuir transações).

Formulários a ligar: `login`, `signup`, `recover`, `seller`, `pub`, `want`, `report`, `filter`, `search`.

Serviços esperados: `authService`, `profileService`, `listingService`, `categoryService`, `requestService`, `proposalService`, `messagingService`, `notificationService`, `agentService`, `reportService`, `reviewService`, `adminService`, `storageService`.

Não criar `transactionService`, `paymentService`, `commissionService` ou entidades equivalentes.

## Imagens

O frontend limita o ficheiro original a 3 MB, valida JPEG/PNG/WebP por assinatura, redimensiona para no máximo 1600 px e converte para WebP. O backend deve repetir validação e autorização. Buckets sugeridos: `avatars`, `listing-images`, `portfolio`, `message-attachments`, `admin-assets`.

## Segurança

- RLS nas tabelas.
- Papel de administrador/agente validado no backend; nunca confiar apenas no frontend.
- Dados de recebimento privados, com acesso limitado ao contexto necessário.
- Utilizador não pode atribuir a si próprio papel de agente/admin.
- Sem `service_role` no browser.
- Validar uploads e limitar acesso a mensagens/anexos.
- Não armazenar detalhes de transferências, comprovativos, pagamentos, vendas ou comissões.

## Ordem de implementação

1. Auditar o frontend e este handoff.
2. Propor esquema e RLS apenas para as funcionalidades acima.
3. Criar migrações e configurar Auth/Storage.
4. Integrar por módulos e testar permissões.
5. Documentar variáveis de ambiente e publicação.

Não alterar a identidade visual nem acrescentar fluxos financeiros. O texto jurídico e as regras de privacidade devem ser revistos antes de produção.
