(function () {
  const STORAGE_KEY = 'rebrew_demo_state_v1';
  const REWARD_THRESHOLD = 300;
  const REWARD_VALUE_VND = 30000;

  const PRODUCTS = [
    {
      id: 'loop-cup',
      name: 'Re-Brew Loop Cup',
      specShort: '320 ml / Cacao',
      specHome: '320 ml',
      price: 249000,
      hasArrow: true,
      materialNote: 'Made with 35% spent coffee grounds collected from Saigon cafés.',
      description: 'Double-walled reusable travel cup designed for warm morning brews and iced afternoons. Finished with a matte forest lid and a warm natural coffee aroma.',
      variants: [
        { name: 'Cacao', color: '#5A3A29', image: 'assets/loop-cup-cacao.jpg' },
        { name: 'Olive', color: '#7D8468', image: 'assets/loop-cup-olive.jpg' }
      ]
    },
    {
      id: 'grounds-coaster-set',
      name: 'Grounds Coaster Set',
      specShort: 'Set of 2 / Mocha',
      specHome: 'Set of 2',
      price: 129000,
      hasArrow: false,
      materialNote: 'Pressed with ~40g of dried coffee grounds per coaster pair.',
      description: 'Two thick, water-resistant coasters with a tactile speckled grain that softens every table surface and catches condensation cleanly.',
      variants: [
        { name: 'Mocha', color: '#4B3326', image: 'assets/coaster-set.jpg' }
      ]
    },
    {
      id: 'sprout-planter',
      name: 'Sprout Planter',
      specShort: '8 cm / Earth',
      specHome: '8 cm',
      price: 179000,
      hasArrow: false,
      materialNote: 'Biopolymer blend using upcycled robusta grounds.',
      description: 'A calm cylindrical desk planter sized for small tropicals and succulents. Pairs organic speckled texture with clean minimalist proportions.',
      variants: [
        { name: 'Earth', color: '#78553D', image: 'assets/sprout-planter.jpg' }
      ]
    },
    {
      id: 'daily-soap-tray',
      name: 'Daily Soap Tray',
      specShort: '10 cm / Cacao',
      specHome: '10 cm',
      price: 119000,
      hasArrow: false,
      materialNote: 'Naturally hydrophobic coffee-composite finish for humid bathrooms.',
      description: 'Deep drainage ridges keep handmade bar soap dry between uses. Warm dark cacao speckles elevate daily sink rituals without plastic.',
      variants: [
        { name: 'Cacao', color: '#462F24', image: 'assets/soap-tray.jpg' }
      ]
    }
  ];

  const DEFAULT_STATE = {
    points: 240,
    vouchers: 0,
    useVoucherInBag: false,
    cart: [],
    activity: [
      { id: 'act-1', title: 'Product return', date: '14 Dec 2026', points: 100 },
      { id: 'act-2', title: 'Shop purchase', date: '08 Dec 2026', points: 90 },
      { id: 'act-3', title: 'Welcome bonus', date: '02 Dec 2026', points: 50 }
    ]
  };

  let state = loadState();
  let activeTab = 'home';
  let activeDetail = { productId: null, variantIdx: 0, qty: 1 };
  let toastTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors in restricted iframes
    }
  }

  function formatVND(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' \u20AB';
  }

  function formatTodayDate() {
    const d = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = String(d.getDate()).padStart(2, '0');
    return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // Header & Tab Switching
  function setTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    document.getElementById(`screen-${tab}`).classList.add('active');

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    const headerLeft = document.getElementById('headerLeft');
    if (tab === 'home') {
      headerLeft.innerHTML = `
        <a href="#home" class="brand-mark" id="brandLink" aria-label="Re-Brew Home">
          <svg class="brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M16.8 6.8C13.5 9.8 10.5 14.2 7.2 17.2" />
            <path d="M12.5 11.5c-.5.5-1 .9-1.5 1.3" />
          </svg>
          <span class="brand-name">Re-Brew</span>
        </a>`;
    } else if (tab === 'shop') {
      headerLeft.innerHTML = `<span class="page-header-title">Shop</span>`;
    } else if (tab === 'wallet') {
      headerLeft.innerHTML = `<span class="page-header-title">Wallet</span>`;
    } else if (tab === 'recycle') {
      headerLeft.innerHTML = `<span class="page-header-title">Recycle</span>`;
    }

    document.getElementById('screenScroll').scrollTop = 0;
    if (tab === 'wallet') renderWallet();
  }

  // Render Shop Grid
  function renderShop() {
    const grid = document.getElementById('productGrid');
    document.getElementById('productCountPill').textContent = `${PRODUCTS.length} PRODUCTS`;
    grid.innerHTML = PRODUCTS.map((p) => `
      <button type="button" class="product-card" data-product-id="${p.id}">
        <div class="product-thumb">
          <img src="${p.variants[0].image}" alt="${p.name}" />
        </div>
        <div class="product-name">${p.name}</div>
        <div class="product-spec">${p.specShort}</div>
        <div class="product-price-row">
          <span class="product-price">${formatVND(p.price)}</span>
          ${p.hasArrow ? `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>
            </svg>` : ''}
        </div>
      </button>
    `).join('');

    grid.querySelectorAll('.product-card').forEach((card) => {
      card.addEventListener('click', () => openProductDetail(card.dataset.productId));
    });
  }

  // Render Wallet
  function renderWallet() {
    document.getElementById('walletPoints').textContent = `${state.points} pts`;

    const remaining = Math.max(0, REWARD_THRESHOLD - state.points);
    const pct = Math.min(100, Math.round((state.points / REWARD_THRESHOLD) * 100));

    document.getElementById('walletProgressFill').style.width = `${pct}%`;
    document.getElementById('walletProgressTrack').setAttribute('aria-valuenow', String(Math.min(state.points, REWARD_THRESHOLD)));

    const caption = document.getElementById('walletCaption');
    const redeemBar = document.getElementById('redeemBar');
    const redeemBtn = document.getElementById('redeemBtn');

    if (state.points >= REWARD_THRESHOLD) {
      caption.textContent = `You unlocked a 30.000 \u20AB reward voucher.`;
      redeemBar.style.display = 'flex';
      document.getElementById('redeemNote').textContent =
        state.vouchers > 0 ? `${state.vouchers} voucher ready in bag` : 'Ready to redeem for 30.000 \u20AB off';
      redeemBtn.textContent = 'Redeem 300 pts';
    } else if (state.vouchers > 0) {
      caption.textContent = `${remaining} points to your next 30.000 \u20AB reward.`;
      redeemBar.style.display = 'flex';
      document.getElementById('redeemNote').textContent = `${state.vouchers} \u00D7 30.000 \u20AB voucher ready`;
      redeemBtn.style.display = 'none';
    } else {
      caption.textContent = `${remaining} points to a 30.000 \u20AB reward.`;
      redeemBar.style.display = 'none';
    }

    if (state.points >= REWARD_THRESHOLD) {
      redeemBtn.style.display = 'inline-block';
    }

    const list = document.getElementById('activityList');
    list.innerHTML = state.activity.map((item) => {
      const sign = item.points >= 0 ? '+' : '';
      const cls = item.points < 0 ? 'activity-pts spent' : 'activity-pts';
      return `
        <div class="activity-row">
          <div>
            <div class="activity-title">${item.title}</div>
            <div class="activity-date">${item.date}</div>
          </div>
          <div class="${cls}">${sign}${item.points} pts</div>
        </div>`;
    }).join('');
  }

  // Bag badge
  function updateBagBadge() {
    const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const badge = document.getElementById('bagBadge');
    badge.textContent = String(count);
    badge.classList.toggle('hidden', count === 0);
  }

  // Sheets
  function openSheet(id) {
    document.getElementById(id).classList.add('open');
  }

  function closeSheet(id) {
    document.getElementById(id).classList.remove('open');
  }

  function openProductDetail(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    activeDetail = { productId, variantIdx: 0, qty: 1 };
    renderProductDetail();
    openSheet('productSheet');
  }

  function renderProductDetail() {
    const product = PRODUCTS.find((p) => p.id === activeDetail.productId);
    const variant = product.variants[activeDetail.variantIdx];
    const body = document.getElementById('productSheetBody');
    document.getElementById('productSheetTitle').textContent = 'Product details';

    body.innerHTML = `
      <div class="detail-image">
        <img src="${variant.image}" alt="${product.name} - ${variant.name}" />
      </div>
      <div class="detail-head">
        <h3 class="detail-name">${product.name}</h3>
        <div class="detail-price">${formatVND(product.price)}</div>
      </div>
      <span class="detail-spec-pill">${product.specHome} &middot; ${variant.name}</span>
      <p class="detail-desc">${product.description}</p>

      ${product.variants.length > 1 ? `
        <div class="variant-section">
          <div class="field-label">Finish</div>
          <div class="variant-chips">
            ${product.variants.map((v, idx) => `
              <button type="button" class="variant-chip ${idx === activeDetail.variantIdx ? 'active' : ''}" data-variant-idx="${idx}">
                <span class="variant-dot" style="background:${v.color}"></span>
                ${v.name}
              </button>
            `).join('')}
          </div>
        </div>` : ''}

      <div class="impact-strip">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; color:var(--forest);">
          <path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/>
          <path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>
        </svg>
        <span>${product.materialNote} Return when worn for <strong>+100 pts</strong>.</span>
      </div>

      <div class="detail-footer">
        <div class="qty-stepper">
          <button type="button" class="qty-btn" id="detailQtyMinus" aria-label="Decrease quantity">&minus;</button>
          <span class="qty-val">${activeDetail.qty}</span>
          <button type="button" class="qty-btn" id="detailQtyPlus" aria-label="Increase quantity">+</button>
        </div>
        <button type="button" class="btn-forest" id="addToBagBtn">
          Add to bag &middot; ${formatVND(product.price * activeDetail.qty)}
        </button>
      </div>
    `;

    body.querySelectorAll('.variant-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDetail.variantIdx = Number(btn.dataset.variantIdx);
        renderProductDetail();
      });
    });

    document.getElementById('detailQtyMinus').addEventListener('click', () => {
      if (activeDetail.qty > 1) {
        activeDetail.qty -= 1;
        renderProductDetail();
      }
    });

    document.getElementById('detailQtyPlus').addEventListener('click', () => {
      activeDetail.qty += 1;
      renderProductDetail();
    });

    document.getElementById('addToBagBtn').addEventListener('click', () => {
      addToBag(product.id, variant.name, variant.image, product.price, activeDetail.qty);
      closeSheet('productSheet');
      showToast(`Added ${activeDetail.qty} \u00D7 ${product.name}`);
    });
  }

  function addToBag(productId, variantName, image, price, qty) {
    const existing = state.cart.find((i) => i.productId === productId && i.variantName === variantName);
    if (existing) {
      existing.qty += qty;
    } else {
      const p = PRODUCTS.find((item) => item.id === productId);
      state.cart.push({ productId, name: p.name, variantName, image, price, qty });
    }
    saveState();
    updateBagBadge();
  }

  function renderBag() {
    const body = document.getElementById('bagSheetBody');
    if (state.cart.length === 0) {
      body.innerHTML = `
        <div class="bag-empty">
          <div class="bag-empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>
            </svg>
          </div>
          <h3>Your bag is empty</h3>
          <p>Explore everyday essentials made with spent coffee grounds.</p>
          <button type="button" class="btn-sage" id="emptyBagShopBtn">Browse collection</button>
        </div>
      `;
      document.getElementById('emptyBagShopBtn').addEventListener('click', () => {
        closeSheet('bagSheet');
        setTab('shop');
      });
      return;
    }

    const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const discount = state.useVoucherInBag && state.vouchers > 0 ? Math.min(REWARD_VALUE_VND, subtotal) : 0;
    const total = Math.max(0, subtotal - discount);
    const earnPts = Math.max(10, Math.round(total / 2800 / 10) * 10);

    body.innerHTML = `
      <div>
        ${state.cart.map((item, idx) => `
          <div class="cart-item">
            <div class="cart-thumb"><img src="${item.image}" alt="${item.name}" /></div>
            <div class="cart-info">
              <div class="cart-name">${item.name}</div>
              <div class="cart-variant">${item.variantName}</div>
              <div class="cart-bottom">
                <span class="cart-price">${formatVND(item.price * item.qty)}</span>
                <div class="cart-qty">
                  <button type="button" data-cart-dec="${idx}" aria-label="Decrease">&minus;</button>
                  <span>${item.qty}</span>
                  <button type="button" data-cart-inc="${idx}" aria-label="Increase">+</button>
                </div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      ${state.vouchers > 0 ? `
        <button type="button" class="voucher-toggle" id="toggleVoucherBtn">
          <span>Use 30.000 \u20AB reward voucher (${state.vouchers} left)</span>
          <span>${state.useVoucherInBag ? 'Applied \u2713' : 'Apply'}</span>
        </button>
      ` : ''}

      <div class="summary-box">
        <div class="summary-row"><span>Subtotal</span><span>${formatVND(subtotal)}</span></div>
        ${discount > 0 ? `<div class="summary-row"><span>Reward voucher</span><span>&minus;${formatVND(discount)}</span></div>` : ''}
        <div class="summary-row total"><span>Total</span><span>${formatVND(total)}</span></div>
      </div>

      <div class="earn-hint">You'll earn <strong>+${earnPts} pts</strong> in your Grounds wallet.</div>

      <div style="margin-top: 14px;">
        <button type="button" class="btn-forest" id="checkoutBtn">Place demo order</button>
      </div>
    `;

    body.querySelectorAll('[data-cart-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cartDec);
        state.cart[idx].qty -= 1;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        saveState();
        updateBagBadge();
        renderBag();
      });
    });

    body.querySelectorAll('[data-cart-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cartInc);
        state.cart[idx].qty += 1;
        saveState();
        updateBagBadge();
        renderBag();
      });
    });

    const toggleVoucherBtn = document.getElementById('toggleVoucherBtn');
    if (toggleVoucherBtn) {
      toggleVoucherBtn.addEventListener('click', () => {
        state.useVoucherInBag = !state.useVoucherInBag;
        saveState();
        renderBag();
      });
    }

    document.getElementById('checkoutBtn').addEventListener('click', () => {
      if (state.useVoucherInBag && state.vouchers > 0) {
        state.vouchers -= 1;
        state.useVoucherInBag = false;
      }
      state.points += earnPts;
      state.activity.unshift({
        id: 'act-' + Date.now(),
        title: 'Shop purchase',
        date: formatTodayDate(),
        points: earnPts
      });
      state.cart = [];
      saveState();
      updateBagBadge();
      renderWallet();
      closeSheet('bagSheet');
      showToast(`Order placed! +${earnPts} pts added to wallet.`);
    });
  }

  function simulateReturn() {
    state.points += 100;
    state.activity.unshift({
      id: 'act-' + Date.now(),
      title: 'Product return',
      date: formatTodayDate(),
      points: 100
    });
    saveState();
    renderWallet();
    closeSheet('dropoffSheet');
    showToast('Return logged! +100 pts added to your wallet.');
  }

  // Event Bindings
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });

  document.getElementById('headerLeft').addEventListener('click', (e) => {
    if (e.target.closest('#brandLink')) {
      e.preventDefault();
      setTab('home');
    }
  });

  document.getElementById('shopCollectionBtn').addEventListener('click', () => setTab('shop'));
  document.getElementById('favoriteProductBtn').addEventListener('click', () => openProductDetail('loop-cup'));
  document.getElementById('walletToRecycleBtn').addEventListener('click', () => setTab('recycle'));
  document.getElementById('viewRewardsBtn').addEventListener('click', () => setTab('wallet'));

  document.getElementById('openBagBtn').addEventListener('click', () => {
    renderBag();
    openSheet('bagSheet');
  });

  document.getElementById('openDropoffBtn').addEventListener('click', () => openSheet('dropoffSheet'));
  document.getElementById('simulateReturnQuickBtn').addEventListener('click', simulateReturn);
  document.getElementById('confirmSimReturnBtn').addEventListener('click', simulateReturn);

  document.getElementById('redeemBtn').addEventListener('click', () => {
    if (state.points < REWARD_THRESHOLD) return;
    state.points -= REWARD_THRESHOLD;
    state.vouchers += 1;
    state.useVoucherInBag = true;
    state.activity.unshift({
      id: 'act-' + Date.now(),
      title: '30.000 \u20AB reward voucher',
      date: formatTodayDate(),
      points: -REWARD_THRESHOLD
    });
    saveState();
    renderWallet();
    showToast('30.000 \u20AB voucher unlocked for your bag!');
  });

  document.getElementById('resetDemoBtn').addEventListener('click', () => {
    state = structuredClone(DEFAULT_STATE);
    saveState();
    updateBagBadge();
    renderWallet();
    showToast('Demo data restored to 240 pts.');
  });

  document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => closeSheet(btn.dataset.closeSheet));
  });

  document.querySelectorAll('.sheet-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.sheet-backdrop.open').forEach((s) => s.classList.remove('open'));
    }
  });

  // Init
  renderShop();
  renderWallet();
  updateBagBadge();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
