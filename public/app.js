let allRepos = [];
let activeLanguage = 'Todos';

const container = document.getElementById('repos-container');
const filtersContainer = document.getElementById('language-filters');
const searchInput = document.getElementById('repo-search');

function renderLanguageFilters(repos) {
  if (!filtersContainer) return;

  // Extraer lenguajes únicos ordenados alfabéticamente
  const languages = ['Todos', ...new Set(repos.map((r) => r.language))].sort((a, b) => {
    if (a === 'Todos') return -1;
    if (b === 'Todos') return 1;
    return a.localeCompare(b);
  });

  filtersContainer.innerHTML = languages
    .map((lang) => {
      const isActive = lang === activeLanguage;
      const clases = isActive
        ? 'bg-sky-500 text-slate-950 border-sky-500'
        : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-sky-400/60 hover:text-sky-300';

      return `
        <button
          type="button"
          data-lang="${lang}"
          class="rounded-full border px-3 py-1 text-xs font-medium transition ${clases}"
        >
          ${lang}
        </button>
      `;
    })
    .join('');

  // Asignar evento click a cada botón
  filtersContainer.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeLanguage = btn.dataset.lang;
      renderLanguageFilters(allRepos);
      applyFilters();
    });
  });
}

function renderRepos(repos) {
  if (repos.length === 0) {
    container.innerHTML = `
      <p class="col-span-full rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-center text-sm text-slate-400">
        No se encontraron repositorios que coincidan con tu filtro.
      </p>
    `;
    return;
  }

  container.innerHTML = repos
    .map((repo) => {
      const fecha = new Date(repo.updatedAt).toLocaleDateString('es-CL', {
        month: 'short',
        year: 'numeric',
      });

      return `
      <article class="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:-translate-y-1 hover:border-sky-500/50 hover:bg-slate-900">
        <div>
          <div class="flex items-start justify-between gap-2">
            <h3 class="truncate text-base font-semibold text-white transition group-hover:text-sky-400">
              ${repo.name}
            </h3>
            <span class="shrink-0 text-xs text-amber-400">★ ${repo.stars}</span>
          </div>
          <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
            ${repo.description}
          </p>
        </div>

        <div class="mt-5 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
          <span class="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-xs text-sky-300">
            ${repo.language}
          </span>
          <span class="text-xs text-slate-500">${fecha}</span>
          <a
            href="${repo.url}"
            target="_blank"
            rel="noopener noreferrer"
            class="text-xs font-semibold text-sky-400 transition hover:text-sky-300"
          >
            Ver →
          </a>
        </div>
      </article>
    `;
    })
    .join('');
}

function applyFilters() {
  const query = (searchInput?.value || '').trim().toLowerCase();

  const filtered = allRepos.filter((repo) => {
    const matchLang = activeLanguage === 'Todos' || repo.language === activeLanguage;
    const matchText =
      !query ||
      repo.name.toLowerCase().includes(query) ||
      repo.description.toLowerCase().includes(query);

    return matchLang && matchText;
  });

  renderRepos(filtered);
}

async function cargarRepositorios() {
  try {
    const res = await fetch('/api/repos');
    const repos = await res.json();

    if (!res.ok || !Array.isArray(repos)) {
      throw new Error(repos.error || 'Error al cargar datos');
    }

    allRepos = repos;
    renderLanguageFilters(allRepos);
    applyFilters();
  } catch (error) {
    container.innerHTML = `
      <div class="col-span-full rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
        No se pudieron cargar los repositorios: ${error.message}
      </div>
    `;
  }
}

if (searchInput) {
  searchInput.addEventListener('input', applyFilters);
}

cargarRepositorios();