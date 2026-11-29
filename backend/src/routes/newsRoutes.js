const express = require('express');
const { protect } = require('../middleware/auth');
const { getNews } = require('../controllers/newsController');

const router = express.Router();

// GET /api/news – protected route returning safety news
router.get('/', protect, getNews);

module.exports = router;
