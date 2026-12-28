// Care schedule, calendar reminders and the "something is wrong" helper (MOB-097).
// DRAFT: must be reviewed by a wheelchair technician.
(function (root) {
  const DAY = 86400000;

  // Tasks follow the WHO Basic level home-care table (p. 77-78) and the MSKTC checklist.
  const TASKS = [
    { id: 'tyres', every: 7 },
    { id: 'brakes', every: 7 },
    { id: 'cushion', every: 7 },
    { id: 'wash', every: 30 },
    { id: 'oil', every: 30 },
    { id: 'bolts', every: 30 },
    { id: 'spokes', every: 30 },
    { id: 'frame', every: 30 },
  ];

  // action: home = fix it yourselves, cycle = take it to a cycle shop,
  // stop = do not use the chair until it is fixed.
  const PROBLEMS = [
    { id: 'brake', action: 'stop' },
    { id: 'crack', action: 'stop' },
    { id: 'wobble', action: 'stop' },
    { id: 'torn', action: 'stop' },
    { id: 'flat', action: 'cycle' },
    { id: 'spoke', action: 'cycle' },
    { id: 'pull', action: 'home', task: 'tyres' },
    { id: 'squeak', action: 'home', task: 'oil' },
    { id: 'footrest', action: 'home', task: 'bolts' },
  ];

  const dayNumber = (ms) => {
    const d = new Date(ms);
    return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
  };

  // -> { state: 'never' | 'due' | 'ok', days } (days left, or days late when due)
  function status(task, lastDone, now) {
    if (!lastDone) return { state: 'never', days: 0 };
    const left = dayNumber(lastDone) + task.every - dayNumber(now);
    return left <= 0 ? { state: 'due', days: -left } : { state: 'ok', days: left };
  }

  const dueTasks = (log, now) => TASKS.filter((t) => status(t, log[t.id], now).state !== 'ok');

  // Fold to 75 bytes per line, as the iCalendar format requires, without splitting a character.
  function fold(line) {
    const enc = new TextEncoder();
    const out = [];
    let cur = '';
    let size = 0;
    for (const ch of line) {
      const n = enc.encode(ch).length;
      if (size + n > 74) { out.push(cur); cur = ' '; size = 1; }
      cur += ch;
      size += n;
    }
    out.push(cur);
    return out.join('\r\n');
  }

  const escapeIcs = (s) => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

  // Repeating 9 am reminders, in the phone's own time zone. label(id) -> translated task name.
  function calendar(log, now, label) {
    const pad = (n) => String(n).padStart(2, '0');
    const date = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const stamp = new Date(now).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Open-Source Arena//Chair Companion//EN'];
    TASKS.forEach((task) => {
      const s = status(task, log[task.id], now);
      const start = new Date(now);
      start.setDate(start.getDate() + (s.state === 'ok' ? s.days : 1));
      const name = escapeIcs(label(task.id));
      lines.push('BEGIN:VEVENT', `UID:${task.id}@chair-companion`, `DTSTAMP:${stamp}`,
        `DTSTART:${date(start)}T090000`, 'DURATION:PT15M', `RRULE:FREQ=DAILY;INTERVAL=${task.every}`,
        `SUMMARY:${name}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${name}`, 'TRIGGER:PT0M',
        'END:VALARM', 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  const api = { TASKS, PROBLEMS, status, dueTasks, calendar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Care = api;
})(typeof self !== 'undefined' ? self : globalThis);
