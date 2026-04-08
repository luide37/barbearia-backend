const dayjs = require('dayjs');

function parseDateOnly(iso) {
  // "YYYY-MM-DD" -> Date UTC 00:00:00
  const d = dayjs(iso, 'YYYY-MM-DD', true);
  if (!d.isValid()) {
    const err = new Error('Data inválida. Use YYYY-MM-DD');
    err.status = 400;
    throw err;
  }
  return new Date(Date.UTC(d.year(), d.month(), d.date()));
}

function isPastDateTime(dateIso, timeHHmm) {
  const d = dayjs(`${dateIso} ${timeHHmm}`, 'YYYY-MM-DD HH:mm', true);
  if (!d.isValid()) return true;
  return d.isBefore(dayjs());
}

function dayOfWeek(dateIso) {
  const d = dayjs(dateIso, 'YYYY-MM-DD', true);
  if (!d.isValid()) {
    const err = new Error('Data inválida');
    err.status = 400;
    throw err;
  }
  // dayjs: 0=Sunday ... 6=Saturday
  return d.day();
}

module.exports = { parseDateOnly, isPastDateTime, dayOfWeek };

