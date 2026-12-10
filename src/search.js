/**
 * Keyword search over public submission fields only.
 *
 * The query never reaches internal evaluation data. Field names are an
 * explicit allowlist; scores, ranks, bands, evidence tiers, personal names,
 * email addresses and redaction markers are excluded by construction.
 */

const SolutionSearch = {
  fields: [
    'Title',
    'Subtitle',
    'Summary',
    'Problem Statement',
    'Solution Overview',
    'Name of your organization',
    'Country',
    'Region',
    'Primary thematic focus area',
    'Maturity stage',
    'Key technologies',
    'SDGs addressed',
    'Implementation location(s)'
  ],

  normalise(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  },

  tokens(query) {
    return this.normalise(query).split(' ').filter(Boolean);
  },

  haystack(row) {
    return this.normalise(
      this.fields.map(function (field) {
        return typeof publicText === 'function' ? publicText(row[field]) : row[field] || '';
      }).join(' ')
    );
  },

  matches(row, query) {
    const terms = this.tokens(query);
    if (!terms.length) return true;
    const haystack = this.haystack(row);
    return terms.every(function (term) {
      return haystack.indexOf(term) !== -1;
    });
  }
};
