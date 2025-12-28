const Volunteer = require('../../models/volunteer');
const { createErrorResponse, handleDatabaseError } = require('../../messages/errorMessages');

class VolunteerController {
  static async create(req, res) {
    try {
      const volunteerData = req.body;
      
      if (!volunteerData.name || !volunteerData.email || !volunteerData.ong_id) {
        return createErrorResponse(res, 'VALIDATION.REQUIRED_FIELD', 400, null, { 
          field: 'name, email and ONG ID' 
        });
      }

      const volunteer = await Volunteer.create(volunteerData);
      res.status(201).json({ volunteer });
    } catch (error) {
      console.error('Create volunteer error:', error);
      const errorKey = handleDatabaseError(error);
      createErrorResponse(res, errorKey, 500, { 
        originalError: error.message 
      });
    }
  }

  static async getAll(req, res) {
    try {
      const { page = 1, limit = 50, search, status, ong_id } = req.query;
      const offset = (page - 1) * limit;
      
      const filters = {};
      if (search) filters.search = search;
      if (status) filters.status = status;
      
      // Filtrar por ONG do usuário (exceto super_admin)
      if (req.user.role !== 'super_admin') {
        filters.ong_id = req.user.ongId;
      } else if (ong_id) {
        filters.ong_id = ong_id;
      }

      const volunteers = await Volunteer.findAll(parseInt(limit), offset, filters);
      res.json({ volunteers, pagination: { page: parseInt(page), limit: parseInt(limit) } });
    } catch (error) {
      console.error('Get volunteers error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;
      const volunteer = await Volunteer.findById(id);
      
      if (!volunteer) {
        return res.status(404).json({ error: 'Volunteer not found' });
      }

      // Verificar se usuário tem acesso à ONG do voluntário
      if (req.user.role !== 'super_admin' && volunteer.ong_id !== req.user.ongId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      res.json({ volunteer });
    } catch (error) {
      console.error('Get volunteer error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const volunteerData = req.body;
      
      // Verificar se voluntário existe e pertence à ONG do usuário
      const existingVolunteer = await Volunteer.findById(id);
      if (!existingVolunteer) {
        return res.status(404).json({ error: 'Volunteer not found' });
      }
      
      if (req.user.role !== 'super_admin' && existingVolunteer.ong_id !== req.user.ongId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const volunteer = await Volunteer.update(id, volunteerData);
      
      if (!volunteer) {
        return res.status(404).json({ error: 'Volunteer not found' });
      }

      res.json({ volunteer });
    } catch (error) {
      console.error('Update volunteer error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!['pending', 'approved', 'rejected', 'inactive'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      const volunteer = await Volunteer.updateStatus(id, status);
      
      if (!volunteer) {
        return res.status(404).json({ error: 'Volunteer not found' });
      }

      res.json({ volunteer });
    } catch (error) {
      console.error('Update volunteer status error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;
      
      const success = await Volunteer.delete(id);
      
      if (!success) {
        return res.status(404).json({ error: 'Volunteer not found' });
      }

      res.json({ message: 'Volunteer deleted successfully' });
    } catch (error) {
      console.error('Delete volunteer error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getStats(req, res) {
    try {
      const stats = await Volunteer.getStats();
      res.json({ stats });
    } catch (error) {
      console.error('Get volunteer stats error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = VolunteerController;
