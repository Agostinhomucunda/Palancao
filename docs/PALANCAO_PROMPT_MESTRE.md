# ADENDO DE NEGÓCIO — VERSÃO VIGENTE (PREVALECE SOBRE O RESTANTE DESTE DOCUMENTO)

O PALANCÃO é um marketplace de contacto para produtos e serviços digitais. **Não existe sistema de transações ou pagamentos dentro da plataforma.** Comprador e vendedor negociam e pagam diretamente fora do site. O PALANCÃO não recebe, movimenta, retém, confirma nem documenta pagamentos ou vendas.

Não implementar checkout, carteira, processamento de pagamentos, comprovativos, confirmação de transferências, registo/histórico de vendas, gestão de entregas, estados de transação, comissões, saldos ou painel financeiro.

O agente é apenas facilitador de comunicação: recebe pedidos de assistência, contacta comprador e vendedor, ajuda a coordenar a conversa e pode encaminhar as partes para WhatsApp. A sua área é simples: perfil, disponibilidade, pedidos de assistência, mensagens/notificações e contacto externo. A administração cria a conta do agente após seleção; o agente não se regista nem atribui esse papel a si próprio.

PayPay AO e Multicaixa Express são apenas métodos de recebimento informados pelo vendedor. O vendedor escolhe um ou ambos e fornece os seus dados privados. O site não inicia nem confirma pagamentos. Preservar o logótipo PayPay existente sem o redimensionar ou substituir.

Para a integração Supabase, seguir sempre `SUPABASE_HANDOFF.md` e `docs/PROMPT_TRAE_ETAPA_B.md`. Este adendo substitui qualquer referência posterior neste documento a transações, comissões, pagamentos, entregas ou gestão financeira.

---

# PALANCÃO — PROMPT MESTRE DE DESENVOLVIMENTO
Versão 1.0 | Mercado inicial: Angola

**Marca:** PALANCÃO  
**Lema:** tu queres, nós temos.  
**E-mail:** palancao@gmail.com  
**WhatsApp:** +244 955 614 045  
**WhatsApp link:** https://wa.me/244955614045  
**Moeda inicial:** Kz (AOA)  
**Idioma inicial:** Português.

## 1. Objetivo

Construir a PALANCÃO como uma plataforma web profissional, responsiva e funcional, dedicada exclusivamente a produtos digitais e serviços digitais. Não permitir bens físicos (telemóveis, roupas, alimentos, carros, móveis, etc.).

A plataforma reúne:
- Catálogo “Nós temos”: produtos e serviços digitais da PALANCÃO e de vendedores.
- “Eu quero”: pedidos de soluções que os utilizadores procuram.
- Profissionais: perfis e portefólios.
- Mensagens: comunicação e negociação.
- Agentes PALANCÃO: intermediação e verificação de produtos digitais.
- Painel administrativo: gestão de utilizadores, vendedores, agentes, publicações, denúncias, destaques e receitas.

Não criar apenas um protótipo estático. Todos os controlos da primeira etapa devem navegar ou executar uma ação de demonstração claramente identificada. Não simular pagamentos, verificações ou transações reais.

## 2. Desenvolvimento em duas etapas

### Etapa A — Claude: frontend
Construir todas as páginas, componentes, estados, formulários, navegação e responsividade. Preparar contratos de dados, adaptadores e pontos de integração com Supabase, mas não colocar segredos nem fazer a integração de produção nesta etapa.

Entregar código-fonte, README, `.env.example` sem segredos, build testado e `SUPABASE_HANDOFF.md`.

### Etapa B — Trae: Supabase/backend
Ler o prompt mestre, inspecionar o código e o handoff. Implementar Supabase Auth, PostgreSQL, migrações, RLS, Storage, mensagens, notificações, transações, agentes, denúncias, avaliações e administração. Preservar o frontend e o design existentes.

O plano Supabase gratuito é o ponto de partida, não uma garantia de capacidade ilimitada. Confirmar os limites atuais na documentação oficial antes do deploy e preparar atualização futura sem reconstruir a aplicação.

