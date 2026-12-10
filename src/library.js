/**
 * List and solution detail views.
 *
 * Both views read the same public dataset and the same filtered rows as the
 * dashboard. They never read scores, ranks, tiers or internal evidence data.
 */

const LibraryView = {
  limit: 50,
  awardTitles: {},

  async loadAwardTitles(year) {
    if (Object.prototype.hasOwnProperty.call(this.awardTitles, year)) {
      return this.awardTitles[year];
    }
    const cfg = YEAR_DATASETS[year];
    const titles = new Set();
    if (cfg && cfg.awards) {
      try {
        const payload = await utils.loadDataWithRetry(cfg.awards);
        (payload.groups || []).forEach(function (group) {
          (group.slots || []).forEach(function (slot) {
            if (slot.title) titles.add(String(slot.title).trim());
          });
        });
      } catch (error) {
        console.warn('Award titles unavailable for this call:', error.message);
      }
    }
    this.awardTitles[year] = titles;
    return titles;
  },

  sortedRows(rows, sort, awardTitles) {
    const copy = rows.slice();
    if (sort === 'country') {
      copy.sort((a, b) => String(a._country).localeCompare(String(b._country)));
    } else if (sort === 'theme') {
      copy.sort((a, b) => String(a._theme).localeCompare(String(b._theme)));
    } else if (sort === 'org') {
      copy.sort((a, b) => String(utils.orgName(publicText(a['Name of your organization']))).localeCompare(String(utils.orgName(publicText(b['Name of your organization'])))));
    } else if (sort === 'award') {
      copy.sort((a, b) => {
        const av = awardTitles.has(String(a['Title'] || '').trim()) ? 0 : 1;
        const bv = awardTitles.has(String(b['Title'] || '').trim()) ? 0 : 1;
        return av - bv;
      });
    }
    return copy;
  },

  async renderList() {
    const root = document.getElementById('listView');
    const host = document.getElementById('libraryList');
    if (!root || !host) return;

    const state = AppRouter.parse();
    const sort = document.getElementById('librarySort')?.value || 'default';
    const awardTitles = await this.loadAwardTitles(state.year);
    const rows = this.sortedRows(appState.getFilteredData(), sort, awardTitles);
    const shown = rows.slice(0, this.limit);

    document.getElementById('libraryCount').textContent =
      rows.length + ' solution' + (rows.length === 1 ? '' : 's');

    host.innerHTML = shown.length
      ? shown.map(function (row) {
          return SolutionCards.listCard(row, awardTitles.has(String(row['Title'] || '').trim()));
        }).join('')
      : '<div class="library-empty">No solutions match the current search and filters.</div>';

    const more = document.getElementById('libraryMore');
    if (more) more.hidden = rows.length <= this.limit;
  },

  goToList() {
    AppRouter.navigate({ view: 'list', id: null });
    setView();
  },

  renderDetail(id) {
    const host = document.getElementById('detailContent');
    if (!host) return;
    const rows = appState.getFilteredData();
    const index = rows.findIndex(function (row) { return String(row.ID) === String(id); });

    if (index === -1) {
      host.innerHTML = '<div class="library-empty">This solution is not available in the selected call. <button class="btn secondary" onclick="LibraryView.goToList()">Back to results</button></div>';
      return;
    }

    const row = rows[index];
    host.innerHTML = SolutionCards.detail(row);

    const query = new URLSearchParams(location.search).get('q');
    const back = document.getElementById('backToResults');
    if (back) {
      back.href = '?view=list&year=' + encodeURIComponent(YearSwitch.current) +
        (query ? '&q=' + encodeURIComponent(query) : '');
    }

    const prev = document.getElementById('detailPrev');
    const next = document.getElementById('detailNext');
    if (prev) {
      prev.disabled = index === 0;
      prev.onclick = function () {
        if (index > 0) {
          AppRouter.navigate({ view: 'solution', id: String(rows[index - 1].ID) });
          setView();
        }
      };
    }
    if (next) {
      next.disabled = index === rows.length - 1;
      next.onclick = function () {
        if (index < rows.length - 1) {
          AppRouter.navigate({ view: 'solution', id: String(rows[index + 1].ID) });
          setView();
        }
      };
    }
  }
};
