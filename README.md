# PALANCÃO — tu queres, nós temos.

Marketplace de produtos e serviços digitais para Angola. Esta versão é um frontend estático (HTML, CSS e JavaScript), sem build, publicado pelo GitHub Pages.

## Navegação e fluxos previstos

- **Eu quero / Catálogo:** explorar produtos e serviços, pesquisar e filtrar por categoria, tipo e preço.
- **Produtos digitais:** ver o anúncio e o perfil do vendedor, falar directamente ou pedir ajuda opcional de um agente verificado. A comissão do agente é 5% do valor da compra.
- **Serviços:** negociar directamente com o profissional; a intermediação de agente não se aplica.
- **Anunciar:** criar perfil profissional e publicar produto ou serviço.
- **Agentes:** candidatura revista pela administração; após aprovação, o agente recebe ID e credenciais temporárias, completa o perfil e indica áreas de actuação.
- **Administração:** rever publicações e denúncias, gerir agentes e escolher anúncios que aparecem em destaque. Os produtos da administração são apresentados como anúncios normais, sem uma etiqueta pública de administrador.

## Estado desta versão

O catálogo começa vazio e só deve mostrar anúncios reais aprovados. Não há autenticação, persistência, mensagens privadas, denúncias, avaliações nem acções de administração ligadas ao backend. As telas explicam quando uma acção não está activa. Os formulários de conta não guardam palavras-passe nem fingem iniciar sessão.

A navegação, categorias, pesquisa, filtros, tema, estados vazios, composição visual das páginas, validação e pré-visualização de imagens funcionam no frontend. A imagem original tem limite de 3 MB, é validada por tipo real e optimizada para WebP, até 1600 px.

## Agente e pagamentos

A ajuda do agente é opcional e aplica-se a compras de produtos digitais. No fluxo descrito pelo proprietário, comprador e vendedor transferem directamente para o agente atribuído; este aguarda a confirmação do comprador e depois paga ao vendedor, retendo 5%. Esta transferência não é processada nem registada pelo PALANCÃO. Antes de produção, devem ser revistos o enquadramento jurídico, os termos, a forma de verificação do agente e as instruções de segurança para transferências.

Para serviços, comprador e profissional combinam directamente o trabalho e o pagamento. Uma avaliação só deve poder ser publicada após o fluxo real de serviço estar integrado.

## Desenvolvimento

Abrir `index.html` ou executar `python3 -m http.server 8000`. A camada de dados futura deve ficar centralizada nos adaptadores de `js/app.js`. O contrato de integração e as regras de segurança estão em `SUPABASE_HANDOFF.md`.

Não guardar segredos no frontend. Nunca confiar num papel de administrador ou agente definido apenas no browser. Aplicar RLS às tabelas e validar os papéis no servidor.