## 3. Identidade visual

Usar os logótipos, mascotes, imagens e referências fornecidos em `assets_referencias/`. Preservar proporções e cores oficiais; não redesenhar nem distorcer a marca.

Direção visual:
- Azul-marinho muito escuro como base.
- Azul elétrico/vivo para ações e destaques.
- Ciano em detalhes.
- Branco para texto principal e cinzentos azulados para texto secundário.
- Gradientes e brilhos com moderação.
- Cartões arredondados e sombras discretas.

Evitar aparência de template genérico, excesso de glow, ícones sem função, métricas inventadas e elementos decorativos que prejudiquem a clareza. Usar tipografia moderna e legível, com suporte a português.

Acessibilidade: contraste adequado, foco visível, labels, alvos táteis confortáveis e estados que não dependam apenas de cor.

## 4. Responsividade

Testar aproximadamente 320, 360, 390, 430, 768, 1024, 1280 e 1440 px.

Desktop:
- Cabeçalho horizontal, logótipo e lema à esquerda.
- Navegação visível, pesquisa, grelhas com várias colunas.
- Painel administrativo com sidebar.

Tablet:
- Navegação compacta e grelhas adaptadas.

Mobile:
- Cabeçalho compacto com logótipo, notificações e perfil.
- Pesquisa acessível.
- “Eu quero” e “Nós temos” lado a lado quando couberem; empilhar em ecrãs estreitos.
- Categorias em grelha/lista deslizável.
- Produtos em duas colunas apenas quando cartões continuarem legíveis; uma coluna em ecrãs muito estreitos.
- Barra inferior fixa nas áreas principais, respeitando safe areas.
- Menu “Mais” para opções secundárias.
- Sem scroll horizontal involuntário, cortes ou deformações.
- Modais e formulários adaptados a ecrãs pequenos.

Navegação mobile principal: Início, Categorias, Mensagens, Perfil e Mais. No desktop, adaptar ao cabeçalho ou sidebar.

## 5. Tipos de acesso

### Visitante
Pode explorar página inicial, categorias, pesquisa, publicações e perfis públicos. Ações pessoais exigem autenticação.

### Utilizador normal
Cria conta gratuita, gere perfil, explora, guarda favoritos, envia mensagens, cria pedidos “Eu quero”, recebe notificações e apresenta denúncias.

### Vendedor
Não é uma conta separada. Qualquer utilizador pode clicar em “Tornar-me vendedor”, completar o portefólio e começar a publicar sem aprovação manual prévia. Pode gerir produtos, serviços, preços, métodos de pagamento, mensagens e publicações. A administração pode restringir/suspender a publicação em caso de abuso.

### Agente PALANCÃO
Não pode ser ativado pelo próprio utilizador. A pessoa candidata-se contactando a equipa pelo WhatsApp oficial. A equipa avalia e, se aprovada, um administrador regista o agente no painel e concede acesso próprio. Clicar no WhatsApp não cria automaticamente uma conta de agente.

### Administrador
Acesso restrito, criado por processo seguro. Utilizadores comuns não podem atribuir a si próprios permissões administrativas.

## 6. Mapa de páginas obrigatório

### Público/autenticação
1. Início.
2. Nós temos / catálogo.
3. Categorias.
4. Resultados de pesquisa.
5. Detalhe de produto.
6. Detalhe de serviço.
7. Perfil público.
8. Eu quero / criar pedido.
9. Entrar.
10. Criar conta.
11. Recuperar palavra-passe.
12. Quero ser agente / WhatsApp.
13. Termos, privacidade e regras.
14. Contacto e suporte.

### Utilizador/vendedor
15. Dashboard pessoal.
16. Perfil/editar dados.
17. Ativar modo vendedor.
18. Configurar portefólio.
19. Publicar produto.
20. Publicar serviço.
21. Minhas publicações.
22. Editar publicação.
23. Favoritos.
24. Mensagens/conversas.
25. Detalhe de negociação.
26. Meus pedidos.
27. Notificações.
28. Definições.
29. Modo noturno.
30. Terminar sessão.

