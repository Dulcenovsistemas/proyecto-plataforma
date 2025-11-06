// routes/auth.js
const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/authController');
const { verificarToken } = require('../middlewares/authMiddleware');

router.post('/login', authCtrl.login);
router.get('/logout', authCtrl.logout);

// ✅ Esta es la ruta que faltaba
router.get('/verify', verificarToken, (req, res) => {
  res.json({ usuario: req.usuario });
});

module.exports = router;
