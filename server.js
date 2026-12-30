const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const GITHUB_USER = 'AussoOne-jpg';

// Caché en memoria (10 minutos)
const CACHE_TTL_MS = 10 * 60 * 1000;
let reposCache = {
  data: null,
  timestamp: 0,
};

// Servir archivos estáticos del frontend
app.use(express.static(path.join(__dirname, 'public')));

// Ruta API que obtiene tus repositorios públicos de GitHub con caché
app.get('/api/repos', async (req, res) => {
  const ahora = Date.now();
  const cacheValida = reposCache.data && ahora - reposCache.timestamp < CACHE_TTL_MS;

  if (cacheValida) {
    res.set('X-Cache', 'HIT');
    return res.json(reposCache.data);
  }

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=30`,
      {
        headers: {
          'User-Agent': 'portafolio-nodejs-app',
          Accept: 'application/vnd.github+json',
        },
      }
    );

    if (!response.ok) {
      // Si falla GitHub pero tenemos datos previos, los servimos igual
      if (reposCache.data) {
        res.set('X-Cache', 'STALE');
        return res.json(reposCache.data);
      }
      return res.status(response.status).json({
        error: 'No se pudieron obtener los repositorios desde GitHub.',
      });
    }

    const data = await response.json();

    const repos = data
      .filter((repo) => !repo.fork)
      .map((repo) => ({
        name: repo.name,
        description: repo.description || 'Sin descripción disponible.',
        url: repo.html_url,
        language: repo.language || 'Varios',
        stars: repo.stargazers_count,
        updatedAt: repo.updated_at,
      }));

    // Guardamos en caché
    reposCache = {
      data: repos,
      timestamp: ahora,
    };

    res.set('X-Cache', 'MISS');
    res.json(repos);
  } catch (err) {
    console.error('Error consultando GitHub:', err);

    if (reposCache.data) {
      res.set('X-Cache', 'STALE');
      return res.json(reposCache.data);
    }

    res.status(500).json({ error: 'Error interno al consultar GitHub.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});