# ⏱ Time Calculator App

A full-featured **React Native** time calculator with **SQLite** persistence, built with Expo.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS/Android)

### Install & Run
```bash
cd TimeCalcApp
npm install
npx expo start
```

Then scan the QR code with **Expo Go** on your phone.

---

## 📱 Features

### 1. Calculator Tab (⊞)
Time arithmetic with 4 operations:
- **ADD** — Add two time values (e.g. `01:30:00 + 00:45:00 = 02:15:00`)
- **SUBTRACT** — Difference between times
- **MULTIPLY** — Scale a time by a factor (e.g. `01:00:00 × 1.5 = 01:30:00`)
- **DIVIDE** — Divide time by a divisor

Input format: `HH:MM:SS` or plain seconds  
Result shows: formatted time, decimal hours, total seconds

### 2. Converter Tab (⇄)
Convert between any time unit:
- HH:MM:SS ↔ Total Seconds ↔ Decimal Hours
- Also shows: Decimal Minutes, Decimal Days
- Payroll/Billing units: quarter-hours, 10-min blocks, 6-min units (1/10th hour)

### 3. Timer Tab (⏱)
- **Stopwatch** — Start/Pause/Reset with Lap tracking
- **Countdown** — Preset durations (1m, 5m, 10m, 25m, 1hr) or any custom value
- Alert when countdown reaches zero

### 4. History Tab (⊟)
- All saved calculations stored in SQLite
- Filter by type: arithmetic, conversion, stopwatch
- Swipe or tap ✕ to delete individual entries
- Clear all with confirmation

---

## 🗄️ SQLite Schema

```sql
-- Stores all calculations
CREATE TABLE calculations (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  type        TEXT NOT NULL,       -- 'arithmetic' | 'conversion' | 'stopwatch'
  input1      TEXT NOT NULL,       -- Primary input
  input2      TEXT,                -- Secondary input or factor
  operation   TEXT,                -- 'add' | 'subtract' | 'multiply' | 'divide'
  result      TEXT NOT NULL,       -- HH:MM:SS result
  label       TEXT,                -- Human-readable summary
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Saved named times (for future bookmarks)
CREATE TABLE saved_times (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  label       TEXT NOT NULL,
  time_value  TEXT NOT NULL,
  category    TEXT DEFAULT 'general',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 📁 Project Structure

```
TimeCalcApp/
├── App.js                        # Root: navigation setup
├── src/
│   ├── database/
│   │   └── db.js                 # expo-sqlite: init, CRUD operations
│   ├── utils/
│   │   ├── timeUtils.js          # Time math, parsing, formatting
│   │   └── theme.js              # Colors, spacing, typography
│   ├── components/
│   │   ├── TimeInput.js          # Reusable time input field
│   │   └── ResultCard.js        # Calculation result display
│   └── screens/
│       ├── CalculatorScreen.js   # Time arithmetic
│       ├── ConverterScreen.js    # Unit conversion
│       ├── TimerScreen.js        # Stopwatch + countdown
│       └── HistoryScreen.js      # SQLite history browser
├── package.json
├── app.json
└── babel.config.js
```

---

## 🛠 Tech Stack

| Tech | Version | Purpose |
|------|---------|---------|
| React Native | 0.74 | Mobile UI framework |
| Expo | ~51 | Build tooling & native modules |
| expo-sqlite | ~14 | On-device SQLite database |
| React Navigation | 6.x | Tab navigation |
| expo-status-bar | ~1.12 | Status bar styling |

---

## 💡 Usage Examples

**Working time:**
```
Time in: 09:00:00
Time out: 17:30:00
→ SUBTRACT → 08:30:00 = 8.5 decimal hours
```

**Billing hours:**
```
Duration: 01:20:00
Factor: 1.5 (overtime)
→ MULTIPLY → 02:00:00 = 2.0 decimal hours
```

**Convert for payroll:**
```
Input: 7.75 (decimal hours)
→ CONVERT → 07:45:00 = 465 minutes
```
