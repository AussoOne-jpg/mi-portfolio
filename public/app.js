async function cargarRepositorios() {
  const container = document.getElementById('repos-container');

  try {
    const res = await fetch('/api/repos');
    const repos = await res.json();

    if (!res.ok || !Array.isArray(repos)) {
      throw new Error(repos.error || 'Error al cargar datos');
    }

    if (repos.length === 0) {
      container.innerHTML = '<p>No se encontraron repositorios públicos.</p>';
      return;
    }

    container.innerHTML = repos
      .map(
        (repo) => `
        <article class="card">
          <h3>${repo.name}</h3>
          <p>${repo.description}</p>
          <span class="tag">${repo.language}</span>
          <a href="${repo.url}" target="_blank" rel="noopener noreferrer">
            Ver en GitHub →
          </a>
        </article>
      `
      )
      .join('');
  } catch (error) {
    container.innerHTML = `<p>No se pudieron cargar los repositorios: ${error.message}</p>`;
  }
}

cargarRepositorios();