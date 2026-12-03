/* PALANCÃO Supabase v2 browser client. Chave exclusivamente publicável; a autorização é sempre aplicada por RLS. */
(function (global) {
  'use strict';

  const state = { client: null, user: null, profile: null, roles: [], initialized: false, authSubscription: null, listeners: new Set(), readyPromise: null };
  const fail = (message, cause) => {
    const error = new Error(message + (cause && cause.message ? `: ${cause.message}` : ''));
    if (cause) error.cause = cause;
    return error;
  };
  const ensureClient = () => {
    if (!state.client) throw fail('Supabase não configurado. Verifique PALANCAO_CONFIG e o carregamento do SDK.');
    return state.client;
  };
  const result = (res, context) => {
    if (res.error) throw fail(context || 'Falha na operação Supabase', res.error);
    return res.data;
  };
  const notify = () => {
    const snapshot = { session: state.session || null, user: state.user, profile: state.profile, roles: [...state.roles] };
    state.listeners.forEach(fn => { try { fn(snapshot); } catch (e) { console.error('PALANCAO_DB subscriber:', e); } });
  };
  const hydrate = async user => {
    state.user = user || null; state.profile = null; state.roles = [];
    if (user && state.client) {
      const [p, r] = await Promise.all([
        state.client.from('profiles').select('id,display_name,bio,avatar_path,whatsapp_public,created_at,updated_at').eq('id', user.id).maybeSingle(),
        state.client.from('user_roles').select('role').eq('user_id', user.id)
      ]);
      if (p.error) throw fail('Não foi possível carregar o perfil', p.error);
      if (r.error) throw fail('Não foi possível carregar permissões da conta', r.error);
      state.profile = p.data || null;
      state.roles = (r.data || []).map(row => row.role);
    }
    notify();
  };
  const init = () => {
    if (state.initialized) return state.readyPromise || Promise.resolve(api);
    const config = global.PALANCAO_CONFIG;
    const configured = Boolean(config && typeof config.url === 'string' && config.url && typeof config.publishableKey === 'string' && config.publishableKey && global.supabase && typeof global.supabase.createClient === 'function');
    if (!configured) return Promise.resolve(api);
    try { state.client = global.supabase.createClient(config.url, config.publishableKey); }
    catch (e) { state.client = null; throw fail('Não foi possível inicializar o cliente Supabase', e); }
    state.initialized = true;
    state.readyPromise = new Promise(resolve => {
      state.authSubscription = state.client.auth.onAuthStateChange((event, session) => {
        // O callback do SDK é síncrono: agenda hidratação fora do callback para evitar deadlock de Auth.
        Promise.resolve().then(async () => {
          state.session = session || null;
          try { await hydrate(session && session.user); }
          catch (e) { console.error('PALANCAO_DB: erro ao hidratar sessão', e); state.user = session?.user || null; state.profile = null; state.roles = []; notify(); }
          if (event === 'PASSWORD_RECOVERY' && global.location) global.location.hash = '#/definir-palavra-passe';
          resolve(api);
        });
      });
      // Lê a sessão uma vez para disponibilizar ready mesmo sem evento inicial do SDK.
      Promise.resolve().then(async () => {
        const { data, error } = await state.client.auth.getSession();
        if (error) throw fail('Não foi possível obter sessão', error);
        state.session = data.session || null;
        await hydrate(state.session && state.session.user);
        resolve(api);
      }).catch(e => { console.error('PALANCAO_DB init:', e); resolve(api); });
    });
    return state.readyPromise;
  };
  const subscribe = callback => {
    if (typeof callback !== 'function') throw fail('subscribe requer uma função.');
    state.listeners.add(callback);
    callback({ session: state.session || null, user: state.user, profile: state.profile, roles: [...state.roles] });
    return () => state.listeners.delete(callback);
  };
  const currentUser = () => state.user ? {
    ...state.user,
    id: state.user.id,
    email: state.user.email,
    name: state.profile?.display_name || state.user.user_metadata?.display_name || state.user.email?.split('@')[0] || 'Utilizador',
    bio: state.profile?.bio || '',
    avatar_path: state.profile?.avatar_path || null,
    role: state.roles.includes('admin') ? 'admin' : state.roles.includes('agent') ? 'agent' : 'user'
  } : null;
  const requireUser = () => { ensureClient(); if (!state.user) throw fail('Inicie sessão para realizar esta operação.'); return state.user; };
  const publicUrl = (bucket, path) => {
    if (!path) return null;
    const { data } = ensureClient().storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  };
  const webpFile = async file => {
    if (!file) return null;
    if (file.type === 'image/webp') return file;
    if (!global.createImageBitmap || !global.document) throw fail('O navegador não consegue converter a imagem para WebP.');
    const bitmap = await createImageBitmap(file);
    try {
      const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
      canvas.getContext('2d').drawImage(bitmap, 0, 0);
      const blob = await new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(fail('Falha ao converter imagem para WebP.')), 'image/webp', 0.86));
      return new File([blob], `${(file.name || 'imagem').replace(/\.[^.]+$/, '')}.webp`, { type: 'image/webp' });
    } finally { bitmap.close?.(); }
  };
  const upload = async (bucket, path, file) => {
    if (!file) return null;
    const { error } = await ensureClient().storage.from(bucket).upload(path, file, { upsert: true, contentType: file.type || undefined });
    if (error) throw fail('Falha ao carregar imagem', error);
    return path;
  };
  const getProfiles = async ids => {
    const unique = [...new Set(ids.filter(Boolean))];
    if (!unique.length) return {};
    const [rows, agents] = await Promise.all([
      ensureClient().from('profiles').select('id,display_name,bio,whatsapp_public').in('id', unique),
      ensureClient().from('agent_profiles').select('user_id,is_verified').in('user_id', unique)
    ]);
    if (rows.error) throw fail('Não foi possível carregar vendedores', rows.error);
    if (agents.error) throw fail('Não foi possível verificar agentes', agents.error);
    const verified = new Set((agents.data || []).filter(x => x.is_verified).map(x => x.user_id));
    return Object.fromEntries(rows.data.map(x => [x.id, { ...x, verified: verified.has(x.id) }]));
  };
  const mapListings = async rows => {
    if (!rows || !rows.length) return [];
    const ids = rows.map(x => x.id);
    const [profiles, ratings] = await Promise.all([
      getProfiles(rows.map(x => x.seller_id)),
      ensureClient().from('listing_rating_summary').select('listing_id,rating,rating_count').in('listing_id', ids)
    ]);
    if (ratings.error) throw fail('Não foi possível carregar avaliações', ratings.error);
    const ratingMap = Object.fromEntries((ratings.data || []).map(x => [x.listing_id, x]));
    return rows.map(row => {
      const seller = profiles[row.seller_id] || {};
      const rating = ratingMap[row.id] || {};
      return { ...row, price: row.price_kz, image_url: row.image_path ? publicUrl('listing-images', row.image_path) : null,
        seller_name: seller.display_name || '', seller_bio: seller.bio || '', seller_whatsapp: seller.whatsapp_public || row.whatsapp || '',
        rating: Number(rating.rating || 0), rating_count: Number(rating.rating_count || 0), verified: Boolean(seller.verified),
        featured: Boolean(row.is_featured), is_featured: Boolean(row.is_featured) };
    });
  };
  const api = {
    get client() { return state.client; },
    get isConfigured() { const c = global.PALANCAO_CONFIG; return Boolean(c?.url && c?.publishableKey && global.supabase?.createClient); },
    get ready() { return state.readyPromise || Promise.resolve(api); },
    init, subscribe, currentUser,
    async signIn(email, password) { const { data, error } = await ensureClient().auth.signInWithPassword({ email, password }); if (error) throw fail('Não foi possível iniciar sessão', error); state.session = data.session; await hydrate(data.user); return data; },
    async signUp(name, email, password, redirectTo) {
      const { data, error } = await ensureClient().auth.signUp({ email, password, options: { data: { display_name: name }, emailRedirectTo: redirectTo } });
      if (error) throw fail('Não foi possível criar a conta', error); return data;
    },
    async resendSignupConfirmation(email, redirectTo) {
      const { data, error } = await ensureClient().auth.resend({ type: 'signup', email, options: { emailRedirectTo: redirectTo } });
      if (error) throw fail('Não foi possível reenviar a confirmação', error); return data;
    },
    async recover(email, redirectTo) { const { data, error } = await ensureClient().auth.resetPasswordForEmail(email, { redirectTo }); if (error) throw fail('Não foi possível solicitar recuperação', error); return data; },
    async updatePassword(password) { requireUser(); const { data, error } = await ensureClient().auth.updateUser({ password }); if (error) throw fail('Não foi possível atualizar a palavra-passe', error); return data; },
    async signOut() { const { error } = await ensureClient().auth.signOut(); if (error) throw fail('Não foi possível terminar sessão', error); state.session = null; await hydrate(null); return true; },
    async getProfile(userId) { const id = userId || requireUser().id; return result(await ensureClient().from('profiles').select('*').eq('id', id).maybeSingle(), 'Não foi possível carregar perfil'); },
    async updateProfile(fields) { const user = requireUser(); const allowed = {}; ['display_name','bio','avatar_path','whatsapp_public'].forEach(k => { if (fields[k] !== undefined) allowed[k] = fields[k]; }); return result(await ensureClient().from('profiles').update(allowed).eq('id', user.id).select().single(), 'Não foi possível atualizar perfil'); },
    async uploadAvatar(file) { const user = requireUser(); const path = `${user.id}/${crypto.randomUUID()}.webp`; const image = await webpFile(file); await upload('avatars', path, image); try { return await api.updateProfile({ avatar_path: path }); } catch (e) { await ensureClient().storage.from('avatars').remove([path]); throw e; } },
    async listItems(filters = {}) {
      let q = ensureClient().from('listings').select('*').eq('status', 'published').order('is_featured', { ascending: false }).order('created_at', { ascending: false });
      if (filters.category_id !== undefined) q = q.eq('category_id', filters.category_id);
      if (filters.kind) q = q.eq('kind', filters.kind);
      if (filters.search) q = q.ilike('title', `%${String(filters.search).replace(/[%_,]/g, '')}%`);
      q = q.limit(Math.min(Math.max(Number(filters.limit) || 50, 1), 100));
      return mapListings(result(await q, 'Não foi possível listar anúncios'));
    },
    async getItem(id) { const row = result(await ensureClient().from('listings').select('*').eq('id', id).maybeSingle(), 'Não foi possível carregar anúncio'); if (!row) return null; return (await mapListings([row]))[0]; },
    async listMine() { const user = requireUser(); const rows = result(await ensureClient().from('listings').select('*').eq('seller_id', user.id).order('created_at', { ascending: false }).limit(100), 'Não foi possível listar os seus anúncios'); return mapListings(rows); },
    async createListing(fields, imageFile) {
      const user = requireUser(); let path = null;
      if (imageFile) { const file = await webpFile(imageFile); path = `${user.id}/${crypto.randomUUID()}.webp`; await upload('listing-images', path, file); }
      const row = { seller_id: user.id, category_id: Number(fields.category_id), kind: fields.kind, title: fields.title, description: fields.description, price_kz: fields.price_kz === '' || fields.price_kz == null ? null : Number(fields.price_kz), image_path: path, whatsapp: fields.whatsapp || null, payment_methods: fields.kind === 'service' ? [] : (fields.payment_methods || []) };
      const { data, error } = await ensureClient().from('listings').insert(row).select().single();
      if (error) { if (path) await ensureClient().storage.from('listing-images').remove([path]); throw fail('Não foi possível criar anúncio', error); }
      return data;
    },
    async loadFavorites() { const user = requireUser(); const rows = result(await ensureClient().from('favorites').select('listing_id').eq('user_id', user.id).limit(500), 'Não foi possível carregar favoritos'); return rows.map(x => x.listing_id); },
    async toggleFavorite(listingId) { const user = requireUser(); const c = ensureClient(); const existing = result(await c.from('favorites').select('listing_id').eq('user_id', user.id).eq('listing_id', listingId).maybeSingle(), 'Não foi possível verificar favorito'); if (existing) { result(await c.from('favorites').delete().eq('user_id', user.id).eq('listing_id', listingId), 'Não foi possível remover favorito'); return false; } result(await c.from('favorites').insert({ user_id: user.id, listing_id: listingId }), 'Não foi possível guardar favorito'); return true; },
    async reportListing({ listing_id, reason, details }) { const user = requireUser(); return result(await ensureClient().from('reports').insert({ listing_id, reporter_id: user.id, reason, details }).select().single(), 'Não foi possível denunciar anúncio'); },
    async applyAsAgent({ experience, specialties = [] }) { const user = requireUser(); return result(await ensureClient().from('agent_applications').insert({ user_id: user.id, experience, specialties }).select().single(), 'Não foi possível enviar candidatura de agente'); },
    async saveAgentProfile(fields) {
      const user = requireUser();
      const changes = { specialties: fields.specialties || [], region: fields.region || null };
      if (fields.is_available !== undefined) changes.is_available = fields.is_available;
      return result(await ensureClient().from('agent_profiles').update(changes).eq('user_id', user.id).select().single(), 'Não foi possível guardar perfil de agente; confirme que a conta e o perfil foram aprovados pela administração');
    },
    async uploadAgentAvatar(file) { return api.uploadAvatar(file); },
    async listAgentRequests() { requireUser(); return result(await ensureClient().from('agent_assistance_requests').select('*').order('created_at', { ascending: false }).limit(100), 'Não foi possível listar pedidos de assistência'); },
    async listAvailableAgents() { requireUser(); return result(await ensureClient().from('agent_profiles').select('user_id,region,specialties,profiles(display_name)').eq('is_verified', true).eq('is_available', true).limit(100), 'Não foi possível listar agentes disponíveis'); },
    async closeAgentRequest(id) { const user = requireUser(); return result(await ensureClient().from('agent_assistance_requests').update({ status: 'closed' }).eq('id', id).eq('assigned_agent_id', user.id).select().single(), 'Não foi possível fechar pedido atribuído'); },
    async requestAssistance(listingId, details = '') { const user = requireUser(); return result(await ensureClient().from('agent_assistance_requests').insert({ listing_id: listingId, requester_id: user.id, details: details || null }).select().single(), 'Não foi possível solicitar assistência'); },
    async getOrCreateConversation(listingId) {
      const user = requireUser(); const listing = result(await ensureClient().from('listings').select('id,seller_id').eq('id', listingId).eq('status', 'published').maybeSingle(), 'Não foi possível validar anúncio');
      if (!listing) throw fail('O anúncio não existe ou não está publicado.'); if (listing.seller_id === user.id) throw fail('Não pode iniciar uma conversa consigo próprio.');
      let found = result(await ensureClient().from('conversations').select('*').eq('listing_id', listingId).eq('buyer_id', user.id).maybeSingle(), 'Não foi possível procurar conversa');
      if (found) return found;
      const { data, error } = await ensureClient().from('conversations').insert({ listing_id: listingId, buyer_id: user.id, seller_id: listing.seller_id }).select().single();
      if (error && error.code === '23505') return result(await ensureClient().from('conversations').select('*').eq('listing_id', listingId).eq('buyer_id', user.id).single(), 'Não foi possível recuperar conversa existente');
      if (error) throw fail('Não foi possível criar conversa', error); return data;
    },
    async listConversations() { requireUser(); return result(await ensureClient().from('conversations').select('*, listings(id,title,image_path,kind)').order('updated_at', { ascending: false }).limit(100), 'Não foi possível listar conversas'); },
    async listMessages(conversationId, limit = 100) { requireUser(); return result(await ensureClient().from('messages').select('*').eq('conversation_id', conversationId).order('created_at').limit(Math.min(Math.max(Number(limit) || 100, 1), 200)), 'Não foi possível carregar mensagens'); },
    async sendMessage(conversationId, body) { const user = requireUser(); return result(await ensureClient().from('messages').insert({ conversation_id: conversationId, sender_id: user.id, body }).select().single(), 'Não foi possível enviar mensagem'); },
    async listNotifications(limit = 50) { const user = requireUser(); return result(await ensureClient().from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(Math.min(Math.max(Number(limit) || 50, 1), 100)), 'Não foi possível carregar notificações'); },
    async markRead(id) { const user = requireUser(); return result(await ensureClient().from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', user.id).eq('id', id).select().maybeSingle(), 'Não foi possível marcar notificação como lida'); },
    // Operações de administração não ignoram RLS: chamadas só funcionam se a sessão tiver autorização real no servidor.
    async adminListPendingListings() { requireUser(); return mapListings(result(await ensureClient().from('listings').select('*').eq('status', 'pending').order('created_at').limit(100), 'Não foi possível listar anúncios pendentes')); },
    async adminListReports() { requireUser(); return result(await ensureClient().from('reports').select('*').order('created_at', { ascending: false }).limit(100), 'Não foi possível listar denúncias'); },
    async adminListApplications() { requireUser(); return result(await ensureClient().from('agent_applications').select('*').eq('status', 'pending').order('created_at').limit(100), 'Não foi possível listar candidaturas pendentes'); },
    async adminUpdateListing(id, changes) { requireUser(); const allowed = {}; ['status','is_featured'].forEach(k => { if (changes[k] !== undefined) allowed[k] = changes[k]; }); return result(await ensureClient().from('listings').update(allowed).eq('id', id).select().single(), 'Não foi possível atualizar anúncio'); },
    async adminUpdateReport(id, status) { requireUser(); return result(await ensureClient().from('reports').update({ status, reviewed_by: state.user.id, reviewed_at: new Date().toISOString() }).eq('id', id).select().single(), 'Não foi possível atualizar denúncia'); },
    async adminUpdateApplication(id, status) {
      requireUser();
      if (status === 'approved') {
        const { error } = await ensureClient().rpc('admin_approve_agent_application', { application_id: id });
        if (error) throw fail('Não foi possível aprovar candidatura e atribuir o papel de agente', error);
        return true;
      }
      return result(await ensureClient().from('agent_applications').update({ status, reviewed_by: state.user.id, reviewed_at: new Date().toISOString() }).eq('id', id).select().single(), 'Não foi possível atualizar candidatura');
    },
    async adminAssignAgent(requestId, agentId) { requireUser(); return result(await ensureClient().from('agent_assistance_requests').update({ assigned_agent_id: agentId, status: agentId ? 'assigned' : 'open' }).eq('id', requestId).select().single(), 'Não foi possível atribuir agente'); },
    async adminAssignConversation(conversationId, agentId) { requireUser(); return result(await ensureClient().from('conversations').update({ agent_id: agentId || null }).eq('id', conversationId).select().single(), 'Não foi possível atribuir agente à conversa'); }
  };
  global.PALANCAO_DB = api;
  if (api.isConfigured) init().catch(e => console.error('PALANCAO_DB init:', e));
})(window);
