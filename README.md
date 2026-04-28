# Habit Tracker 🔥

Daily habit streaks with a heatmap calendar. Includes both a CLI tool and a Web interface.

## 🌐 Web Interface (GitHub Pages)

The web version is deployed at: **[https://elesiaann.github.io/habit-tracker/](https://elesiaann.github.io/habit-tracker/)**

Manage your habits directly in your browser with persistent `localStorage`.

## 💻 CLI Usage

If you prefer the terminal, you can use the built-in CLI.

### Installation

```bash
npm install
# or link it globally
npm link
```

### Commands

- **Add a habit:** `habits add "Exercise"`
- **List habits & streaks:** `habits list`
- **Mark as done:** `habits done "Exercise"` (defaults to today)
- **View heatmap:** `habits view "Exercise"`
- **Remove habit:** `habits remove "Exercise"`

## 🛠 Features

- **Streaks:** Automatically calculates current and longest streaks.
- **Heatmap:** GitHub-style contribution graph for each habit.
- **Completion Rate:** See your consistency over the last 30 days.
- **Persistence:** CLI uses JSON (lowdb), Web uses LocalStorage.

## License
MIT
