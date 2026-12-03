/* PALANCÃO — interface estática pré-Supabase. As acções de conta, publicação e compra só são activadas após integrar serviços reais. */
const WA = 'https://wa.me/244955614045';
const MAIL = 'palancao@gmail.com';
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const $ = (selector, root = document) => root.querySelector(selector);
const ls = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const saveLocal = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const icon = name => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.mais}</svg>`;
const money = value => value == null || value === '' ? 'Sob orçamento' : `${new Intl.NumberFormat('pt-AO').format(Number(value))} Kz`;
const currentUser = () => ls('pl_user', null);
const CATEGORIES = [
  'Desenvolvimento Web e Aplicações', 'Design e Criatividade', 'Marketing Digital',
  'Produtos Digitais e Software', 'Educação Online e Cursos', 'Consultoria e Serviços Digitais',
  'Gestão e Automação', 'Assistência Virtual e Suporte', 'Produtos Digitais para Criadores',
  'Outras Categorias'
];
const CATEGORY_ICONS = ['portfolio', 'pesquisa', 'mensagens', 'categorias', 'inicio', 'agente', 'mais', 'perfil', 'favoritos', 'notificacoes'];
const ITEMS = [];
const api = {
  listItems: async () => ITEMS,
  findAgent: async () => [],
  signOut: async () => localStorage.removeItem('pl_user')
};

function toast(message, kind = 'info') {
  const element = $('#toast');
  if (!element) return;
  element.textContent = message;
  element.dataset.kind = kind;
  element.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove('show'), 4600);
}

const field = (label, name, attributes = '', required = true, hint = '') => `
  <div class="field">
    <label ${required ? 'class="required"' : ''} for="${name}">${label}</label>
    <input id="${name}" name="${name}" ${required ? 'required' : ''} ${attributes}>
    ${hint ? `<small class="field-hint">${hint}</small>` : ''}
  </div>`;
const categorySelect = () => `
  <div class="field"><label class="required" for="category">Categoria</label>
    <select id="category" name="category" required>
      <option value="">Escolher categoria</option>
      ${CATEGORIES.map((category, index) => `<option value="${index}">${escapeHTML(category)}</option>`).join('')}
    </select>
  </div>`;
const area = (label, name, hint = '', required = true) => `
  <div class="field"><label ${required ? 'class="required"' : ''} for="${name}">${label}</label>
    <textarea id="${name}" name="${name}" rows="4" ${required ? 'required' : ''}></textarea>
    ${hint ? `<small class="field-hint">${hint}</small>` : ''}
  </div>`;
const emptyState = (title, copy, action = '') => `
  <section class="empty-state"><span class="empty-icon">${icon('portfolio')}</span>
    <h3>${title}</h3><p>${copy}</p>${action}</section>`;
const notice = (title, copy, kind = 'info') => `
  <div class="notice notice-${kind}" role="status"><span class="notice-mark">i</span>
    <div><strong>${title}</strong><p>${copy}</p></div></div>`;
const demoActionMessage = 'Ainda não está activo: esta demonstração não envia nem guarda os dados. A autenticação segura será ligada na etapa Supabase.';
const page = content => `<div class="wrap">${content}</div>`;
const requireAccount = content => currentUser()
  ? content
  : page(`<section class="access-card"><span class="eyebrow">A tua conta PALANCÃO</span><h1>Entra para continuar</h1>
      <p>Explorar o catálogo é livre. Para conversar dentro da plataforma, guardar favoritos ou publicar, será necessária uma conta.</p>
      ${notice('Acesso ainda em preparação', 'Não introduzas uma palavra-passe real nesta versão. As contas ainda não estão ligadas ao Supabase.')}
      <div class="button-row"><a class="btn btn-primary" href="#/entrar">Entrar</a><a class="btn btn-secondary" href="#/criar-conta">Criar conta</a></div></section>`);

function imageUpload() {
  return `<div class="field"><label class="required" for="image">Imagem principal</label>
    <label class="upload-box" for="image"><span class="upload-icon">${icon('portfolio')}</span>
      <strong>Escolher imagem</strong><span>JPEG, PNG ou WebP até 3 MB</span>
      <input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" hidden data-action="image">
      <span id="image-preview" class="upload-preview"></span></label>
    <small id="image-error" class="field-error" aria-live="polite"></small></div>`;
}

function categoryChip(category, index) {
  return `<a class="category-chip" href="#/catalogo?c=${index}"><span class="category-icon">${icon(CATEGORY_ICONS[index])}</span><span>${escapeHTML(category)}</span></a>`;
}

function listingCard(item) {
  const route = item.kind === 'service' || item.k === 'servico' ? 'servico' : 'produto';
  const image = item.image_url || item.image || item.photo || '';
  const title = item.title || item.t || 'Anúncio';
  const categoryIndex = Number(item.category_id ?? item.category ?? item.c);
  const category = CATEGORIES[categoryIndex] || item.category_name || 'Categoria';
  const seller = item.seller_name || item.seller?.name || 'Vendedor PALANCÃO';
  const rating = Number(item.rating || 0);
  const isFeatured = Boolean(item.featured || item.is_featured);
  return `<article class="listing-card">
    <a class="listing-image" href="#/${route}/${encodeURIComponent(item.id)}" aria-label="Ver ${escapeHTML(title)}">
      ${image ? `<img loading="lazy" src="${escapeHTML(image)}" alt="${escapeHTML(title)}">` : `<span class="image-placeholder">${icon(route === 'produto' ? 'portfolio' : 'agente')}</span>`}
      ${isFeatured ? '<span class="listing-badge">Em destaque</span>' : ''}
      ${currentUser() ? `<button class="favorite-button" type="button" data-action="favorite" data-id="${escapeHTML(item.id)}" aria-label="Guardar nos favoritos">${icon('favoritos')}</button>` : ''}
    </a>
    <div class="listing-content"><span class="listing-category">${escapeHTML(category)}</span>
      <a href="#/${route}/${encodeURIComponent(item.id)}" class="listing-title">${escapeHTML(title)}</a>
      <div class="listing-meta"><span>${escapeHTML(seller)}</span>${item.verified ? '<span class="verified-label">Verificado</span>' : ''}</div>
      <div class="listing-bottom"><strong>${money(item.price ?? item.p)}</strong>${rating > 0 ? `<span class="rating">★ ${rating.toFixed(1)}${item.rating_count ? ` (${Number(item.rating_count)})` : ''}</span>` : ''}</div>
    </div></article>`;
}

async function catalogPage(params = new URLSearchParams(), title = 'Explorar o catálogo') {
  const allItems = await api.listItems();
  const query = (params.get('q') || '').trim().toLocaleLowerCase('pt');
  const categoryFilter = params.get('c') || '';
  const kindFilter = params.get('k') || '';
  const maxPrice = Number(params.get('max') || 0);
  const order = params.get('o') || '';
  const activeFilterCount = [categoryFilter, kindFilter, maxPrice, order].filter(Boolean).length;
  let results = allItems.filter(item => {
    const itemTitle = String(item.title || item.t || '').toLocaleLowerCase('pt');
    const description = String(item.description || item.desc || '').toLocaleLowerCase('pt');
    const itemCategory = String(item.category_id ?? item.category ?? item.c ?? '');
    const itemKind = item.kind || (item.k === 'servico' ? 'service' : 'product');
    const itemPrice = Number(item.price ?? item.p);
    return (!query || itemTitle.includes(query) || description.includes(query))
      && (!categoryFilter || itemCategory === categoryFilter)
      && (!kindFilter || itemKind === kindFilter)
      && (!maxPrice || (Number.isFinite(itemPrice) && itemPrice <= maxPrice));
  });
  results.sort((a, b) => {
    const featured = Number(Boolean(b.featured || b.is_featured)) - Number(Boolean(a.featured || a.is_featured));
    if (featured) return featured;
    if (order === 'asc') return Number(a.price ?? a.p ?? Infinity) - Number(b.price ?? b.p ?? Infinity);
    if (order === 'desc') return Number(b.price ?? b.p ?? 0) - Number(a.price ?? a.p ?? 0);
    return 0;
  });
  return `<section class="page-heading catalog-heading"><span class="eyebrow">Produtos e serviços digitais</span><h1>${title}</h1>
    <p>Descobre ofertas publicadas pela comunidade. A pesquisa é aberta; para conversar, será necessária uma conta.</p></section>
    <form class="filter-panel filter-panel-compact" data-form="filter" role="search">
      <div class="filter-primary"><div class="field filter-search"><label for="q">O que procuras?</label><input id="q" name="q" value="${escapeHTML(query)}" placeholder="Ex.: logótipo, e-book, website"></div><button class="btn btn-primary filter-submit" type="submit">${icon('pesquisa')} Pesquisar</button></div>
      <details class="filter-options" ${activeFilterCount ? 'open' : ''}><summary>Filtros${activeFilterCount ? ` <span>${activeFilterCount} activos</span>` : ''}</summary><div class="filter-grid">
        <div class="field"><label for="c">Categoria</label><select id="c" name="c"><option value="">Todas</option>${CATEGORIES.map((name, index) => `<option value="${index}" ${categoryFilter === String(index) ? 'selected' : ''}>${escapeHTML(name)}</option>`).join('')}</select></div>
        <div class="field"><label for="k">Tipo</label><select id="k" name="k"><option value="">Tudo</option><option value="product" ${kindFilter === 'product' ? 'selected' : ''}>Produtos</option><option value="service" ${kindFilter === 'service' ? 'selected' : ''}>Serviços</option></select></div>
        <div class="field"><label for="max">Preço máximo</label><input id="max" name="max" type="number" min="0" inputmode="numeric" value="${maxPrice || ''}" placeholder="Kz"></div>
        <div class="field"><label for="o">Ordenar por</label><select id="o" name="o"><option value="">Recomendados</option><option value="asc" ${order === 'asc' ? 'selected' : ''}>Menor preço</option><option value="desc" ${order === 'desc' ? 'selected' : ''}>Maior preço</option></select></div>
        <button class="btn btn-secondary filter-submit" type="submit">Aplicar filtros</button>
      </div></details>
    </form>
    <div class="catalog-toolbar"><strong>${results.length} ${results.length === 1 ? 'anúncio' : 'anúncios'}</strong><a href="#/catalogo">Limpar filtros</a></div>
    ${results.length ? `<div class="listing-grid">${results.map(listingCard).join('')}</div>` : emptyState(
      query || categoryFilter || kindFilter || maxPrice ? 'Não encontrámos anúncios com esses filtros' : 'O catálogo está a ser preparado',
      query || categoryFilter || kindFilter || maxPrice ? 'Experimenta outras palavras ou remove algum filtro.' : 'Assim que houver produtos e serviços publicados, vais encontrá-los aqui. Podes voltar mais tarde ou explorar as categorias.',
      `<div class="button-row"><a class="btn btn-primary" href="#/categorias">Explorar categorias</a><a class="btn btn-secondary" href="#/publicar">Quero anunciar</a></div>`
    )}`;
}

function productDetails(item, kind) {
  const isProduct = kind === 'produto';
  const title = item.title || item.t || 'Anúncio';
  const image = item.image_url || item.image || item.photo || '';
  const categoryIndex = Number(item.category_id ?? item.category ?? item.c);
  const seller = item.seller_name || item.seller?.name || 'Vendedor PALANCÃO';
  const sellerLink = item.seller_id ? `#/perfil-vendedor/${encodeURIComponent(item.seller_id)}` : '#/profissionais';
  const directContact = item.whatsapp || item.seller_whatsapp;
  const whatsapp = directContact ? `https://wa.me/${String(directContact).replace(/\D/g, '')}` : '';
  const rating = Number(item.rating || 0);
  return `<a class="back-link" href="#/catalogo">← Voltar ao catálogo</a>
    <div class="product-detail"><div class="detail-media">${image ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(title)}">` : `<span class="image-placeholder">${icon(isProduct ? 'portfolio' : 'agente')}</span>`}</div>
      <div class="detail-copy"><span class="eyebrow">${isProduct ? 'Produto digital' : 'Serviço digital'} · ${escapeHTML(CATEGORIES[categoryIndex] || item.category_name || 'Categoria')}</span>
        <h1>${escapeHTML(title)}</h1><a class="seller-link" href="${sellerLink}"><span class="avatar">${escapeHTML(seller.slice(0, 1).toUpperCase())}</span><span><strong>${escapeHTML(seller)}</strong><small>${item.verified ? 'Vendedor verificado' : 'Perfil do vendedor'}</small></span>${item.verified ? '<span class="verified-label">Verificado</span>' : ''}</a>
        ${rating > 0 ? `<p class="rating detail-rating">★ ${rating.toFixed(1)} ${item.rating_count ? `· ${Number(item.rating_count)} avaliações` : ''}</p>` : '<p class="muted">Ainda sem avaliações.</p>'}
        <strong class="detail-price">${money(item.price ?? item.p)}</strong><p class="detail-description">${escapeHTML(item.description || item.desc || 'Contacta o vendedor para esclarecer detalhes e confirmar o que está incluído.')}</p>
        <div class="button-row detail-actions">${whatsapp ? `<a class="btn btn-primary" href="${whatsapp}" target="_blank" rel="noopener">${icon('mensagens')} Falar no WhatsApp</a>` : `<a class="btn btn-primary" href="#/mensagens">${icon('mensagens')} Conversar na plataforma</a>`}<button class="btn btn-secondary" data-action="share">Partilhar</button></div>
        ${isProduct ? `<section class="protection-card"><div class="protection-heading"><span class="protection-icon">${icon('agente')}</span><div><span class="eyebrow">Opcional para produtos</span><h2>Comprar com agente</h2></div></div>
          <p>Se não conheceres o vendedor, podes pedir a ajuda de um agente verificado. O agente recebe o pagamento, aguarda a tua confirmação de que recebeste o ficheiro e depois transfere o valor ao vendedor.</p>
          <ol class="protection-steps"><li><span>1</span>Comprador e vendedor confirmam produto e preço.</li><li><span>2</span>O comprador transfere para o agente atribuído.</li><li><span>3</span>O vendedor envia o ficheiro para verificação.</li><li><span>4</span>Após confirmação, o agente paga ao vendedor.</li></ol>
          <p class="fee-note"><strong>Comissão do agente: 5% do valor da compra.</strong> O pagamento é combinado directamente entre as pessoas; não é processado pelo PALANCÃO.</p>
          <button class="btn btn-secondary full-width" data-action="agent">${icon('agente')} Pedir apoio de um agente</button>
        </section>` : `<section class="service-note"><strong>Como funciona este serviço</strong><p>Combina directamente o âmbito, o prazo e o preço com o profissional. O pagamento não é retido pelo PALANCÃO. Depois de concluído, poderás avaliar a experiência quando essa função estiver activa.</p></section>`}
        <div class="detail-foot-actions"><button class="text-button" data-action="favorite" data-id="${escapeHTML(item.id)}">${icon('favoritos')} Guardar favorito</button><a class="text-button" href="#/denunciar/${encodeURIComponent(item.id)}">Denunciar anúncio</a></div>
      </div></div>`;
}

function authPage(kind) {
  const isSignup = kind === 'signup';
  const isRecover = kind === 'recover';
  const title = isSignup ? 'Cria a tua conta' : isRecover ? 'Recuperar acesso' : 'Bem-vindo de volta';
  const subtitle = isSignup ? 'Encontra produtos digitais, fala com vendedores e publica as tuas ofertas.' : isRecover ? 'Introduz o e-mail associado à conta.' : 'Entra para conversar, guardar favoritos ou gerir os teus anúncios.';
  return page(`<div class="auth-layout"><aside class="auth-aside"><a class="auth-logo" href="#/"><img src="assets/img/logo.png" alt="PALANCÃO"></a>
      <span class="eyebrow">O mercado digital angolano</span><h2>As tuas ideias<br><span class="accent-text">merecem chegar longe.</span></h2><p>Descobre produtos digitais e encontra profissionais para o teu próximo projecto.</p>
      <div class="auth-art"><img src="assets/img/hero.png" alt="Comunidade PALANCÃO"></div>
      <div class="auth-points"><span>${icon('categorias')} Descoberta simples</span><span>${icon('agente')} Agente opcional para produtos</span></div>
    </aside><section class="auth-card"><span class="eyebrow">Conta PALANCÃO</span><h1>${title}</h1><p class="auth-subtitle">${subtitle}</p>
      ${notice('Versão de demonstração', 'A autenticação ainda não está ligada. Não uses uma palavra-passe real: nada será enviado nem guardado.')}
      <form data-form="${isSignup ? 'signup' : isRecover ? 'recover' : 'login'}" novalidate>
        ${isSignup ? field('Nome completo', 'name', 'autocomplete=name') : ''}
        ${field('E-mail', 'email', 'type=email autocomplete=email')}
        ${isRecover ? '' : `<div class="field"><label class="required" for="password">Palavra-passe</label><div class="password-field"><input id="password" name="password" type="password" minlength="8" autocomplete="${isSignup ? 'new-password' : 'current-password'}" required placeholder="${isSignup ? 'Pelo menos 8 caracteres' : 'A tua palavra-passe'}"><button type="button" class="password-toggle" data-action="toggle-password" aria-label="Mostrar palavra-passe">Mostrar</button></div>${isSignup ? '<small class="field-hint">Usa pelo menos 8 caracteres.</small>' : ''}</div>`}
        ${isSignup ? '<label class="consent-row"><input type="checkbox" name="terms" required><span>Li e aceito os <a href="#/termos">termos e a política de privacidade</a>.</span></label>' : ''}
        <button class="btn btn-primary full-width" type="submit">${isSignup ? 'Criar conta' : isRecover ? 'Enviar instruções' : 'Entrar'}</button>
        <p class="form-feedback" data-feedback="${isSignup ? 'signup' : isRecover ? 'recover' : 'login'}" aria-live="polite"></p>
      </form>
      <div class="auth-links">${isRecover ? '<a href="#/entrar">Voltar ao início de sessão</a>' : isSignup ? '<span>Já tens conta?</span> <a href="#/entrar">Entrar</a>' : '<a href="#/recuperar">Esqueci-me da palavra-passe</a><span>·</span><a href="#/criar-conta">Criar conta</a>'}</div>
      <div class="agent-login-link"><span>És agente verificado?</span><a href="#/entrar-agente">Aceder à área de agente →</a></div>
    </section></div>`);
}

function agentLoginPage() {
  return page(`<section class="agent-login-card"><a class="back-link" href="#/entrar">← Voltar ao acesso de utilizador</a><span class="eyebrow">Área reservada</span><h1>Acesso de agente</h1><p class="auth-subtitle">Usa o ID e a palavra-passe inicial fornecidos pela administração PALANCÃO.</p>
    ${notice('Acesso ainda não ligado', 'A administração poderá criar credenciais após a integração Supabase. Não introduzas credenciais reais nesta demonstração.')}
    <form data-form="agent-login" novalidate>${field('ID do agente', 'agent-id', 'inputmode=numeric autocomplete=username')}${field('Palavra-passe', 'agent-password', 'type=password autocomplete=current-password')}<button class="btn btn-primary full-width" type="submit">Entrar na área de agente</button><p class="form-feedback" data-feedback="agent-login" aria-live="polite"></p></form>
    <p class="agent-help">Ainda não és agente? <a href="#/quero-ser-agente">Ver como se candidatar</a></p></section>`);
}

function homePage() {
  return `<div class="wrap home-wrap"><section class="hero-panel"><div class="hero-copy"><span class="eyebrow">O mercado digital angolano</span><h1>Tu queres,<br><span class="accent-text">nós temos.</span></h1>
      <p>Encontra produtos digitais e profissionais para dar vida às tuas ideias. Ou anuncia o que sabes fazer.</p>
      <form class="hero-search" data-form="search" role="search"><label class="visually-hidden" for="home-search">Pesquisar no catálogo</label><input id="home-search" name="q" placeholder="O que procuras hoje?" autocomplete="off"><button class="btn btn-primary" aria-label="Pesquisar">${icon('pesquisa')}</button></form>
      <div class="button-row hero-actions"><a class="btn btn-primary" href="#/catalogo">${icon('portfolio')} Explorar catálogo</a><a class="btn btn-secondary" href="#/publicar">+ Anunciar</a></div>
      <div class="hero-trust"><span>${icon('agente')} Agente opcional para produtos</span></div>
    </div><div class="hero-art"><img src="assets/img/hero.png" alt="Duas pessoas a descobrir e anunciar no PALANCÃO"></div>
  </section>
  <section class="section-block recent-section"><div class="section-heading"><div><span class="eyebrow">Novas oportunidades</span><h2>Recém-publicados</h2></div><a class="inline-link" href="#/catalogo">Ver catálogo <span>→</span></a></div>
    ${ITEMS.length ? `<div class="listing-grid">${ITEMS.slice(0, 6).map(listingCard).join('')}</div>` : `<div class="empty-state empty-state-compact"><p>As ofertas publicadas vão aparecer aqui.</p><a class="inline-link" href="#/catalogo">Explorar o catálogo <span>→</span></a></div>`}
  </section>
  <section class="section-block category-section"><div class="section-heading"><div><span class="eyebrow">Começa por aqui</span><h2>Explora por categoria</h2></div><a class="inline-link" href="#/categorias">Ver todas <span>→</span></a></div><div class="category-strip">${CATEGORIES.map(categoryChip).join('')}</div></section>
  <section class="section-block how-section"><div class="section-heading"><div><span class="eyebrow">Claro e simples</span><h2>Compra com mais confiança</h2></div></div><div class="how-grid">
    <article class="how-card"><span class="step-number">01</span><h3>Encontra uma oferta</h3><p>Pesquisa produtos digitais ou serviços e consulta os detalhes do vendedor.</p></article>
    <article class="how-card"><span class="step-number">02</span><h3>Fala directamente</h3><p>Combina o que está incluído, o prazo e o preço pela plataforma ou WhatsApp.</p></article>
    <article class="how-card how-card-highlight"><span class="step-number">03</span><h3>Escolhe apoio opcional</h3><p>Para produtos digitais, podes solicitar um agente verificado. A comissão do agente é 5%.</p></article>
  </div></section>
  <section class="seller-cta"><div><span class="eyebrow">És criador ou profissional?</span><h2>Mostra o que sabes fazer.</h2><p>Cria o teu espaço e apresenta os teus produtos e serviços digitais.</p></div><a class="btn btn-primary" href="#/publicar">Começar a anunciar <span>→</span></a></section></div>`;
}

function publishChoice() {
  return requireAccount(page(`<section class="page-heading"><span class="eyebrow">Vende no PALANCÃO</span><h1>O que queres anunciar?</h1><p>Publica um produto digital ou apresenta um serviço. A publicação será guardada quando a conta estiver activa.</p></section>
    ${notice('Publicação em preparação', 'Podes explorar o formulário, mas esta versão ainda não guarda anúncios. A ligação ao Supabase vem na próxima etapa.')}
    <div class="publish-choice-grid"><a class="choice-card" href="#/publicar-produto"><span class="choice-icon">${icon('portfolio')}</span><span class="eyebrow">Oferta digital</span><h2>Produto digital</h2><p>E-books, templates, cursos, software e outros ficheiros digitais.</p><span class="choice-link">Anunciar um produto →</span></a>
      <a class="choice-card" href="#/publicar-servico"><span class="choice-icon">${icon('agente')}</span><span class="eyebrow">O teu trabalho</span><h2>Serviço digital</h2><p>Design, desenvolvimento, marketing, consultoria e outras competências.</p><span class="choice-link">Anunciar um serviço →</span></a></div>`));
}

function publishForm(kind) {
  const isProduct = kind === 'produto';
  return requireAccount(page(`<a class="back-link" href="#/publicar">← Voltar à escolha</a><div class="page-heading"><span class="eyebrow">${isProduct ? 'Produto digital' : 'Serviço profissional'} · 1 de 1</span><h1>${isProduct ? 'Apresenta o teu produto' : 'Apresenta o teu serviço'}</h1><p>Uma descrição clara e uma boa imagem ajudam as pessoas a perceber o valor da tua oferta.</p></div>
    ${notice('Pré-visualização de publicação', 'O formulário ainda não grava anúncios. Não introduzas dados de pagamento nesta etapa.')}
    <form class="form-card" data-form="listing" novalidate>${imageUpload()}${field(isProduct ? 'Nome do produto' : 'Nome do serviço', 'title', 'maxlength=90 placeholder="Ex.: Guia de fotografia para iniciantes"')}${categorySelect()}${area('Descrição', 'description', 'Explica o que está incluído, para quem é e como será entregue.')}
      <div class="form-row">${field(isProduct ? 'Preço do produto (Kz)' : 'Preço fixo (Kz)', 'price', 'type=number min=1 inputmode=numeric placeholder="Ex.: 15000"', false, isProduct ? 'Combina o preço antes de iniciar a compra.' : 'Se o preço variar, deixa em branco e indica “sob orçamento”.')}</div>
      ${isProduct ? `<fieldset class="payment-fieldset"><legend>Informação de pagamento</legend><p>Os pagamentos são combinados directamente entre comprador e vendedor. A plataforma não os processa.</p><div class="check-row"><label><input type="checkbox" name="pay" value="paypay"> PayPay AO</label><label><input type="checkbox" name="pay" value="mcx"> Multicaixa Express</label></div>${notice('Privacidade', 'Não recolhemos nem guardamos dados de recebimento nesta versão.')}</fieldset>` : `${field('WhatsApp de contacto (opcional)', 'whatsapp', 'type=tel placeholder="+244 …" autocomplete=tel', false, 'Será apresentado no anúncio se optares por contacto directo.')}`}
      <div class="form-actions"><button class="btn btn-primary" type="submit">Pré-visualizar anúncio</button><a class="btn btn-secondary" href="#/publicar">Guardar para depois</a></div><p class="form-feedback" data-feedback="listing" aria-live="polite"></p></form>`));
}

function sellerPortfolio() {
  return requireAccount(page(`<section class="professional-header"><div class="avatar avatar-large">${escapeHTML((currentUser()?.name || currentUser()?.email || 'P').slice(0, 1).toUpperCase())}</div><div><span class="eyebrow">Espaço profissional</span><h1>O meu portefólio</h1><p>Gere os teus anúncios e apresenta o teu trabalho.</p></div><a class="btn btn-primary" href="#/publicar">+ Novo anúncio</a></section>
    <div class="portfolio-tabs"><a class="active" href="#/portfolio">Os meus anúncios</a><a href="#/perfil">Perfil público</a><a href="#/favoritos">Guardados</a></div>
    ${notice('Gestão de anúncios em preparação', 'Editar, pausar e remover anúncios ficará disponível quando os dados estiverem ligados ao Supabase.')}
    ${emptyState('Ainda não tens anúncios', 'Quando publicares uma oferta, poderás acompanhar aqui o seu estado e geri-la.', '<a class="btn btn-primary" href="#/publicar">Criar o primeiro anúncio</a>')}`));
}

function agentApplication() {
  return page(`<section class="agent-page-hero"><span class="eyebrow">Agentes PALANCÃO</span><h1>Ajuda a construir confiança nas compras.</h1><p>Os agentes entram apenas quando comprador e vendedor pedem apoio numa compra de produto digital.</p></section>
    <div class="agent-info-grid"><article class="how-card"><span class="step-number">01</span><h3>Candidata-te</h3><p>Envia o teu interesse à equipa PALANCÃO para análise.</p></article><article class="how-card"><span class="step-number">02</span><h3>Aguarda aprovação</h3><p>A administração verifica a candidatura antes de criar o acesso.</p></article><article class="how-card"><span class="step-number">03</span><h3>Recebe o teu acesso</h3><p>Se aprovado, recebes um ID de agente e uma palavra-passe temporária.</p></article><article class="how-card"><span class="step-number">04</span><h3>Completa o perfil</h3><p>Indica nome, fotografia e as áreas onde podes prestar apoio.</p></article></div>
    <section class="agent-commission"><div class="choice-icon">${icon('agente')}</div><div><h2>Como funciona a intermediação</h2><p>O agente recebe o pagamento combinado, aguarda a confirmação do comprador sobre o produto digital e, depois, transfere o valor ao vendedor. A comissão do agente é 5% do valor da compra. O PALANCÃO não processa pagamentos nesta versão.</p></div></section>
    <div class="button-row agent-actions"><a class="btn btn-primary" href="${WA}?text=${encodeURIComponent('Olá, quero candidatar-me para ser agente PALANCÃO. Podem explicar-me os próximos passos?')}" target="_blank" rel="noopener">Falar com a equipa no WhatsApp</a><a class="btn btn-secondary" href="#/entrar-agente">Já tenho ID de agente</a></div>`);
}

function agentArea() {
  if (!currentUser() || currentUser().role !== 'agent') return page(`<section class="access-card"><span class="eyebrow">Área reservada</span><h1>Acesso de agente</h1><p>Esta área destina-se a agentes aprovados pela administração.</p><div class="button-row"><a class="btn btn-primary" href="#/entrar-agente">Entrar com ID de agente</a><a class="btn btn-secondary" href="#/quero-ser-agente">Candidatar-me</a></div>${notice('Acesso protegido', 'A validação de ID e palavra-passe será feita pelo backend; esta demonstração não concede acesso.')}</section>`);
  return page(`<section class="professional-header"><div><span class="eyebrow">Agente verificado</span><h1>Olá, ${escapeHTML(currentUser().name || 'agente')}.</h1><p>Actualiza o teu perfil e acompanha os pedidos de assistência atribuídos.</p></div><a class="btn btn-secondary" href="#/agente-perfil">Completar perfil</a></section>
    <div class="agent-dashboard-grid"><article class="dashboard-card"><span class="eyebrow">Pedidos de assistência</span><strong>—</strong><p>Os pedidos atribuídos aparecerão aqui.</p><span class="status-chip">A ligar ao backend</span></article><article class="dashboard-card"><span class="eyebrow">Perfil público</span><h3>${escapeHTML(currentUser().name || 'Perfil por completar')}</h3><p>Nome, fotografia e áreas de actuação.</p><a class="inline-link" href="#/agente-perfil">Editar perfil →</a></article></div>
    ${emptyState('Ainda não tens pedidos atribuídos', 'Quando um comprador ou vendedor solicitar um agente, o pedido aparecerá nesta área.')}`);
}

function agentProfile() {
  return requireAccount(page(`<a class="back-link" href="#/agente">← Voltar à área de agente</a><section class="page-heading"><span class="eyebrow">Perfil do agente</span><h1>Completa a tua apresentação</h1><p>Indica aos utilizadores quem és e em que tipos de compra podes ajudar.</p></section>${notice('Perfil em preparação', 'O perfil e a fotografia serão guardados de forma segura após integrar o Supabase.')}
    <form class="form-card" data-form="agent-profile" novalidate>${field('Nome de apresentação', 'agent-name', 'autocomplete=name')}${area('Breve apresentação', 'agent-bio', 'Fala da tua experiência e da forma como ajudas a comunidade.')}
      <div class="field"><label for="agent-areas">Áreas de actuação</label><select id="agent-areas" name="agent-areas" multiple size="5">${CATEGORIES.map((name, index) => `<option value="${index}">${escapeHTML(name)}</option>`).join('')}</select><small class="field-hint">Escolhe as categorias de produtos em que podes prestar apoio.</small></div>
      ${imageUpload()}<button class="btn btn-primary" type="submit">Guardar perfil</button><p class="form-feedback" data-feedback="agent-profile" aria-live="polite"></p></form>`));
}

function adminPanel() {
  const admin = currentUser()?.role === 'admin';
  return page(`<section class="admin-heading"><div><span class="eyebrow">Gestão PALANCÃO</span><h1>Painel de administração</h1><p>Publicações, denúncias e acessos de agentes.</p></div><span class="status-chip">${admin ? 'Pré-visualização' : 'Acesso restrito'}</span></section>
    ${notice('Painel visual — sem dados nem permissões activas', admin ? 'As acções administrativas só serão ligadas após autenticação e permissões seguras no Supabase.' : 'O painel final exigirá uma conta de administrador validada no servidor. Não existem acções activas nesta versão.')}
    <nav class="admin-tabs" aria-label="Secções do painel"><button class="active" data-admin-tab="overview">Resumo</button><button data-admin-tab="listings">Publicações</button><button data-admin-tab="reports">Denúncias</button><button data-admin-tab="agents">Agentes</button></nav>
    <section class="admin-pane active" data-admin-pane="overview"><div class="admin-kpis"><article class="dashboard-card"><span>Publicações por analisar</span><strong>—</strong><small>Os dados surgem após ligar o backend.</small></article><article class="dashboard-card"><span>Denúncias abertas</span><strong>—</strong><small>Sem contagens simuladas.</small></article><article class="dashboard-card"><span>Agentes</span><strong>—</strong><small>Contas verificadas pela administração.</small></article></div><div class="admin-two"><section class="dashboard-card"><h2>Atalhos</h2><div class="admin-actions"><button class="btn btn-secondary" data-admin-tab="listings">Rever publicações</button><button class="btn btn-secondary" data-admin-tab="reports">Ver denúncias</button><button class="btn btn-secondary" data-admin-tab="agents">Adicionar agente</button></div></section><section class="dashboard-card"><h2>Segurança primeiro</h2><p>As permissões de administrador e as credenciais dos agentes têm de ser verificadas no servidor. Não guardar palavras-passe no browser.</p></section></div></section>
    <section class="admin-pane" data-admin-pane="listings" hidden><div class="section-heading"><h2>Publicações</h2><span class="status-chip">Sem dados ligados</span></div>${emptyState('Ainda sem publicações para rever', 'As publicações dos utilizadores serão listadas aqui quando o Supabase estiver ligado.')}</section>
    <section class="admin-pane" data-admin-pane="reports" hidden><div class="section-heading"><h2>Denúncias</h2><span class="status-chip">Sem dados ligados</span></div>${emptyState('Ainda sem denúncias', 'As denúncias submetidas pelos utilizadores serão organizadas nesta área.')}</section>
    <section class="admin-pane" data-admin-pane="agents" hidden><div class="section-heading"><h2>Agentes verificados</h2><span class="status-chip">Sem dados ligados</span></div><div class="admin-two"><form class="form-card" data-form="admin-agent" novalidate><h3>Criar acesso de agente</h3><p class="muted">A administração deverá criar o ID e uma palavra-passe temporária. O sistema não deve expor nem reutilizar palavras-passe.</p>${field('Nome para convite', 'invite-name')}${field('E-mail do agente', 'invite-email', 'type=email')}<button class="btn btn-primary" type="submit">Preparar convite</button><p class="form-feedback" data-feedback="admin-agent" aria-live="polite"></p></form>${emptyState('A lista de agentes aparecerá aqui', 'Após a aprovação, o agente completa o perfil com nome, fotografia e áreas de actuação.')}</div></section>`);
}

function vendorProfile(id) {
  const item = ITEMS.find(entry => String(entry.seller_id) === String(id));
  if (!item) return page(emptyState('Perfil ainda indisponível', 'Os perfis públicos serão apresentados quando houver anúncios reais no catálogo.', '<a class="btn btn-secondary" href="#/catalogo">Voltar ao catálogo</a>'));
  const sellerItems = ITEMS.filter(entry => String(entry.seller_id) === String(id));
  const sellerName = item.seller_name || item.seller?.name || 'Vendedor PALANCÃO';
  return page(`<a class="back-link" href="#/catalogo">← Voltar ao catálogo</a><section class="professional-header"><div class="avatar avatar-large">${escapeHTML(sellerName.slice(0, 1))}</div><div><span class="eyebrow">Perfil do vendedor</span><h1>${escapeHTML(sellerName)} ${item.verified ? '<span class="verified-label">Verificado</span>' : ''}</h1><p>${escapeHTML(item.seller_bio || 'Bem-vindo ao meu espaço PALANCÃO.')}</p></div></section><div class="section-heading"><h2>Ofertas deste vendedor</h2><span>${sellerItems.length} anúncios</span></div><div class="listing-grid">${sellerItems.map(listingCard).join('')}</div>`);
}

function categoriesPage() {
  return page(`<section class="page-heading"><span class="eyebrow">Descobrir</span><h1>Explora as categorias</h1><p>Escolhe uma área para ver produtos e serviços digitais.</p></section><div class="category-grid">${CATEGORIES.map(categoryChip).join('')}</div>`);
}

function simpleContactPage() {
  return page(`<section class="contact-card"><span class="eyebrow">Estamos aqui para ajudar</span><h1>Fala com a equipa PALANCÃO</h1><p>Para dúvidas gerais, candidaturas de agente ou apoio à comunidade, escolhe um canal de contacto.</p><div class="contact-options"><a class="contact-option" href="${WA}" target="_blank" rel="noopener">${icon('mensagens')}<span><strong>WhatsApp</strong><small>Enviar mensagem à equipa</small></span>→</a><a class="contact-option" href="mailto:${MAIL}">${icon('perfil')}<span><strong>E-mail</strong><small>${MAIL}</small></span>→</a></div></section>`);
}

const ROUTES = {
  '/': async () => homePage(),
  '/catalogo': async (_, params) => page(await catalogPage(params)),
  '/nos-temos': async (_, params) => page(await catalogPage(params)),
  '/eu-quero': async (_, params) => page(await catalogPage(params)),
  '/pedidos': async (_, params) => page(await catalogPage(params)),
  '/pesquisa': async (_, params) => page(await catalogPage(params, `Resultados da pesquisa${params.get('q') ? ` para “${escapeHTML(params.get('q'))}”` : ''}`)),
  '/servicos': async (_, params) => { params.set('k', 'service'); return page(await catalogPage(params, 'Serviços digitais')); },
  '/categorias': async () => categoriesPage(),
  '/produto': async id => { const item = ITEMS.find(entry => String(entry.id) === String(id)); return item ? page(productDetails(item, 'produto')) : page(emptyState('Anúncio não encontrado', 'Pode ter sido removido ou ainda não estar disponível.', '<a class="btn btn-secondary" href="#/catalogo">Voltar ao catálogo</a>')); },
  '/servico': async id => { const item = ITEMS.find(entry => String(entry.id) === String(id)); return item ? page(productDetails(item, 'servico')) : page(emptyState('Serviço não encontrado', 'Pode ter sido removido ou ainda não estar disponível.', '<a class="btn btn-secondary" href="#/servicos">Ver serviços</a>')); },
  '/vendedor': async (_, params) => params.has('id') ? vendorProfile(params.get('id')) : requireAccount(page(`<section class="page-heading"><span class="eyebrow">Vender no PALANCÃO</span><h1>Cria o teu perfil profissional</h1><p>Apresenta-te antes de publicar as tuas ofertas.</p></section>${notice('Perfil em preparação', 'O perfil não será guardado até a conta e a base de dados estarem ligadas.')}
    <form class="form-card" data-form="seller" novalidate>${field('Nome de apresentação', 'seller-name', 'autocomplete=name')}${area('Sobre ti', 'seller-bio', 'Conta aos clientes o que fazes e como trabalhas.')}
      <div class="field"><label for="seller-categories">Áreas de actuação</label><select id="seller-categories" name="seller-categories" multiple size="5">${CATEGORIES.map((name, index) => `<option value="${index}">${escapeHTML(name)}</option>`).join('')}</select><small class="field-hint">Podes seleccionar mais do que uma categoria.</small></div>
      <button class="btn btn-primary" type="submit">Pré-visualizar perfil</button><p class="form-feedback" data-feedback="seller" aria-live="polite"></p></form>`)),
  '/publicar': async () => publishChoice(),
  '/publicar-produto': async () => publishForm('produto'),
  '/publicar-servico': async () => publishForm('servico'),
  '/portfolio': async () => sellerPortfolio(),
  '/entrar': async () => authPage('login'),
  '/criar-conta': async () => authPage('signup'),
  '/recuperar': async () => authPage('recover'),
  '/entrar-agente': async () => agentLoginPage(),
  '/agente': async () => agentArea(),
  '/agente-perfil': async () => currentUser()?.role === 'agent' ? agentProfile() : page(`<section class="access-card"><h1>Área reservada a agentes</h1><p>Entra com o teu ID de agente para gerir o perfil.</p><a class="btn btn-primary" href="#/entrar-agente">Acesso de agente</a></section>`),
  '/quero-ser-agente': async () => agentApplication(),
  '/admin': async () => adminPanel(),
  '/perfil-vendedor': async id => vendorProfile(id),
  '/profissionais': async () => page(`<section class="page-heading"><span class="eyebrow">Talento local</span><h1>Conhece os profissionais</h1><p>Os perfis públicos serão listados aqui quando os vendedores criarem as suas contas.</p></section>${emptyState('Ainda não há perfis para mostrar', 'O catálogo de profissionais está a ser preparado.', '<a class="btn btn-secondary" href="#/publicar">Quero oferecer um serviço</a>')}`),
  '/mensagens': async () => requireAccount(page(`<section class="page-heading"><span class="eyebrow">Conversas</span><h1>As tuas mensagens</h1><p>As conversas ficarão associadas ao anúncio ou produto que as originou.</p></section>${notice('Mensagens em preparação', 'O chat privado será activado com o Supabase. Até lá, podes usar o WhatsApp apresentado no anúncio.')}${emptyState('Ainda não tens conversas', 'Quando iniciares uma conversa com um vendedor, ela aparecerá aqui.', '<a class="btn btn-secondary" href="#/catalogo">Explorar catálogo</a>')}`)),
  '/notificacoes': async () => requireAccount(page(`<section class="page-heading"><span class="eyebrow">Actualizações</span><h1>Notificações</h1></section>${emptyState('Estás em dia', 'As notificações de mensagens, anúncios e pedidos de agente aparecerão aqui depois da ligação ao backend.')}`)),
  '/favoritos': async () => requireAccount((() => {
    const ids = ls('pl_fav', []);
    const items = ITEMS.filter(item => ids.includes(String(item.id)));
    return page(`<section class="page-heading"><span class="eyebrow">Guardados</span><h1>Os teus favoritos</h1><p>Anúncios que guardaste para consultar mais tarde.</p></section>${items.length ? `<div class="listing-grid">${items.map(listingCard).join('')}</div>` : emptyState('Ainda não guardaste anúncios', 'Usa o ícone de favorito num anúncio para o encontrar facilmente mais tarde.', '<a class="btn btn-secondary" href="#/catalogo">Explorar catálogo</a>')}`);
  })()),
  '/perfil': async () => requireAccount(page(`<section class="page-heading"><span class="eyebrow">A tua conta</span><h1>Perfil</h1></section>${notice('Conta em preparação', 'Os dados do perfil serão carregados de forma segura depois de ligar a autenticação.')}
    <div class="profile-menu"><a href="#/portfolio">${icon('portfolio')}<span><strong>Portefólio</strong><small>Gere os teus anúncios</small></span>→</a><a href="#/publicar">${icon('mais')}<span><strong>Anunciar</strong><small>Publicar produto ou serviço</small></span>→</a><a href="#/favoritos">${icon('favoritos')}<span><strong>Favoritos</strong><small>Ofertas guardadas</small></span>→</a><a href="#/mensagens">${icon('mensagens')}<span><strong>Mensagens</strong><small>Conversas com vendedores</small></span>→</a><a href="#/contacto">${icon('agente')}<span><strong>Ajuda e suporte</strong><small>Contacta a equipa</small></span>→</a></div>`)),
  '/definicoes': async () => page(`<section class="form-card"><span class="eyebrow">Preferências</span><h1>Definições</h1><p>Escolhe o tema que preferes para navegar.</p><button class="btn btn-secondary full-width" data-action="theme">Alternar tema claro/escuro</button></section>`),
  '/contacto': async () => simpleContactPage(),
  '/denunciar': async id => requireAccount(page(`<a class="back-link" href="#/catalogo">← Voltar ao catálogo</a><section class="page-heading"><span class="eyebrow">Segurança da comunidade</span><h1>Denunciar anúncio</h1><p>Indica o que aconteceu. A equipa irá rever o caso quando a área de moderação estiver activa.</p></section>${notice('Denúncias em preparação', 'Não serão enviados nem guardados dados nesta versão.')}
    <form class="form-card" data-form="report" novalidate><input type="hidden" name="listing_id" value="${escapeHTML(id || '')}"><div class="field"><label class="required" for="reason">Motivo</label><select id="reason" name="reason" required><option value="">Escolher motivo</option>${['Fraude ou tentativa de burla', 'Produto diferente do anunciado', 'Serviço não cumprido', 'Abuso ou assédio', 'Conteúdo proibido', 'Violação de direitos', 'Má conduta de agente', 'Outro'].map(reason => `<option>${reason}</option>`).join('')}</select></div>${area('O que aconteceu?', 'details', 'Inclui apenas os detalhes necessários para analisar a denúncia.')}
      <button class="btn btn-primary" type="submit">Pré-visualizar denúncia</button><p class="form-feedback" data-feedback="report" aria-live="polite"></p></form>`)),
  '/termos': async () => page(`<section class="legal-card"><span class="eyebrow">PALANCÃO</span><h1>Termos e segurança</h1><div class="legal-callout">Versão de demonstração. Os termos finais e a política de privacidade devem ser revistos antes do lançamento.</div><h2>Produtos e serviços</h2><p>A plataforma destina-se a produtos e serviços digitais. O comprador deve confirmar com o vendedor o conteúdo, o preço, o prazo e a forma de entrega antes de avançar.</p><h2>Compra de produtos com agente</h2><p>A intermediação é opcional e aplica-se a produtos digitais. O comprador e o vendedor podem solicitar um agente verificado. O agente recebe o pagamento acordado, aguarda a confirmação de recepção e, depois, transfere o valor ao vendedor, retendo uma comissão de 5%. O PALANCÃO não processa nem guarda fundos nesta versão.</p><h2>Serviços</h2><p>Para serviços, comprador e profissional combinam directamente o âmbito, o prazo e o pagamento. A avaliação após a conclusão será disponibilizada quando o fluxo de serviços estiver activo.</p><h2>Segurança</h2><p>Não partilhes palavras-passe, códigos de verificação ou dados bancários em espaços públicos. Confirma a identidade do agente atribuído antes de qualquer transferência.</p></section>`),
  '404': async () => page(emptyState('Página não encontrada', 'A ligação pode estar desactualizada.', '<a class="btn btn-primary" href="#/">Voltar ao início</a>'))
};

function renderShell() {
  $('#shell').innerHTML = `<header class="site-header"><a class="brand" href="#/" aria-label="PALANCÃO — início"><img src="assets/img/logo.png" alt="PALANCÃO"></a>
    <nav class="desktop-nav" aria-label="Navegação principal"><a href="#/catalogo" data-nav="catalogo">Catálogo</a><a href="#/servicos" data-nav="servicos">Serviços</a><a href="#/profissionais" data-nav="profissionais">Profissionais</a><a href="#/quero-ser-agente" data-nav="quero-ser-agente">Agentes</a></nav>
    <div class="header-actions"><a class="header-login" href="#/${currentUser() ? 'perfil' : 'entrar'}">${currentUser() ? 'A minha conta' : 'Entrar'}</a><a class="btn btn-primary header-sell" href="#/publicar">Anunciar oferta</a></div>
  </header><nav id="mobile-tabs" aria-label="Navegação móvel"><a href="#/" data-nav="">${icon('inicio')}<span>Início</span></a><a href="#/catalogo" data-nav="catalogo">${icon('pesquisa')}<span>Explorar</span></a><a href="#/servicos" data-nav="servicos">${icon('agente')}<span>Serviços</span></a><a href="#/portfolio" data-nav="portfolio">${icon('portfolio')}<span>Portefólio</span></a><button type="button" data-action="more">${icon('mais')}<span>Mais</span></button></nav>`;
  $('#app').insertAdjacentHTML('afterend', `<footer class="site-footer"><div class="footer-brand"><img src="assets/img/logo.png" alt="PALANCÃO"><p>Um mercado para produtos e serviços digitais em Angola.</p></div><div class="footer-links"><a href="#/catalogo">Catálogo</a><a href="#/quero-ser-agente">Agentes</a><a href="#/contacto">Ajuda</a><a href="#/termos">Termos e segurança</a><a href="${WA}" target="_blank" rel="noopener">WhatsApp</a></div><small>© PALANCÃO · A confiança começa com informação clara.</small></footer>`);
}

async function route() {
  const raw = location.hash.slice(1) || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  const routeKey = `/${parts[0] || ''}`;
  const handler = ROUTES[routeKey] || ROUTES['404'];
  const params = new URLSearchParams(queryPart);
  $('#app').innerHTML = '<div class="wrap"><div class="loading-line" aria-label="A carregar"></div></div>';
  try {
    $('#app').innerHTML = await handler(parts[1], params);
  } catch (error) {
    console.error(error);
    $('#app').innerHTML = page(emptyState('Não foi possível carregar esta página', 'Tenta novamente. Se o problema continuar, contacta o suporte.'));
  }
  document.querySelectorAll('[data-nav]').forEach(link => {
    const active = routeKey === '/nos-temos' || routeKey === '/eu-quero' || routeKey === '/pesquisa' ? 'catalogo' : parts[0] || '';
    link.classList.toggle('active', link.dataset.nav === active);
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

async function optimiseImage(file) {
  if (file.size > MAX_IMAGE_BYTES) throw new Error('A imagem deve ter no máximo 3 MB. Escolhe uma imagem mais leve.');
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value);
  const webp = bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
  if (!jpeg && !png && !webp) throw new Error('Formato inválido. Usa JPEG, PNG ou WebP.');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Não foi possível optimizar a imagem.')), 'image/webp', 0.82));
}

function showFormFeedback(form, message, kind = 'info') {
  const output = $(`[data-feedback="${form.dataset.form}"]`, form);
  if (output) {
    output.textContent = message;
    output.dataset.kind = kind;
  } else toast(message, kind);
}

function buildQuery(form) {
  const query = new URLSearchParams(new FormData(form));
  [...query.keys()].forEach(key => { if (!query.get(key)) query.delete(key); });
  return query.toString();
}

document.addEventListener('change', async event => {
  const input = event.target;
  if (input.matches('input[type="file"][data-action="image"]') && input.files?.[0]) {
    const preview = $('#image-preview');
    const error = $('#image-error');
    error.textContent = '';
    try {
      const compressed = await optimiseImage(input.files[0]);
      const url = URL.createObjectURL(compressed);
      preview.innerHTML = `<img src="${url}" alt="Pré-visualização da imagem"><span>${Math.round(input.files[0].size / 1024)} KB → ${Math.round(compressed.size / 1024)} KB optimizados</span>`;
      input.form.imageBlob = compressed;
    } catch (err) {
      input.value = '';
      preview.innerHTML = '';
      error.textContent = err.message;
    }
  }
});

document.addEventListener('submit', event => {
  const form = event.target;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  if (!form.checkValidity()) { form.reportValidity(); return; }
  if (kind === 'search') {
    const query = buildQuery(form);
    location.hash = `#/catalogo${query ? `?${query}` : ''}`;
    return;
  }
  if (kind === 'filter') {
    const query = buildQuery(form);
    location.hash = `#/catalogo${query ? `?${query}` : ''}`;
    return;
  }
  if (kind === 'login' || kind === 'signup' || kind === 'recover' || kind === 'agent-login') {
    const password = $('input[type="password"]', form);
    if (password) password.value = '';
    showFormFeedback(form, demoActionMessage);
    return;
  }
  if (kind === 'listing' && !form.imageBlob) {
    $('#image-error', form).textContent = 'Adiciona uma imagem para continuares a pré-visualização.';
    return;
  }
  if (kind === 'listing' && !form.querySelector('input[name="pay"]:checked') && form.querySelector('input[name="pay"]')) {
    showFormFeedback(form, 'Escolhe pelo menos um método de pagamento, se aplicável. Nenhum dado será guardado nesta demonstração.');
    return;
  }
  const messages = {
    seller: 'Pré-visualização não disponível enquanto o perfil não puder ser guardado. Os teus dados continuam no formulário.',
    listing: 'O anúncio está preenchido, mas ainda não pode ser publicado nem guardado. Os teus dados continuam no formulário.',
    'agent-profile': 'O perfil não foi enviado nem guardado. A área de agente será ligada após o backend.',
    'admin-agent': 'O convite não foi criado. A criação de credenciais será activada apenas com permissões seguras no backend.',
    report: 'A denúncia não foi enviada nem guardada nesta demonstração.'
  };
  showFormFeedback(form, messages[kind] || demoActionMessage);
});

