/* PALANCÃO — frontend estático com serviços Supabase publicados em js/supabase-client.js. */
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
const currentUser = () => window.PALANCAO_DB?.currentUser?.() || null;
const CATEGORIES = [
  'Desenvolvimento Web e Aplicações', 'Design e Criatividade', 'Marketing Digital',
  'Produtos Digitais e Software', 'Educação Online e Cursos', 'Consultoria e Serviços Digitais',
  'Gestão e Automação', 'Assistência Virtual e Suporte', 'Produtos Digitais para Criadores',
  'Outras Categorias'
];
const CATEGORY_ICONS = ['portfolio', 'pesquisa', 'mensagens', 'categorias', 'inicio', 'agente', 'mais', 'perfil', 'favoritos', 'notificacoes'];
let ITEMS = [];
const api = {
  listItems: async () => {
    if (!window.PALANCAO_DB?.listItems) return ITEMS;
    ITEMS = await window.PALANCAO_DB.listItems();
    return ITEMS;
  },
  signOut: async () => window.PALANCAO_DB?.signOut?.()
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
const area = (label, name, hint = '', required = true, attributes = '') => `
  <div class="field"><label ${required ? 'class="required"' : ''} for="${name}">${label}</label>
    <textarea id="${name}" name="${name}" rows="4" ${required ? 'required' : ''} ${attributes}></textarea>
    ${hint ? `<small class="field-hint">${hint}</small>` : ''}
  </div>`;
const emptyState = (title, copy, action = '') => `
  <section class="empty-state"><span class="empty-icon">${icon('portfolio')}</span>
    <h3>${title}</h3><p>${copy}</p>${action}</section>`;
const notice = (title, copy, kind = 'info') => `
  <div class="notice notice-${kind}" role="status"><span class="notice-mark">i</span>
    <div><strong>${title}</strong><p>${copy}</p></div></div>`;
const demoActionMessage = 'Esta acção requer uma sessão válida. Entra na tua conta e tenta novamente.';
const page = content => `<div class="wrap">${content}</div>`;
const requireAccount = content => currentUser()
  ? content
  : page(`<section class="access-card"><span class="eyebrow">A tua conta PALANCÃO</span><h1>Entra para continuar</h1>
      <p>Explorar o catálogo é livre. Para conversar dentro da plataforma, guardar favoritos ou publicar, será necessária uma conta.</p>
      ${notice('Conta necessária', 'A autenticação é protegida pelo Supabase. Os dados não são guardados no armazenamento local do navegador.')}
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
        <div class="button-row detail-actions">${whatsapp ? `<a class="btn btn-primary" href="${whatsapp}" target="_blank" rel="noopener">${icon('mensagens')} Falar no WhatsApp</a>` : `<a class="btn btn-primary" href="#/mensagens?listing=${encodeURIComponent(item.id)}">${icon('mensagens')} Conversar na plataforma</a>`}<button class="btn btn-secondary" data-action="share">Partilhar</button></div>
        ${isProduct ? `<section class="protection-card"><div class="protection-heading"><span class="protection-icon">${icon('agente')}</span><div><span class="eyebrow">Opcional para produtos</span><h2>Comprar com agente</h2></div></div>
          <p>Se quiseres, podes pedir apoio de um agente verificado para uma compra de produto digital. O pedido e a atribuição podem ser acompanhados no PALANCÃO; quaisquer condições, transferências ou comissões são combinadas directamente fora do site.</p>
          <p class="fee-note">O PALANCÃO não processa, regista nem guarda pagamentos, transferências, comprovativos ou comissões.</p>
          <button class="btn btn-secondary full-width" data-action="agent" data-id="${escapeHTML(item.id)}">${icon('agente')} Pedir apoio de um agente</button>
        </section>` : `<section class="service-note"><strong>Como funciona este serviço</strong><p>Combina directamente o âmbito, o prazo, o preço e o pagamento com o profissional. O PALANCÃO não processa nem regista pagamentos. Depois de concluído, poderás avaliar a experiência quando essa função estiver activa.</p></section>`}
        <div class="detail-foot-actions"><button class="text-button" data-action="favorite" data-id="${escapeHTML(item.id)}">${icon('favoritos')} Guardar favorito</button><a class="text-button" href="#/denunciar/${encodeURIComponent(item.id)}">Denunciar anúncio</a></div>
      </div></div>`;
}

function authPage(kind) {
  const isSignup = kind === 'signup';
  const isRecover = kind === 'recover';
  const isResend = kind === 'resend';
  const title = isSignup ? 'Cria a tua conta' : isRecover ? 'Recuperar acesso' : isResend ? 'Reenviar confirmação' : 'Bem-vindo de volta';
  const subtitle = isSignup ? 'Encontra produtos digitais, fala com vendedores e publica as tuas ofertas.' : isRecover ? 'Introduz o e-mail associado à conta.' : isResend ? 'Introduz o e-mail usado no registo para receber uma nova mensagem de confirmação.' : 'Entra para conversar, guardar favoritos ou gerir os teus anúncios.';
  return page(`<div class="auth-layout"><aside class="auth-aside"><a class="auth-logo" href="#/"><img src="assets/img/logo.png" alt="PALANCÃO"></a>
      <span class="eyebrow">O mercado digital angolano</span><h2>As tuas ideias<br><span class="accent-text">merecem chegar longe.</span></h2><p>Descobre produtos digitais e encontra profissionais para o teu próximo projecto.</p>
      <div class="auth-art auth-art-mark" aria-hidden="true"><span>${icon('categorias')}</span><span>${icon('portfolio')}</span><span>${icon('mensagens')}</span></div>
      <div class="auth-points"><span>${icon('categorias')} Descoberta simples</span><span>${icon('agente')} Agente opcional para produtos</span></div>
    </aside><section class="auth-card"><span class="eyebrow">Conta PALANCÃO</span><h1>${title}</h1><p class="auth-subtitle">${subtitle}</p>
      ${notice('Acesso seguro', 'As credenciais são enviadas directamente ao Supabase Auth; o PALANCÃO não guarda palavras-passe.')}
      <form data-form="${isSignup ? 'signup' : isRecover ? 'recover' : isResend ? 'resend-confirmation' : 'login'}" novalidate>
        ${isSignup ? field('Nome completo', 'name', 'autocomplete=name') : ''}
        ${field('E-mail', 'email', 'type=email autocomplete=email')}
        ${isRecover || isResend ? '' : `<div class="field"><label class="required" for="password">Palavra-passe</label><div class="password-field"><input id="password" name="password" type="password" minlength="8" autocomplete="${isSignup ? 'new-password' : 'current-password'}" required placeholder="${isSignup ? 'Pelo menos 8 caracteres' : 'A tua palavra-passe'}"><button type="button" class="password-toggle" data-action="toggle-password" aria-label="Mostrar palavra-passe">Mostrar</button></div>${isSignup ? '<small class="field-hint">Usa pelo menos 8 caracteres.</small>' : ''}</div>`}
        ${isSignup ? '<label class="consent-row"><input type="checkbox" name="terms" required><span>Li e aceito os <a href="#/termos">termos e a política de privacidade</a>.</span></label>' : ''}
        <button class="btn btn-primary full-width" type="submit">${isSignup ? 'Criar conta' : isRecover ? 'Enviar instruções' : isResend ? 'Reenviar confirmação' : 'Entrar'}</button>
        <p class="form-feedback" data-feedback="${isSignup ? 'signup' : isRecover ? 'recover' : isResend ? 'resend-confirmation' : 'login'}" aria-live="polite"></p>
      </form>
      <div class="auth-links">${isRecover || isResend ? '<a href="#/entrar">Voltar ao início de sessão</a>' : isSignup ? '<span>Já tens conta?</span> <a href="#/entrar">Entrar</a><span>·</span><a href="#/reenviar-confirmacao">Reenviar confirmação</a>' : '<a href="#/recuperar">Esqueci-me da palavra-passe</a><span>·</span><a href="#/reenviar-confirmacao">Reenviar confirmação</a><span>·</span><a href="#/criar-conta">Criar conta</a>'}</div>
      <div class="agent-login-link"><span>És agente verificado?</span><a href="#/entrar-agente">Aceder à área de agente →</a></div>
    </section></div>`);
}

function passwordResetPage() {
  return page(`<section class="auth-card"><span class="eyebrow">Conta PALANCÃO</span><h1>Escolhe uma nova palavra-passe</h1><p class="auth-subtitle">Usa pelo menos 8 caracteres.</p><form data-form="update-password" novalidate>${field('Nova palavra-passe', 'new-password', 'type=password minlength=8 autocomplete=new-password')}<button class="btn btn-primary full-width" type="submit">Guardar palavra-passe</button><p class="form-feedback" data-feedback="update-password" aria-live="polite"></p></form></section>`);
}

function agentLoginPage() {
  return page(`<section class="agent-login-card"><a class="back-link" href="#/entrar">← Voltar ao acesso de utilizador</a><span class="eyebrow">Área reservada</span><h1>Acesso de agente</h1><p class="auth-subtitle">Usa o e-mail e a palavra-passe da conta PALANCÃO aprovada.</p>
    ${notice('Acesso de agente aprovado', 'Os agentes entram com o e-mail da conta PALANCÃO aprovada pela administração.')}
    <form data-form="agent-login" novalidate>${field('E-mail', 'agent-email', 'type=email autocomplete=email')}${field('Palavra-passe', 'agent-password', 'type=password autocomplete=current-password')}<button class="btn btn-primary full-width" type="submit">Entrar na área de agente</button><p class="form-feedback" data-feedback="agent-login" aria-live="polite"></p></form>
    <p class="agent-help">Ainda não és agente? <a href="#/quero-ser-agente">Ver como se candidatar</a></p></section>`);
}

function homePage() {
  const hasItems = ITEMS.length > 0;
  const categoryCards = CATEGORIES.slice(0, 8).map(categoryChip).join('');
  return `<div class="wrap home-wrap"><section class="hero-panel home-hero"><div class="hero-copy"><span class="eyebrow">Marketplace digital angolano</span><h1>Tu queres,<br><span class="accent-text">nós temos.</span></h1>
      <p>Encontra produtos digitais e profissionais para dar vida às tuas ideias. Ou anuncia o que sabes fazer.</p>
      <form class="hero-search" data-form="search" role="search"><label class="visually-hidden" for="home-search">Pesquisar no catálogo</label><input id="home-search" name="q" placeholder="O que procuras hoje?" autocomplete="off"><button class="btn btn-primary" aria-label="Pesquisar">${icon('pesquisa')}</button></form>
      <div class="button-row hero-actions"><a class="btn btn-primary" href="#/catalogo">${icon('portfolio')} Explorar catálogo</a><a class="btn btn-secondary" href="#/publicar">${icon('mais')} Anunciar oferta</a></div>
      <div class="hero-trust"><span>${icon('categorias')} Ofertas digitais e serviços</span><span>${icon('agente')} Contacto directo e seguro</span></div>
    </div><div class="hero-orbit" aria-hidden="true"><span class="orbit-icon orbit-icon-main">${icon('portfolio')}</span><span class="orbit-icon orbit-icon-a">${icon('pesquisa')}</span><span class="orbit-icon orbit-icon-b">${icon('mensagens')}</span><span class="orbit-icon orbit-icon-c">${icon('categorias')}</span></div>
  </section>
  <section class="section-block category-section"><div class="section-heading"><div><span class="eyebrow">Descobre mais depressa</span><h2>Explorar categorias</h2></div><a class="inline-link" href="#/categorias">Ver todas <span>→</span></a></div><div class="category-strip">${categoryCards}</div></section>
  <section class="section-block recent-section"><div class="section-heading"><div><span class="eyebrow">Ofertas da comunidade</span><h2>Destaques da plataforma</h2></div><a class="inline-link" href="#/catalogo">Ver todos <span>→</span></a></div>
    ${hasItems ? `<div class="listing-rail">${ITEMS.slice(0, 8).map(listingCard).join('')}</div>` : `<div class="empty-state empty-state-compact"><p>Ainda não existem anúncios publicados. As ofertas aprovadas vão aparecer aqui.</p><a class="inline-link" href="#/catalogo">Abrir catálogo <span>→</span></a></div>`}
  </section>
  <section class="section-block home-split"><article class="home-callout"><span class="eyebrow">Eu quero</span><h2>Não encontras o que procuras?</h2><p>Publica um pedido e deixa a comunidade encontrar a solução certa para ti.</p><a class="btn btn-primary" href="#/pedidos">Criar um pedido <span>→</span></a></article><article class="home-callout home-callout-secondary"><span class="eyebrow">Nós temos</span><h2>És criador ou profissional?</h2><p>Apresenta o teu trabalho e alcança pessoas que procuram exactamente o que ofereces.</p><a class="btn btn-secondary" href="#/publicar">Começar a anunciar <span>→</span></a></article></section>
  <section class="section-block how-section"><div class="section-heading"><div><span class="eyebrow">Simples e transparente</span><h2>Como funciona</h2></div></div><div class="how-grid"><article class="how-card"><span class="step-number">01</span><h3>Explora</h3><p>Pesquisa produtos digitais e serviços por categoria, tipo ou preço.</p></article><article class="how-card"><span class="step-number">02</span><h3>Fala directamente</h3><p>Consulta os detalhes e conversa com o vendedor pela plataforma ou WhatsApp.</p></article><article class="how-card how-card-highlight"><span class="step-number">03</span><h3>Publica a tua oferta</h3><p>Cria um anúncio e acompanha a revisão no teu portefólio.</p></article></div></section></div>`;
}

function publishChoice() {
  return requireAccount(page(`<section class="page-heading"><span class="eyebrow">Vende no PALANCÃO</span><h1>O que queres anunciar?</h1><p>Publica um produto digital ou apresenta um serviço. A publicação será guardada quando a conta estiver activa.</p></section>
    ${notice('Anúncios sujeitos a revisão', 'Depois do envio, o anúncio fica pendente e só aparece no catálogo após aprovação da administração.')}
    <div class="publish-choice-grid"><a class="choice-card" href="#/publicar-produto"><span class="choice-icon">${icon('portfolio')}</span><span class="eyebrow">Oferta digital</span><h2>Produto digital</h2><p>E-books, templates, cursos, software e outros ficheiros digitais.</p><span class="choice-link">Anunciar um produto →</span></a>
      <a class="choice-card" href="#/publicar-servico"><span class="choice-icon">${icon('agente')}</span><span class="eyebrow">O teu trabalho</span><h2>Serviço digital</h2><p>Design, desenvolvimento, marketing, consultoria e outras competências.</p><span class="choice-link">Anunciar um serviço →</span></a></div>`));
}

function publishForm(kind) {
  const isProduct = kind === 'produto';
  return requireAccount(page(`<a class="back-link" href="#/publicar">← Voltar à escolha</a><div class="page-heading"><span class="eyebrow">${isProduct ? 'Produto digital' : 'Serviço profissional'} · 1 de 1</span><h1>${isProduct ? 'Apresenta o teu produto' : 'Apresenta o teu serviço'}</h1><p>Uma descrição clara e uma boa imagem ajudam as pessoas a perceber o valor da tua oferta.</p></div>
    ${notice('Anúncio para revisão', 'O anúncio será guardado como pendente. A plataforma não processa pagamentos nem guarda dados de recebimento.')}
    <form class="form-card" data-form="listing" novalidate><input type="hidden" name="kind" value="${isProduct ? 'product' : 'service'}">${imageUpload()}${field(isProduct ? 'Nome do produto' : 'Nome do serviço', 'title', 'maxlength=90 placeholder="Ex.: Guia de fotografia para iniciantes"')}${categorySelect()}${area('Descrição', 'description', 'Explica o que está incluído, para quem é e como será entregue.', true, 'minlength=10 maxlength=6000')}
      <div class="form-row">${field(isProduct ? 'Preço do produto (Kz)' : 'Preço fixo (Kz)', 'price', 'type=number min=1 inputmode=numeric placeholder="Ex.: 15000"', false, isProduct ? 'Combina o preço antes de iniciar a compra.' : 'Se o preço variar, deixa em branco e indica “sob orçamento”.')}</div>
      ${isProduct ? `<fieldset class="payment-fieldset"><legend>Informação de pagamento</legend><p>Os pagamentos são combinados directamente entre comprador e vendedor. A plataforma não os processa.</p><div class="check-row"><label><input type="checkbox" name="pay" value="paypay"> PayPay AO</label><label><input type="checkbox" name="pay" value="mcx"> Multicaixa Express</label></div>${notice('Privacidade', 'Não recolhemos nem guardamos dados de recebimento nesta versão.')}</fieldset>` : `${field('WhatsApp de contacto (opcional)', 'whatsapp', 'type=tel placeholder="+244 …" autocomplete=tel', false, 'Será apresentado no anúncio se optares por contacto directo.')}`}
      <div class="form-actions"><button class="btn btn-primary" type="submit">Enviar para revisão</button><a class="btn btn-secondary" href="#/publicar">Cancelar</a></div><p class="form-feedback" data-feedback="listing" aria-live="polite"></p></form>`));
}

async function sellerPortfolio() {
  const listings = await window.PALANCAO_DB?.listMine?.() || [];
  const listingMarkup = listings.length ? `<div class="listing-grid">${listings.map(item => `${listingCard(item)}<span class="status-chip">${item.status === 'published' ? 'Publicado' : item.status === 'rejected' ? 'Precisa de alterações' : item.status === 'paused' ? 'Pausado' : 'Pendente de revisão'}</span>`).join('')}</div>` : emptyState('Ainda não tens anúncios', 'Quando publicares uma oferta, poderás acompanhar aqui o seu estado e geri-la.', '<a class="btn btn-primary" href="#/publicar">Criar o primeiro anúncio</a>');
  return requireAccount(page(`<section class="professional-header"><div class="avatar avatar-large">${escapeHTML((currentUser()?.name || currentUser()?.email || 'P').slice(0, 1).toUpperCase())}</div><div><span class="eyebrow">Espaço profissional</span><h1>O meu portefólio</h1><p>Gere os teus anúncios e apresenta o teu trabalho.</p></div><a class="btn btn-primary" href="#/publicar">+ Novo anúncio</a></section>
    <div class="portfolio-tabs"><a class="active" href="#/portfolio">Os meus anúncios</a><a href="#/perfil">Perfil público</a><a href="#/favoritos">Guardados</a></div>
    ${listingMarkup}`));
}

function agentApplication() {
  return requireAccount(page(`<section class="agent-page-hero"><span class="eyebrow">Agentes PALANCÃO</span><h1>Ajuda a construir confiança nas compras.</h1><p>Os agentes entram apenas quando comprador e vendedor pedem apoio numa compra de produto digital.</p></section>
    <div class="agent-info-grid"><article class="how-card"><span class="step-number">01</span><h3>Candidata-te</h3><p>Envia o teu interesse através da conta PALANCÃO.</p></article><article class="how-card"><span class="step-number">02</span><h3>Aguarda aprovação</h3><p>A administração analisa a candidatura antes de atribuir o papel de agente.</p></article><article class="how-card"><span class="step-number">03</span><h3>Usa a tua conta</h3><p>Após aprovação, entra com o e-mail e palavra-passe da tua conta PALANCÃO.</p></article><article class="how-card"><span class="step-number">04</span><h3>Completa o perfil</h3><p>Indica nome, fotografia e as áreas onde podes prestar apoio.</p></article></div>
    <section class="agent-commission"><div class="choice-icon">${icon('agente')}</div><div><h2>Como funciona a intermediação</h2><p>O PALANCÃO gere apenas o pedido e a atribuição de um agente verificado. Qualquer transferência ou comissão acordada ocorre fora do site e não é registada nem processada pela plataforma.</p></div></section>
    <form class="form-card" data-form="agent-application" novalidate><h2>Candidatura</h2>${area('Experiência e motivação', 'experience', 'Descreve a tua experiência com produtos digitais e como ajudarias comprador e vendedor.')}<div class="field"><label for="agent-specialties">Áreas de actuação</label><select id="agent-specialties" name="specialties" multiple size="5">${CATEGORIES.map((name, index) => `<option value="${index}">${escapeHTML(name)}</option>`).join('')}</select></div><button class="btn btn-primary" type="submit">Enviar candidatura</button><p class="form-feedback" data-feedback="agent-application" aria-live="polite"></p></form>
    <div class="button-row agent-actions"><a class="btn btn-secondary" href="#/entrar-agente">Já sou agente aprovado</a></div>`));
}

async function agentArea() {
  if (!currentUser() || currentUser().role !== 'agent') return page(`<section class="access-card"><span class="eyebrow">Área reservada</span><h1>Acesso de agente</h1><p>Esta área destina-se a agentes aprovados pela administração.</p><div class="button-row"><a class="btn btn-primary" href="#/entrar-agente">Entrar com a tua conta</a><a class="btn btn-secondary" href="#/quero-ser-agente">Candidatar-me</a></div>${notice('Acesso protegido', 'O papel de agente é atribuído pela administração e validado no servidor.')}</section>`);
  const requests = await window.PALANCAO_DB.listAgentRequests();
  const assigned = requests.filter(row => row.assigned_agent_id === currentUser().id && row.status !== 'closed');
  const requestHtml = assigned.length ? assigned.map(row => `<article class="dashboard-card admin-record"><span class="status-chip">${escapeHTML(row.status === 'assigned' ? 'Atribuído' : row.status)}</span><h3>Pedido de apoio</h3><p>${escapeHTML(row.details || 'Sem detalhes adicionais.')}</p><small>Produto: ${escapeHTML(row.listing_id)}</small><a class="inline-link" href="#/produto/${encodeURIComponent(row.listing_id)}">Ver produto →</a><button class="btn btn-secondary" data-action="agent-close-request" data-id="${escapeHTML(row.id)}">Fechar pedido</button></article>`).join('') : emptyState('Ainda não tens pedidos atribuídos', 'Quando a administração atribuir um pedido de apoio, ele aparecerá aqui.');
  return page(`<section class="professional-header"><div><span class="eyebrow">Agente aprovado</span><h1>Olá, ${escapeHTML(currentUser().name || 'agente')}.</h1><p>Acompanha os pedidos de assistência que te foram atribuídos pela administração.</p></div><a class="btn btn-secondary" href="#/agente-perfil">Editar perfil</a></section><section class="agent-requests"><div class="section-heading"><h2>Pedidos atribuídos (${assigned.length})</h2><span class="status-chip">Sem dados financeiros</span></div><div class="admin-record-list">${requestHtml}</div></section>`);
}

function agentProfile() {
  return requireAccount(page(`<a class="back-link" href="#/agente">← Voltar à área de agente</a><section class="page-heading"><span class="eyebrow">Perfil do agente</span><h1>Completa a tua apresentação</h1><p>Indica aos utilizadores quem és e em que tipos de compra podes ajudar.</p></section>${notice('Perfil verificado pela administração', 'Podes editar a apresentação e as áreas de actuação. O estado de verificação só pode ser alterado pela administração.')}
    <form class="form-card" data-form="agent-profile" novalidate>${field('Nome de apresentação', 'agent-name', 'autocomplete=name')}${area('Breve apresentação', 'agent-bio', 'Fala da tua experiência e da forma como ajudas a comunidade.')}
      <div class="field"><label for="agent-areas">Áreas de actuação</label><select id="agent-areas" name="agent-areas" multiple size="5">${CATEGORIES.map((name, index) => `<option value="${index}">${escapeHTML(name)}</option>`).join('')}</select><small class="field-hint">Escolhe as categorias de produtos em que podes prestar apoio.</small></div>
      ${imageUpload()}<button class="btn btn-primary" type="submit">Guardar perfil</button><p class="form-feedback" data-feedback="agent-profile" aria-live="polite"></p></form>`));
}

async function adminPanel() {
  if (currentUser()?.role !== 'admin') return page(`<section class="access-card"><span class="eyebrow">Área restrita</span><h1>Painel de administração</h1><p>Esta área só está disponível para contas com o papel de administrador atribuído no servidor.</p><a class="btn btn-secondary" href="#/">Voltar ao início</a></section>`);
  const db = window.PALANCAO_DB;
  const [pending, reports, applications, agentRequests, availableAgents] = await Promise.all([db.adminListPendingListings(), db.adminListReports(), db.adminListApplications(), db.listAgentRequests(), db.listAvailableAgents()]);
  const listingsHtml = pending.length ? pending.map(item => `<article class="dashboard-card admin-record"><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description)}</p><small>${escapeHTML(item.kind)} · ${escapeHTML(item.seller_name || item.seller_id)} · ${money(item.price)}</small><div class="button-row"><button class="btn btn-primary" data-admin-action="publish-listing" data-id="${escapeHTML(item.id)}">Aprovar e publicar</button><button class="btn btn-secondary" data-admin-action="feature-listing" data-id="${escapeHTML(item.id)}">Aprovar e destacar</button></div></article>`).join('') : emptyState('Sem anúncios pendentes', 'Os anúncios enviados para revisão aparecerão aqui.');
  const reportsHtml = reports.filter(row => row.status === 'open' || row.status === 'reviewing').map(row => `<article class="dashboard-card admin-record"><h3>${escapeHTML(row.reason)}</h3><p>${escapeHTML(row.details)}</p><small>Anúncio: ${escapeHTML(row.listing_id)} · Denunciante: ${escapeHTML(row.reporter_id)}</small><div class="button-row"><button class="btn btn-primary" data-admin-action="resolve-report" data-id="${escapeHTML(row.id)}">Resolver</button><button class="btn btn-secondary" data-admin-action="dismiss-report" data-id="${escapeHTML(row.id)}">Arquivar</button></div></article>`).join('') || emptyState('Sem denúncias abertas', 'As novas denúncias serão apresentadas aqui.');
  const agentsHtml = applications.length ? applications.map(row => `<article class="dashboard-card admin-record"><h3>Candidatura pendente</h3><p>${escapeHTML(row.experience)}</p><small>Utilizador: ${escapeHTML(row.user_id)} · Áreas: ${escapeHTML((row.specialties || []).map(id => CATEGORIES[Number(id)] || id).join(', '))}</small><div class="button-row"><button class="btn btn-primary" data-admin-action="approve-agent" data-id="${escapeHTML(row.id)}">Aprovar e atribuir papel</button><button class="btn btn-secondary" data-admin-action="reject-agent" data-id="${escapeHTML(row.id)}">Rejeitar</button></div></article>`).join('') : emptyState('Sem candidaturas pendentes', 'As candidaturas de agente serão apresentadas aqui.');
  const options = availableAgents.map(agent => `<option value="${escapeHTML(agent.user_id)}">${escapeHTML(agent.profiles?.display_name || agent.user_id)}</option>`).join('');
  const requestsHtml = agentRequests.filter(row => row.status !== 'closed').map(row => `<article class="dashboard-card admin-record"><h3>Pedido de assistência</h3><p>${escapeHTML(row.details || 'Sem detalhes adicionais.')}</p><small>Produto ${escapeHTML(row.listing_id)} · Solicitante ${escapeHTML(row.requester_id)} · Estado ${escapeHTML(row.status)}</small><div class="field"><label for="assign-${escapeHTML(row.id)}">Agente verificado disponível</label><select id="assign-${escapeHTML(row.id)}" data-agent-select><option value="">Escolher agente</option>${options}</select></div><button class="btn btn-primary" data-admin-action="assign-agent" data-id="${escapeHTML(row.id)}">Atribuir</button>${row.assigned_agent_id ? `<button class="btn btn-secondary" data-admin-action="unassign-agent" data-id="${escapeHTML(row.id)}">Retirar atribuição</button>` : ''}</article>`).join('') || emptyState('Sem pedidos de agente abertos', 'Os novos pedidos de apoio a produtos aparecerão aqui.');
  return page(`<section class="admin-heading"><div><span class="eyebrow">Gestão PALANCÃO</span><h1>Painel de administração</h1><p>Moderação, denúncias e aprovação de agentes.</p></div><span class="status-chip">Sessão de administrador</span></section>${notice('Acções auditáveis e protegidas', 'As operações são verificadas por RLS e funções no servidor. A atribuição de administrador nunca pode ser feita pelo browser.')}
    <nav class="admin-tabs" aria-label="Secções do painel"><button class="active" data-admin-tab="listings">Publicações (${pending.length})</button><button data-admin-tab="reports">Denúncias (${reports.filter(row => row.status === 'open' || row.status === 'reviewing').length})</button><button data-admin-tab="agents">Candidaturas (${applications.length})</button><button data-admin-tab="requests">Pedidos de agente (${agentRequests.filter(row => row.status !== 'closed').length})</button></nav>
    <section class="admin-pane active" data-admin-pane="listings"><div class="admin-record-list">${listingsHtml}</div></section><section class="admin-pane" data-admin-pane="reports" hidden><div class="admin-record-list">${reportsHtml}</div></section><section class="admin-pane" data-admin-pane="agents" hidden><div class="admin-record-list">${agentsHtml}</div></section><section class="admin-pane" data-admin-pane="requests" hidden><div class="admin-record-list">${requestsHtml}</div></section>`);
}

async function vendorProfile(id) {
  await api.listItems();
  const sellerItems = ITEMS.filter(entry => String(entry.seller_id) === String(id));
  const profile = await window.PALANCAO_DB.getProfile(id);
  if (!profile) return page(emptyState('Perfil ainda indisponível', 'Este perfil não existe ou não tem anúncios publicados.', '<a class="btn btn-secondary" href="#/catalogo">Voltar ao catálogo</a>'));
  const sellerName = profile.display_name || sellerItems[0]?.seller_name || 'Vendedor PALANCÃO';
  return page(`<a class="back-link" href="#/catalogo">← Voltar ao catálogo</a><section class="professional-header"><div class="avatar avatar-large">${escapeHTML(sellerName.slice(0, 1))}</div><div><span class="eyebrow">Perfil do vendedor</span><h1>${escapeHTML(sellerName)} ${sellerItems.some(item => item.verified) ? '<span class="verified-label">Verificado</span>' : ''}</h1><p>${escapeHTML(profile.bio || 'Bem-vindo ao meu espaço PALANCÃO.')}</p></div></section><div class="section-heading"><h2>Ofertas deste vendedor</h2><span>${sellerItems.length} anúncios</span></div>${sellerItems.length ? `<div class="listing-grid">${sellerItems.map(listingCard).join('')}</div>` : emptyState('Sem ofertas publicadas', 'Este vendedor ainda não tem anúncios activos.')}`);
}

function categoriesPage() {
  return page(`<section class="page-heading"><span class="eyebrow">Descobrir</span><h1>Explora as categorias</h1><p>Escolhe uma área para ver produtos e serviços digitais.</p></section><div class="category-grid">${CATEGORIES.map(categoryChip).join('')}</div>`);
}

async function favoritesPage() {
  if (!currentUser()) return requireAccount('');
  const ids = await window.PALANCAO_DB.loadFavorites();
  await api.listItems();
  const items = ITEMS.filter(item => ids.includes(item.id));
  return page(`<section class="page-heading"><span class="eyebrow">Guardados</span><h1>Os teus favoritos</h1><p>Anúncios que guardaste para consultar mais tarde.</p></section>${items.length ? `<div class="listing-grid">${items.map(listingCard).join('')}</div>` : emptyState('Ainda não guardaste anúncios', 'Usa o ícone de favorito num anúncio para o encontrar facilmente mais tarde.', '<a class="btn btn-secondary" href="#/catalogo">Explorar catálogo</a>')}`);
}

async function notificationsPage() {
  if (!currentUser()) return requireAccount('');
  const rows = await window.PALANCAO_DB.listNotifications();
  return page(`<section class="page-heading"><span class="eyebrow">Actualizações</span><h1>Notificações</h1></section>${rows.length ? `<div class="notification-list">${rows.map(row => `<article class="notification-card ${row.read_at ? '' : 'unread'}"><div><strong>${escapeHTML(row.title)}</strong><p>${escapeHTML(row.body)}</p><small>${new Date(row.created_at).toLocaleString('pt-PT')}</small></div>${row.href ? `<a class="btn btn-secondary" href="${escapeHTML(row.href)}">Abrir</a>` : ''}${!row.read_at ? `<button class="text-button" data-action="notification-read" data-id="${escapeHTML(row.id)}">Marcar como lida</button>` : ''}</article>`).join('')}</div>` : emptyState('Estás em dia', 'As notificações de mensagens, anúncios e pedidos de agente aparecerão aqui quando forem geradas.')}`);
}

async function messagesPage(params = new URLSearchParams()) {
  if (!currentUser()) return requireAccount('');
  const listingId = params.get('listing');
  if (listingId) {
    const conversation = await window.PALANCAO_DB.getOrCreateConversation(listingId);
    location.hash = `#/mensagens?conversation=${encodeURIComponent(conversation.id)}`;
    return page('<div class="loading-line" aria-label="A abrir conversa"></div>');
  }
  const conversations = await window.PALANCAO_DB.listConversations();
  const selectedId = params.get('conversation');
  const selected = conversations.find(row => row.id === selectedId);
  const messages = selected ? await window.PALANCAO_DB.listMessages(selected.id) : [];
  const ownId = currentUser().id;
  return page(`<section class="page-heading"><span class="eyebrow">Conversas privadas</span><h1>As tuas mensagens</h1><p>As conversas são privadas e associadas a um anúncio. Não partilhes dados financeiros ou palavras-passe no chat.</p></section><div class="messaging-layout"><nav class="conversation-list" aria-label="As tuas conversas">${conversations.length ? conversations.map(row => `<a class="conversation-link ${row.id === selectedId ? 'active' : ''}" href="#/mensagens?conversation=${encodeURIComponent(row.id)}"><strong>${escapeHTML(row.listings?.title || 'Anúncio')}</strong><small>${escapeHTML(row.buyer_id === ownId ? 'Vendedor' : 'Comprador')} · ${escapeHTML(row.listings?.kind === 'service' ? 'Serviço' : 'Produto')}</small></a>`).join('') : emptyState('Ainda não tens conversas', 'Abre um anúncio publicado e escolhe “Conversar na plataforma”.', '<a class="btn btn-secondary" href="#/catalogo">Explorar catálogo</a>')}</nav><section class="conversation-thread">${selected ? `<header class="thread-heading"><strong>${escapeHTML(selected.listings?.title || 'Conversa')}</strong><span class="muted">Conversa privada</span></header><div class="message-list">${messages.map(row => `<article class="message-bubble ${row.sender_id === ownId ? 'own' : ''}"><p>${escapeHTML(row.body)}</p><small>${new Date(row.created_at).toLocaleString('pt-PT')}</small></article>`).join('') || '<p class="muted">Inicia a conversa com uma mensagem.</p>'}</div><form class="message-compose" data-form="message" data-conversation="${escapeHTML(selected.id)}"><label class="visually-hidden" for="message-body">A tua mensagem</label><textarea id="message-body" name="body" rows="2" maxlength="4000" required placeholder="Escreve uma mensagem…"></textarea><button class="btn btn-primary" type="submit">Enviar</button><p class="form-feedback" data-feedback="message" aria-live="polite"></p></form>` : emptyState('Escolhe uma conversa', 'As tuas conversas aparecem nesta lista.')}</section></div>`);
}

async function profilePage() {
  if (!currentUser()) return requireAccount('');
  const profile = await window.PALANCAO_DB.getProfile();
  const html = page(`<section class="page-heading"><span class="eyebrow">A tua conta</span><h1>Perfil</h1><p>Actualiza os dados públicos que aparecem no teu perfil de vendedor.</p></section><form class="form-card" data-form="profile" novalidate>${field('Nome de apresentação', 'display_name', 'maxlength=80 autocomplete=name', true)}${area('Sobre ti', 'bio', 'Opcional. Até 1600 caracteres.', false)}${field('WhatsApp público (opcional)', 'whatsapp_public', 'type=tel maxlength=40 autocomplete=tel', false, 'Este número ficará visível publicamente no perfil/anúncio.')}${imageUpload()}<button class="btn btn-primary" type="submit">Guardar perfil</button><p class="form-feedback" data-feedback="profile" aria-live="polite"></p><input type="hidden" name="profile-id" value="${escapeHTML(currentUser().id)}"></form><div class="profile-menu"><a href="#/portfolio">${icon('portfolio')}<span><strong>Portefólio</strong><small>Gere os teus anúncios</small></span>→</a><a href="#/publicar">${icon('mais')}<span><strong>Anunciar</strong><small>Publicar produto ou serviço</small></span>→</a><a href="#/favoritos">${icon('favoritos')}<span><strong>Favoritos</strong><small>Ofertas guardadas</small></span>→</a><a href="#/mensagens">${icon('mensagens')}<span><strong>Mensagens</strong><small>Conversas com vendedores</small></span>→</a><button class="btn btn-secondary" data-action="sign-out">Terminar sessão</button></div>`);
  return html.replace('id="display_name" name="display_name"', `id="display_name" name="display_name" value="${escapeHTML(profile.display_name || '')}"`)
    .replace('</textarea>', `${escapeHTML(profile.bio || '')}</textarea>`)
    .replace('id="whatsapp_public" name="whatsapp_public"', `id="whatsapp_public" name="whatsapp_public" value="${escapeHTML(profile.whatsapp_public || '')}"`);
}

function simpleContactPage() {
  return page(`<section class="contact-card"><span class="eyebrow">Estamos aqui para ajudar</span><h1>Fala com a equipa PALANCÃO</h1><p>Para dúvidas gerais, candidaturas de agente ou apoio à comunidade, escolhe um canal de contacto.</p><div class="contact-options"><a class="contact-option" href="${WA}" target="_blank" rel="noopener">${icon('mensagens')}<span><strong>WhatsApp</strong><small>Enviar mensagem à equipa</small></span>→</a><a class="contact-option" href="mailto:${MAIL}">${icon('perfil')}<span><strong>E-mail</strong><small>${MAIL}</small></span>→</a></div></section>`);
}

const ROUTES = {
  '/': async () => { await api.listItems(); return homePage(); },
  '/catalogo': async (_, params) => page(await catalogPage(params)),
  '/nos-temos': async (_, params) => page(await catalogPage(params)),
  '/eu-quero': async (_, params) => page(await catalogPage(params)),
  '/pedidos': async (_, params) => page(await catalogPage(params)),
  '/pesquisa': async (_, params) => page(await catalogPage(params, `Resultados da pesquisa${params.get('q') ? ` para “${escapeHTML(params.get('q'))}”` : ''}`)),
  '/servicos': async (_, params) => { params.set('k', 'service'); return page(await catalogPage(params, 'Serviços digitais')); },
  '/categorias': async () => categoriesPage(),
  '/produto': async id => { const item = await window.PALANCAO_DB.getItem(id); return item?.kind === 'product' ? page(productDetails(item, 'produto')) : page(emptyState('Anúncio não encontrado', 'Pode ter sido removido ou ainda não estar disponível.', '<a class="btn btn-secondary" href="#/catalogo">Voltar ao catálogo</a>')); },
  '/servico': async id => { const item = await window.PALANCAO_DB.getItem(id); return item?.kind === 'service' ? page(productDetails(item, 'servico')) : page(emptyState('Serviço não encontrado', 'Pode ter sido removido ou ainda não estar disponível.', '<a class="btn btn-secondary" href="#/servicos">Ver serviços</a>')); },
  '/vendedor': async (_, params) => params.has('id') ? vendorProfile(params.get('id')) : requireAccount(page(`<section class="page-heading"><span class="eyebrow">Vender no PALANCÃO</span><h1>Cria o teu perfil profissional</h1><p>Apresenta-te antes de publicar as tuas ofertas.</p></section>${notice('Perfil público', 'O nome e a apresentação serão guardados no teu perfil. Evita incluir dados financeiros ou informações sensíveis.')}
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
  '/reenviar-confirmacao': async () => authPage('resend'),
  '/definir-palavra-passe': async () => passwordResetPage(),
  '/entrar-agente': async () => agentLoginPage(),
  '/agente': async () => agentArea(),
  '/agente-perfil': async () => currentUser()?.role === 'agent' ? agentProfile() : page(`<section class="access-card"><h1>Área reservada a agentes</h1><p>Entra com o teu ID de agente para gerir o perfil.</p><a class="btn btn-primary" href="#/entrar-agente">Acesso de agente</a></section>`),
  '/quero-ser-agente': async () => agentApplication(),
  '/admin': async () => adminPanel(),
  '/perfil-vendedor': async id => vendorProfile(id),
  '/profissionais': async () => page(`<section class="page-heading"><span class="eyebrow">Talento local</span><h1>Conhece os profissionais</h1><p>Os perfis públicos serão listados aqui quando os vendedores criarem as suas contas.</p></section>${emptyState('Ainda não há perfis para mostrar', 'O catálogo de profissionais está a ser preparado.', '<a class="btn btn-secondary" href="#/publicar">Quero oferecer um serviço</a>')}`),
  '/mensagens': async (_, params) => messagesPage(params),
  '/notificacoes': async () => notificationsPage(),
  '/favoritos': async () => favoritesPage(),
  '/perfil': async () => profilePage(),
  '/definicoes': async () => page(`<section class="form-card"><span class="eyebrow">Preferências</span><h1>Definições</h1><p>Escolhe o tema que preferes para navegar.</p><button class="btn btn-secondary full-width" data-action="theme">Alternar tema claro/escuro</button></section>`),
  '/contacto': async () => simpleContactPage(),
  '/denunciar': async id => requireAccount(page(`<a class="back-link" href="#/catalogo">← Voltar ao catálogo</a><section class="page-heading"><span class="eyebrow">Segurança da comunidade</span><h1>Denunciar anúncio</h1><p>Indica o que aconteceu. A equipa PALANCÃO irá rever a denúncia.</p></section>${notice('Denúncia confidencial', 'A denúncia será visível apenas para ti e para a administração autorizada.')}
    <form class="form-card" data-form="report" novalidate><input type="hidden" name="listing_id" value="${escapeHTML(id || '')}"><div class="field"><label class="required" for="reason">Motivo</label><select id="reason" name="reason" required><option value="">Escolher motivo</option>${['Fraude ou tentativa de burla', 'Produto diferente do anunciado', 'Serviço não cumprido', 'Abuso ou assédio', 'Conteúdo proibido', 'Violação de direitos', 'Má conduta de agente', 'Outro'].map(reason => `<option>${reason}</option>`).join('')}</select></div>${area('O que aconteceu?', 'details', 'Inclui apenas os detalhes necessários para analisar a denúncia.')}
      <button class="btn btn-primary" type="submit">Pré-visualizar denúncia</button><p class="form-feedback" data-feedback="report" aria-live="polite"></p></form>`)),
  '/termos': async () => page(`<section class="legal-card"><span class="eyebrow">PALANCÃO</span><h1>Termos e segurança</h1><div class="legal-callout">Documento informativo provisório; os termos finais e a política de privacidade devem ser revistos antes do lançamento.</div><h2>Produtos e serviços</h2><p>A plataforma destina-se à descoberta e contacto para produtos e serviços digitais. Confirma directamente com o vendedor o conteúdo, o preço, o prazo e a forma de entrega.</p><h2>Apoio opcional de agente</h2><p>O PALANCÃO pode registar pedidos e atribuições de agentes verificados para produtos digitais. Quaisquer condições, transferências ou comissões são acordadas directamente entre as pessoas, fora do site. A plataforma não processa, regista nem guarda pagamentos, transferências, comprovativos ou comissões.</p><h2>Serviços</h2><p>Para serviços, comprador e profissional combinam directamente o âmbito, o prazo e o preço. Não há intermediação de agente para serviços.</p><h2>Segurança</h2><p>Não partilhes palavras-passe, códigos de verificação ou dados bancários em espaços públicos. O perfil e o papel de agente são verificados pela administração PALANCÃO.</p></section>`),
  '404': async () => page(emptyState('Página não encontrada', 'A ligação pode estar desactualizada.', '<a class="btn btn-primary" href="#/">Voltar ao início</a>'))
};

function renderShell() {
  const user = currentUser();
  $('#shell').innerHTML = `<aside class="site-sidebar"><a class="brand" href="#/" aria-label="PALANCÃO — início"><img src="assets/img/logo.png" alt="PALANCÃO"><span>tu queres,<br>nós temos.</span></a><nav class="sidebar-nav" aria-label="Navegação principal"><a href="#/" data-nav="">${icon('inicio')}<span>Início</span></a><a href="#/catalogo" data-nav="catalogo">${icon('categorias')}<span>Explorar categorias</span></a><a href="#/pedidos" data-nav="pedidos">${icon('pesquisa')}<span>Eu quero — pedidos</span></a><a href="#/publicar" data-nav="publicar">${icon('mais')}<span>Nós temos — anunciar</span></a><a href="#/mensagens" data-nav="mensagens">${icon('mensagens')}<span>Mensagens</span></a><a href="#/notificacoes" data-nav="notificacoes">${icon('notificacoes')}<span>Notificações</span></a><a href="#/favoritos" data-nav="favoritos">${icon('favoritos')}<span>Favoritos</span></a><a href="#/portfolio" data-nav="portfolio">${icon('portfolio')}<span>Portefólio</span></a><a href="#/perfil" data-nav="perfil">${icon('perfil')}<span>Perfil e conta</span></a>${user?.role === 'admin' ? `<a href="#/admin" data-nav="admin">${icon('notificacoes')}<span>Administração</span></a>` : ''}</nav><div class="sidebar-foot"><span class="sidebar-status">${icon('agente')} Comunidade PALANCÃO</span><a href="#/contacto">Ajuda e suporte</a></div></aside><header class="site-header"><div class="mobile-brand"><a class="brand" href="#/" aria-label="PALANCÃO — início"><img src="assets/img/logo.png" alt="PALANCÃO"></a></div><form class="global-search" data-form="search" role="search"><label class="visually-hidden" for="global-search">Pesquisar</label><input id="global-search" name="q" placeholder="Pesquisar no PALANCÃO…" autocomplete="off"><button aria-label="Pesquisar">${icon('pesquisa')}</button></form><div class="header-actions"><a class="header-icon" href="#/notificacoes" aria-label="Notificações">${icon('notificacoes')}</a><a class="header-login" href="#/${user ? 'perfil' : 'entrar'}">${user ? 'A minha conta' : 'Entrar'}</a><a class="btn btn-primary header-sell" href="#/publicar">Anunciar</a></div></header><nav id="mobile-tabs" aria-label="Navegação móvel"><a href="#/" data-nav="">${icon('inicio')}<span>Início</span></a><a href="#/categorias" data-nav="categorias">${icon('categorias')}<span>Explorar</span></a><a href="#/pedidos" data-nav="pedidos">${icon('pesquisa')}<span>Pedidos</span></a><a href="#/mensagens" data-nav="mensagens">${icon('mensagens')}<span>Mensagens</span></a><button type="button" data-action="more">${icon('mais')}<span>Mais</span></button></nav>`;
  document.querySelector('.site-footer')?.remove();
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

document.addEventListener('submit', async event => {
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
  if (kind === 'listing' && !form.imageBlob) {
    $('#image-error', form).textContent = 'Adiciona uma imagem para enviar o anúncio.';
    return;
  }
  if (kind === 'listing' && !form.querySelector('input[name="pay"]:checked') && form.querySelector('input[name="pay"]')) {
    showFormFeedback(form, 'Escolhe pelo menos um método aceite pelo vendedor. Não introduzas dados de conta ou comprovativos.');
    return;
  }
  const submit = $('button[type="submit"]', form);
  if (submit) { submit.disabled = true; submit.dataset.label = submit.textContent; submit.textContent = 'A processar…'; }
  try {
    const db = window.PALANCAO_DB;
    const fd = new FormData(form);
    const values = Object.fromEntries(fd.entries());
    const specialties = key => fd.getAll(key).map(Number).filter(Number.isInteger);
    const redirectUrl = window.PALANCAO_CONFIG?.authRedirectUrl || 'https://agostinhomucunda.github.io/Palancao/';
    if (kind === 'login' || kind === 'agent-login') {
      const email = values.email || values['agent-email'];
      await db.signIn(email.trim(), values.password || values['agent-password']);
      form.reset();
      toast('Sessão iniciada.');
      const role = currentUser()?.role;
      location.hash = role === 'admin' ? '#/admin' : role === 'agent' ? '#/agente' : '#/perfil';
      await route();
    } else if (kind === 'signup') {
      const response = await db.signUp(values.name.trim(), values.email.trim(), values.password, redirectUrl);
      form.reset();
      showFormFeedback(form, response.session ? 'Conta criada. Já podes continuar.' : 'Conta criada. Confirma o endereço através da mensagem de e-mail antes de iniciar sessão.', 'success');
    } else if (kind === 'recover') {
      await db.recover(values.email.trim(), redirectUrl);
      form.reset();
      showFormFeedback(form, 'Se existir uma conta para esse endereço, receberás as instruções de recuperação.', 'success');
    } else if (kind === 'resend-confirmation') {
      await db.resendSignupConfirmation(values.email.trim(), redirectUrl);
      form.reset();
      showFormFeedback(form, 'Se existir uma conta por confirmar para esse endereço, receberás uma nova mensagem.', 'success');
    } else if (kind === 'update-password') {
      await db.updatePassword(values['new-password']);
      form.reset();
      toast('Palavra-passe actualizada.');
      location.hash = '#/perfil';
      await route();
    } else if (kind === 'listing') {
      await db.createListing({ kind: values.kind, title: values.title.trim(), category_id: values.category, description: values.description.trim(), price_kz: values.price, whatsapp: values.whatsapp, payment_methods: fd.getAll('pay') }, form.imageBlob);
      form.reset(); form.imageBlob = null;
      showFormFeedback(form, 'Anúncio enviado. Ficará visível no catálogo depois de aprovado pela administração.', 'success');
      setTimeout(() => { location.hash = '#/portfolio'; route(); }, 1000);
    } else if (kind === 'profile' || kind === 'seller') {
      const profile = kind === 'profile'
        ? { display_name: values.display_name, bio: values.bio, whatsapp_public: values.whatsapp_public || null }
        : { display_name: values['seller-name'], bio: values['seller-bio'] };
      await db.updateProfile(profile);
      if (form.imageBlob) await db.uploadAvatar(form.imageBlob);
      showFormFeedback(form, 'Perfil guardado com sucesso.', 'success');
    } else if (kind === 'agent-application') {
      await db.applyAsAgent({ experience: values.experience.trim(), specialties: specialties('specialties') });
      form.reset();
      showFormFeedback(form, 'Candidatura enviada para revisão. A administração decidirá sobre a aprovação.', 'success');
    } else if (kind === 'agent-profile') {
      await db.updateProfile({ display_name: values['agent-name'].trim(), bio: values['agent-bio'].trim() });
      await db.saveAgentProfile({ specialties: specialties('agent-areas') });
      if (form.imageBlob) await db.uploadAgentAvatar(form.imageBlob);
      showFormFeedback(form, 'Perfil de agente guardado.', 'success');
    } else if (kind === 'report') {
      await db.reportListing({ listing_id: values.listing_id, reason: values.reason, details: values.details.trim() });
      form.reset();
      showFormFeedback(form, 'Denúncia enviada à administração. Obrigado por ajudares a manter a comunidade segura.', 'success');
    } else if (kind === 'agent-request') {
      await db.requestAssistance(values.listing_id, values.details.trim());
      $('.sheet-backdrop')?.remove();
      toast('Pedido de apoio registado. A administração poderá atribuir um agente verificado.');
    } else if (kind === 'message') {
      await db.sendMessage(form.dataset.conversation, values.body.trim());
      await route();
    } else if (kind === 'admin-agent') {
      showFormFeedback(form, 'Por segurança, a criação de contas e atribuição do papel de agente não é permitida no browser. Usa o fluxo de convite Auth e a aprovação administrativa documentada.', 'warning');
    } else {
      showFormFeedback(form, 'Esta operação não está disponível.', 'warning');
    }
  } catch (error) {
    console.error(`PALANCÃO ${kind}:`, error);
    showFormFeedback(form, error?.message || 'Não foi possível concluir. Tenta novamente.', 'error');
  } finally {
    if (submit) { submit.disabled = false; submit.textContent = submit.dataset.label || submit.textContent; }
  }
});

document.addEventListener('click', async event => {
  const action = event.target.closest('[data-action]');
  const tab = event.target.closest('[data-admin-tab]');
  const adminAction = event.target.closest('[data-admin-action]');
  if (adminAction) {
    if (currentUser()?.role !== 'admin') { toast('Acesso reservado a administradores.', 'error'); return; }
    const id = adminAction.dataset.id;
    const actionName = adminAction.dataset.adminAction;
    try {
      if (actionName === 'publish-listing') await window.PALANCAO_DB.adminUpdateListing(id, { status: 'published' });
      else if (actionName === 'feature-listing') await window.PALANCAO_DB.adminUpdateListing(id, { status: 'published', is_featured: true });
      else if (actionName === 'resolve-report') await window.PALANCAO_DB.adminUpdateReport(id, 'resolved');
      else if (actionName === 'dismiss-report') await window.PALANCAO_DB.adminUpdateReport(id, 'dismissed');
      else if (actionName === 'approve-agent') await window.PALANCAO_DB.adminUpdateApplication(id, 'approved');
      else if (actionName === 'reject-agent') await window.PALANCAO_DB.adminUpdateApplication(id, 'rejected');
      else if (actionName === 'assign-agent') {
        const agentId = adminAction.closest('.admin-record')?.querySelector('[data-agent-select]')?.value;
        if (!agentId) throw new Error('Escolhe um agente verificado disponível.');
        await window.PALANCAO_DB.adminAssignAgent(id, agentId);
      } else if (actionName === 'unassign-agent') await window.PALANCAO_DB.adminAssignAgent(id, null);
      toast('Alteração guardada.');
      await route();
    } catch (error) { toast(error.message || 'Não foi possível guardar a alteração.', 'error'); }
    return;
  }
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
    try {
      const added = await window.PALANCAO_DB.toggleFavorite(action.dataset.id);
      toast(added ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.');
      if (location.hash.startsWith('#/favoritos')) await route();
    } catch (error) { toast(error.message || 'Não foi possível actualizar o favorito.', 'error'); }
  }
  if (kind === 'share') {
    try {
      if (navigator.share) await navigator.share({ url: location.href });
      else { await navigator.clipboard.writeText(location.href); toast('Ligação copiada.'); }
    } catch { /* O utilizador cancelou a partilha. */ }
  }
  if (kind === 'agent') {
    if (!currentUser()) { location.hash = '#/entrar'; return; }
    const listingId = action.dataset.id;
    openSheet(`<span class="eyebrow">Compra de produto</span><h2>Pedir apoio de um agente</h2><p>O pedido ficará associado ao produto para a administração analisar. Qualquer acordo ou transferência ocorre fora do PALANCÃO.</p><p class="fee-note">O PALANCÃO não processa, regista nem guarda pagamentos, transferências, comprovativos ou comissões.</p><form data-form="agent-request" novalidate><input type="hidden" name="listing_id" value="${escapeHTML(listingId)}">${area('Informação útil para a equipa (opcional)', 'details', 'Não incluas dados bancários, comprovativos ou outros dados sensíveis.', false)}<button class="btn btn-primary full-width" type="submit">Registar pedido</button><p class="form-feedback" data-feedback="agent-request" aria-live="polite"></p></form>`);
  }
  if (kind === 'notification-read') {
    try { await window.PALANCAO_DB.markRead(action.dataset.id); await route(); }
    catch (error) { toast(error.message || 'Não foi possível actualizar a notificação.', 'error'); }
  }
  if (kind === 'sign-out') {
    try { await window.PALANCAO_DB.signOut(); location.hash = '#/'; await route(); }
    catch (error) { toast(error.message || 'Não foi possível terminar sessão.', 'error'); }
  }
  if (kind === 'agent-close-request') {
    if (currentUser()?.role !== 'agent') { toast('Apenas o agente atribuído pode fechar este pedido.', 'error'); return; }
    try { await window.PALANCAO_DB.closeAgentRequest(action.dataset.id); toast('Pedido fechado.'); await route(); }
    catch (error) { toast(error.message || 'Não foi possível fechar o pedido.', 'error'); }
  }
  if (kind === 'more') openSheet(`<span class="eyebrow">Navegação</span><h2>Mais no PALANCÃO</h2><div class="sheet-links"><a href="#/categorias">${icon('categorias')}Categorias</a><a href="#/profissionais">${icon('portfolio')}Profissionais</a><a href="#/favoritos">${icon('favoritos')}Favoritos</a><a href="#/mensagens">${icon('mensagens')}Mensagens</a><a href="#/quero-ser-agente">${icon('agente')}Quero ser agente</a>${currentUser()?.role === 'admin' ? `<a href="#/admin">${icon('perfil')}Administração</a>` : ''}<a href="#/contacto">${icon('mais')}Ajuda e suporte</a><a href="#/entrar">${icon('perfil')}Entrar / criar conta</a></div>`);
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
window.addEventListener('hashchange', () => { $('.sheet-backdrop')?.remove(); route(); });
async function startApp() {
  try { await window.PALANCAO_DB?.init?.(); }
  catch (error) { console.error('PALANCÃO: inicialização Auth falhou', error); }
  renderShell();
  window.PALANCAO_DB?.subscribe?.(() => { renderShell(); route(); });
  await route();
}
startApp();
