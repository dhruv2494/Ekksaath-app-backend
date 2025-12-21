const express = require('express');
const router = express.Router();
const UtilityController = require('../controllers/UtilityController');
const { authenticate } = require('../../../middleware/authenticate');

// Favorites
router.post('/favorites', authenticate, UtilityController.addToFavorites);
router.delete('/favorites/:restaurant_id', authenticate, UtilityController.removeFromFavorites);
router.get('/favorites', authenticate, UtilityController.getFavorites);

// Search History
router.get('/search-history', authenticate, UtilityController.getSearchHistory);
router.delete('/search-history', authenticate, UtilityController.clearSearchHistory);

module.exports = router;
