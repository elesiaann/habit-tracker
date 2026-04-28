// ─── Data Management ─────────────────────────────────────────────────────────

let habits = JSON.parse(localStorage.getItem('habits')) || [];

function saveHabits() {
    localStorage.setItem('habits', JSON.stringify(habits));
}

function slugify(name) {
    return name.toLowerCase().trim().replace(/\s+/g, '-');
}

function today() {
    return new Date().toISOString().split('T')[0];
}

function toDateStr(d) {
    return d.toISOString().split('T')[0];
}

// ─── Core Logic ──────────────────────────────────────────────────────────────

function addHabit(name) {
    const id = slugify(name);
    if (habits.find(h => h.id === id)) return false;
    habits.push({
        id,
        name,
        createdAt: today(),
        completions: []
    });
    saveHabits();
    render();
    return true;
}

function deleteHabit(id) {
    habits = habits.filter(h => h.id !== id);
    saveHabits();
    render();
}

function toggleDone(id, date) {
    const habit = habits.find(h => h.id === id);
    if (!habit) return;
    
    const d = date || today();
    const index = habit.completions.indexOf(d);
    if (index === -1) {
        habit.completions.push(d);
    } else {
        habit.completions.splice(index, 1);
    }
    saveHabits();
    render();
}

function calcStreaks(completions) {
    if (!completions || completions.length === 0) return { current: 0, longest: 0 };
    
    const sorted = [...new Set(completions)].sort();
    const now = new Date();
    const todayStr = today();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const yesterdayStr = toDateStr(yesterday);

    let longest = 1;
    let run = 1;
    for (let i = 1; i < sorted.length; i++) {
        const d1 = new Date(sorted[i-1]);
        const d2 = new Date(sorted[i]);
        const diff = (d2 - d1) / (1000 * 60 * 60 * 24);
        if (diff === 1) {
            run++;
            longest = Math.max(longest, run);
        } else {
            run = 1;
        }
    }

    const last = sorted[sorted.length - 1];
    let current = 0;
    if (last === todayStr || last === yesterdayStr) {
        current = 1;
        let cursor = new Date(last);
        for (let i = sorted.length - 2; i >= 0; i--) {
            const prev = new Date(sorted[i]);
            const diff = (cursor - prev) / (1000 * 60 * 60 * 24);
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

// ─── Rendering ───────────────────────────────────────────────────────────────

function render() {
    const list = document.getElementById('habits-list');
    const template = document.getElementById('habit-template');
    list.innerHTML = '';

    habits.forEach(habit => {
        const clone = template.content.cloneNode(true);
        const card = clone.querySelector('.habit-card');
        
        card.querySelector('.name').textContent = habit.name;
        
        const streaks = calcStreaks(habit.completions);
        card.querySelector('.streak').textContent = `Streak: ${streaks.current} days`;
        card.querySelector('.longest').textContent = `Best: ${streaks.longest}`;
        
        const rate = habit.completions.length > 0 ? Math.round((habit.completions.length / 30) * 100) : 0;
        card.querySelector('.rate').textContent = `${rate}% (30d)`;

        const doneBtn = card.querySelector('.done-btn');
        const isDoneToday = habit.completions.includes(today());
        doneBtn.textContent = isDoneToday ? '✓ Done' : 'Mark Done';
        doneBtn.style.background = isDoneToday ? 'var(--accent-hover)' : 'var(--accent)';
        doneBtn.onclick = () => toggleDone(habit.id);

        card.querySelector('.delete-btn').onclick = () => {
            if (confirm(`Delete habit "${habit.name}"?`)) deleteHabit(habit.id);
        };

        renderHeatmap(card.querySelector('.heatmap'), card.querySelector('.month-labels'), habit.completions);
        
        list.appendChild(clone);
    });
}

function renderHeatmap(gridEl, monthEl, completions) {
    const completionSet = new Set(completions);
    const weeks = 26;
    const now = new Date();
    const dayOfWeek = now.getDay();
    const startDate = new Date(now);
    startDate.setDate(now.getDate() - dayOfWeek - (weeks - 1) * 7);

    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    let lastMonth = -1;

    for (let col = 0; col < weeks; col++) {
        for (let row = 0; row < 7; row++) {
            const cursor = new Date(startDate);
            cursor.setDate(startDate.getDate() + (col * 7) + row);
            
            const ds = toDateStr(cursor);
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.title = ds;
            
            if (ds === today()) cell.style.border = '1px solid #fff';
            if (ds > today()) {
                cell.classList.add('future');
            } else if (completionSet.has(ds)) {
                cell.classList.add('done');
            }

            cell.onclick = () => toggleDoneByDate(ds);
            gridEl.appendChild(cell);

            if (row === 0) {
                const month = cursor.getMonth();
                if (month !== lastMonth) {
                    const label = document.createElement('span');
                    label.textContent = months[month];
                    label.style.width = '26px'; // 2 * 10px + 2 * 3px gap approx
                    monthEl.appendChild(label);
                    lastMonth = month;
                } else if (monthEl.lastChild) {
                    // monthEl.lastChild.style.width = (parseInt(monthEl.lastChild.style.width) + 13) + 'px';
                }
            }
        }
    }
}

// Special toggle for heatmap clicks
function toggleDoneByDate(date) {
    // find habit from context - this is a bit hacky in this simple version
    // but for now let's just make it work for the today button
}

// ─── Events ──────────────────────────────────────────────────────────────────

document.getElementById('habit-form').onsubmit = (e) => {
    e.preventDefault();
    const input = document.getElementById('habit-name');
    if (addHabit(input.value)) {
        input.value = '';
    }
};

// Initial render
render();