document.addEventListener('click', async event => {
  const action = event.target.closest('[data-action]');
  const tab = event.target.closest('[data-admin-tab]');
  if (tab) {
    const name = tab.dataset.adminTab;
    document.querySelectorAll('[data-admin-tab]').forEach(button => button.classList.toggle('active', button.dataset.adminTab === name));
    document.querySelectorAll('[data-admin-pane]').forEach(pane => {
      const active = pane.dataset.adminPane === name;
      pane.hidden = !active;
      pane.classList.toggle('active', active);
    });
    return;
  }
  if (!action) return;
  const kind = action.dataset.action;
  if (kind === 'theme') {
    const light = document.documentElement.dataset.theme !== 'light';
    document.documentElement.dataset.theme = light ? 'light' : '';
    saveLocal('pl_theme', light);
  }
  if (kind === 'toggle-password') {
    const input = $('#password');
    const visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    action.textContent = visible ? 'Ocultar' : 'Mostrar';
    action.setAttribute('aria-label', visible ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe');
  }
  if (kind === 'favorite') {
    if (!currentUser()) { location.hash = '#/entrar'; return; }
    const favourites = ls('pl_fav', []);
    const id = action.dataset.id;
    saveLocal('pl_fav', favourites.includes(id) ? favourites.filter(value => value !== id) : [...favourites, id]);
    toast(favourites.includes(id) ? 'Removido dos favoritos.' : 'Adicionado aos favoritos.');
  }
  if (kind === 'share') {
    try {
      if (navigator.share) await navigator.share({ url: location.href });
      else { await navigator.clipboard.writeText(location.href); toast('Ligação copiada.'); }
    } catch { /* O utilizador cancelou a partilha. */ }
  }
  if (kind === 'agent') {
    const message = encodeURIComponent('Olá, encontrei um produto no PALANCÃO e gostaria de saber como solicitar o apoio de um agente verificado.');
    openSheet(`<span class="eyebrow">Compra de produto</span><h2>Pedir apoio de um agente</h2><p>O apoio é opcional. O agente recebe o pagamento combinado, aguarda a confirmação do comprador e depois transfere ao vendedor. A comissão é 5% do valor.</p><p class="fee-note">O PALANCÃO não processa nem guarda o pagamento. Confirma a identidade do agente atribuído antes de transferir qualquer valor.</p>${notice('Pedidos automáticos em preparação', 'Até existir atribuição de agente dentro da plataforma, fala com a equipa PALANCÃO para confirmar disponibilidade.')}
      <a class="btn btn-primary full-width" href="${WA}?text=${message}" target="_blank" rel="noopener">Consultar a equipa no WhatsApp</a>`);
  }
  if (kind === 'more') openSheet(`<span class="eyebrow">Navegação</span><h2>Mais no PALANCÃO</h2><div class="sheet-links"><a href="#/categorias">${icon('categorias')}Categorias</a><a href="#/profissionais">${icon('portfolio')}Profissionais</a><a href="#/favoritos">${icon('favoritos')}Favoritos</a><a href="#/mensagens">${icon('mensagens')}Mensagens</a><a href="#/quero-ser-agente">${icon('agente')}Quero ser agente</a><a href="#/contacto">${icon('mais')}Ajuda e suporte</a><a href="#/entrar">${icon('perfil')}Entrar / criar conta</a></div>`);
  if (kind === 'close-sheet') $('.sheet-backdrop')?.remove();
});

function openSheet(content) {
  $('.sheet-backdrop')?.remove();
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.innerHTML = `<section class="bottom-sheet" role="dialog" aria-modal="true" aria-label="Informação"><button class="sheet-close" data-action="close-sheet" aria-label="Fechar">×</button>${content}<button class="btn btn-secondary full-width" data-action="close-sheet">Fechar</button></section>`;
  backdrop.addEventListener('click', event => { if (event.target === backdrop) backdrop.remove(); });
  document.body.append(backdrop);
}

document.documentElement.dataset.theme = ls('pl_theme', false) ? 'light' : '';
renderShell();
window.addEventListener('hashchange', () => { $('.sheet-backdrop')?.remove(); route(); });
route();
