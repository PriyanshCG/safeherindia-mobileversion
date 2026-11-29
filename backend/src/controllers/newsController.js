// controllers/newsController.js
// Handles GET /api/news – returns cached news items.

const { fetchNews } = require('../services/newsService');

/**
 * GET /api/news
 */
async function getNews(req, res, next) {
  try {
    const items = await fetchNews();
    res.json({ news: items });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ message: err.message || 'Failed to fetch news' });
  }
}

module.exports = { getNews };
