/**
 * Call-year switching for the public dashboard.
 *
 * Both calls stay available. The public dataset for each year is a separate
 * JSON file; switching years reloads the data through the same normaliser and
 * renderer. Award data is independent and is only shown for a year that has a
 * confirmed award file; other years see a neutral announcement placeholder.
 * Internal evaluation fields and personal data never enter these paths.
 */

const YEAR_DATASETS = {
  '2025': {
    label: '2025 Global Call',
    title: 'Digital Economy Solution Navigator',
    data: 'data/data.json',
    awards: 'data/awards_2025.json',
    awardTitle: '2025 Global Call · Awardees',
    logo: 'assets/logo.png'
  },
  '2026': {
    label: '2026 Global Call for Sustainable Industrial AI-Powered Solutions',
    title: 'AI & Digital Solution Navigator',
    data: 'data/data_2026.json',
    awards: 'data/awards_2026.json',
    awardTitle: '2026 Global Call · Awardees',
    logo: 'assets/logo_2026.png'
  }
};

const YearSwitch = {
  current: '2026',

  init() {
    const requested = new URLSearchParams(location.search).get('year');
    if (YEAR_DATASETS[requested]) this.current = requested;

    document.querySelectorAll('[data-year-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const year = btn.getAttribute('data-year-toggle');
        if (year === YearSwitch.current) return;
        if (typeof window.switchDashboardYear === 'function') {
          window.switchDashboardYear(year);
        }
      });
    });

    this.paint();
  },

  paint() {
    document.querySelectorAll('[data-year-toggle]').forEach(function (btn) {
      const active = btn.getAttribute('data-year-toggle') === YearSwitch.current;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    document.querySelectorAll('[data-year-label]').forEach(function (el) {
      el.textContent = YearSwitch.current;
    });

    const cfg = YEAR_DATASETS[YearSwitch.current];

    const title = document.getElementById('callTitle');
    if (title) title.textContent = cfg.title;

    const subtitle = document.getElementById('callSubtitle');
    if (subtitle) subtitle.textContent = cfg.label;

    const logo = document.getElementById('headerLogo');
    if (logo && cfg.logo) {
      logo.src = cfg.logo;
      logo.alt = cfg.title + ' logo';
    }

    // The Claude AI mark acknowledged 2025 support only and is not shown for 2026.
    const aiSupport = document.getElementById('footerAISupport');
    if (aiSupport) aiSupport.hidden = YearSwitch.current !== '2025';

    // Show a neutral award placeholder until a call has confirmed awardees.
    const awardWall = document.getElementById('awardWall');
    const awardWallTitle = document.getElementById('awardWallTitle');
    const awardPlaceholder = document.getElementById('awardPlaceholder');
    if (awardWallTitle && cfg.awardTitle) {
      awardWallTitle.textContent = cfg.awardTitle;
    }
    if (awardPlaceholder) {
      awardPlaceholder.hidden = Boolean(cfg.awards);
    }
    if (awardWall && !cfg.awards) {
      awardWall.hidden = true;
    }

    const note = document.getElementById('awardYearLabel');
    if (note) note.textContent = YearSwitch.current;
  }
};
