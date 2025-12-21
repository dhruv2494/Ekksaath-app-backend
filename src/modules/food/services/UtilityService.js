const db = require('../../../models');
const { Favorite, SearchHistory, Restaurant, MenuItem } = db;

class UtilityService {
  // Favorites
  async addToFavorites(userId, restaurantId) {
    const [favorite, created] = await Favorite.findOrCreate({
      where: { user_id: userId, restaurant_id: restaurantId }
    });

    return { success: created, message: created ? 'Added to favorites' : 'Already in favorites' };
  }

  async removeFromFavorites(userId, restaurantId) {
    const deleted = await Favorite.destroy({
      where: { user_id: userId, restaurant_id: restaurantId }
    });

    return { success: deleted > 0, message: deleted ? 'Removed from favorites' : 'Not in favorites' };
  }

  async getFavorites(userId) {
    const favorites = await Favorite.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'average_rating', 'cuisine_types', 'restaurant_image_url']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    return favorites.map(fav => fav.restaurant);
  }

  // Search History
  async addSearchHistory(userId, searchQuery, searchType = 'restaurant') {
    await SearchHistory.create({
      user_id: userId,
      search_query: searchQuery,
      search_type: searchType
    });

    return { success: true };
  }

  async getSearchHistory(userId, limit = 10) {
    const history = await SearchHistory.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      attributes: ['search_query', 'search_type', 'created_at'],
      group: ['search_query']
    });

    return history;
  }

  async clearSearchHistory(userId) {
    await SearchHistory.destroy({ where: { user_id: userId } });
    return { success: true, message: 'Search history cleared' };
  }
}

module.exports = new UtilityService();
