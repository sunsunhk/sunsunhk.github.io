/* ==========================================================================
   SUN SUN LEARNING CENTER 莘莘學社 — Interactive Logic
   ========================================================================== */

(function () {
  'use strict';

  const CONTACT_EMAIL = 'ymng.cop@gmail.com';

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
      const std = Number(card.dataset.std || 0);
      const grs = Number(card.dataset.grs || std);
      const unit = card.dataset.unit || '';
      const hasDiscount = grs < std;

      const labelEl = card.querySelector('.price-label');
      const valueEl = card.querySelector('.price-value');
      const noteEl = card.querySelector('.price-note');

      if (!labelEl || !valueEl || !noteEl) return;

      if (activeTier === 'grassroots' && hasDiscount) {
        const diff = std - grs;
        const pct = Math.round((diff / std) * 100);
        labelEl.textContent = '基層家庭優惠價';
        valueEl.innerHTML = `${formatHKD(grs)}<span class="price-unit">${unit}</span>`;
        noteEl.textContent = `原價 ${formatHKD(std)} · 社企補貼節省 ${formatHKD(diff)}（減免 ${pct}%）`;
      } else if (activeTier === 'grassroots' && !hasDiscount) {
        labelEl.textContent = '統一收費';
        valueEl.innerHTML = `${formatHKD(std)}<span class="price-unit">${unit}</span>`;
        noteEl.textContent = card.dataset.id === 'parent-workshop'
          ? 'NGO／學校合辦可另議優惠方案'
          : '透明統一時薪收費，不設額外中介費';
      } else {
        labelEl.textContent = card.dataset.id === 'home-tutor' ? '標準時薪' : '標準收費';
        valueEl.innerHTML = `${formatHKD(std)}<span class="price-unit">${unit}</span>`;
        if (hasDiscount) {
          const pct = Math.round(((std - grs) / std) * 100);
          noteEl.textContent = `基層家庭優惠 ${formatHKD(grs)}（減免 ${pct}%）`;
        } else {
          noteEl.textContent = card.dataset.id === 'parent-workshop'
            ? '含工作坊講義印刷及工具教材'
            : '透明統一收費，不設額外中介費';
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
        feeTypeSelect.value = activeTier === 'grassroots'
          ? '基層家庭優惠價（查詢申請）'
          : '標準收費';
      }
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => interestInput.focus(), 450);
    });
  });

  /* ------------------------------------------------------------------------
     4. Interactive Monthly Fee & Subsidy Estimator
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
        ? '目前套用：基層家庭優惠價（社企雙軌津貼）'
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
          (lastCalcSummary.saving > 0 ? `（含社企津貼節省 ${formatHKD(lastCalcSummary.saving)}）` : '') +
          '。希望預約初步諮詢及了解時間表。';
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
  const mailtoLink = document.getElementById('mailto-inquiry-link');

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
        '【莘莘學社 SUN SUN LEARNING CENTER 預約／查詢】',
        `聯絡人：${parentName}`,
        `聯絡電話／WhatsApp：${contactPhone}`,
        `學生年級／對象：${childGrade}`,
        `收費類別：${feeType}`,
        `查詢課程／服務：${interestProgram}`,
        `補充說明：${inquiryNotes || '（無）'}`
      ].join('\n');

      if (previewTextEl) previewTextEl.textContent = summary;
      if (mailtoLink) {
        const subject = encodeURIComponent(`【莘莘學社預約查詢】${parentName} - ${interestProgram}`);
        const body = encodeURIComponent(summary);
        mailtoLink.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      }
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
     7. Scroll Reveal & Active Nav Link Highlight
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
  const sections = ['programs', 'calculator', 'about', 'faq', 'contact']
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
