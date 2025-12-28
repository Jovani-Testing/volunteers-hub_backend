const express = require('express');
const EventController = require('../../controllers/event/eventController');
const { authMiddleware, requireRole } = require('../../middleware/auth/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', requireRole(['admin', 'super_admin', 'ong_admin']), EventController.create);
router.get('/', EventController.getAll);
router.get('/stats', EventController.getStats);
router.get('/:id', EventController.getById);
router.get('/:id/registrations', EventController.getRegistrations);
router.put('/:id', requireRole(['admin', 'super_admin', 'ong_admin']), EventController.update);
router.put('/:id/status', requireRole(['admin', 'super_admin', 'ong_admin']), EventController.updateStatus);
router.delete('/:id', requireRole(['super_admin']), EventController.delete);

module.exports = router;
