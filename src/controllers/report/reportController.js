const Ong = require('../../models/ong');
const Volunteer = require('../../models/volunteer');
const Event = require('../../models/event');
const Registration = require('../../models/registration');

class ReportController {
  static async getDashboardStats(req, res) {
    try {
      const [ongStats, volunteerStats, eventStats, registrationStats] = await Promise.all([
        Ong.getStats(),
        Volunteer.getStats(),
        Event.getStats(),
        Registration.getStats()
      ]);

      res.json({
        stats: {
          ongs: ongStats,
          volunteers: volunteerStats,
          events: eventStats,
          registrations: registrationStats
        }
      });
    } catch (error) {
      console.error('Get dashboard stats error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getVolunteerReport(req, res) {
    try {
      const { start_date, end_date, ong_id } = req.query;
      
      let query = `
        SELECT 
          v.id,
          v.name,
          v.email,
          v.phone,
          v.status,
          v.created_at,
          o.name as ong_name,
          COUNT(er.id) as total_events,
          COUNT(CASE WHEN er.status = 'confirmed' THEN 1 END) as confirmed_events,
          MIN(e.date) as first_event,
          MAX(e.date) as last_event
        FROM volunteers v
        LEFT JOIN ongs o ON v.ong_id = o.id
        LEFT JOIN event_registrations er ON v.id = er.volunteer_id
        LEFT JOIN events e ON er.event_id = e.id
        WHERE 1=1
      `;
      
      const values = [];
      let paramIndex = 1;

      if (start_date) {
        query += ` AND v.created_at >= $${paramIndex++}`;
        values.push(start_date);
      }

      if (end_date) {
        query += ` AND v.created_at <= $${paramIndex++}`;
        values.push(end_date);
      }

      if (ong_id) {
        query += ` AND v.ong_id = $${paramIndex++}`;
        values.push(ong_id);
      }

      query += `
        GROUP BY v.id, o.name
        ORDER BY v.created_at DESC
      `;

      const result = await require('../../config/database').query(query, values);
      
      res.json({ volunteers: result.rows });
    } catch (error) {
      console.error('Get volunteer report error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getEventReport(req, res) {
    try {
      const { start_date, end_date, ong_id } = req.query;
      
      let query = `
        SELECT 
          e.id,
          e.title,
          e.date,
          e.location,
          e.status,
          e.max_volunteers,
          e.created_at,
          o.name as ong_name,
          COUNT(er.id) as total_registrations,
          COUNT(CASE WHEN er.status = 'confirmed' THEN 1 END) as confirmed_registrations,
          COUNT(CASE WHEN er.status = 'pending' THEN 1 END) as pending_registrations,
          ROUND(
            (COUNT(CASE WHEN er.status = 'confirmed' THEN 1 END) * 100.0 / NULLIF(e.max_volunteers, 0)), 
            2
          ) as occupancy_rate
        FROM events e
        LEFT JOIN ongs o ON e.ong_id = o.id
        LEFT JOIN event_registrations er ON e.id = er.event_id
        WHERE 1=1
      `;
      
      const values = [];
      let paramIndex = 1;

      if (start_date) {
        query += ` AND e.date >= $${paramIndex++}`;
        values.push(start_date);
      }

      if (end_date) {
        query += ` AND e.date <= $${paramIndex++}`;
        values.push(end_date);
      }

      if (ong_id) {
        query += ` AND e.ong_id = $${paramIndex++}`;
        values.push(ong_id);
      }

      query += `
        GROUP BY e.id, o.name
        ORDER BY e.date DESC
      `;

      const result = await require('../../config/database').query(query, values);
      
      res.json({ events: result.rows });
    } catch (error) {
      console.error('Get event report error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getOngReport(req, res) {
    try {
      const { start_date, end_date } = req.query;
      
      let query = `
        SELECT 
          o.id,
          o.name,
          o.email,
          o.phone,
          o.created_at,
          COUNT(DISTINCT v.id) as total_volunteers,
          COUNT(DISTINCT CASE WHEN v.status = 'approved' THEN v.id END) as approved_volunteers,
          COUNT(DISTINCT e.id) as total_events,
          COUNT(DISTINCT CASE WHEN e.status = 'active' THEN e.id END) as active_events,
          COUNT(DISTINCT er.id) as total_registrations,
          COUNT(DISTINCT CASE WHEN er.status = 'confirmed' THEN er.id END) as confirmed_registrations
        FROM ongs o
        LEFT JOIN volunteers v ON o.id = v.ong_id
        LEFT JOIN events e ON o.id = e.ong_id
        LEFT JOIN event_registrations er ON e.id = er.event_id
        WHERE 1=1
      `;
      
      const values = [];
      let paramIndex = 1;

      if (start_date) {
        query += ` AND o.created_at >= $${paramIndex++}`;
        values.push(start_date);
      }

      if (end_date) {
        query += ` AND o.created_at <= $${paramIndex++}`;
        values.push(end_date);
      }

      query += `
        GROUP BY o.id
        ORDER BY o.created_at DESC
      `;

      const result = await require('../../config/database').query(query, values);
      
      res.json({ ongs: result.rows });
    } catch (error) {
      console.error('Get ONG report error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getEngagementMetrics(req, res) {
    try {
      const query = `
        SELECT 
          DATE_TRUNC('month', v.created_at) as month,
          COUNT(DISTINCT v.id) as new_volunteers,
          COUNT(DISTINCT e.id) as new_events,
          COUNT(DISTINCT er.id) as new_registrations
        FROM volunteers v
        LEFT JOIN events e ON DATE_TRUNC('month', e.created_at) = DATE_TRUNC('month', v.created_at)
        LEFT JOIN event_registrations er ON DATE_TRUNC('month', er.created_at) = DATE_TRUNC('month', v.created_at)
        WHERE v.created_at >= CURRENT_DATE - INTERVAL '12 months'
        GROUP BY DATE_TRUNC('month', v.created_at)
        ORDER BY month DESC
      `;

      const result = await require('../../config/database').query(query);
      
      res.json({ metrics: result.rows });
    } catch (error) {
      console.error('Get engagement metrics error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = ReportController;
