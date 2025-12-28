const Event = require('../../models/event');
const Registration = require('../../models/registration');

class EventController {
  static async create(req, res) {
    try {
      const eventData = req.body;
      
      if (!eventData.title || !eventData.date || !eventData.ong_id) {
        return res.status(400).json({ error: 'Title, date and ONG ID are required' });
      }

      const event = await Event.create(eventData);
      res.status(201).json({ event });
    } catch (error) {
      console.error('Create event error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getAll(req, res) {
    try {
      const { page = 1, limit = 50, search, status, ong_id } = req.query;
      const offset = (page - 1) * limit;
      
      const filters = {};
      if (search) filters.search = search;
      if (status) filters.status = status;
      if (ong_id) filters.ong_id = ong_id;

      const events = await Event.findAll(parseInt(limit), offset, filters);
      res.json({ events, pagination: { page: parseInt(page), limit: parseInt(limit) } });
    } catch (error) {
      console.error('Get events error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;
      const event = await Event.findById(id);
      
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }

      const registrations = await Event.getRegistrations(id);
      
      res.json({ event, registrations });
    } catch (error) {
      console.error('Get event error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const eventData = req.body;
      
      const event = await Event.update(id, eventData);
      
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }

      res.json({ event });
    } catch (error) {
      console.error('Update event error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!['active', 'cancelled', 'completed'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      const event = await Event.updateStatus(id, status);
      
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }

      res.json({ event });
    } catch (error) {
      console.error('Update event status error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;
      
      const success = await Event.delete(id);
      
      if (!success) {
        return res.status(404).json({ error: 'Event not found' });
      }

      res.json({ message: 'Event deleted successfully' });
    } catch (error) {
      console.error('Delete event error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getRegistrations(req, res) {
    try {
      const { id } = req.params;
      const registrations = await Event.getRegistrations(id);
      res.json({ registrations });
    } catch (error) {
      console.error('Get registrations error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getStats(req, res) {
    try {
      const stats = await Event.getStats();
      res.json({ stats });
    } catch (error) {
      console.error('Get event stats error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = EventController;
