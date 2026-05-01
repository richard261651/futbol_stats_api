const express = require('express');
const prisma = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const rows = await prisma.standing.findMany({
      where: { teamId: req.user.teamId },
      orderBy: { pos: 'asc' },
    });
    res.json(rows);
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

module.exports = router;
