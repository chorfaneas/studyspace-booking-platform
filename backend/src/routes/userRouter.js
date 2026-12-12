const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// --get all users
router.get('/', userController.getAllUsers);

// --post register user
router.post('/register', userController.registerUser);

// --post login user
router.post('/login', userController.loginUser);

// =========================================================================
// [ΝΕΑ ΠΡΟΣΘΗΚΗ - GOOGLE LOGIN]: Route που επικοινωνεί με το React Frontend
// =========================================================================
router.post('/google-login', userController.googleLogin);

// --google auth routes (Παλιά μέθοδος ομάδας)
router.get('/google', userController.googleAuthInit);
// --google auth callback route (Παλιά μέθοδος ομάδας)
router.get('/google/callback', userController.googleAuthCallback);

// --update user role (admin only)
router.patch('/:id/role', verifyToken, isAdmin, userController.updateUserRole);

module.exports = router;