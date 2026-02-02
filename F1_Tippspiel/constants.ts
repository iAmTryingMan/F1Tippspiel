import { Driver, Race } from './types';

export const TEAMS = [
  'Red Bull Racing',
  'McLaren',
  'Mercedes',
  'Ferrari',
  'Racing Bulls',
  'Aston Martin',
  'Alpine',
  'Williams',
  'Audi',
  'Haas F1 Team',
  'Cadillac'
];

export const DRIVERS: Driver[] = [
  { id: 'ver', name: 'Max Verstappen', team: 'Red Bull Racing' },
  { id: 'had', name: 'Isack Hadjar', team: 'Red Bull Racing' },
  { id: 'law', name: 'Liam Lawson', team: 'Racing Bulls' },
  { id: 'lin', name: 'Arvid Lindblad', team: 'Racing Bulls' },
  { id: 'nor', name: 'Lando Norris', team: 'McLaren' },
  { id: 'pia', name: 'Oscar Piastri', team: 'McLaren' },
  { id: 'rus', name: 'George Russell', team: 'Mercedes' },
  { id: 'ant', name: 'Kimi Antonelli', team: 'Mercedes' },
  { id: 'lec', name: 'Charles Leclerc', team: 'Ferrari' },
  { id: 'ham', name: 'Lewis Hamilton', team: 'Ferrari' },
  { id: 'sai', name: 'Carlos Sainz', team: 'Williams' },
  { id: 'alb', name: 'Alexander Albon', team: 'Williams' },
  { id: 'alo', name: 'Fernando Alonso', team: 'Aston Martin' },
  { id: 'str', name: 'Lance Stroll', team: 'Aston Martin' },
  { id: 'gas', name: 'Pierre Gasly', team: 'Alpine' },
  { id: 'col', name: 'Franco Colapinto', team: 'Alpine' },
  { id: 'hul', name: 'Nico Hülkenberg', team: 'Audi' },
  { id: 'bor', name: 'Gabriel Bortoleto', team: 'Audi' },
  { id: 'oco', name: 'Esteban Ocon', team: 'Haas F1 Team' },
  { id: 'bea', name: 'Oliver Bearman', team: 'Haas F1 Team' },
  { id: 'per', name: 'Sergio Pérez', team: 'Cadillac' },
  { id: 'bot', name: 'Valtteri Bottas', team: 'Cadillac' },
];

// Helper to construct ISO dates from Vienna Time
const createDate = (dateStr: string, timeStr: string, offsetDays = 0): string => {
  // Parse DD.MM.YYYY
  const [day, month, year] = dateStr.split('.').map(Number);
  // Parse HH:mm
  const [hour, minute] = timeStr.split(':').map(Number);

  // Create UTC Date first as base
  const d = new Date(Date.UTC(year, month - 1, day, hour, minute));
  
  // Adjust days
  d.setUTCDate(d.getUTCDate() + offsetDays);

  // DST Logic for Vienna 2026
  // DST Start: March 29, 02:00 -> becomes 03:00 (UTC+2)
  // DST End: Oct 25, 03:00 -> becomes 02:00 (UTC+1)
  
  const dstStart = new Date(Date.UTC(2026, 2, 29, 1, 0)); // 01:00 UTC = 02:00 CET
  const dstEnd = new Date(Date.UTC(2026, 9, 25, 1, 0));   // 01:00 UTC = 03:00 CEST -> 02:00 CET

  let offset = 1; // Default CET (UTC+1)
  
  // If in CEST period
  if (d.getTime() >= dstStart.getTime() && d.getTime() < dstEnd.getTime()) {
    offset = 2;
  }

  // Adjust hours to get UTC
  d.setUTCHours(d.getUTCHours() - offset);
  
  return d.toISOString();
};

