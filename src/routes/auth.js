const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../db/database');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, teamName, league, season, coach } = req.body;

    if (!email || !password || !teamName || !coach) {
      return res.status(400).json({ error: 'Email, contraseña, nombre del equipo y entrenador son obligatorios' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Ya existe una cuenta con ese email' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    // Create team + user in one transaction
    const result = await prisma.$transaction(async (tx) => {
      const team = await tx.team.create({
        data: {
          name: teamName,
          league: league || 'Liga Local',
          season: season || '2025/2026',
          coach,
          position: 1,
        },
      });

      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          role: 'coach',
          teamId: team.id,
        },
      });

      return { user, team };
    });

    const token = jwt.sign(
      { userId: result.user.id, email: result.user.email, teamId: result.team.id, role: result.user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { id: result.user.id, email: result.user.email, role: result.user.role },
      team: {
        id: result.team.id, name: result.team.name, league: result.team.league,
        season: result.team.season, coach: result.team.coach, position: result.team.position,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email y contraseña requeridos' });

    const user = await prisma.user.findUnique({
      where: { email },
      include: { team: true },
    });

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, teamId: user.teamId, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role },
      team: {
        id: user.team.id, name: user.team.name, league: user.team.league,
        season: user.team.season, coach: user.team.coach, position: user.team.position,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { team: true },
    });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    res.json({
      user: { id: user.id, email: user.email, role: user.role },
      team: {
        id: user.team.id, name: user.team.name, league: user.team.league,
        season: user.team.season, coach: user.team.coach, position: user.team.position,
      },
    });
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

// PUT /api/auth/change-password
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Contraseñas requeridas' });

    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!bcrypt.compareSync(currentPassword, user.password)) {
      return res.status(401).json({ error: 'Contraseña actual incorrecta' });
    }

    await prisma.user.update({
      where: { id: req.user.userId },
      data: { password: bcrypt.hashSync(newPassword, 10) },
    });

    res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

module.exports = router;
