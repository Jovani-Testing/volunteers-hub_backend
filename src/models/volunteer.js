const pool = require('../config/database');

class Volunteer {
  static async create(volunteerData) {
    const { name, email, phone, birth_date, skills, interests, ong_id } = volunteerData;
    const query = `
      INSERT INTO volunteers (name, email, phone, birth_date, skills, interests, ong_id, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
      RETURNING *
    `;
    const values = [name, email, phone, birth_date, skills, interests, ong_id];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findAll(limit = 50, offset = 0, filters = {}) {
    let query = `
      SELECT v.*, o.name as ong_name 
      FROM volunteers v 
      LEFT JOIN ongs o ON v.ong_id = o.id
      WHERE 1=1
    `;
    const values = [];
    let paramIndex = 1;

    if (filters.status) {
      query += ` AND v.status = $${paramIndex++}`;
      values.push(filters.status);
    }

    if (filters.ong_id) {
      query += ` AND v.ong_id = $${paramIndex++}`;
      values.push(filters.ong_id);
    }

    if (filters.search) {
      query += ` AND (v.name ILIKE $${paramIndex++} OR v.email ILIKE $${paramIndex++})`;
      values.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    query += ` ORDER BY v.created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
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
      SELECT v.*, o.name as ong_name 
      FROM volunteers v 
      LEFT JOIN ongs o ON v.ong_id = o.id 
      WHERE v.id = $1
    `;
    try {
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async updateStatus(id, status) {
    const query = `
      UPDATE volunteers 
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

  static async update(id, volunteerData) {
    const { name, email, phone, birth_date, skills, interests } = volunteerData;
    const query = `
      UPDATE volunteers 
      SET name = $1, email = $2, phone = $3, birth_date = $4, 
          skills = $5, interests = $6, updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
      RETURNING *
    `;
    const values = [name, email, phone, birth_date, skills, interests, id];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM volunteers WHERE id = $1';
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
        COUNT(*) as total_volunteers,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_volunteers,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_volunteers,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_volunteers_month
      FROM volunteers
    `;
    try {
      const result = await pool.query(query);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Volunteer;
