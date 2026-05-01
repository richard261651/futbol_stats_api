const express = require('express');
const prisma = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      where: { teamId: req.user.teamId },
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
    });
    res.json(events);
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

router.post('/', async (req, res) => {
  try {
    const { title, date, time, type = 'training', description = '', duration, attendance, color = '#00e676' } = req.body;
    if (!title || !date) return res.status(400).json({ error: 'title y date son requeridos' });

    const event = await prisma.event.create({
      data: { title, date, time: time || null, type, description, duration: duration ? parseInt(duration) : null, attendance: attendance ? parseInt(attendance) : null, color, teamId: req.user.teamId },
    });
    res.status(201).json(event);
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.event.findFirst({ where: { id, teamId: req.user.teamId } });
    if (!existing) return res.status(404).json({ error: 'Evento no encontrado' });

    const { title, date, time, type, description, duration, attendance, color } = req.body;
    const data = {};
    if (title !== undefined)       data.title       = title;
    if (date !== undefined)        data.date        = date;
    if (time !== undefined)        data.time        = time;
    if (type !== undefined)        data.type        = type;
    if (description !== undefined) data.description = description;
    if (duration !== undefined)    data.duration    = duration ? parseInt(duration) : null;
    if (attendance !== undefined)  data.attendance  = attendance ? parseInt(attendance) : null;
    if (color !== undefined)       data.color       = color;

    const updated = await prisma.event.update({ where: { id }, data });
    res.json(updated);
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.event.findFirst({ where: { id, teamId: req.user.teamId } });
    if (!existing) return res.status(404).json({ error: 'Evento no encontrado' });

    await prisma.event.delete({ where: { id } });
    res.json({ message: 'Evento eliminado' });
  } catch (err) { res.status(500).json({ error: 'Error del servidor' }); }
});

module.exports = router;
