// services/newsService.js
// Fetches Google News RSS feed, parses it, and returns the latest 15 items.
// Uses axios for HTTP and rss-parser for XML parsing. Caches result for 1 hour.

const axios = require('axios');
const Parser = require('rss-parser');

// In‑memory cache
let cache = {
  data: null,
  expiry: 0,
};

/**
 * Split a Google News title like "Headline – Source" into title and source.
 * @param {string} rawTitle The full title from the feed.
 * @returns {{title:string, source:string}}
 */
function splitTitle(rawTitle) {
  const sep = ' - ';
  const idx = rawTitle.lastIndexOf(sep);
  if (idx === -1) return { title: rawTitle, source: '' };
  return {
    title: rawTitle.slice(0, idx).trim(),
    source: rawTitle.slice(idx + sep.length).trim(),
  };
}

/**
 * Fetch the RSS feed, parse it, and return an array of news items.
 * Each item contains: title, source, link, pubDate.
 */
async function fetchNews() {
  // Return cached data if still fresh
  if (cache.data && Date.now() < cache.expiry) {
    return cache.data;
  }

  const FEED_URL = 'https://news.google.com/rss/search?q=women+safety+India&hl=en-IN&gl=IN&ceid=IN:en';
  try {
    const response = await axios.get(FEED_URL, { timeout: 8000 });
    const parser = new Parser();
    const feed = await parser.parseString(response.data);
    const items = (feed.items || []).slice(0, 15).map((item) => {
      const { title, source } = splitTitle(item.title || '');
      return {
        title,
        source,
        link: item.link,
        pubDate: item.pubDate,
      };
    });
    // Cache for 1 hour
    cache = {
      data: items,
      expiry: Date.now() + 60 * 60 * 1000,
    };
    return items;
  } catch (err) {
    // If the request fails, fall back to the last cached result (if any)
    if (cache.data) return cache.data;
    // No cache – propagate a friendly error
    const e = new Error('Unable to fetch safety news at the moment. Please try again later.');
    e.status = 503;
    throw e;
  }
}

module.exports = { fetchNews };
