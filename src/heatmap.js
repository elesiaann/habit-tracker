const chalk = require('chalk');

/**
 * Render a GitHub-style heatmap for a habit's completions.
 * Shows the last `weeks` weeks (default 26 = ~6 months).
 */
function renderHeatmap(completions, habitName, weeks = 26) {
  const completionSet = new Set(completions);

  // Find the Sunday of `weeks` weeks ago
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun
  // Go back to last Sunday
  const lastSunday = new Date(now);
  lastSunday.setDate(now.getDate() - dayOfWeek);
  // Then back `weeks-1` more weeks
  const startDate = new Date(lastSunday);
  startDate.setDate(lastSunday.getDate() - (weeks - 1) * 7);

  // Build grid: columns = weeks, rows = days (Sun=0 .. Sat=6)
  const grid = []; // grid[col][row]
  let cursor = new Date(startDate);
  const today = toDateStr(new Date());

  for (let col = 0; col < weeks; col++) {
    grid[col] = [];
    for (let row = 0; row < 7; row++) {
      const ds = toDateStr(cursor);
      grid[col][row] = {
        date: ds,
        done: completionSet.has(ds),
        future: ds > today,
      };
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  // Month labels
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let monthLabel = '    ';
  let lastMonth = -1;
  for (let col = 0; col < weeks; col++) {
    const month = new Date(grid[col][0].date).getMonth();
    if (month !== lastMonth) {
      const label = months[month];
      monthLabel += label;
      lastMonth = month;
      // pad to 2 chars per cell (cell = 2 chars)
      const remaining = 2 * (weeks - col) - label.length;
      if (remaining > 0) monthLabel += ' '.repeat(Math.min(remaining, 2 * (weeks - col) - monthLabel.length + 4));
    } else {
      monthLabel += '  ';
    }
  }

  // Day labels
  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  // Print
  console.log('\n' + chalk.bold(`  ${habitName} — Heatmap (last ${weeks} weeks)\n`));
  console.log(chalk.gray(monthLabel.slice(0, 4 + weeks * 2)));

  for (let row = 0; row < 7; row++) {
    let line = chalk.gray(dayLabels[row] + '  ');
    for (let col = 0; col < weeks; col++) {
      const cell = grid[col][row];
      if (cell.future) {
        line += chalk.gray('░ ');
      } else if (cell.done) {
        line += chalk.green('█ ');
      } else {
        line += chalk.gray('· ');
      }
    }
    console.log(line);
  }

  // Legend
  console.log('\n  ' + chalk.gray('· = missed') + '  ' + chalk.green('█ = done') + '\n');
}

function toDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

module.exports = { renderHeatmap };
