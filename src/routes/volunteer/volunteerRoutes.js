const express = require('express');
const VolunteerController = require('../../controllers/volunteer/volunteerController');
const { authMiddleware, requireRole } = require('../../middleware/auth/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', requireRole(['super_admin', 'admin', 'ong_admin']), VolunteerController.create);
router.get('/', VolunteerController.getAll);
router.get('/stats', VolunteerController.getStats);
router.get('/:id', VolunteerController.getById);
router.put('/:id', requireRole(['super_admin', 'admin', 'ong_admin']), VolunteerController.update);
router.put('/:id/status', requireRole(['super_admin', 'admin', 'ong_admin']), VolunteerController.updateStatus);
router.delete('/:id', requireRole(['super_admin']), VolunteerController.delete);

module.exports = router;
