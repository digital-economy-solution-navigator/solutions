/**
 * URL state for the three views. Static hosting has no server-side routes, so
 * view, year and solution ID live in query parameters.
 */

const AppRouter = {
  views: ['dashboard', 'list', 'solution'],

  parse() {
    const params = new URLSearchParams(location.search);
    const year = YEAR_DATASETS[params.get('year')] ? params.get('year') : '2026';
    const requested = params.get('view');
    const view = this.views.indexOf(requested) !== -1 ? requested : 'dashboard';
    return {
      year: year,
      view: view,
      id: params.get('id'),
      q: params.get('q') || ''
    };
  },

  navigate(patch, replace) {
    const url = new URL(location.href);
    Object.keys(patch).forEach(function (key) {
      const value = patch[key];
      if (value === null || value === '') url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    });
    history[replace ? 'replaceState' : 'pushState']({}, '', url);
    return this.parse();
  },

  profileUrl(row) {
    return '?view=solution&year=' + encodeURIComponent(YearSwitch.current) +
      '&id=' + encodeURIComponent(String(row.ID));
  },

  listUrl() {
    return '?view=list&year=' + encodeURIComponent(YearSwitch.current);
  }
};
