const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../models/user');
const { USER_SCHEMAS, validateSchema } = require('../../validation/schemas');
const { createErrorResponse, createValidationResponse, ERROR_MESSAGES } = require('../../messages/errorMessages');

class AuthController {
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return createErrorResponse(res, 'AUTH.INVALID_CREDENTIALS', 400);
      }

      const user = await User.findByEmail(email);
      if (!user) {
        return createErrorResponse(res, 'AUTH.INVALID_CREDENTIALS', 401);
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return createErrorResponse(res, 'AUTH.INVALID_CREDENTIALS', 401);
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role, ongId: user.ong_id },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          ong_id: user.ong_id
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async register(req, res) {
    try {
      const userData = req.body;
      
      // Validar schema
      const validation = validateSchema(userData, USER_SCHEMAS.REGISTER);
      if (!validation.isValid) {
        return createValidationResponse(res, validation.errors, USER_SCHEMAS.REGISTER);
      }

      const existingUser = await User.findByEmail(userData.email);
      if (existingUser) {
        return createErrorResponse(res, 'AUTH.USER_ALREADY_EXISTS', 409);
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);

      const user = await User.create({
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: userData.role || 'admin',
        ong_id: userData.ong_id
      });

      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role, ongId: user.ong_id },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );

      res.status(201).json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          ong_id: user.ong_id
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      const { createErrorResponse, handleDatabaseError } = require('../../messages/errorMessages');
      const errorKey = handleDatabaseError(error);
      createErrorResponse(res, errorKey, 500, { 
        originalError: error.message 
      });
    }
  }

  static async getProfile(req, res) {
    try {
      const user = await User.findById(req.user.userId);
      if (!user) {
        return createErrorResponse(res, 'AUTH.USER_NOT_FOUND', 404);
      }

      res.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          created_at: user.created_at
        }
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async updateProfile(req, res) {
    try {
      const { name, email } = req.body;
      const userId = req.user.userId;

      if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
      }

      const user = await User.update(userId, { name, email });
      
      res.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          updated_at: user.updated_at
        }
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = AuthController;
