# PALANCÃO — tu queres, nós temos.
Plataforma de **produtos e serviços digitais** para Angola. Esta é a **Etapa A (frontend)**: site estático (HTML + CSS + JS), sem build, pronto para GitHub Pages.

## Executar
Abrir `index.html` ou, melhor: `python3 -m http.server 8000` e visitar `http://localhost:8000`.
**Publicar:** GitHub → Settings → Pages → Branch `main` / pasta raiz.

## Estrutura
`index.html` · `css/style.css` · `js/app.js` (rotas por `#/...`, páginas, formulários, adaptadores `api`) · `js/icons.js` (ícones SVG locais da interface) · `assets/` (marca, mascotes, pagamentos) · `docs/` (prompt mestre, referências visuais, prompt da Etapa B) · `SUPABASE_HANDOFF.md`.

## Real vs. simulado
**Funciona de verdade:** navegação e responsividade (mobile com barra inferior + “Mais”, desktop com cabeçalho), pesquisa e filtros (categoria, tipo, preço, ordenação) sobre dados demo, favoritos e modo noturno (localStorage), validação de formulários, upload de imagem com **limite de 3 MB**, verificação do tipo real (JPEG/PNG/WebP), redimensionamento e compressão para WebP no cliente, WhatsApp/e-mail oficiais, mensagem “sem agentes disponíveis” com “Tentar novamente”.
**Simulado (marcado DEMO):** catálogo, sessão (sem autenticação real), publicação, pedidos “Eu quero”, denúncias. Nada é guardado nem pago; sem métricas, avaliações ou verificações inventadas.
**Depende do backend (Etapa B):** Auth, base de dados, RLS, Storage, mensagens, notificações, pedidos de assistência a agentes, denúncias, avaliações, painel admin e área do agente. O PALANCÃO não tem checkout, carteira, pagamentos, transações, comprovativos, entregas ou comissões dentro do sistema.
**Ainda por construir nesta etapa:** editar/pausar publicação, detalhe de negociação, formulário de proposta, páginas internas completas do agente e do admin, galeria multi-imagem.

## Regras respeitadas
Só PayPay AO e Multicaixa Express (nunca PayPal) · sem chaves no código · imagens >3 MB rejeitadas · vendedor = modo ativado na conta normal · agente só via WhatsApp + registo por admin.
Nota: as referências visuais mostram PayPal e estatísticas (+12K…); seguiu-se o prompt mestre (sem PayPal, sem números inventados).

## Regras de negócio (atualizadas)
O site não recebe nem regista dinheiro. Produtos: conversa e agente opcional (paga ao agente, que retém até confirmação e envia ao vendedor com 5%). Serviços: contacto direto, WhatsApp opcional. Navegar é livre; login só para conversar, solicitar agente, publicar, favoritar e denunciar.
