const pool = require('../config/database');

class Ong {
  static async create(ongData) {
    const { name, email, phone, address, description, cnpj, responsible_name } = ongData;
    const query = `
      INSERT INTO ongs (name, email, phone, address, description, cnpj, responsible_name)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [name, email, phone, address, description, cnpj, responsible_name];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findAll(limit = 50, offset = 0) {
    const query = `
      SELECT * FROM ongs 
      ORDER BY created_at DESC 
      LIMIT $1 OFFSET $2
    `;
    try {
      const result = await pool.query(query, [limit, offset]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = 'SELECT * FROM ongs WHERE id = $1';
    try {
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async update(id, ongData) {
    const { name, email, phone, address, description, cnpj, responsible_name } = ongData;
    const query = `
      UPDATE ongs 
      SET name = $1, email = $2, phone = $3, address = $4, 
          description = $5, cnpj = $6, responsible_name = $7, updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
      RETURNING *
    `;
    const values = [name, email, phone, address, description, cnpj, responsible_name, id];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM ongs WHERE id = $1';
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
        COUNT(*) as total_ongs,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_ongs_month,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as new_ongs_week
      FROM ongs
    `;
    try {
      const result = await pool.query(query);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Ong;
