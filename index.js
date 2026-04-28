#!/usr/bin/env node

const { Command } = require('commander');
const path = require('path');
const { getDb } = require('./src/db');
const habits = require('./src/habits');
const { renderHeatmap } = require('./src/heatmap');
const chalk = require('chalk');

const program = new Command();
const dbPath = path.join(process.cwd(), 'data', 'db.json');
const db = getDb(dbPath);

program
  .name('habits')
  .description('A simple CLI habit tracker with heatmap calendar')
  .version('1.0.0');

program
  .command('add <name>')
  .description('Add a new habit')
  .action((name) => {
    const result = habits.addHabit(db, name);
    if (result.ok) {
      console.log(chalk.green(`✔ Habit "${name}" added!`));
    } else {
      console.log(chalk.red(`✘ ${result.reason}`));
    }
  });

program
  .command('list')
  .description('List all habits and current streaks')
  .action(() => {
    const all = habits.listHabits(db);
    if (all.length === 0) {
      console.log(chalk.yellow('No habits found. Add one with `habits add <name>`'));
      return;
    }
    console.log(chalk.bold('\n  Your Habits:'));
    all.forEach(h => {
      const { current, longest } = habits.calcStreaks(h.completions);
      const rate = habits.completionRate(h.completions);
      console.log(`  - ${chalk.cyan(h.name.padEnd(20))} Streak: ${chalk.yellow(current + ' days')} (Best: ${longest}) [${rate}%]`);
    });
    console.log('');
  });

program
  .command('done <name> [date]')
  .description('Mark a habit as done (date format: YYYY-MM-DD, defaults to today)')
  .action((name, date) => {
    const result = habits.markDone(db, name, date);
    if (result.ok) {
      console.log(chalk.green(`✔ Habit "${name}" marked done for ${result.date}!`));
    } else {
      console.log(chalk.red(`✘ ${result.reason}`));
    }
  });

program
  .command('undone <name> [date]')
  .description('Unmark a habit as done')
  .action((name, date) => {
    const result = habits.unmarkDone(db, name, date);
    if (result.ok) {
      console.log(chalk.green(`✔ Habit "${name}" unmarked for ${date || 'today'}.`));
    } else {
      console.log(chalk.red(`✘ ${result.reason}`));
    }
  });

program
  .command('remove <name>')
  .description('Remove a habit')
  .action((name) => {
    const result = habits.removeHabit(db, name);
    if (result.ok) {
      console.log(chalk.green(`✔ Habit "${name}" removed.`));
    } else {
      console.log(chalk.red(`✘ ${result.reason}`));
    }
  });

program
  .command('view <name>')
  .description('View heatmap for a habit')
  .action((name) => {
    const habit = habits.findHabit(db, name);
    if (!habit) {
      console.log(chalk.red(`✘ Habit "${name}" not found.`));
      return;
    }
    renderHeatmap(habit.completions, habit.name);
  });

program.parse(process.argv);
