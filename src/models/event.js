const pool = require('../config/database');

class Event {
  static async create(eventData) {
    const { title, description, date, location, ong_id, max_volunteers, skills_required } = eventData;
    const query = `
      INSERT INTO events (title, description, date, location, ong_id, max_volunteers, skills_required)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [title, description, date, location, ong_id, max_volunteers, skills_required];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findAll(limit = 50, offset = 0, filters = {}) {
    let query = `
      SELECT e.*, o.name as ong_name, 
             COUNT(er.id) as registered_count,
             COUNT(CASE WHEN er.status = 'confirmed' THEN 1 END) as confirmed_count
      FROM events e 
      LEFT JOIN ongs o ON e.ong_id = o.id
      LEFT JOIN event_registrations er ON e.id = er.event_id
      WHERE 1=1
    `;
    const values = [];
    let paramIndex = 1;

    if (filters.ong_id) {
      query += ` AND e.ong_id = $${paramIndex++}`;
      values.push(filters.ong_id);
    }

    if (filters.status) {
      query += ` AND e.status = $${paramIndex++}`;
      values.push(filters.status);
    }

    if (filters.search) {
      query += ` AND (e.title ILIKE $${paramIndex++} OR e.description ILIKE $${paramIndex++})`;
      values.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    query += ` 
      GROUP BY e.id, o.name 
      ORDER BY e.date ASC 
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `;
    values.push(limit, offset);

    try {
      const result = await pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = `
      SELECT e.*, o.name as ong_name, o.email as ong_email
      FROM events e 
      LEFT JOIN ongs o ON e.ong_id = o.id 
      WHERE e.id = $1
    `;
    try {
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async update(id, eventData) {
    const { title, description, date, location, max_volunteers, skills_required } = eventData;
    const query = `
      UPDATE events 
      SET title = $1, description = $2, date = $3, location = $4, 
          max_volunteers = $5, skills_required = $6, updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
      RETURNING *
    `;
    const values = [title, description, date, location, max_volunteers, skills_required, id];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async updateStatus(id, status) {
    const query = `
      UPDATE events 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const values = [status, id];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM events WHERE id = $1';
    try {
      await pool.query(query, [id]);
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async getRegistrations(eventId) {
    const query = `
      SELECT er.*, v.name as volunteer_name, v.email as volunteer_email, v.phone
      FROM event_registrations er
      LEFT JOIN volunteers v ON er.volunteer_id = v.id
      WHERE er.event_id = $1
      ORDER BY er.created_at DESC
    `;
    try {
      const result = await pool.query(query, [eventId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async getStats() {
    const query = `
      SELECT 
        COUNT(*) as total_events,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_events,
        COUNT(CASE WHEN date >= CURRENT_DATE THEN 1 END) as upcoming_events,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_events_month
      FROM events
    `;
    try {
      const result = await pool.query(query);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Event;
