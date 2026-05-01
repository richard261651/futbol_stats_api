const express = require('express');
const prisma = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// GET /api/players
router.get('/', async (req, res) => {
  try {
    const players = await prisma.player.findMany({
      where: { teamId: req.user.teamId },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    res.json(players);
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

// POST /api/players
router.post('/', async (req, res) => {
  try {
    const { name, pos, num, age, goals = 0, assists = 0, matches = 0, rating = 7.0, yellow = 0, red = 0, minutes = 0, color = '#2979ff' } = req.body;
    if (!name || !pos || !num || !age) return res.status(400).json({ error: 'name, pos, num y age son requeridos' });

    const maxOrder = await prisma.player.aggregate({
      where: { teamId: req.user.teamId },
      _max: { sortOrder: true },
    });
    const sortOrder = (maxOrder._max.sortOrder ?? -1) + 1;

    const player = await prisma.player.create({
      data: { name, pos, num: parseInt(num), age: parseInt(age), goals, assists, matches, rating, yellow, red, minutes, color, sortOrder, teamId: req.user.teamId },
    });
    res.status(201).json(player);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Error del servidor' }); }
});

// PUT /api/players/reorder (must be before /:id)
router.put('/reorder', async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) return res.status(400).json({ error: 'orderedIds debe ser un array' });

    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.player.updateMany({
          where: { id, teamId: req.user.teamId },
          data: { sortOrder: index },
        })
      )
    );
    res.json({ message: 'Orden actualizado' });
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

// PUT /api/players/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.player.findFirst({ where: { id, teamId: req.user.teamId } });
    if (!existing) return res.status(404).json({ error: 'Jugador no encontrado' });

    const { name, pos, num, age, goals, assists, matches, rating, yellow, red, minutes, color } = req.body;
    const data = {};
    if (name !== undefined)    data.name    = name;
    if (pos !== undefined)     data.pos     = pos;
    if (num !== undefined)     data.num     = parseInt(num);
    if (age !== undefined)     data.age     = parseInt(age);
    if (goals !== undefined)   data.goals   = goals;
    if (assists !== undefined) data.assists = assists;
    if (matches !== undefined) data.matches = matches;
    if (rating !== undefined)  data.rating  = rating;
    if (yellow !== undefined)  data.yellow  = yellow;
    if (red !== undefined)     data.red     = red;
    if (minutes !== undefined) data.minutes = minutes;
    if (color !== undefined)   data.color   = color;

    const updated = await prisma.player.update({ where: { id }, data });
    res.json(updated);
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

// DELETE /api/players/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.player.findFirst({ where: { id, teamId: req.user.teamId } });
    if (!existing) return res.status(404).json({ error: 'Jugador no encontrado' });

    await prisma.player.delete({ where: { id } });
    res.json({ message: 'Jugador eliminado' });
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

module.exports = router;
