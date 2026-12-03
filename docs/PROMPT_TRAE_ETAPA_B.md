# PROMPT — TRAE | ETAPA B: SUPABASE E BACKEND PALANCÃO

Receberás o código-fonte da Etapa A e os documentos `PALANCAO_PROMPT_MESTRE.md` e `SUPABASE_HANDOFF.md`. Lê primeiro o handoff: a regra de negócio nele definida prevalece sobre referências antigas do prompt mestre.

## Objetivo

Integrar Supabase para autenticação, perfis, papéis, catálogo, pedidos «Eu quero», portefólios, mensagens, notificações, pedidos de assistência a agentes, denúncias, avaliações, banners, destaques e administração.

## Regra inegociável: sem sistema de transações

O PALANCÃO NÃO processa pagamentos e NÃO gere transações. Não criar checkout, carteira, payment gateway, confirmação de transferências, comprovativos, histórico financeiro de vendas, registo de entregas, estados de transação, comissões, saldos, painel financeiro ou serviços/tabelas equivalentes.

Comprador e vendedor negociam e pagam diretamente fora do site. O agente apenas facilita a comunicação e pode encaminhar as partes para WhatsApp ou outro canal externo. O PALANCÃO não recebe, movimenta, retém, confirma nem documenta pagamentos ou vendas.

## Requisitos

1. Supabase Auth: criar conta, login, logout e recuperação de palavra-passe.
2. Perfis: utilizador, vendedor, agente e administrador.
3. Qualquer utilizador autenticado pode ativar o modo vendedor sem aprovação manual.
4. Apenas administradores podem criar/atribuir contas de agente e administrador. O utilizador não pode elevar o próprio papel.
5. Agente tem uma área simples: perfil, disponibilidade, pedidos de assistência atribuídos, dados de contacto necessários, mensagens/notificações e atalho WhatsApp.
6. Produtos e serviços digitais, categorias, pesquisa, filtros e imagens.
7. Pedidos «Eu quero» e propostas/respostas de vendedores.
8. Portefólios, perfis públicos, favoritos e mensagens.
9. Notificações para mensagens, pedidos de assistência, propostas e avisos da plataforma; nunca notificações de pagamentos/transações.
10. Denúncias, avaliações associadas a interações elegíveis, banners, destaques e administração.
11. PayPay AO e Multicaixa Express são apenas métodos informados pelo vendedor. Guardar os dados de recebimento com acesso privado e controlado; o site não inicia nem confirma pagamentos.
12. Validar uploads no frontend e backend, máximo 3 MB para o ficheiro original, tipos JPEG/PNG/WebP e armazenamento privado quando apropriado.
13. RLS em todas as tabelas; nunca expor `service_role` no browser.

## Ordem

1. Auditar frontend e handoff.
2. Propor esquema e políticas RLS somente para os dados necessários às funcionalidades permitidas.
3. Criar migrações.
4. Configurar Auth e Storage.
5. Integrar por módulos e testar papéis/permissões.
6. Documentar variáveis, deploy e limitações.

Preserva a interface, logótipo, mascotes, cores e responsividade. Não inventes integrações com PayPay ou Multicaixa. Não alteres o projeto para incluir funcionalidades financeiras. Entrega código integrado, SQL, políticas, testes e guia de configuração.
