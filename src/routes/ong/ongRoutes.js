const express = require('express');
const OngController = require('../../controllers/ong/ongController');
const { authMiddleware, requireRole } = require('../../middleware/auth/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', requireRole(['admin', 'super_admin']), OngController.create);
router.get('/', OngController.getAll);
router.get('/stats', OngController.getStats);
router.get('/:id', OngController.getById);
router.put('/:id', requireRole(['admin', 'super_admin']), OngController.update);
router.delete('/:id', requireRole(['super_admin']), OngController.delete);

module.exports = router;
