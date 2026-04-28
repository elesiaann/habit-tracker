/**
 * Core habit logic — all functions take a lowdb instance.
 */

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Today's date as YYYY-MM-DD (local) */
function today() {
  const d = new Date();
  return toDateStr(d);
}

function toDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function slugify(name) {
  return name.toLowerCase().trim().replace(/\s+/g, '-');
}

// ─── CRUD ────────────────────────────────────────────────────────────────────

function addHabit(db, name) {
  const id = slugify(name);
  const existing = db.get('habits').find({ id }).value();
  if (existing) return { ok: false, reason: `Habit "${name}" already exists.` };

  db.get('habits').push({
    id,
    name,
    createdAt: today(),
    completions: [],   // array of YYYY-MM-DD strings
  }).write();
  return { ok: true };
}

function removeHabit(db, name) {
  const id = slugify(name);
  const habit = db.get('habits').find({ id }).value();
  if (!habit) return { ok: false, reason: `Habit "${name}" not found.` };
  db.get('habits').remove({ id }).write();
  return { ok: true };
}

function listHabits(db) {
  return db.get('habits').value();
}

function findHabit(db, name) {
  return db.get('habits').find({ id: slugify(name) }).value() || null;
}

// ─── Completions ─────────────────────────────────────────────────────────────

function markDone(db, name, date) {
  const id = slugify(name);
  const habit = db.get('habits').find({ id }).value();
  if (!habit) return { ok: false, reason: `Habit "${name}" not found.` };

  const d = date || today();
  if (habit.completions.includes(d)) {
    return { ok: false, reason: `"${name}" already marked done on ${d}.` };
  }

  db.get('habits').find({ id }).get('completions').push(d).write();
  return { ok: true, date: d };
}

function unmarkDone(db, name, date) {
  const id = slugify(name);
  const habit = db.get('habits').find({ id }).value();
  if (!habit) return { ok: false, reason: `Habit "${name}" not found.` };

  const d = date || today();
  const before = habit.completions.length;
  db.get('habits').find({ id }).assign({
    completions: habit.completions.filter(c => c !== d),
  }).write();
  const after = db.get('habits').find({ id }).value().completions.length;
  return after < before ? { ok: true } : { ok: false, reason: `No completion found on ${d}.` };
}

// ─── Streak calculation ───────────────────────────────────────────────────────

/**
 * Calculate current streak and longest streak.
 * Current streak: consecutive days ending today (or yesterday if today not done yet).
 */
function calcStreaks(completions) {
  if (!completions || completions.length === 0) {
    return { current: 0, longest: 0 };
  }

  const sorted = [...new Set(completions)].sort();
  const todayStr = today();
  const yesterdayStr = toDateStr(new Date(Date.now() - 86400000));

  // Build consecutive groups
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diff = (curr - prev) / 86400000;
    if (diff === 1) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }
  if (sorted.length === 1) longest = 1;

  // Current streak: count backwards from today or yesterday
  const last = sorted[sorted.length - 1];
  const current_start = (last === todayStr || last === yesterdayStr) ? last : null;
  let current = 0;
  if (current_start) {
    current = 1;
    let cursor = new Date(current_start);
    for (let i = sorted.length - 2; i >= 0; i--) {
      const prev = new Date(sorted[i]);
      const diff = (cursor - prev) / 86400000;
      if (diff === 1) {
        current++;
        cursor = prev;
      } else {
        break;
      }
    }
  }

  return { current, longest };
}

/**
 * Completion rate over the last N days.
 */
function completionRate(completions, days = 30) {
  const cutoff = toDateStr(new Date(Date.now() - (days - 1) * 86400000));
  const recent = completions.filter(d => d >= cutoff);
  return days > 0 ? Math.round((recent.length / days) * 100) : 0;
}

/**
 * Total completions count.
 */
function totalCompletions(completions) {
  return completions.length;
}

module.exports = {
  today, toDateStr,
  addHabit, removeHabit, listHabits, findHabit,
  markDone, unmarkDone,
  calcStreaks, completionRate, totalCompletions,
};
