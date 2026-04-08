const dayjs = require('dayjs');

/**
 * Gera slots de X em X minutos dentro de [startTime, endTime).
 * Ex.: start=08:00 end=10:00 step=30 => ["08:00","08:30","09:00","09:30"]
 */
function generateTimeSlots(startTime, endTime, stepMinutes = 30) {
  const start = dayjs(`2000-01-01 ${startTime}`, 'YYYY-MM-DD HH:mm', true);
  const end = dayjs(`2000-01-01 ${endTime}`, 'YYYY-MM-DD HH:mm', true);
  if (!start.isValid() || !end.isValid() || !end.isAfter(start)) {
    return [];
  }

  const slots = [];
  let cur = start;
  while (cur.isBefore(end)) {
    slots.push(cur.format('HH:mm'));
    cur = cur.add(stepMinutes, 'minute');
  }
  return slots;
}

function isWithinHours(time, startTime, endTime) {
  const t = dayjs(`2000-01-01 ${time}`, 'YYYY-MM-DD HH:mm', true);
  const s = dayjs(`2000-01-01 ${startTime}`, 'YYYY-MM-DD HH:mm', true);
  const e = dayjs(`2000-01-01 ${endTime}`, 'YYYY-MM-DD HH:mm', true);
  if (!t.isValid() || !s.isValid() || !e.isValid()) return false;
  return (t.isAfter(s) || t.isSame(s)) && t.isBefore(e);
}

module.exports = { generateTimeSlots, isWithinHours };