export const RACES: Race[] = [
  // --- TEST RACE ---
  {
    id: 'test_race', raceNumber: 0, name: 'Teststrecke – Systemtest', location: 'System Test',
    raceDateDisplay: 'Heute', type: 'SPRINT', isClosed: false, isTestRace: true,
    raceStartDisplay: 'Demnächst', qualifyingStartDisplay: 'Demnächst',
    sprintShootoutStartDisplay: 'Demnächst', sprintRaceStartDisplay: 'Demnächst',
    date: new Date().toISOString(), // Placeholder, overridden by logic
    deadlinePhase2: new Date().toISOString(), // Placeholder
  },
  // --- OFFICIAL SEASON ---
  {
    id: 'r01', raceNumber: 1, name: 'Australien', location: 'Melbourne',
    raceDateDisplay: '08.03.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '05:00', qualifyingStartDisplay: '06:00',
    date: createDate('08.03.2026', '05:00'),
    deadlinePhase2: createDate('08.03.2026', '06:00', -1), // Quali: Day -1
  },
  {
    id: 'r02', raceNumber: 2, name: 'China', location: 'Shanghai',
    raceDateDisplay: '15.03.2026', type: 'SPRINT', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '15:00',
    sprintShootoutStartDisplay: '08:00', sprintRaceStartDisplay: '12:00',
    date: createDate('15.03.2026', '15:00'),
    deadlinePhase1: createDate('15.03.2026', '08:00', -2), // Shootout: Day -2
    deadlinePhase2: createDate('15.03.2026', '15:00', -1), // Quali: Day -1
  },
  {
    id: 'r03', raceNumber: 3, name: 'Japan', location: 'Suzuka',
    raceDateDisplay: '29.03.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '14:00', qualifyingStartDisplay: '15:00',
    date: createDate('29.03.2026', '14:00'),
    deadlinePhase2: createDate('29.03.2026', '15:00', -1),
  },
  {
    id: 'r04', raceNumber: 4, name: 'Bahrain', location: 'Sakhir',
    raceDateDisplay: '12.04.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '18:00', qualifyingStartDisplay: '19:00',
    date: createDate('12.04.2026', '18:00'),
    deadlinePhase2: createDate('12.04.2026', '19:00', -1),
  },
  {
    id: 'r05', raceNumber: 5, name: 'Saudi-Arabien', location: 'Jeddah',
    raceDateDisplay: '19.04.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '20:00', qualifyingStartDisplay: '20:00',
    date: createDate('19.04.2026', '20:00'),
    deadlinePhase2: createDate('19.04.2026', '20:00', -1),
  },
  {
    id: 'r06', raceNumber: 6, name: 'USA (Miami)', location: 'Miami',
    raceDateDisplay: '03.05.2026', type: 'SPRINT', isClosed: false,
    raceStartDisplay: '16:00', qualifyingStartDisplay: '16:00',
    sprintShootoutStartDisplay: '14:30', sprintRaceStartDisplay: '18:00',
    date: createDate('03.05.2026', '16:00'),
    deadlinePhase1: createDate('03.05.2026', '14:30', -2),
    deadlinePhase2: createDate('03.05.2026', '16:00', -1),
  },
  {
    id: 'r07', raceNumber: 7, name: 'Kanada', location: 'Montreal',
    raceDateDisplay: '24.05.2026', type: 'SPRINT', isClosed: false,
    raceStartDisplay: '16:00', qualifyingStartDisplay: '16:00',
    sprintShootoutStartDisplay: '14:30', sprintRaceStartDisplay: '18:00',
    date: createDate('24.05.2026', '16:00'),
    deadlinePhase1: createDate('24.05.2026', '14:30', -2),
    deadlinePhase2: createDate('24.05.2026', '16:00', -1),
  },
  {
    id: 'r08', raceNumber: 8, name: 'Monaco', location: 'Monaco',
    raceDateDisplay: '07.06.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '16:00',
    date: createDate('07.06.2026', '15:00'),
    deadlinePhase2: createDate('07.06.2026', '16:00', -1),
  },
  {
    id: 'r09', raceNumber: 9, name: 'Spanien', location: 'Barcelona',
    raceDateDisplay: '14.06.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '16:00',
    date: createDate('14.06.2026', '15:00'),
    deadlinePhase2: createDate('14.06.2026', '16:00', -1),
  },
  {
    id: 'r10', raceNumber: 10, name: 'Österreich', location: 'Spielberg',
    raceDateDisplay: '28.06.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '16:00',
    date: createDate('28.06.2026', '15:00'),
    deadlinePhase2: createDate('28.06.2026', '16:00', -1),
  },
  {
    id: 'r11', raceNumber: 11, name: 'Großbritannien', location: 'Silverstone',
    raceDateDisplay: '05.07.2026', type: 'SPRINT', isClosed: false,
    raceStartDisplay: '16:00', qualifyingStartDisplay: '16:00',
    sprintShootoutStartDisplay: '14:30', sprintRaceStartDisplay: '18:00',
    date: createDate('05.07.2026', '16:00'),
    deadlinePhase1: createDate('05.07.2026', '14:30', -2),
    deadlinePhase2: createDate('05.07.2026', '16:00', -1),
  },
  {
    id: 'r12', raceNumber: 12, name: 'Belgien', location: 'Spa',
    raceDateDisplay: '19.07.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '16:00',
    date: createDate('19.07.2026', '15:00'),
    deadlinePhase2: createDate('19.07.2026', '16:00', -1),
  },
  {
    id: 'r13', raceNumber: 13, name: 'Ungarn', location: 'Budapest',
    raceDateDisplay: '26.07.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '16:00',
    date: createDate('26.07.2026', '15:00'),
    deadlinePhase2: createDate('26.07.2026', '16:00', -1),
  },
  {
    id: 'r14', raceNumber: 14, name: 'Niederlande', location: 'Zandvoort',
    raceDateDisplay: '23.08.2026', type: 'SPRINT', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '16:00',
    sprintShootoutStartDisplay: '14:30', sprintRaceStartDisplay: '18:00',
    date: createDate('23.08.2026', '15:00'),
    deadlinePhase1: createDate('23.08.2026', '14:30', -2),
    deadlinePhase2: createDate('23.08.2026', '16:00', -1),
  },
  {
    id: 'r15', raceNumber: 15, name: 'Italien', location: 'Monza',
    raceDateDisplay: '06.09.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '16:00',
    date: createDate('06.09.2026', '15:00'),
    deadlinePhase2: createDate('06.09.2026', '16:00', -1),
  },
  {
    id: 'r16', raceNumber: 16, name: 'Spanien (Madrid)', location: 'Madrid',
    raceDateDisplay: '13.09.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '16:00',
    date: createDate('13.09.2026', '15:00'),
    deadlinePhase2: createDate('13.09.2026', '16:00', -1),
  },
  {
    id: 'r17', raceNumber: 17, name: 'Aserbaidschan', location: 'Baku',
    raceDateDisplay: '26.09.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '15:00',
    date: createDate('26.09.2026', '15:00'),
    deadlinePhase2: createDate('26.09.2026', '15:00', -1),
  },
  {
    id: 'r18', raceNumber: 18, name: 'Singapur', location: 'Singapur',
    raceDateDisplay: '11.10.2026', type: 'SPRINT', isClosed: false,
    raceStartDisplay: '19:00', qualifyingStartDisplay: '20:00',
    sprintShootoutStartDisplay: '19:30', sprintRaceStartDisplay: '22:30',
    date: createDate('11.10.2026', '19:00'),
    deadlinePhase1: createDate('11.10.2026', '19:30', -2),
    deadlinePhase2: createDate('11.10.2026', '20:00', -1),
  },
  {
    id: 'r19', raceNumber: 19, name: 'USA (Austin)', location: 'Austin',
    raceDateDisplay: '25.10.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '15:00', qualifyingStartDisplay: '16:00',
    date: createDate('25.10.2026', '15:00'),
    deadlinePhase2: createDate('25.10.2026', '16:00', -1),
  },
  {
    id: 'r20', raceNumber: 20, name: 'Mexiko', location: 'Mexico City',
    raceDateDisplay: '01.11.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '14:00', qualifyingStartDisplay: '15:00',
    date: createDate('01.11.2026', '14:00'),
    deadlinePhase2: createDate('01.11.2026', '15:00', -1),
  },
  {
    id: 'r21', raceNumber: 21, name: 'Brasilien', location: 'São Paulo',
    raceDateDisplay: '08.11.2026', type: 'SPRINT', isClosed: false,
    raceStartDisplay: '17:00', qualifyingStartDisplay: '18:00',
    sprintShootoutStartDisplay: '15:30', sprintRaceStartDisplay: '19:00',
    date: createDate('08.11.2026', '17:00'),
    deadlinePhase1: createDate('08.11.2026', '15:30', -2),
    deadlinePhase2: createDate('08.11.2026', '18:00', -1),
  },
  {
    id: 'r22', raceNumber: 22, name: 'Las Vegas', location: 'Las Vegas',
    raceDateDisplay: '21.11.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '20:00', qualifyingStartDisplay: '20:00',
    date: createDate('21.11.2026', '20:00'),
    deadlinePhase2: createDate('21.11.2026', '20:00', -1),
  },
  {
    id: 'r23', raceNumber: 23, name: 'Katar', location: 'Lusail',
    raceDateDisplay: '29.11.2026', type: 'SPRINT', isClosed: false,
    raceStartDisplay: '17:00', qualifyingStartDisplay: '18:00',
    sprintShootoutStartDisplay: '15:00', sprintRaceStartDisplay: '18:00',
    date: createDate('29.11.2026', '17:00'),
    deadlinePhase1: createDate('29.11.2026', '15:00', -2),
    deadlinePhase2: createDate('29.11.2026', '18:00', -1),
  },
  {
    id: 'r24', raceNumber: 24, name: 'Abu Dhabi', location: 'Yas Marina',
    raceDateDisplay: '06.12.2026', type: 'NORMAL', isClosed: false,
    raceStartDisplay: '14:00', qualifyingStartDisplay: '15:00',
    date: createDate('06.12.2026', '14:00'),
    deadlinePhase2: createDate('06.12.2026', '15:00', -1),
  },
];