### Agente
31. Dashboard.
32. Estado online/offline.
33. Pedidos de atendimento.
34. Negociações atribuídas.
35. Detalhe da negociação.
36. Produtos em verificação.
37. Registo de verificação.
38. Comunicação com comprador/vendedor.
39. Confirmação de pagamento.
40. Registo de entrega.
41. Histórico.
42. Comissões.
43. Perfil e definições.

### Administração
44. Dashboard.
45. Utilizadores.
46. Vendedores.
47. Agentes.
48. Registo/edição/suspensão de agente.
49. Categorias/subcategorias.
50. Produtos.
51. Serviços.
52. Pedidos Eu quero.
53. Transações.
54. Denúncias.
55. Avaliações.
56. Banners.
57. Destaques patrocinados.
58. Notificações.
59. Financeiro/comissões.
60. Configurações.

## 7. Página inicial

- Logótipo e lema “tu queres, nós temos.”
- Navegação: Início, Categorias, Serviços, Profissionais, Pedidos, Mensagens.
- Notificações e avatar quando autenticado.
- Título “Tu queres, nós temos.”
- Texto: “Encontre ou ofereça serviços e produtos digitais, conecte-se com profissionais e realize os seus projetos.”
- Pesquisa “O que procuras hoje?”
- Botões “Eu quero” e “Nós temos”.
- Banner rotativo administrável.
- Categorias em destaque.
- Destaques da plataforma.
- Área “Não encontra o que procura?” com “Criar um pedido”.
- Criar conta gratuita.
- Rodapé com segurança, suporte e contactos.

Não inventar estatísticas. Só apresentar métricas reais do backend ou identificar claramente dados de demonstração.

## 8. Nós temos — catálogo

Mostrar publicações da PALANCÃO e de vendedores:
- Banner rotativo no topo.
- Pesquisa.
- Filtros por categoria, subcategoria, tipo e preço.
- Ordenação: recentes, preço crescente/decrescente e populares apenas com dados reais.
- Grelha responsiva e paginação/carregamento progressivo.

Cada cartão: imagem, título, produto/serviço, preço ou “Sob orçamento”, categoria, nome/foto do vendedor ou perfil oficial, selo apenas se verificado e etiqueta “Patrocinado” quando aplicável.

O perfil oficial PALANCÃO deve ser distinguível dos vendedores. Não atribuir verificação automaticamente.

Categorias iniciais administráveis:
- Desenvolvimento Web e Aplicações.
- Design e Criatividade.
- Marketing Digital.
- Produtos Digitais e Software.
- Educação Online e Cursos.
- Consultoria e Serviços Digitais.
- Gestão e Automação.
- Assistência Virtual e Suporte.
- Produtos Digitais para Criadores.
- Outras Categorias.

A administração pode criar, editar, ordenar, ativar e desativar categorias.

## 9. Publicação de produto digital

Formulário simples:
- Imagem principal obrigatória.
- Título obrigatório.
- Categoria obrigatória.
- Descrição obrigatória.
- Preço em Kz obrigatório.
- Método(s) de pagamento aceites.

Campos adicionais opcionais: imagens extra, demonstração/link seguro, condições e prazo de entrega.

Métodos permitidos na interface:
- PayPay AO.
- Multicaixa Express.

**Não incluir PayPal.** O vendedor escolhe um ou ambos. Os dados privados de recebimento não aparecem publicamente. Confirmar os campos oficiais de cada método; não assumir que IBAN e identificador Multicaixa Express são equivalentes. Não inventar APIs ou campos.

A publicação entra no portefólio. O vendedor pode editar, pausar ou remover, respeitando transações pendentes.

## 10. Publicação de serviço digital

Formulário separado:
- Imagem de apresentação/portefólio.
- Nome.
- Categoria.
- Descrição.
- Preço fixo, intervalo ou “Sob orçamento”.
- Prazo estimado opcional.

