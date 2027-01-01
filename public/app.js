let allRepos = [];
let activeLanguage = 'Todos';

const container = document.getElementById('repos-container');
const filtersContainer = document.getElementById('language-filters');
const searchInput = document.getElementById('repo-search');

function renderLanguageFilters(repos) {
  const clases = isActive
  ? 'bg-red-600 text-white border-red-600'
  : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-red-500/60 hover:text-red-400';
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
        ? 'bg-red-500 text-zinc-950 border-red-500'
        : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-red-400/60 hover:text-red-300';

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
      <p class="col-span-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-6 text-center text-sm text-zinc-400">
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
      <article 
      class=" reveal group flex flex-col justify-between rounded-2xl border border-zinc-900 bg-zinc-950/90 p-5 transition hover:-translate-y-1 hover:border-red-500/60 hover:shadow-[0_8px_30px_rgba(220,38,38,0.1)]">
      style="transition-delay: ${delay}ms;"

        <div>
          <div class="flex items-start justify-between gap-2">
            <h3 class="truncate text-base font-bold text-white transition group-hover:text-red-400">
              ${repo.name}
            </h3>
            <span class="shrink-0 text-xs text-red-400">★ ${repo.stars}</span>
          </div>
          <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-400">
            ${repo.description}
          </p>
        </div>

        <div class="mt-5 flex items-center justify-between gap-2 border-t border-zinc-900 pt-3">
          <span class="rounded-full border border-zinc-800 bg-black px-2.5 py-0.5 text-xs text-red-400">
            ${repo.language}
          </span>
          <span class="text-xs text-zinc-500">${fecha}</span>
          <a
            href="${repo.url}"
            target="_blank"
            rel="noopener noreferrer"
            class="text-xs font-semibold text-red-500 transition hover:text-red-400"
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

// --- Modal de proyectos destacados ---
const FEATURED_PROJECTS = {
  ecollifen: {
    category: 'Desarrollo Web · E-commerce',
    title: 'Ecollifen E-commerce',
    description:
      'Desarrollo del componente de menú mega desplegable (MegaMenu.astro) y reorganización de la taxonomía de productos para mejorar la navegación del catálogo.',
    highlights: [
      'Menú de navegación multinivel inspirado en grandes tiendas retail.',
      'Reestructuración de categorías: agrícola, repuestos, insumos, herramientas y consumibles.',
      'Integración con arquitectura headless basada en WordPress/WooCommerce.',
    ],
    tags: ['Astro', 'Preact', 'Tailwind CSS', 'WooCommerce'],
    url: 'https://github.com/AussoOne-jpg',
  },
  'unity-sim': {
    category: 'Desarrollo 3D · Videojuegos',
    title: 'Simulador 3D en Unity',
    description:
      'MVP en 3D de una tienda automatizada de periféricos y hardware de PC con lógica de clientes, inventario y automatización.',
    highlights: [
      'Movimiento de clientes y empleados mediante NavMesh pathfinding.',
      'Sistema de inventario en múltiples estanterías con reponedores.',
      'Cajeros automáticos y mejoras globales de capacidad.',
    ],
    tags: ['Unity', 'C#', 'NavMesh', 'UI Systems'],
    url: 'https://github.com/AussoOne-jpg',
  },
  'threat-dashboard': {
    category: 'Ciberseguridad · Datos',
    title: 'Threat Intelligence Dashboard',
    description:
      'Proyecto enfocado en el registro, análisis y monitoreo automatizado de eventos y amenazas de seguridad.',
    highlights: [
      'Esquema en SQLite para almacenar registros de ataques e IPs bloqueadas.',
      'Script generador de tráfico de prueba para validar detección y alertas.',
      'Diseño orientado a consulta rápida de incidentes.',
    ],
    tags: ['Python', 'SQLite', 'Ciberseguridad'],
    url: 'https://github.com/AussoOne-jpg',
  },
};

const modal = document.getElementById('project-modal');
const modalPanel = document.getElementById('project-modal-panel');
const modalCategory = document.getElementById('modal-category');
const modalTitle = document.getElementById('modal-title');
const modalDescription = document.getElementById('modal-description');
const modalHighlights = document.getElementById('modal-highlights');
const modalTags = document.getElementById('modal-tags');
const modalLink = document.getElementById('modal-link');
const modalCloseBtn = document.getElementById('modal-close');
const modalCloseBottom = document.getElementById('modal-close-bottom');

function openProjectModal(projectId) {
  const project = FEATURED_PROJECTS[projectId];
  if (!project || !modal) return;

  modalCategory.textContent = project.category;
  modalTitle.textContent = project.title;
  modalDescription.textContent = project.description;

  modalHighlights.innerHTML = project.highlights
    .map((item) => `<li>${item}</li>`)
    .join('');

  modalTags.innerHTML = project.tags
    .map(
      (tag) =>
        `<span class="rounded-full border border-zinc-800 bg-black px-2.5 py-0.5 text-xs text-red-400">${tag}</span>`
    )
    .join('');

  modalLink.href = project.url;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.classList.add('overflow-hidden');
}

function closeProjectModal() {
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.classList.remove('overflow-hidden');
}

// Eventos en tarjetas
document.querySelectorAll('[data-project-id]').forEach((card) => {
  card.addEventListener('click', () => openProjectModal(card.dataset.projectId));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openProjectModal(card.dataset.projectId);
    }
  });
});

// Eventos para cerrar
modalCloseBtn?.addEventListener('click', closeProjectModal);
modalCloseBottom?.addEventListener('click', closeProjectModal);
modal?.addEventListener('click', (e) => {
  if (e.target === modal) closeProjectModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
    closeProjectModal();
  }
});

// --- Animaciones de aparición al hacer scroll ---
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  }
);

function observeReveals(root = document) {
  root.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
    revealObserver.observe(el);
  });
}

// --- Copiar correo al portapapeles ---
const copyEmailBtn = document.getElementById('copy-email-btn');
const copyFeedback = document.getElementById('copy-feedback');

if (copyEmailBtn) {
  copyEmailBtn.addEventListener('click', async () => {
    const email = copyEmailBtn.dataset.email;

    try {
      await navigator.clipboard.writeText(email);
      copyEmailBtn.textContent = 'Copiado ✓';
      copyFeedback?.classList.remove('hidden');

      setTimeout(() => {
        copyEmailBtn.textContent = 'Copiar correo';
        copyFeedback?.classList.add('hidden');
      }, 2500);
    } catch (err) {
      console.error('No se pudo copiar el correo:', err);
      copyEmailBtn.textContent = 'Error al copiar';
    }
  });
}

observeReveals();