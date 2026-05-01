const express = require('express');
const prisma = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const team = await prisma.team.findUnique({ where: { id: req.user.teamId } });
    if (!team) return res.status(404).json({ error: 'Equipo no encontrado' });

    const matches = await prisma.match.findMany({
      where: { teamId: req.user.teamId, status: 'finished' },
      orderBy: { date: 'asc' },
    });

    let wins = 0, draws = 0, losses = 0, goalsFor = 0, goalsAgainst = 0;
    matches.forEach(m => {
      const isHome = m.home === team.name;
      const tg = isHome ? m.homeScore : m.awayScore;
      const og = isHome ? m.awayScore : m.homeScore;
      goalsFor     += tg ?? 0;
      goalsAgainst += og ?? 0;
      if (tg > og) wins++; else if (tg === og) draws++; else losses++;
    });

    const form = matches.slice(-5).map(m => {
      const isHome = m.home === team.name;
      const tg = isHome ? m.homeScore : m.awayScore;
      const og = isHome ? m.awayScore : m.homeScore;
      return tg > og ? 'W' : tg === og ? 'D' : 'L';
    });

    res.json({ ...team, wins, draws, losses, goalsFor, goalsAgainst, points: wins * 3 + draws, form });
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

router.put('/', async (req, res) => {
  try {
    const { name, league, season, coach } = req.body;
    const data = {};
    if (name !== undefined)   data.name   = name;
    if (league !== undefined) data.league = league;
    if (season !== undefined) data.season = season;
    if (coach !== undefined)  data.coach  = coach;

    const updated = await prisma.team.update({ where: { id: req.user.teamId }, data });
    res.json(updated);
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

module.exports = router;
