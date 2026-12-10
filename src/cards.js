/**
 * Shared solution card renderers.
 *
 * Every renderer uses the same public-field projection as the original
 * country modal. Applicant text is escaped before interpolation and scores,
 * ranks, tiers and internal evidence fields are never read.
 */

const SolutionCards = {
  text(value) {
    return utils.escapeHtml(publicText(value));
  },

  field(value, limit) {
    const safe = publicText(value);
    if (!safe) return '';
    return limit && safe.length > limit
      ? utils.escapeHtml(utils.truncateText(safe, limit))
      : this.text(safe);
  },

  meta(row) {
    const org = utils.orgName(publicText(row['Name of your organization']));
    return `
      ${org ? `<div class="detail-row"><span class="label">🏢 Organization:</span><span class="value org-name">${this.text(org)}</span></div>` : ''}
      <div class="detail-row"><span class="label">🏷️ Organization Type:</span><span class="value">${this.text(row._org)}</span></div>
      <div class="detail-row"><span class="label">📈 Maturity:</span><span class="value">${this.text(row._maturity)}</span></div>
      <div class="detail-row"><span class="label">🎯 SDGs:</span><span class="value">${(row._sdgs || []).map(function (s) { return utils.formatSdgWithIcon(s); }).join(', ')}</span></div>
      ${row._theme ? `<div class="detail-row"><span class="label">🎨 Theme:</span><span class="value">${this.text(row._theme)}</span></div>` : ''}
    `;
  },

  section(name, heading, value, uid, limit, full) {
    if (!publicText(value)) return '';
    const safe = publicText(value);
    const content = full ? this.text(safe) : this.field(safe, limit);
    const button = (!full && safe.length > limit)
      ? `<button class="read-more-btn" onclick="utils.toggleReadMore('${uid}', '${name}')">Read More</button>`
      : '';
    return `
      <div class="expandable-section" data-section="${name}">
        <h4>${heading}</h4>
        <div class="text-content" data-full-text="${this.text(safe)}">${content}</div>
        ${button}
      </div>
    `;
  },

  summarySection(row, uid, full) {
    if (!publicText(row['Summary'])) return '';
    const safe = publicText(row['Summary']);
    const limit = 200;
    const content = full ? this.text(safe) : this.field(safe, limit);
    const button = (!full && safe.length > limit)
      ? `<button class="read-more-btn" onclick="utils.toggleReadMore('${uid}', 'summary')">Read More</button>`
      : '';
    return `
      <div class="expandable-section" data-section="summary">
        <h4>🤖 AI Summary</h4>
        <div class="ai-summary-disclaimer">
          <small>AI-generated from the applicant's submission, for informational purposes only. It is not an independent verification of the reported claims.</small>
        </div>
        <div class="text-content" data-full-text="${this.text(safe)}">${content}</div>
        ${button}
      </div>
    `;
  },

  narrative(row, uid, full) {
    const limit = 200;
    return `
      <p class="applicant-source-note"><span class="source-tag">Applicant-reported</span> Except for the AI-generated summary, the details below reproduce the applicant's submission and are not independently verified.</p>
      ${this.summarySection(row, uid, full)}
      ${this.section('problem', '🔍 Problem Statement', row['Problem Statement'], uid, limit, full)}
      ${this.section('solution', '💡 Solution Overview <span class="source-tag">Applicant-reported</span>', row['Solution Overview'], uid, limit, full)}
      ${this.section('location', '📍 Implementation Location(s)', row['Implementation location(s)'], uid, limit, full)}
      ${this.section('impact', '🎯 Desired Impact <span class="source-tag">Applicant-reported</span>', row['Desired impact'], uid, limit, full)}
      ${this.section('technologies', '⚙️ Key Technologies', row['Key technologies'], uid, limit, full)}
      ${this.section('duration', '⏱️ Duration to Pilot in New Geography', row['Duration to pilot in a new geography'], uid, limit, full)}
      ${this.section('unique', '✨ Unique Characteristics', row['Unique Characteristics'], uid, limit, full)}
      ${this.section('testimonials', '🏆 Testimonials and Endorsements <span class="source-tag">Applicant-reported</span>', row['Testimonials and Endorsements'], uid, limit, full)}
    `;
  },

  profileUrl(row) {
    const params = new URLSearchParams(location.search);
    const query = params.get('q');
    return '?view=solution&year=' + encodeURIComponent(YearSwitch.current) +
      '&id=' + encodeURIComponent(String(row.ID)) +
      (query ? '&q=' + encodeURIComponent(query) : '');
  },

  modalCard(row, index) {
    const uid = 'expandable-' + index;
    return `
      <div class="solution-card">
        <div class="solution-header">
          <div class="solution-title">${this.text(row['Title'] || 'Untitled Solution')}</div>
        </div>
        <div class="solution-details">${this.meta(row)}</div>
        <div class="solution-expandable" id="${uid}">${this.narrative(row, uid, false)}</div>
        <div class="solution-actions">
          <button class="toggle-details-btn" onclick="utils.toggleSolutionDetails('${uid}')">
            <span class="toggle-text">Show Details</span><span class="toggle-icon">▼</span>
          </button>
          <a class="profile-link" href="${this.profileUrl(row)}">Open full profile</a>
        </div>
      </div>
    `;
  },

  listCard(row, awardee) {
    const country = utils.getCountryFlag(row._country) + this.text(row._country);
    return `
      <article class="library-card">
        <div class="library-card-main">
          <div class="library-card-title">${this.text(row['Title'] || 'Untitled Solution')}</div>
          <div class="library-card-subtitle">${this.field(row['Subtitle'], 160)}</div>
          <div class="library-card-meta">
            <span>${country}</span>
            <span>${this.text(row._theme || 'Thematic area not stated')}</span>
            <span>${this.text(row._maturity || 'Maturity not stated')}</span>
            ${awardee ? '<span class="library-award">Awardee</span>' : ''}
          </div>
        </div>
        <div class="library-card-side">
          <a class="btn secondary" href="${this.profileUrl(row)}">View solution</a>
        </div>
      </article>
    `;
  },

  detail(row) {
    return `
      <div class="detail-hero">
        <div class="detail-country">${utils.getCountryFlag(row._country)} ${this.text(row._country)}</div>
        <h2 class="detail-title">${this.text(row['Title'] || 'Untitled Solution')}</h2>
        ${publicText(row['Subtitle']) ? `<p class="detail-subtitle">${this.text(row['Subtitle'])}</p>` : ''}
      </div>
      <div class="detail-grid">
        <div class="card full">
          <div class="head"><div class="title">Solution details</div></div>
          <div class="body"><div class="solution-details detail-meta">${this.meta(row)}</div></div>
        </div>
        <div class="card full">
          <div class="head"><div class="title">Applicant-reported information</div></div>
          <div class="body">
            <div class="solution-expandable detail-narrative" id="detailNarrative">${this.narrative(row, 'detailNarrative', true)}</div>
          </div>
        </div>
      </div>
    `;
  }
};