O serviço é negociado diretamente entre cliente e prestador por mensagens. Não aplicar automaticamente o sistema de custódia de produtos a serviços.

## 11. Detalhes de produto e serviço

Produto:
- Galeria, título, preço, descrição, vendedor, verificação, métodos aceites.
- Botão “Consultar agente PALANCÃO”.
- Favoritar, partilhar e denunciar.
- O produto não segue compra direta sem agente no fluxo inicial.

Serviço:
- Imagem/portefólio, título, descrição, preço/orçamento, profissional e avaliações reais.
- Botão “Enviar mensagem” ou “Negociar”.
- Favoritar, partilhar e denunciar.

## 12. Eu quero — pedidos

Permitir publicar o que a pessoa procura:
- Título.
- Categoria.
- Descrição.
- Orçamento opcional.
- Prazo opcional.
- Anexos opcionais.
- Contacto através da plataforma.

Vendedores podem responder com propostas. O autor consulta propostas e conversa. Permitir editar, fechar ou remover pedido e enviar notificações.

## 13. Perfil e portefólio

Perfil público:
- Fotografia, nome, biografia, especialidades.
- Selo apenas se verificado.
- Produtos, serviços e avaliações reais.
- Botão mensagem.

Portefólio com separadores Produtos e Serviços, gestão de publicações e estatísticas reais. Não inventar contagens nem avaliações. Avaliações apenas após interação elegível registada.

## 14. Sistema de agentes — intermediação de produtos

Fluxo obrigatório:
1. Comprador abre produto e clica “Consultar agente PALANCÃO”.
2. Sistema procura agente disponível.
3. Se nenhum estiver disponível, informar: “Neste momento não temos agentes disponíveis. Tente novamente mais tarde.” Permitir tentar novamente.
4. Se houver, atribuir conforme disponibilidade/capacidade.
5. Agente contacta comprador e confirma interesse.
6. Agente reúne comprador e vendedor numa negociação registada.
7. Vendedor entrega produto/acesso ao agente por meio seguro.
8. Agente verifica autenticidade, funcionamento, correspondência com anúncio e condições.
9. Agente regista verificação.
10. Comprador analisa por demonstração/acesso seguro, sem expor credenciais definitivas indevidamente.
11. Se aceitar, efetua pagamento pelo método definido.
12. Pagamento só é confirmado por integração real ou procedimento operacional verificável e auditado. Nunca marcar pago por simples clique.
13. Agente entrega/liberta o produto após confirmação.
14. Comprador confirma receção ou abre reclamação dentro do prazo definido.
15. Registar conclusão.
16. Comissão de referência do agente: 10% do valor da venda, segundo regras financeiras aprovadas.

Estados sugeridos:
pedido_de_agente, aguardando_agente, agente_atribuido, aguardando_confirmacao_comprador, negociacao, aguardando_produto_vendedor, em_verificacao, aguardando_analise_comprador, aguardando_pagamento, pagamento_em_confirmacao, pago, pronto_para_entrega, entregue, concluido, em_reclamacao, cancelado, reembolsado.

Guardar histórico de estado, autor, data e observações.

Exemplo: venda de 50.000 Kz → 5.000 Kz de comissão (10%) → 45.000 Kz para vendedor, antes de encargos definidos. Não assumir retenção/custódia automática de fundos sem fornecedor e enquadramento técnico/legal apropriado. Inicialmente pode existir registo manual auditável.

Proteção:
- Não enviar credenciais em mensagens públicas.
- Não guardar passwords em texto simples.
- Usar links temporários/ficheiros privados quando possível.
- Registar receção, verificação e entrega.
- Canal de reclamação.
- Agente não altera unilateralmente preço/condições.
- Não permitir revenda de licenças/acessos sem direito legítimo de transferência.

## 15. Mensagens e notificações

Mensagens com lista, pesquisa, não lidas, conversa individual, texto, anexos validados e contexto de anúncio/pedido. Separar negociação de serviço e transação de produto.

