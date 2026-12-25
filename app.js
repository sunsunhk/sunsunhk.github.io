/* ==========================================================================
   SUN SUN LEARNING CENTER 莘莘學社 — Interactive Logic
   ========================================================================== */

(function () {
  'use strict';

  function formatHKD(num) {
    return 'HK$' + Number(num).toLocaleString('en-HK');
  }

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Program Category Filter & Standard / Grassroots Pricing Switch
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const tierButtons = document.querySelectorAll('.tier-btn');
  const programCards = document.querySelectorAll('.program-card');
  let activeTier = 'standard';

  function updateCardPrices() {
    programCards.forEach((card) => {
      const labelEl = card.querySelector('.price-label');
      const valueEl = card.querySelector('.price-value');
      const noteEl = card.querySelector('.price-note');
      if (!labelEl || !valueEl || !noteEl) return;

      // Quote-on-request card (Parent workshops / school talks)
      if (card.dataset.quote === 'true') {
        labelEl.textContent = '合作收費';
        valueEl.textContent = '歡迎查詢報價';
        noteEl.textContent = '按主題、時數及人數度身報價（含講義及教材）';
        return;
      }

      const std = Number(card.dataset.std || 0);
      const grs = Number(card.dataset.grs || std);
      const unit = card.dataset.unit || '';
      const hasDiscount = grs < std;

      if (activeTier === 'grassroots' && hasDiscount) {
        const diff = std - grs;
        labelEl.textContent = '基層家庭優惠價';
        valueEl.innerHTML = `${formatHKD(grs)}<span class="price-unit">${unit}</span>`;
        noteEl.textContent = `原價 ${formatHKD(std)} · 節省 ${formatHKD(diff)}`;
      } else if (activeTier === 'grassroots' && !hasDiscount) {
        labelEl.textContent = '統一收費';
        valueEl.innerHTML = `${formatHKD(std)}<span class="price-unit">${unit}</span>`;
        noteEl.textContent = '透明統一時薪收費，不設額外中介費';
      } else {
        labelEl.textContent = card.dataset.id === 'home-tutor' ? '標準時薪' : '標準收費';
        valueEl.innerHTML = `${formatHKD(std)}<span class="price-unit">${unit}</span>`;
        if (hasDiscount) {
          noteEl.textContent = `基層家庭優惠 ${formatHKD(grs)}${unit.replace('（4堂）', '').replace('（1小時）', '')}`;
        } else {
          noteEl.textContent = '透明統一收費，不設額外中介費';
        }
      }
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });

      programCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTier = btn.dataset.tier || 'standard';
      tierButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-pressed', String(isCurrent));
      });
      updateCardPrices();
    });
  });

  updateCardPrices();

  /* ------------------------------------------------------------------------
     3. Quick Select Program -> Scroll & Prefill Contact Form
     ------------------------------------------------------------------------ */
  const interestInput = document.getElementById('interest-program');
  const feeTypeSelect = document.getElementById('fee-type');
  const notesTextarea = document.getElementById('inquiry-notes');

  document.querySelectorAll('.select-program-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.program-card');
      if (!card || !interestInput) return;
      const name = card.dataset.name || '';
      interestInput.value = name;
      if (feeTypeSelect) {
        if (card.dataset.quote === 'true') {
          feeTypeSelect.value = '家長工作坊／學校機構報價';
        } else {
          feeTypeSelect.value = activeTier === 'grassroots'
            ? '基層家庭優惠價（查詢申請）'
            : '標準收費';
        }
      }
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => interestInput.focus(), 450);
    });
  });

  /* ------------------------------------------------------------------------
     4. Interactive Monthly Fee Estimator
     ------------------------------------------------------------------------ */
  const calcGrassrootsToggle = document.getElementById('calc-grassroots-toggle');
  const calcOptionRows = document.querySelectorAll('.calc-option');
  const summaryListEl = document.getElementById('calc-summary-list');
  const summaryTierEl = document.getElementById('summary-tier-text');
  const totalAmountEl = document.getElementById('calc-total-amount');
  const savingRowEl = document.getElementById('calc-saving-row');
  const savingAmountEl = document.getElementById('calc-saving-amount');
  const applyCalcBtn = document.getElementById('apply-calc-to-form-btn');

  let lastCalcSummary = { items: [], total: 0, saving: 0, isGrassroots: false };

  function recalculateEstimate() {
    const isGrassroots = Boolean(calcGrassrootsToggle && calcGrassrootsToggle.checked);
    let total = 0;
    let totalStd = 0;
    const selectedItems = [];

    calcOptionRows.forEach((row) => {
      const checkbox = row.querySelector('input[type="checkbox"]');
      const priceEl = row.querySelector('.calc-option-price');
      const nameEl = row.querySelector('.calc-option-name');
      const std = Number(row.dataset.std || 0);
      const grs = Number(row.dataset.grs || std);
      const activePrice = isGrassroots ? grs : std;

      if (priceEl) {
        priceEl.textContent = formatHKD(activePrice);
      }

      const checked = Boolean(checkbox && checkbox.checked);
      row.classList.toggle('is-selected', checked);

      if (checked && nameEl) {
        total += activePrice;
        totalStd += std;
        selectedItems.push({ name: nameEl.textContent.trim(), price: activePrice });
      }
    });

    const saving = Math.max(0, totalStd - total);
    lastCalcSummary = { items: selectedItems, total, saving, isGrassroots };

    if (summaryTierEl) {
      summaryTierEl.textContent = isGrassroots
        ? '目前套用：基層家庭優惠價'
        : '目前套用：標準收費';
    }

    if (summaryListEl) {
      if (selectedItems.length === 0) {
        summaryListEl.innerHTML = '<li class="summary-empty">請於左側勾選至少一項課程或輔導服務</li>';
      } else {
        summaryListEl.innerHTML = selectedItems
          .map((item) => `<li><span>${item.name}</span><strong>${formatHKD(item.price)}</strong></li>`)
          .join('');
      }
    }

    if (totalAmountEl) {
      totalAmountEl.textContent = formatHKD(total);
    }

    if (savingRowEl && savingAmountEl) {
      if (isGrassroots && saving > 0) {
        savingRowEl.style.display = 'flex';
        savingAmountEl.textContent = '-' + formatHKD(saving) + ' / 月';
      } else {
        savingRowEl.style.display = 'none';
      }
    }
  }

  if (calcGrassrootsToggle) {
    calcGrassrootsToggle.addEventListener('change', recalculateEstimate);
  }
  calcOptionRows.forEach((row) => {
    const cb = row.querySelector('input[type="checkbox"]');
    if (cb) cb.addEventListener('change', recalculateEstimate);
  });
  recalculateEstimate();

  if (applyCalcBtn) {
    applyCalcBtn.addEventListener('click', () => {
      if (!interestInput) return;
      if (lastCalcSummary.items.length === 0) {
        interestInput.value = '希望由導師推薦合適課程組合';
      } else {
        interestInput.value = lastCalcSummary.items.map((i) => i.name).join(' ＋ ');
      }
      if (feeTypeSelect) {
        feeTypeSelect.value = lastCalcSummary.isGrassroots
          ? '基層家庭優惠價（查詢申請）'
          : '標準收費';
      }
      if (notesTextarea && lastCalcSummary.items.length > 0) {
        const tierLabel = lastCalcSummary.isGrassroots ? '基層家庭優惠價' : '標準收費';
        notesTextarea.value = `【學費試算組合】${tierLabel}｜預算每月合計 ${formatHKD(lastCalcSummary.total)}` +
          (lastCalcSummary.saving > 0 ? `（基層優惠節省 ${formatHKD(lastCalcSummary.saving)}）` : '') +
          '。希望預約初步諮詢及了解名額。';
      }
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => document.getElementById('parent-name')?.focus(), 450);
    });
  }

  /* ------------------------------------------------------------------------
     5. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      if (!item) return;
      const willOpen = !item.classList.contains('is-open');
      document.querySelectorAll('.faq-item').forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Inquiry Form Validation & Summary Generator
     ------------------------------------------------------------------------ */
  const form = document.getElementById('inquiry-form');
  const resultBox = document.getElementById('form-result');
  const previewTextEl = document.getElementById('inquiry-preview-text');
  const copyBtn = document.getElementById('copy-inquiry-btn');

  function setError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const parentName = document.getElementById('parent-name').value.trim();
      const contactPhone = document.getElementById('contact-phone').value.trim();
      const childGrade = document.getElementById('child-grade').value;
      const feeType = document.getElementById('fee-type').value;
      const interestProgram = document.getElementById('interest-program').value.trim();
      const inquiryNotes = document.getElementById('inquiry-notes').value.trim();

      let valid = true;
      setError('err-parent-name', '');
      setError('err-contact-phone', '');
      setError('err-interest-program', '');

      if (!parentName) {
        setError('err-parent-name', '請填寫家長或聯絡人稱呼');
        valid = false;
      }
      if (!contactPhone || contactPhone.replace(/\D/g, '').length < 8) {
        setError('err-contact-phone', '請輸入有效的 8 位香港聯絡電話或 WhatsApp 號碼');
        valid = false;
      }
      if (!interestProgram) {
        setError('err-interest-program', '請填寫或從上方選擇感興趣的課程／服務');
        valid = false;
      }

      if (!valid) return;

      const summary = [
        '【莘莘學社 SUN SUN LEARNING CENTER 課程查詢／預約】',
        `聯絡人：${parentName}`,
        `聯絡電話／WhatsApp：${contactPhone}`,
        `學生年級／對象：${childGrade}`,
        `收費類別：${feeType}`,
        `查詢課程／服務：${interestProgram}`,
        `補充說明：${inquiryNotes || '（無）'}`
      ].join('\n');

      if (previewTextEl) previewTextEl.textContent = summary;
      if (resultBox) {
        resultBox.classList.add('is-visible');
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    form.addEventListener('reset', () => {
      setError('err-parent-name', '');
      setError('err-contact-phone', '');
      setError('err-interest-program', '');
      resultBox?.classList.remove('is-visible');
    });
  }

  if (copyBtn && previewTextEl) {
    copyBtn.addEventListener('click', async () => {
      const text = previewTextEl.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
        const orig = copyBtn.textContent;
        copyBtn.textContent = '已複製查詢內容 ✓';
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 2200);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(previewTextEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Latest News & Poster Lightbox (loaded dynamically from data/news.json)
     ------------------------------------------------------------------------ */
  const newsGridEl = document.getElementById('news-grid');
  const newsFilterTabsEl = document.getElementById('news-filter-tabs');
  const lightboxEl = document.getElementById('poster-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxSummary = document.getElementById('lightbox-summary');
  const lightboxCategory = document.getElementById('lightbox-category');
  const lightboxDate = document.getElementById('lightbox-date');
  const lightboxDownload = document.getElementById('lightbox-download-link');
  const lightboxInquireBtn = document.getElementById('lightbox-inquire-btn');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');

  const FALLBACK_NEWS = [
    {
      id: 'homework-specialty-2026',
      title: '小學功課輔導及專科班 現正招生',
      date: '2026-12-24',
      category: '課程招生',
      summary: '心理學家督導・4–6 人小班教學。功課輔導班（P1–P6）設星期一至五 3:30–5:30pm 及 5:30–7:30pm；專科班設星期六早上時段，備有基層家庭優惠。',
      poster: 'assets/posters/homework-specialty-2026.jpg',
      programName: '小學功課輔導班（P1–P6）／小學專科班'
    },
    {
      id: 'home-tutoring-2026',
      title: '小學上門一對一補習 歡迎查詢配對',
      date: '2026-12-24',
      category: '最新服務',
      summary: '嚴選經培訓大學生導師上門授課，並由心理學家團隊每月督導。收費透明 HK$230/小時，不設額外中介費，彈性自訂每週上課堂數。',
      poster: 'assets/posters/home-tutoring-2026.jpg',
      programName: '小學上門一對一補習'
    }
  ];

  let allNewsItems = [];
  let activeNewsCategory = 'all';
  let currentLightboxItem = null;

  function formatDateZh(isoStr) {
    if (!isoStr) return '';
    const parts = String(isoStr).split('-');
    if (parts.length === 3) {
      return `${parts[0]}年${Number(parts[1])}月${Number(parts[2])}日`;
    }
    return isoStr;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function openLightbox(item) {
    if (!lightboxEl || !item) return;
    currentLightboxItem = item;
    if (lightboxImg) {
      lightboxImg.src = item.poster;
      lightboxImg.alt = item.title || '海報預覽';
    }
    if (lightboxTitle) lightboxTitle.textContent = item.title || '';
    if (lightboxSummary) lightboxSummary.textContent = item.summary || '';
    if (lightboxCategory) lightboxCategory.textContent = item.category || '最新消息';
    if (lightboxDate) lightboxDate.textContent = formatDateZh(item.date);
    if (lightboxDownload) lightboxDownload.href = item.poster;
    lightboxEl.hidden = false;
    lightboxEl.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    lightboxCloseBtn?.focus();
  }

  function closeLightbox() {
    if (!lightboxEl) return;
    lightboxEl.classList.remove('is-open');
    lightboxEl.hidden = true;
    document.body.style.overflow = '';
  }

  function inquireAboutNewsItem(item) {
    if (!item || !interestInput) return;
    interestInput.value = item.programName || item.title || '';
    closeLightbox();
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => interestInput.focus(), 450);
  }

  lightboxCloseBtn?.addEventListener('click', closeLightbox);
  lightboxEl?.addEventListener('click', (e) => {
    if (e.target === lightboxEl) closeLightbox();
  });
  lightboxInquireBtn?.addEventListener('click', () => {
    if (currentLightboxItem) inquireAboutNewsItem(currentLightboxItem);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightboxEl?.classList.contains('is-open')) {
      closeLightbox();
    }
  });

  function renderNewsFilterTabs() {
    if (!newsFilterTabsEl) return;
    const cats = Array.from(new Set(allNewsItems.map((i) => i.category).filter(Boolean)));
    if (cats.length <= 1) {
      newsFilterTabsEl.innerHTML = '';
      return;
    }
    const buttons = [{ key: 'all', label: `全部消息 (${allNewsItems.length})` }].concat(
      cats.map((c) => ({ key: c, label: c }))
    );
    newsFilterTabsEl.innerHTML = buttons
      .map(
        (b) =>
          `<button type="button" class="filter-btn${b.key === activeNewsCategory ? ' is-active' : ''}" data-news-cat="${escapeHtml(b.key)}" role="tab" aria-selected="${b.key === activeNewsCategory}">${escapeHtml(b.label)}</button>`
      )
      .join('');

    newsFilterTabsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeNewsCategory = btn.dataset.newsCat || 'all';
        renderNewsFilterTabs();
        renderNewsCards();
      });
    });
  }

  function renderNewsCards() {
    if (!newsGridEl) return;
    const visible = activeNewsCategory === 'all'
      ? allNewsItems
      : allNewsItems.filter((i) => i.category === activeNewsCategory);

    if (visible.length === 0) {
      newsGridEl.innerHTML = '<div class="news-empty">暫無已發佈的最新消息或海報，敬請期待。</div>';
      return;
    }

    newsGridEl.innerHTML = visible
      .map(
        (item, idx) => `
          <article class="news-card" data-news-idx="${idx}">
            <button type="button" class="news-poster-btn" data-action="zoom" aria-label="放大檢視海報：${escapeHtml(item.title)}">
              <img src="${escapeHtml(item.poster)}" alt="${escapeHtml(item.title)}" loading="lazy" />
              <span class="poster-zoom-hint">點擊放大海報</span>
            </button>
            <div class="news-body">
              <div class="news-meta">
                <span class="program-tag">${escapeHtml(item.category || '最新消息')}</span>
                <span class="news-date">${escapeHtml(formatDateZh(item.date))}</span>
              </div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.summary || '')}</p>
              <div class="news-actions">
                <button type="button" class="btn btn-navy btn-sm" data-action="zoom">放大檢視</button>
                <button type="button" class="btn btn-secondary btn-sm" data-action="inquire">查詢此海報</button>
              </div>
            </div>
          </article>
        `
      )
      .join('');

    newsGridEl.querySelectorAll('.news-card').forEach((cardEl) => {
      const idx = Number(cardEl.dataset.newsIdx);
      const item = visible[idx];
      cardEl.querySelectorAll('[data-action="zoom"]').forEach((btn) => {
        btn.addEventListener('click', () => openLightbox(item));
      });
      cardEl.querySelectorAll('[data-action="inquire"]').forEach((btn) => {
        btn.addEventListener('click', () => inquireAboutNewsItem(item));
      });
    });
  }

  async function loadNews() {
    if (!newsGridEl) return;
    try {
      const res = await fetch(`data/news.json?v=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      allNewsItems = Array.isArray(data) ? data : FALLBACK_NEWS;
    } catch {
      allNewsItems = FALLBACK_NEWS;
    }
    renderNewsFilterTabs();
    renderNewsCards();
  }

  loadNews();

  /* ------------------------------------------------------------------------
     8. Scroll Reveal & Active Nav Link Highlight
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const navLinks = document.querySelectorAll('#desktop-nav a');
  const sections = ['news', 'programs', 'calculator', 'about', 'faq', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateActiveNav() {
    const scrollPos = window.scrollY + 130;
    let currentId = '';
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) currentId = sec.id;
    });
    navLinks.forEach((a) => {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + currentId);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();
})();

