const express = require('express');
const AuthController = require('../../controllers/auth/authController');
const { authMiddleware } = require('../../middleware/auth/authMiddleware');

const router = express.Router();

router.post('/login', AuthController.login);
router.post('/register', AuthController.register);
router.get('/profile', authMiddleware, AuthController.getProfile);
router.put('/profile', authMiddleware, AuthController.updateProfile);

module.exports = router;
