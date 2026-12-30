async function cargarRepositorios() {
  const container = document.getElementById('repos-container');

  try {
    const res = await fetch('/api/repos');
    const repos = await res.json();

    if (!res.ok || !Array.isArray(repos)) {
      throw new Error(repos.error || 'Error al cargar datos');
    }

    if (repos.length === 0) {
      container.innerHTML =
        '<p class="col-span-full text-sm text-slate-400">No se encontraron repositorios públicos.</p>';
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

          <div class="mt-5 flex items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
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
  } catch (error) {
    container.innerHTML = `
      <div class="col-span-full rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
        No se pudieron cargar los repositorios: ${error.message}
      </div>
    `;
  }
}

cargarRepositorios();