Notificações: mensagens, propostas, agente atribuído, estados da transação, verificação, pagamento, entrega, denúncias e avisos administrativos. Centro lido/não lido e preferências. Push pode ficar para fase posterior.

## 16. Denúncias e moderação

Permitir denunciar:
- Vendedor/utilizador.
- Agente.
- Produto/serviço/publicação.

Formulário: motivo, descrição e evidências opcionais.

Motivos: fraude, produto diferente do anunciado, serviço incumprido, abuso, conteúdo proibido, falsificação/direitos, má conduta de agente ou outro.

Estados: nova, em análise, a aguardar informação, resolvida, rejeitada.

Ações: sem infração, advertência, remover/suspender publicação, restringir vendas, suspender conta, remover acesso de agente ou encerrar conta em caso grave. Registar decisão, motivo, administrador, data e recurso. Não apagar auditoria.

## 17. Avaliações

Avaliar vendedores e agentes apenas após interação elegível:
- Vendedor: qualidade, comunicação, cumprimento e profissionalismo.
- Agente: atendimento, transparência, rapidez e segurança.

Comentário opcional. Denúncia independente da avaliação. Prevenir duplicados e avaliações de transações inexistentes.

## 18. Painel administrativo

Desktop-first e responsivo. Dashboard com utilizadores, vendedores, agentes ativos, publicações, pedidos, transações, denúncias, destaques e valores reais.

Secções: Dashboard, Utilizadores, Vendedores, Agentes, Categorias, Produtos, Serviços, Pedidos, Transações, Denúncias, Avaliações, Banners, Destaques, Notificações, Financeiro e Configurações.

Agentes: adicionar após aprovação, editar, ativar/suspender, disponibilidade, negociações, histórico, comissões, denúncias e avaliações.

Destaques: escolher publicação, categoria/local, duração, preço/estado de pagamento, etiqueta “Patrocinado”, ativar/desativar e métricas reais.

Banners: imagem, título, texto, destino, datas, estado e ordem.

Notificações administrativas: selecionar público, pré-visualizar, enviar e consultar histórico.

Todas as ações administrativas devem ser autorizadas no backend e auditadas.

## 19. Perfil e definições

Menu: Meu perfil, Meu portefólio, Minhas publicações, Meus pedidos, Favoritos, Mensagens, Notificações, Definições, Modo noturno, Ajuda/suporte e Terminar sessão.

## 20. Imagens e armazenamento

Limite máximo do ficheiro original: **3 MB**.
- Se exceder, rejeitar antes do upload e mostrar: “A imagem deve ter no máximo 3 MB. Escolha uma imagem mais leve.”
- Formatos aceites: JPEG/JPG, PNG e WebP.
- Validar o tipo real, não apenas extensão.
- Não aceitar SVG de utilizadores como imagem comum.
- Redimensionar e comprimir no cliente antes do upload.
- Preferir WebP quando compatível e preservar transparência quando necessária.
- Reduzir dimensões excessivas com qualidade visual.
- Pré-visualização, progresso, substituir/remover e erros claros.

Aplicar a avatares, produtos, serviços, portefólio e anexos visuais autorizados. A regra de 3 MB aplica-se ao original selecionado; o ficheiro otimizado deve ser menor sempre que possível. Configurar dimensões/qualidade e testar legibilidade.

Não comprimir automaticamente os logótipos oficiais se prejudicar transparência/qualidade.

Buckets Supabase sugeridos: `avatars`, `listing-images`, `portfolio`, `message-attachments`, `admin-assets`. Aplicar políticas. Evidências, documentos e dados privados não podem ficar públicos. Validar limites também no backend.

## 21. Supabase

Usar Supabase para PostgreSQL, Auth, Storage e Realtime quando adequado; Edge Functions para lógica privilegiada e integrações.

Entidades sugeridas:
profiles, user_roles/role_assignments, seller_profiles, agent_profiles, categories, subcategories, listings, listing_images, payment_methods, seller_payment_details, requests, proposals, conversations, conversation_members, messages, notifications, transactions, transaction_events, agent_assignments, product_verifications, deliveries, commissions, reports, report_evidence, reviews, banners, sponsored_listings, admin_audit_logs, support_settings.

