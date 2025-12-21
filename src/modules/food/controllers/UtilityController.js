const UtilityService = require('../services/UtilityService');

class UtilityController {
  async addToFavorites(req, res) {
    try {
      const userId = req.user.user_id;
      const { restaurant_id } = req.body;
      const result = await UtilityService.addToFavorites(userId, restaurant_id);
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async removeFromFavorites(req, res) {
    try {
      const userId = req.user.user_id;
      const { restaurant_id } = req.params;
      const result = await UtilityService.removeFromFavorites(userId, restaurant_id);
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getFavorites(req, res) {
    try {
      const userId = req.user.user_id;
      const favorites = await UtilityService.getFavorites(userId);
      return res.status(200).json({ success: true, data: { favorites } });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getSearchHistory(req, res) {
    try {
      const userId = req.user.user_id;
      const { limit } = req.query;
      const history = await UtilityService.getSearchHistory(userId, limit);
      return res.status(200).json({ success: true, data: { history } });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async clearSearchHistory(req, res) {
    try {
      const userId = req.user.user_id;
      const result = await UtilityService.clearSearchHistory(userId);
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new UtilityController();
