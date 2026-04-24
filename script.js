/* ── State ─────────────────────────────────── */
  const carouselState = {}; // { id: currentIndex }
  const likeState = {};     // { cardId: { liked, count } }
 
  /* ── Sidebar ───────────────────────────────── */
  function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('collapsed');
  }
 
  function toggleGroup(id) {
    const header = document.querySelector(`#${id} .sidebar-group-header`);
    const children = document.getElementById(`${id}-children`);
    header.classList.toggle('open');
    children.classList.toggle('open');
  }
 
  function navigate(el, forceSection) {
    const section = forceSection || el?.dataset.section || el?.querySelector('.sidebar-label')?.textContent;
    document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
    if (el && !forceSection) el.classList.add('active');
    document.getElementById('breadcrumb-current').textContent = section || 'Painel';
    // Close overlay pages unless navigating to them
    const profileSections = ['meu-perfil','participacoes','meus-momentos'];
    if (section !== 'pagamentos') document.getElementById('paymentsPage').classList.remove('visible');
    if (section !== 'pagamentos' && section !== 'pedido') document.getElementById('orderPage').classList.remove('visible');
    if (section !== 'equipe') document.getElementById('teamPage').classList.remove('visible');
    if (!profileSections.includes(section)) document.getElementById('profilePage').classList.remove('visible');
    if (section !== 'feedback') document.getElementById('feedbackPage').classList.remove('visible');
    if (section !== 'fale-conosco') document.getElementById('faleConoscoPage').classList.remove('visible');
    if (section !== 'fluxo') { const fp = document.getElementById('fluxoPage'); if(fp) fp.classList.remove('visible'); }
    if (section !== 'meus-cartoes') { const cp = document.getElementById('cartoesPage'); if(cp) cp.classList.remove('visible'); }
    if (section !== 'adicionar-evento') { const ap = document.getElementById('adicionarEventoPage'); if(ap) ap.classList.remove('visible'); }
    if (section !== 'pagamentos' && section !== 'equipe' && section !== 'feedback' && section !== 'fale-conosco' && section !== 'fluxo' && section !== 'meus-cartoes' && section !== 'adicionar-evento' && !profileSections.includes(section)) showToast(`📌 Navegando para ${section || 'Painel'}`);
  }
 
  /* ── Carousel ──────────────────────────────── */
  function getSlideCount(id) {
    return document.querySelectorAll(`#track-${id} .carousel-slide`).length;
  }
 
  function updateCarousel(id) {
    const idx = carouselState[id] || 0;
    document.getElementById(`track-${id}`).style.transform = `translateX(-${idx * 100}%)`;
    document.querySelectorAll(`#dots-${id} .carousel-dot`).forEach((d, i) => {
      d.classList.toggle('active', i === idx);
    });
  }
 
  function nextSlide(id) {
    const count = getSlideCount(id);
    carouselState[id] = ((carouselState[id] || 0) + 1) % count;
    updateCarousel(id);
  }
 
  function prevSlide(id) {
    const count = getSlideCount(id);
    carouselState[id] = ((carouselState[id] || 0) - 1 + count) % count;
    updateCarousel(id);
  }
 
  function goToSlide(id, idx) {
    carouselState[id] = idx;
    updateCarousel(id);
  }
 
  /* ── Like ──────────────────────────────────── */
  function toggleLike(cardId) {
    if (!likeState[cardId]) {
      const el = document.getElementById(`likes-${cardId}`);
      likeState[cardId] = { liked: false, count: parseInt(el.textContent) };
    }
    const s = likeState[cardId];
    s.liked = !s.liked;
    s.count += s.liked ? 1 : -1;
    document.getElementById(`likes-${cardId}`).textContent = s.count;
    const btn = document.getElementById(`like-btn-${cardId}`);
    if (s.liked) {
      btn.classList.add('liked');
      btn.querySelector('svg').setAttribute('fill', '#ef4444');
      btn.querySelector('svg').setAttribute('stroke', '#ef4444');
      showToast('❤️ Você curtiu este post!');
    } else {
      btn.classList.remove('liked');
      btn.querySelector('svg').setAttribute('fill', 'none');
      btn.querySelector('svg').setAttribute('stroke', 'currentColor');
    }
  }
 
  /* ── Expand text ───────────────────────────── */
  function expandText(btn) {
    btn.parentElement.innerHTML = `
      <span class="emoji">🎮🔥</span> A contagem regressiva começou!<br>
      A Brasil Game Show (BGS) está chegando com tudo e promete mais uma edição INSANA pra quem vive e respira games! Prepare-se
      para um mundo de diversão, competição e muita tecnologia. Com expositoras do mundo todo, torneios de e-sports, lançamentos
      exclusivos e muito mais — a BGS 2025 vai quebrar todos os recordes! Garanta já seu ingresso antes que esgotem! 🚀
    `;
  }
 
  /* ── Interested ────────────────────────────── */
  function toggleInterested(btn) {
    const txt = btn.querySelector('span');
    const isNow = !btn.classList.toggle('active-interest');
    if (!isNow) {
      txt.textContent = 'Você e outros';
      btn.style.borderColor = 'var(--blue)';
      btn.style.color = 'var(--blue)';
      showToast('✅ Marcado como interessado!');
    } else {
      txt.textContent = 'Interessados';
      btn.style.borderColor = '';
      btn.style.color = '';
    }
  }
 
  /* ── Buy ticket ────────────────────────────── */
  function buyTicket(btn) {
    // Get event name from parent card
    const card = btn.closest('.feed-card');
    const loc = card.querySelector('.event-location')?.textContent?.trim() || 'Evento';
    const price = card.querySelector('.event-price')?.childNodes[0]?.textContent?.trim() || 'R$120';
    openOrderPage(loc, price);
  }
 
  /* ── Context Menu ──────────────────────────── */
  const menu = document.getElementById('contextMenu');
  function openContextMenu(e, cardId) {
    e.stopPropagation();
    menu.style.top = e.clientY + 'px';
    menu.style.left = Math.min(e.clientX, window.innerWidth - 170) + 'px';
    menu.classList.add('visible');
  }
  document.addEventListener('click', () => menu.classList.remove('visible'));
 
  /* ── Comments ──────────────────────────────── */
  function openComments(title) {
    document.getElementById('commentModalTitle').textContent = `Comentários — ${title}`;
    document.getElementById('commentModal').classList.add('visible');
  }
  function closeComments() {
    document.getElementById('commentModal').classList.remove('visible');
  }
  function closeModal(e) {
    if (e.target === document.getElementById('commentModal')) closeComments();
  }
  function sendComment() {
    const inp = document.getElementById('commentInput');
    const val = inp.value.trim();
    if (!val) return;
    const el = document.createElement('div');
    el.className = 'comment';
    el.style.animation = 'fadeUp .2s ease';
    el.innerHTML = `
      <div class="comment-av" style="background:linear-gradient(135deg,#3b82f6,#8b5cf6)">U</div>
      <div class="comment-content">
        <div class="comment-name">Você</div>
        <div class="comment-text">${val}</div>
        <div class="comment-time">Agora</div>
      </div>`;
    document.getElementById('commentsList').appendChild(el);
    inp.value = '';
    el.scrollIntoView({ behavior: 'smooth' });
    showToast('💬 Comentário enviado!');
  }
 
  /* ── Search ────────────────────────────────── */
  function handleSearch(val) {
    const cards = document.querySelectorAll('.feed-card');
    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      card.style.display = (!val || text.includes(val.toLowerCase())) ? '' : 'none';
    });
  }
 
  /* ── Toast ─────────────────────────────────── */
  let toastTimer;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }
 
  /* ── Keyboard shortcuts ────────────────────── */
  document.addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      document.getElementById('searchInput').focus();
    }
    if (e.key === 'Escape') { closeComments(); closeOrderPage(); }
  });
 
  /* ── Order Page ────────────────────────────── */
  function onProductChange() {
    const map = { inteira: 120, meia: 60, vip: 280, combo: 220 };
    const val = document.getElementById('order-product').value;
    const price = map[val] || 120;
    document.getElementById('order-unit-price').textContent = price.toFixed(2);
    document.getElementById('order-summary-unit').textContent = price.toFixed(2);
    updateOrderTotal(price);
  }
 
  function openOrderPage(eventName, price) {
    const raw = price.replace('R$','').replace(',','.').trim();
    const unitPrice = parseFloat(raw) || 120;
    document.getElementById('order-event-name').textContent = eventName;
    document.getElementById('order-unit-price').textContent = unitPrice.toFixed(2);
    updateOrderTotal(unitPrice);
    document.getElementById('order-qty').value = 1;
    document.getElementById('order-product').value = '';
    // product placeholder text
    document.getElementById('order-product').querySelector('option[value=""]').textContent = `Ingresso — ${eventName}`;
    document.getElementById('orderPage').classList.add('visible');
    document.getElementById('breadcrumb-current').textContent = 'Novo Pedido';
  }
 
  function closeOrderPage() {
    document.getElementById('orderPage').classList.remove('visible');
    document.getElementById('breadcrumb-current').textContent = 'Feed';
  }
 
  function updateOrderTotal(unitPrice) {
    const qty = parseInt(document.getElementById('order-qty').value) || 1;
    const subtotal = (unitPrice * qty).toFixed(2);
    document.getElementById('order-subtotal').textContent = 'R$' + subtotal;
    document.getElementById('order-summary-total').textContent = 'R$' + subtotal;
    document.getElementById('order-summary-qty').textContent = qty;
  }
 
  function changeQty(delta) {
    const inp = document.getElementById('order-qty');
    const raw = parseFloat(document.getElementById('order-unit-price').textContent) || 120;
    inp.value = Math.max(1, (parseInt(inp.value) || 1) + delta);
    updateOrderTotal(raw);
  }
 
  function onQtyInput() {
    const raw = parseFloat(document.getElementById('order-unit-price').textContent) || 120;
    updateOrderTotal(raw);
  }
 
  function togglePaymentFields() {
    const method = document.getElementById('order-payment-method').value;
    document.getElementById('pix-info').style.display = method === 'pix' ? 'flex' : 'none';
    document.getElementById('card-info').style.display = method === 'card' ? 'flex' : 'none';
  }
 
  function submitOrder() {
    const nome = document.getElementById('order-nome').value.trim();
    const cpf  = document.getElementById('order-cpf').value.trim();
    const tel  = document.getElementById('order-tel').value.trim();
    const prod = document.getElementById('order-product').value;
    const payer= document.getElementById('order-payer').value.trim();
    const rel  = document.getElementById('order-relation').value;
 
    if (!nome || !cpf || !tel || !prod || !payer || !rel) {
      showToast('⚠️ Preencha todos os campos obrigatórios!');
      // highlight empty required
      [
        {id:'order-nome',v:nome},{id:'order-cpf',v:cpf},{id:'order-tel',v:tel},
        {id:'order-payer',v:payer}
      ].forEach(({id,v}) => {
        const el = document.getElementById(id);
        el.style.borderColor = v ? '' : '#ef4444';
        el.addEventListener('input', () => el.style.borderColor = '', {once:true});
      });
      if (!prod) { const el=document.getElementById('order-product'); el.style.borderColor='#ef4444'; }
      if (!rel)  { const el=document.getElementById('order-relation'); el.style.borderColor='#ef4444'; }
      return;
    }
 
    // Success animation
    const btn = document.getElementById('order-submit-btn');
    btn.textContent = '✓ Pedido Confirmado!';
    btn.style.background = '#22c55e';
    btn.disabled = true;
    showToast('🎟️ Ingresso comprado com sucesso!');
    setTimeout(() => {
      closeOrderPage();
      btn.textContent = 'Comprar';
      btn.style.background = '';
      btn.disabled = false;
    }, 2000);
  }
 
  /* ══════════════════════════════════════════════════════════
     PAYMENTS PAGE
  ══════════════════════════════════════════════════════════ */
 
  // Initial data
  const paymentsData = [
    { id:'#001', user:'João Silva', date:'23/04/2026, 11:53', status:'paid',    method:'PIX', value:102.00 },
    { id:'#002', user:'João Silva', date:'23/04/2026, 11:53', status:'pending', method:'PIX', value:102.00 },
    { id:'#003', user:'Maria K.',   date:'23/04/2026, 11:53', status:'paid',    method:'PIX', value:102.00 },
    { id:'#004', user:'Maria K.',   date:'23/04/2026, 11:53', status:'pending', method:'PIX', value:102.00 },
    { id:'#005', user:'Rafael M.',  date:'23/04/2026, 11:53', status:'pending', method:'PIX', value:102.00 },
    { id:'#006', user:'Ana J.',     date:'23/04/2026, 11:53', status:'paid',    method:'PIX', value:102.00 },
    { id:'#007', user:'Thiago K.',  date:'23/04/2026, 11:53', status:'paid',    method:'PIX', value:102.00 },
    { id:'#008', user:'Claudia N.', date:'23/04/2026, 11:53', status:'paid',    method:'PIX', value:102.00 },
  ];
 
  let payFilter = 'all';
  let paySearch = '';
 
  function openPaymentsPage() {
    document.getElementById('paymentsPage').classList.add('visible');
    document.getElementById('orderPage').classList.remove('visible');
    renderPayTable();
    updateKPIs();
  }
 
  function closePaymentsPage() {
    document.getElementById('paymentsPage').classList.remove('visible');
    document.getElementById('breadcrumb-current').textContent = 'Feed';
  }
 
  function filterPayments(f, btn) {
    payFilter = f;
    document.querySelectorAll('.pay-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderPayTable();
  }
 
  function searchPayments(val) {
    paySearch = val.toLowerCase();
    renderPayTable();
  }
 
  function togglePaymentStatus(idx) {
    paymentsData[idx].status = paymentsData[idx].status === 'paid' ? 'pending' : 'paid';
    renderPayTable();
    updateKPIs();
    updateMethodBreakdown();
    const s = paymentsData[idx].status;
    showToast(s === 'paid' ? '✅ Marcado como pago!' : '⏳ Marcado como pendente!');
  }
 
  function renderPayTable() {
    const body = document.getElementById('payTableBody');
    const filtered = paymentsData.filter((p, i) => {
      const matchFilter = payFilter === 'all' || p.status === payFilter;
      const matchSearch = !paySearch || p.user.toLowerCase().includes(paySearch) || p.id.includes(paySearch);
      return matchFilter && matchSearch;
    });
 
    if (filtered.length === 0) {
      body.innerHTML = `<div style="padding:32px;text-align:center;color:var(--muted);font-size:13px">Nenhum pagamento encontrado.</div>`;
      return;
    }
 
    body.innerHTML = filtered.map(p => {
      const realIdx = paymentsData.indexOf(p);
      const isPaid = p.status === 'paid';
      const statusIcon = isPaid
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="8 12 11 15 16 9"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
      const actionLabel = isPaid ? 'Marcar como pendente' : 'Marcar como pago';
      const actionClass = isPaid ? 'to-pending' : 'to-paid';
 
      return `<div class="pay-table-row" style="animation:fadeUp .2s ease">
        <span style="font-weight:600;color:var(--muted)">${p.id}</span>
        <span style="font-weight:500">${p.user}</span>
        <span style="color:var(--muted);font-size:12px">${p.date}</span>
        <span>
          <div class="status-badge ${isPaid ? 'paid' : 'pending'}">${statusIcon}</div>
        </span>
        <span><span class="pay-method-tag">${p.method}</span></span>
        <span style="font-weight:600">R$ ${p.value.toFixed(2).replace('.',',')}</span>
        <span>
          <button class="action-pill ${actionClass}" onclick="togglePaymentStatus(${realIdx})">${actionLabel}</button>
        </span>
      </div>`;
    }).join('');
  }
 
  function updateKPIs() {
    const total   = paymentsData.reduce((s,p) => s + p.value, 0);
    const paid    = paymentsData.filter(p => p.status==='paid').reduce((s,p) => s + p.value, 0);
    const pending = paymentsData.filter(p => p.status==='pending').reduce((s,p) => s + p.value, 0);
    const nPaid   = paymentsData.filter(p => p.status==='paid').length;
    const nPend   = paymentsData.filter(p => p.status==='pending').length;
 
    const fmt = v => 'R$' + v.toFixed(2).replace('.',',');
    document.getElementById('kpi-total').textContent   = fmt(total);
    document.getElementById('kpi-paid').textContent    = fmt(paid);
    document.getElementById('kpi-pending').textContent = fmt(pending);
    document.getElementById('kpi-total-orders').textContent   = paymentsData.length + ' pedidos';
    document.getElementById('kpi-paid-orders').textContent    = nPaid + ' pedidos';
    document.getElementById('kpi-pending-orders').textContent = nPend + ' pedidos';
    updateMethodBreakdown();
  }
 
  function updateMethodBreakdown() {
    const methods = {};
    paymentsData.forEach(p => {
      if (!methods[p.method]) methods[p.method] = { total:0, paid:0, pending:0, count:0 };
      methods[p.method].total   += p.value;
      methods[p.method].count   += 1;
      methods[p.method][p.status] += p.value;
    });
 
    const icons = { PIX:'📱', 'Cartão':'💳', Boleto:'🧾' };
    const container = document.getElementById('methodBreakdown');
    container.innerHTML = Object.entries(methods).map(([name, m]) => {
      const paidPct    = m.total ? Math.round(m.paid/m.total*100) : 0;
      const pendPct    = m.total ? Math.round(m.pending/m.total*100) : 0;
      const fmt = v => 'R$' + v.toFixed(2).replace('.',',');
      return `<div class="method-card">
        <div class="method-icon">${icons[name]||'💰'}</div>
        <div class="method-info">
          <div class="method-name">${name}</div>
          <div class="method-count">${m.count} pagamento${m.count!==1?'s':''}</div>
        </div>
        <div class="method-total">${fmt(m.total)}</div>
        <div class="method-bar-wrap">
          <div class="method-bar-row">
            <div class="method-bar-bg"><div class="method-bar-fill green" style="width:${paidPct}%"></div></div>
            <div class="method-bar-label green"><span>${fmt(m.paid)}</span> Pagos</div>
          </div>
          <div class="method-bar-row">
            <div class="method-bar-bg"><div class="method-bar-fill yellow" style="width:${pendPct}%"></div></div>
            <div class="method-bar-label" style="color:#eab308"><span>${fmt(m.pending)}</span> Pendentes</div>
          </div>
        </div>
      </div>`;
    }).join('');
  }
 
  /* ── Init groups (open by default) ─────────── */
  ['g-perfil','g-corp','g-conta','g-sac'].forEach(id => {
    document.querySelector(`#${id} .sidebar-group-header`).classList.add('open');
    document.getElementById(`${id}-children`).classList.add('open');
  });

  /* ══════════════════════════════════════════════════════════
     PROFILE PAGE
  ══════════════════════════════════════════════════════════ */

  let profileData = {
    nome: 'Guest683',
    email: 'guest683@email.com',
    tel: '(13) 9 9999-0000',
    loc: 'São Paulo, SP',
  };

  function openProfilePage(tab) {
    document.getElementById('profilePage').classList.add('visible');
    document.getElementById('paymentsPage').classList.remove('visible');
    document.getElementById('orderPage').classList.remove('visible');
    document.getElementById('teamPage').classList.remove('visible');
    switchProfileTab(tab || 'meu-perfil');
  }

  function switchProfileTab(tab, btn) {
    // Update tab buttons
    document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    else document.querySelector(`.profile-tab[data-tab="${tab}"]`)?.classList.add('active');

    // Show/hide panels
    document.querySelectorAll('.profile-tab-panel').forEach(p => p.classList.add('hidden'));
    const panel = document.getElementById(`tab-${tab}`);
    if (panel) {
      panel.classList.remove('hidden');
      panel.style.animation = 'none';
      requestAnimationFrame(() => { panel.style.animation = ''; });
    }

    // Sync sidebar active item
    document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
    const sideEl = document.querySelector(`.sidebar-item[data-section="${tab}"]`);
    if (sideEl) sideEl.classList.add('active');
    document.getElementById('breadcrumb-current').textContent =
      tab === 'meu-perfil' ? 'Meu perfil' :
      tab === 'participacoes' ? 'Participações' : 'Meus momentos';
  }

  function openEditProfile() {
    document.getElementById('edit-nome').value  = profileData.nome;
    document.getElementById('edit-email').value = profileData.email;
    document.getElementById('edit-tel').value   = profileData.tel;
    document.getElementById('edit-loc').value   = profileData.loc;
    document.getElementById('editProfileModal').classList.add('visible');
  }

  function closeEditProfile(e) {
    if (e && e.target !== document.getElementById('editProfileModal')) return;
    document.getElementById('editProfileModal').classList.remove('visible');
  }

  function saveProfile() {
    const nome  = document.getElementById('edit-nome').value.trim();
    const email = document.getElementById('edit-email').value.trim();
    const tel   = document.getElementById('edit-tel').value.trim();
    const loc   = document.getElementById('edit-loc').value.trim();
    if (!nome) { showToast('⚠️ Nome é obrigatório!'); return; }
    profileData = { nome, email, tel, loc };
    // Update UI
    document.getElementById('profileName').textContent    = nome;
    document.getElementById('profileHandle').textContent  = '@' + (email.split('@')[0] || 'Email');
    document.getElementById('pi-nome').textContent  = nome;
    document.getElementById('pi-email').textContent = email;
    document.getElementById('pi-tel').textContent   = tel;
    document.getElementById('pi-loc').textContent   = loc;
    // Also update sidebar user name
    document.querySelector('.user-name').textContent = nome;
    document.getElementById('editProfileModal').classList.remove('visible');
    showToast('✅ Perfil atualizado com sucesso!');
  }

  /* ══════════════════════════════════════════════════════════
     TEAM PAGE
  ══════════════════════════════════════════════════════════ */

  const teamData = [
    { name:'Ana Jardim',    initials:'AJ', role:'CEO & Fundadora',  dept:'Gestão',     color:'linear-gradient(135deg,#f093fb,#f5576c)', online:true,  tasks:24, events:12, rating:5.0 },
    { name:'Rafael Melo',   initials:'RM', role:'CTO',              dept:'Tecnologia', color:'linear-gradient(135deg,#4facfe,#00f2fe)', online:true,  tasks:18, events:8,  rating:4.9 },
    { name:'Thiago Kosta',  initials:'TK', role:'Dev Full Stack',   dept:'Tecnologia', color:'linear-gradient(135deg,#43e97b,#38f9d7)', online:true,  tasks:31, events:5,  rating:4.8 },
    { name:'Claudia Neves', initials:'CN', role:'Head de Operações',dept:'Operações',  color:'linear-gradient(135deg,#fa709a,#fee140)', online:false, tasks:15, events:20, rating:4.9 },
    { name:'Bruno Dias',    initials:'BD', role:'Designer UX/UI',   dept:'Gestão',     color:'linear-gradient(135deg,#a18cd1,#fbc2eb)', online:true,  tasks:22, events:6,  rating:4.7 },
    { name:'Larissa Faria', initials:'LF', role:'Gestora de Eventos',dept:'Operações', color:'linear-gradient(135deg,#fccb90,#d57eeb)', online:true,  tasks:19, events:34, rating:5.0 },
    { name:'Pedro Camargo', initials:'PC', role:'Dev Backend',      dept:'Tecnologia', color:'linear-gradient(135deg,#2af598,#009efd)', online:false, tasks:27, events:3,  rating:4.6 },
    { name:'Juliana Ramos', initials:'JR', role:'Suporte SAC',      dept:'Operações',  color:'linear-gradient(135deg,#f7971e,#ffd200)', online:true,  tasks:9,  events:15, rating:4.8 },
  ];

  let teamFilter = 'all';
  let teamSearch = '';

  const deptClass = { 'Gestão':'gestao', 'Operações':'operacoes', 'Tecnologia':'tecnologia' };

  function openTeamPage() {
    document.getElementById('teamPage').classList.add('visible');
    document.getElementById('paymentsPage').classList.remove('visible');
    document.getElementById('orderPage').classList.remove('visible');
    renderTeamGrid();
  }

  function closeTeamPage() {
    document.getElementById('teamPage').classList.remove('visible');
    document.getElementById('breadcrumb-current').textContent = 'Feed';
  }

  function filterTeam(f, btn) {
    teamFilter = f;
    document.querySelectorAll('.team-toolbar .pay-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderTeamGrid();
  }

  function searchTeam(val) {
    teamSearch = val.toLowerCase();
    renderTeamGrid();
  }

  function renderTeamGrid() {
    const grid = document.getElementById('teamGrid');
    const filtered = teamData.filter(m => {
      const matchDept = teamFilter === 'all' || m.dept === teamFilter;
      const matchSearch = !teamSearch || m.name.toLowerCase().includes(teamSearch) || m.role.toLowerCase().includes(teamSearch);
      return matchDept && matchSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;padding:40px;text-align:center;color:var(--muted);font-size:13px">Nenhum membro encontrado.</div>`;
      return;
    }

    grid.innerHTML = filtered.map((m, i) => `
      <div class="team-card" style="animation-delay:${i * 0.05}s">
        <div class="team-avatar" style="background:${m.color}">
          ${m.initials}
          <div class="team-online-dot ${m.online ? 'online' : 'offline'}"></div>
        </div>
        <div class="team-name">${m.name}</div>
        <div class="team-role">${m.role}</div>
        <span class="team-dept-badge ${deptClass[m.dept]}">${m.dept}</span>
        <div class="team-divider"></div>
        <div class="team-card-meta">
          <div class="team-meta-item">
            <div class="team-meta-value">${m.tasks}</div>
            <div class="team-meta-label">Tarefas</div>
          </div>
          <div class="team-meta-item">
            <div class="team-meta-value">${m.events}</div>
            <div class="team-meta-label">Eventos</div>
          </div>
          <div class="team-meta-item">
            <div class="team-meta-value">${m.rating.toFixed(1)}</div>
            <div class="team-meta-label">Nota</div>
          </div>
        </div>
        <button class="team-contact-btn" onclick="showToast('💬 Abrindo chat com ${m.name}...')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          Contato
        </button>
      </div>
    `).join('');
  }
/* ── Feedback Page ─────────────────────────────────────── */
let currentRating = 0;

function openFeedbackPage() {
  document.getElementById('feedbackPage').classList.add('visible');
}

function closeFeedbackPage() {
  document.getElementById('feedbackPage').classList.remove('visible');
}

function selectCategory(btn) {
  document.querySelectorAll('.feedback-cat').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function setRating(val) {
  currentRating = val;
  const stars = document.querySelectorAll('.star-btn');
  const labels = ['Muito ruim', 'Ruim', 'Regular', 'Bom', 'Excelente!'];
  stars.forEach((s, i) => {
    s.classList.toggle('filled', i < val);
    s.style.color = i < val ? '#f59e0b' : 'var(--border)';
  });
  document.getElementById('feedbackRatingLabel').textContent = labels[val - 1];
}

function submitFeedback() {
  const titulo = document.getElementById('feedback-titulo').value.trim();
  const desc = document.getElementById('feedback-desc').value.trim();
  if (!titulo || !desc) { showToast('⚠️ Preencha título e descrição'); return; }
  if (!currentRating) { showToast('⚠️ Selecione uma avaliação'); return; }
  // Add to history list
  const cat = document.querySelector('.feedback-cat.active span:last-child').textContent;
  const catIcon = document.querySelector('.feedback-cat.active .feedback-cat-icon').textContent;
  const catClass = { 'Sugestão': 'sugestao', 'Problema': 'problema', 'Elogio': 'elogio', 'Dúvida': 'duvida' }[cat] || 'sugestao';
  const stars = '★'.repeat(currentRating) + '★'.repeat(5 - currentRating);
  const item = document.createElement('div');
  item.className = 'feedback-history-item';
  item.innerHTML = `
    <div class="feedback-hist-top">
      <span class="feedback-hist-cat ${catClass}">${catIcon} ${cat}</span>
      <div class="feedback-hist-stars">${'★'.repeat(currentRating)}<span style="color:var(--border)">${'★'.repeat(5 - currentRating)}</span></div>
    </div>
    <div class="feedback-hist-text">${titulo}</div>
    <div class="feedback-hist-meta">Você · Agora</div>
  `;
  document.getElementById('feedbackHistoryList').prepend(item);
  // Reset form
  document.getElementById('feedback-titulo').value = '';
  document.getElementById('feedback-desc').value = '';
  document.getElementById('feedback-nome').value = '';
  document.getElementById('feedback-email').value = '';
  currentRating = 0;
  setRating(0);
  document.querySelectorAll('.star-btn').forEach(s => s.style.color = 'var(--border)');
  document.getElementById('feedbackRatingLabel').textContent = 'Clique nas estrelas para avaliar';
  showToast('✅ Feedback enviado com sucesso!');
}

/* ── Fale Conosco Page ─────────────────────────────────── */
function openFaleConoscoPage() {
  document.getElementById('faleConoscoPage').classList.add('visible');
}

function closeFaleConoscoPage() {
  document.getElementById('faleConoscoPage').classList.remove('visible');
}

function submitFaleConosco() {
  const email = document.getElementById('fc-email').value.trim();
  const nome = document.getElementById('fc-nome').value.trim();
  const mensagem = document.getElementById('fc-mensagem').value.trim();
  if (!email || !nome || !mensagem) { showToast('⚠️ Preencha os campos obrigatórios'); return; }
  document.getElementById('fc-email').value = '';
  document.getElementById('fc-nome').value = '';
  document.getElementById('fc-sobrenome').value = '';
  document.getElementById('fc-tel').value = '';
  document.getElementById('fc-mensagem').value = '';
  showToast('✅ Mensagem enviada com sucesso!');
}

/* ══════════════════════════════════════════════════════════
   FLUXO PAGE
══════════════════════════════════════════════════════════ */

function openFluxoPage() {
  document.getElementById('fluxoPage').classList.add('visible');
  // Close other overlay pages
  document.getElementById('paymentsPage').classList.remove('visible');
  document.getElementById('orderPage').classList.remove('visible');
  document.getElementById('teamPage').classList.remove('visible');
  document.getElementById('profilePage').classList.remove('visible');
  document.getElementById('feedbackPage').classList.remove('visible');
  document.getElementById('faleConoscoPage').classList.remove('visible');
  renderFluxo();
}

function closeFluxoPage() {
  document.getElementById('fluxoPage').classList.remove('visible');
  document.getElementById('breadcrumb-current').textContent = 'Feed';
}

function selectFluxoPeriod(btn, label) {
  document.querySelectorAll('.fluxo-period-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  showToast(`📊 Período: ${label}`);
  renderFluxo();
}

function renderFluxo() {
  renderFluxoBars();
  renderFluxoDonut();
}

/* ── Bar list ─────────────────────────────── */
const fluxoEvents = [
  { name: 'Museu do café',    pct: 72 },
  { name: 'Amaze',            pct: 58 },
  { name: 'BGS',              pct: 45 },
  { name: 'Hop Hari',         pct: 60 },
  { name: 'Museu catavento',  pct: 20 },
  { name: 'Aquário',          pct: 25 },
];

function renderFluxoBars() {
  const el = document.getElementById('fluxoBarList');
  if (!el) return;
  el.innerHTML = fluxoEvents.map(e => `
    <div class="fluxo-bar-item">
      <div class="fluxo-bar-name" title="${e.name}">${e.name}</div>
      <div class="fluxo-bar-bg">
        <div class="fluxo-bar-fill" style="width:${e.pct}%"></div>
      </div>
      <div class="fluxo-bar-pct">${e.pct}%</div>
    </div>
  `).join('');
}

/* ── Donut chart ──────────────────────────── */
const donutData = [
  { name: 'BGS',   pct: 22.8, color: '#111827' },
  { name: 'Amaze', pct: 13.9, color: '#60a5fa' },
  { name: 'Aquário', pct: 11.2, color: '#4ade80' },
  { name: 'Outros', pct: 52.1, color: '#e5e7eb' },
];

function renderFluxoDonut() {
  const canvas = document.getElementById('fluxoDonut');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = 70, cy = 70, r = 54, inner = 34;
  ctx.clearRect(0, 0, 140, 140);

  let startAngle = -Math.PI / 2;
  donutData.forEach(d => {
    const sweep = (d.pct / 100) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startAngle, startAngle + sweep);
    ctx.closePath();
    ctx.fillStyle = d.color;
    ctx.fill();
    startAngle += sweep;
  });

  // Punch inner hole
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, 2 * Math.PI);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Legend
  const leg = document.getElementById('fluxoLegend');
  if (leg) {
    leg.innerHTML = donutData.filter(d => d.name !== 'Outros').map(d => `
      <div class="fluxo-legend-item">
        <div class="fluxo-legend-dot" style="background:${d.color}"></div>
        <div class="fluxo-legend-name">${d.name}</div>
        <div class="fluxo-legend-pct">${d.pct}%</div>
      </div>
    `).join('');
  }
}

/* ── Sparklines ───────────────────────────── */

/* ══════════════════════════════════════════════════════════
   MEUS CARTÕES PAGE
══════════════════════════════════════════════════════════ */

let cartoesData = [
  { id: 1, number: '', name: '', month: '', year: '', cvv: '' },
  { id: 2, number: '', name: '', month: '', year: '', cvv: '' },
];
let nextCartaoId = 3;

function openCartoesPage() {
  document.getElementById('cartoesPage').classList.add('visible');
  document.getElementById('paymentsPage').classList.remove('visible');
  document.getElementById('orderPage').classList.remove('visible');
  document.getElementById('teamPage').classList.remove('visible');
  document.getElementById('profilePage').classList.remove('visible');
  document.getElementById('feedbackPage').classList.remove('visible');
  document.getElementById('faleConoscoPage').classList.remove('visible');
  const fp = document.getElementById('fluxoPage'); if(fp) fp.classList.remove('visible');
  renderCartoes();
}

function closeCartoesPage() {
  document.getElementById('cartoesPage').classList.remove('visible');
  document.getElementById('breadcrumb-current').textContent = 'Feed';
}

function addCartao() {
  cartoesData.push({ id: nextCartaoId++, number: '', name: '', month: '', year: '', cvv: '' });
  renderCartoes();
  // scroll to new card
  setTimeout(() => {
    const items = document.querySelectorAll('.cartao-item');
    if (items.length) items[items.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 50);
}

function removeCartao(id) {
  cartoesData = cartoesData.filter(c => c.id !== id);
  renderCartoes();
  showToast('🗑️ Cartão removido');
}

function saveCartao(id) {
  const num  = document.getElementById(`cn-${id}`).value.trim();
  const name = document.getElementById(`ch-${id}`).value.trim();
  const mon  = document.getElementById(`cm-${id}`).value.trim();
  const yr   = document.getElementById(`cy-${id}`).value.trim();
  if (!num || !name || !mon || !yr) { showToast('⚠️ Preencha os campos obrigatórios'); return; }
  const c = cartoesData.find(c => c.id === id);
  if (c) { c.number = num; c.name = name; c.month = mon; c.year = yr; }
  renderCartoes();
  showToast('✅ Cartão salvo com sucesso!');
}

function updateCartaoPreview(id) {
  // live update visual (number display)
  const numEl = document.getElementById(`prev-num-${id}`);
  const holderEl = document.getElementById(`prev-holder-${id}`);
  if (numEl) {
    const raw = document.getElementById(`cn-${id}`)?.value.replace(/\D/g,'') || '';
    const groups = raw.match(/.{1,4}/g) || [];
    numEl.textContent = groups.join(' ') || '•••• •••• •••• ••••';
  }
  if (holderEl) {
    holderEl.textContent = document.getElementById(`ch-${id}`)?.value.toUpperCase() || 'NOME DO TITULAR';
  }
}

function maskCardNumber(input) {
  let v = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = v.replace(/(.{4})/g, '$1 ').trim();
  const id = input.dataset.cartaoId;
  updateCartaoPreview(id);
}

function renderCartoes() {
  const container = document.getElementById('cartoesList');
  if (!container) return;

  const cardsHtml = cartoesData.map((c, i) => `
    <div class="cartao-item" style="animation-delay:${i * 0.06}s">

      <!-- Card visuals -->
      <div class="cartao-visual-wrap">
        <!-- Front -->
        <div class="cartao-face front">
          <div class="cartao-brand">BANK NAME<span>Credit</span></div>
          <div class="cartao-chip"></div>
          <div class="cartao-nfc">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/></svg>
          </div>
          <div class="cartao-number-mini" id="prev-num-${c.id}">${c.number || '•••• •••• •••• ••••'}</div>
          <div class="cartao-holder-mini" id="prev-holder-${c.id}">${c.name ? c.name.toUpperCase() : 'NOME DO TITULAR'}</div>
        </div>
        <!-- Back -->
        <div class="cartao-face back">
          <div class="cartao-magstripe"></div>
          <div class="cartao-sigstrip"></div>
          <div class="cartao-cvv-mini">CVV</div>
        </div>
      </div>

      <!-- Form -->
      <div class="cartao-form">
        <div class="cartao-field">
          <label>Número do cartão <span class="req">*</span></label>
          <input class="cartao-input" id="cn-${c.id}" data-cartao-id="${c.id}"
            type="text" placeholder="" maxlength="19"
            value="${c.number}"
            oninput="maskCardNumber(this)">
        </div>
        <div class="cartao-field">
          <label>Nome impresso no cartão <span class="req">*</span></label>
          <input class="cartao-input" id="ch-${c.id}" data-cartao-id="${c.id}"
            type="text" placeholder=""
            value="${c.name}"
            oninput="updateCartaoPreview(${c.id})">
        </div>
        <div class="cartao-form-row">
          <div class="cartao-field">
            <label>Mês de vencimento <span class="req">*</span></label>
            <input class="cartao-input" id="cm-${c.id}" type="text" placeholder=""
              maxlength="2" value="${c.month}"
              oninput="this.value=this.value.replace(/\D/g,'')">
          </div>
          <div class="cartao-field">
            <label>Ano de vencimento <span class="req">*</span></label>
            <input class="cartao-input" id="cy-${c.id}" type="text" placeholder=""
              maxlength="4" value="${c.year}"
              oninput="this.value=this.value.replace(/\D/g,'')">
          </div>
          <div class="cartao-field">
            <label>Código de Segurança <span class="req">*</span></label>
            <input class="cartao-input" id="ccvv-${c.id}" type="text" placeholder=""
              maxlength="4"
              oninput="this.value=this.value.replace(/\D/g,'')">
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end">
          <button class="cartao-add-btn" onclick="saveCartao(${c.id})">Adicionar</button>
        </div>
      </div>

      <!-- Remove -->
      <button class="cartao-remove-btn" onclick="removeCartao(${c.id})" title="Remover cartão">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
      </button>

    </div>
  `).join('');

  container.innerHTML = `
    <div class="cartoes-grid">
      ${cardsHtml}
      <button class="cartao-add-new" onclick="addCartao()">
        <div class="cartao-add-new-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </div>
        <div class="cartao-add-new-label">Adicionar Cartão</div>
      </button>
    </div>
  `;
}
