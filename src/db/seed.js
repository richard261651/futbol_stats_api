const bcrypt = require('bcryptjs');
const prisma = require('./database');

async function main() {
  console.log('🌱 Seeding database...');

  // Clear all data
  await prisma.standing.deleteMany();
  await prisma.event.deleteMany();
  await prisma.match.deleteMany();
  await prisma.player.deleteMany();
  await prisma.user.deleteMany();
  await prisma.team.deleteMany();

  // Create team
  const team = await prisma.team.create({
    data: {
      name: 'FC Dragones',
      league: 'Liga Regional A',
      season: '2025/2026',
      coach: 'Carlos Méndez',
      position: 2,
    },
  });

  // Create user
  const hashedPassword = bcrypt.hashSync('Dragones2025', 10);
  await prisma.user.create({
    data: {
      email: 'coach@fcdragones.com',
      password: hashedPassword,
      role: 'coach',
      teamId: team.id,
    },
  });

  // Create players
  const playersData = [
    { name: 'Marcos Ruiz',    pos: 'POR', num: 1,  age: 26, goals: 0,  assists: 1,  matches: 19, rating: 7.2, yellow: 1, red: 0, minutes: 1710, color: '#2979ff', sortOrder: 0 },
    { name: 'Diego Vargas',   pos: 'DEF', num: 4,  age: 23, goals: 2,  assists: 3,  matches: 20, rating: 7.5, yellow: 3, red: 0, minutes: 1760, color: '#5c6bc0', sortOrder: 1 },
    { name: 'Lucas Herrera',  pos: 'DEF', num: 5,  age: 25, goals: 1,  assists: 2,  matches: 18, rating: 7.1, yellow: 2, red: 0, minutes: 1560, color: '#5c6bc0', sortOrder: 2 },
    { name: 'Andrés Morales', pos: 'DEF', num: 6,  age: 27, goals: 3,  assists: 1,  matches: 21, rating: 7.8, yellow: 4, red: 1, minutes: 1820, color: '#5c6bc0', sortOrder: 3 },
    { name: 'Sebastián Cruz', pos: 'DEF', num: 2,  age: 22, goals: 0,  assists: 4,  matches: 17, rating: 7.0, yellow: 1, red: 0, minutes: 1480, color: '#5c6bc0', sortOrder: 4 },
    { name: 'Tomás Jiménez',  pos: 'MED', num: 8,  age: 24, goals: 5,  assists: 8,  matches: 21, rating: 8.1, yellow: 2, red: 0, minutes: 1870, color: '#00e676', sortOrder: 5 },
    { name: 'Raúl Espinoza',  pos: 'MED', num: 10, age: 28, goals: 7,  assists: 11, matches: 20, rating: 8.6, yellow: 1, red: 0, minutes: 1800, color: '#00e676', sortOrder: 6 },
    { name: 'Kevin Navarro',  pos: 'MED', num: 14, age: 21, goals: 3,  assists: 5,  matches: 19, rating: 7.4, yellow: 3, red: 0, minutes: 1640, color: '#00e676', sortOrder: 7 },
    { name: 'Felipe Soto',    pos: 'MED', num: 7,  age: 26, goals: 6,  assists: 7,  matches: 21, rating: 7.9, yellow: 2, red: 0, minutes: 1890, color: '#00e676', sortOrder: 8 },
    { name: 'Carlos Peña',    pos: 'DEL', num: 9,  age: 24, goals: 14, assists: 4,  matches: 21, rating: 8.8, yellow: 1, red: 0, minutes: 1820, color: '#ff1744', sortOrder: 9 },
    { name: 'Mateo Torres',   pos: 'DEL', num: 11, age: 23, goals: 9,  assists: 6,  matches: 20, rating: 8.2, yellow: 2, red: 0, minutes: 1720, color: '#ff1744', sortOrder: 10 },
    { name: 'Iván Campos',    pos: 'DEL', num: 19, age: 20, goals: 4,  assists: 3,  matches: 15, rating: 7.3, yellow: 0, red: 0, minutes: 980,  color: '#ff1744', sortOrder: 11 },
  ];

  await prisma.player.createMany({
    data: playersData.map(p => ({ ...p, teamId: team.id })),
  });

  // Create matches
  await prisma.match.createMany({
    data: [
      { home: 'FC Dragones',  away: 'Atlético Norte', homeScore: 3, awayScore: 1, date: '2026-04-28', competition: 'Liga', status: 'finished', scorers: JSON.stringify(['Carlos Peña x2', 'Mateo Torres']), teamId: team.id },
      { home: 'Sporting Sur', away: 'FC Dragones',    homeScore: 0, awayScore: 2, date: '2026-04-21', competition: 'Liga', status: 'finished', scorers: JSON.stringify(['Raúl Espinoza', 'Felipe Soto']), teamId: team.id },
      { home: 'FC Dragones',  away: 'Real Oeste',     homeScore: 1, awayScore: 1, date: '2026-04-14', competition: 'Copa', status: 'finished', scorers: JSON.stringify(['Andrés Morales']), teamId: team.id },
      { home: 'FC Dragones',  away: 'Unión Centro',   homeScore: 4, awayScore: 0, date: '2026-04-07', competition: 'Liga', status: 'finished', scorers: JSON.stringify(['Carlos Peña x3', 'Tomás Jiménez']), teamId: team.id },
      { home: 'Los Halcones', away: 'FC Dragones',    homeScore: 2, awayScore: 1, date: '2026-03-31', competition: 'Liga', status: 'finished', scorers: JSON.stringify(['Kevin Navarro']), teamId: team.id },
      { home: 'FC Dragones',  away: 'Club Estrella',  date: '2026-05-05', competition: 'Liga', status: 'upcoming', teamId: team.id },
      { home: 'FC Dragones',  away: 'Atlético Norte', date: '2026-05-12', competition: 'Copa', status: 'upcoming', teamId: team.id },
    ],
  });

  // Create calendar events
  await prisma.event.createMany({
    data: [
      { title: 'Entrenamiento Técnico',          date: '2026-05-02', time: '09:00', type: 'training', duration: 90, attendance: 11, color: '#00e676', teamId: team.id },
      { title: 'Entrenamiento Táctico',          date: '2026-05-04', time: '09:00', type: 'training', duration: 75, attendance: 10, color: '#00e676', teamId: team.id },
      { title: 'Entrenamiento Físico',           date: '2026-05-06', time: '10:00', type: 'training', duration: 60, attendance: 12, color: '#00e676', teamId: team.id },
      { title: 'Entrenamiento Técnico',          date: '2026-05-09', time: '09:00', type: 'training', duration: 90, attendance: 11, color: '#00e676', teamId: team.id },
      { title: 'Partido Liga vs Club Estrella',  date: '2026-05-05', time: '18:00', type: 'match',    duration: 90, attendance: 11, color: '#2979ff', teamId: team.id },
      { title: 'Copa vs Atlético Norte',         date: '2026-05-12', time: '16:00', type: 'match',    duration: 90, attendance: 11, color: '#2979ff', teamId: team.id },
    ],
  });

  // Create standings
  await prisma.standing.createMany({
    data: [
      { teamName: 'Real Oeste',     pos: 1, p: 21, g: 16, e: 2,  pe: 3,  gf: 52, gc: 18, pts: 50, teamId: team.id },
      { teamName: 'FC Dragones',    pos: 2, p: 21, g: 14, e: 3,  pe: 4,  gf: 47, gc: 22, pts: 45, teamId: team.id },
      { teamName: 'Atlético Norte', pos: 3, p: 21, g: 12, e: 5,  pe: 4,  gf: 38, gc: 25, pts: 41, teamId: team.id },
      { teamName: 'Club Estrella',  pos: 4, p: 21, g: 11, e: 4,  pe: 6,  gf: 36, gc: 28, pts: 37, teamId: team.id },
      { teamName: 'Los Halcones',   pos: 5, p: 21, g: 10, e: 3,  pe: 8,  gf: 33, gc: 31, pts: 33, teamId: team.id },
      { teamName: 'Sporting Sur',   pos: 6, p: 21, g: 8,  e: 6,  pe: 7,  gf: 28, gc: 29, pts: 30, teamId: team.id },
      { teamName: 'Unión Centro',   pos: 7, p: 21, g: 7,  e: 5,  pe: 9,  gf: 27, gc: 38, pts: 26, teamId: team.id },
      { teamName: 'Deportivo Este', pos: 8, p: 21, g: 4,  e: 4,  pe: 13, gf: 18, gc: 44, pts: 16, teamId: team.id },
    ],
  });

  console.log('✅ Seed completo!');
  console.log('   📧 Email:     coach@fcdragones.com');
  console.log('   🔑 Password:  Dragones2025');
  console.log('   ⚽ Equipo:    FC Dragones\n');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
