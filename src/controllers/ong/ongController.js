const Ong = require('../../models/ong');

class OngController {
  static async create(req, res) {
    try {
      const ongData = req.body;
      
      if (!ongData.name || !ongData.email || !ongData.cnpj) {
        return res.status(400).json({ error: 'Name, email and CNPJ are required' });
      }

      const ong = await Ong.create(ongData);
      res.status(201).json({ ong });
    } catch (error) {
      console.error('Create ONG error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getAll(req, res) {
    try {
      const { page = 1, limit = 50, search } = req.query;
      const offset = (page - 1) * limit;
      
      const filters = {};
      if (search) {
        filters.search = search;
      }

      const ongs = await Ong.findAll(parseInt(limit), offset, filters);
      res.json({ ongs, pagination: { page: parseInt(page), limit: parseInt(limit) } });
    } catch (error) {
      console.error('Get ONGs error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;
      const ong = await Ong.findById(id);
      
      if (!ong) {
        return res.status(404).json({ error: 'ONG not found' });
      }

      res.json({ ong });
    } catch (error) {
      console.error('Get ONG error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const ongData = req.body;
      
      const ong = await Ong.update(id, ongData);
      
      if (!ong) {
        return res.status(404).json({ error: 'ONG not found' });
      }

      res.json({ ong });
    } catch (error) {
      console.error('Update ONG error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;
      
      const success = await Ong.delete(id);
      
      if (!success) {
        return res.status(404).json({ error: 'ONG not found' });
      }

      res.json({ message: 'ONG deleted successfully' });
    } catch (error) {
      console.error('Delete ONG error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getStats(req, res) {
    try {
      const stats = await Ong.getStats();
      res.json({ stats });
    } catch (error) {
      console.error('Get ONG stats error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = OngController;
