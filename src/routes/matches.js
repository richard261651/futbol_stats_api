const express = require('express');
const prisma = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const matches = await prisma.match.findMany({
      where: { teamId: req.user.teamId },
      orderBy: { date: 'desc' },
    });
    res.json(matches.map(m => ({ ...m, scorers: JSON.parse(m.scorers || '[]') })));
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

router.post('/', async (req, res) => {
  try {
    const { home, away, date, competition = 'Liga', status = 'upcoming', homeScore, awayScore, scorers = [] } = req.body;
    if (!home || !away || !date) return res.status(400).json({ error: 'home, away y date son requeridos' });

    const match = await prisma.match.create({
      data: { home, away, date, competition, status, homeScore: homeScore ?? null, awayScore: awayScore ?? null, scorers: JSON.stringify(scorers), teamId: req.user.teamId },
    });
    res.status(201).json({ ...match, scorers: JSON.parse(match.scorers) });
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.match.findFirst({ where: { id, teamId: req.user.teamId } });
    if (!existing) return res.status(404).json({ error: 'Partido no encontrado' });

    const { home, away, date, competition, status, homeScore, awayScore, scorers } = req.body;
    const data = {};
    if (home !== undefined)        data.home        = home;
    if (away !== undefined)        data.away        = away;
    if (date !== undefined)        data.date        = date;
    if (competition !== undefined) data.competition = competition;
    if (status !== undefined)      data.status      = status;
    if (homeScore !== undefined)   data.homeScore   = homeScore;
    if (awayScore !== undefined)   data.awayScore   = awayScore;
    if (scorers !== undefined)     data.scorers     = JSON.stringify(scorers);

    const updated = await prisma.match.update({ where: { id }, data });
    res.json({ ...updated, scorers: JSON.parse(updated.scorers) });
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.match.findFirst({ where: { id, teamId: req.user.teamId } });
    if (!existing) return res.status(404).json({ error: 'Partido no encontrado' });

    await prisma.match.delete({ where: { id } });
    res.json({ message: 'Partido eliminado' });
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

module.exports = router;
