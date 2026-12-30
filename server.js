const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const GITHUB_USER = 'AussoOne-jpg';

// Servir archivos estáticos del frontend
app.use(express.static(path.join(__dirname, 'public')));

// Ruta API que obtiene tus repositorios públicos de GitHub
app.get('/api/repos', async (req, res) => {
  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`,
      {
        headers: {
          'User-Agent': 'portafolio-nodejs-app',
          Accept: 'application/vnd.github+json',
        },
      }
    );

    if (!response.ok) {
      return res.status(response.status).json({
        error: 'No se pudieron obtener los repositorios desde GitHub.',
      });
    }

    const data = await response.json();

    // Filtramos y enviamos solo lo necesario al frontend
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

    res.json(repos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno al consultar GitHub.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});