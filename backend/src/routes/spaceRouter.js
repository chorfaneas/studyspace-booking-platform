const express = require('express');
const router = express.Router();
const spaceController = require('../controllers/spaceController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');



// --post create space (admin only)
router.post('/', verifyToken, isAdmin, spaceController.createSpace);

// --delete space (admin only)
router.delete('/:id', verifyToken, isAdmin, spaceController.deleteSpace);

router.get('/', spaceController.getSpaces);

// --put update space (admin only)
router.put('/:id', verifyToken, isAdmin, spaceController.updateSpace);

module.exports = router;