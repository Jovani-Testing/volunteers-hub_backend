const pool = require('../config/database');

class Registration {
  static async create(registrationData) {
    const { event_id, volunteer_id, status = 'pending' } = registrationData;
    const query = `
      INSERT INTO event_registrations (event_id, volunteer_id, status)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const values = [event_id, volunteer_id, status];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findByEventAndVolunteer(eventId, volunteerId) {
    const query = 'SELECT * FROM event_registrations WHERE event_id = $1 AND volunteer_id = $2';
    try {
      const result = await pool.query(query, [eventId, volunteerId]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async updateStatus(id, status) {
    const query = `
      UPDATE event_registrations 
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

  static async findByEvent(eventId) {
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

  static async findByVolunteer(volunteerId) {
    const query = `
      SELECT er.*, e.title as event_title, e.date as event_date, e.location as event_location,
             o.name as ong_name
      FROM event_registrations er
      LEFT JOIN events e ON er.event_id = e.id
      LEFT JOIN ongs o ON e.ong_id = o.id
      WHERE er.volunteer_id = $1
      ORDER BY er.created_at DESC
    `;
    try {
      const result = await pool.query(query, [volunteerId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM event_registrations WHERE id = $1';
    try {
      await pool.query(query, [id]);
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async getStats() {
    const query = `
      SELECT 
        COUNT(*) as total_registrations,
        COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_registrations,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_registrations,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_registrations,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_registrations_month
      FROM event_registrations
    `;
    try {
      const result = await pool.query(query);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Registration;