Desenhar esquema normalizado com chaves, relações, índices, constraints, timestamps e regras de arquivo/eliminação.

RLS:
- Ativar em todas as tabelas expostas.
- Utilizador só edita dados próprios permitidos.
- Vendedor gere apenas as próprias publicações.
- Agente só acede a negociações atribuídas.
- Comprador/vendedor só acedem às conversas/transações em que participam.
- Dados de recebimento e anexos privados apenas para autorizados.
- Admin verificado no backend.
- Nunca confiar apenas em esconder botões no frontend.
- Nunca expor `service_role` ou segredos no cliente.
- Validar inputs no backend.
- Rate limiting/anti-spam quando adequado.
- Auditoria de ações administrativas e estados financeiros.

Auth: registo, confirmação de e-mail conforme configuração, login/logout, recuperação, sessão segura. Não mostrar Google/Apple como funcionais sem configurar os fornecedores.

## 22. Pagamentos

Métodos na interface: PayPay AO e Multicaixa Express. Não usar PayPal.

Confirmar documentação e requisitos oficiais dos métodos antes de implementar campos ou API. Não inventar endpoints. Não armazenar dados de cartão ou credenciais bancárias. Dados de recebimento são privados.

Sem API integrada, usar procedimento manual verificável e auditado. Não marcar pagamento como confirmado apenas porque alguém carregou num botão. Não prometer custódia automática sem fornecedor, contrato e integração apropriados.

## 23. Contactos

Usar apenas:
- palancao@gmail.com
- WhatsApp +244 955 614 045
- https://wa.me/244955614045

## 24. Qualidade e critérios de aceitação

Todos os botões executam ação. Formulários validam. Menus funcionam. Estados de loading, sucesso, erro e vazio existem. Sem Lorem ipsum na entrega. Dados de demonstração identificados.

Etapa A pronta quando:
1. Todas as páginas existem.
2. Navegação funciona.
3. Layout testado em mobile/tablet/desktop.
4. Sem scroll horizontal involuntário.
5. Formulários validados.
6. Produto e serviço têm fluxos diferentes.
7. “Eu quero” implementado.
8. WhatsApp abre o número correto.
9. Modo vendedor existe dentro da conta normal.
10. Área agente separada.
11. Administração protegida na integração.
12. PayPay AO e Multicaixa Express; sem PayPal.
13. Limite 3 MB e compressão implementados no cliente e preparados para backend.
14. Estados de erro/vazio/loading/sucesso.
15. Sem botões decorativos.
16. Sem métricas falsas.
17. Documentação do que é demo e do que depende de backend.
18. Build sem erros.
19. Handoff completo para Trae.

## 25. Entregáveis

### Claude — Etapa A
- Código-fonte.
- Todas as telas e componentes.
- Desktop/tablet/mobile.
- Fluxos navegáveis.
- Dados demo identificados.
- Adaptadores e tipos.
- `.env.example` sem segredos.
- README.
- `SUPABASE_HANDOFF.md`.
- Lista do que está real e simulado.
- Build testado.

### Trae — Etapa B
- Código integrado.
- Migrações SQL.
- Políticas RLS testadas.
- Buckets e políticas Storage.
- Auth funcional.
- Operações reais.
- Área agente.
- Administração segura.
- Denúncias, avaliações e auditoria.
- Estados de transação.
- Guia de configuração/deploy.
- Lista de integrações externas pendentes.

## 26. Instrução final

Antes de programar:
1. Ler este documento integralmente.
2. Inspecionar todos os assets em `assets_referencias/`.
3. Criar inventário e associar cada asset à tela correta.
4. Apresentar plano alinhado com o documento.
5. Não substituir a identidade visual.
6. Não omitir funcionalidades; documentar dependências.

Construir a PALANCÃO como produto profissional, simples, seguro, consistente e preparado para crescer.
