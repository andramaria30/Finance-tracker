# Personal Finance Tracker – Technical Documentation

*Author: Andra · Stack: HTML5, CSS3, vanilla JavaScript (no frameworks or dependencies)*

## 1. Overview

**Personal Finance Tracker** is a single-page web application for tracking personal income and expenses. The user enters a description and an amount (positive for income, negative for expenses), and the app displays the transactions in a table and automatically calculates the current balance.

Data is stored in the browser via `localStorage`, so the app works fully offline and needs no backend.

### Features

- Add transactions (description + amount) with basic validation
- Table with color-coded amounts: green for income, red for expenses
- Automatic balance calculation, with a color indicator on the card border
- Light / dark mode, with the preference saved between sessions
- Reset all data, with a confirmation modal
- Data persistence in `localStorage`
- Responsive design (single-column layout below 480px)
- Keyboard support: Enter in the description field moves focus to the amount, Enter in the amount field adds the transaction

## 2. Project Structure

## 2. Project Structure

| File | Role |
|---|---|
| `index.html` | Application structure |
| `style.css` | Styling, responsive design and themes |
| `script.js` | Application logic and functionality |
| `finance.html` | Initial application version |
| `finance-darkmode.html` | Previous version with dark mode |
| `README.md` | Technical documentation |

## 3. CSS Architecture

### 3.1 CSS Variables and Themes

Colors, shadows and backgrounds are defined as CSS variables in `:root` (light theme). The dark theme overrides the same variables under the `html[data-theme='dark']` selector. Switching themes therefore only requires changing the `data-theme` attribute on the `<html>` element, without touching any individual CSS rule.

Main variables: `--primary-color`, `--success-color`, `--danger-color`, `--bg-color`, `--card-bg`, `--border-color`, `--text-primary`, `--text-secondary`, plus variables for shadows and hover states.

### 3.2 Styled Components

- **`.container`** – the central card (max 600px) with a shadow and a lift effect on hover
- **`.header`** – the title with a decorative underline (`h2::after`) and the round control buttons
- **`.input-group`** – the form row, using `flex`; becomes a column below 480px
- **`table`** – rounded-corner table with a subtly colored header and row hover
- **`td.amount.positive` / `.negative`** – amount coloring based on sign
- **`.balance`** – the balance panel, with a left border whose color is set dynamically from JavaScript
- **`.modal`** – full-screen overlay, hidden by default (`display: none`) and shown with `display: flex`

### 3.3 Transitions

The universal `*` rule applies transitions to `background-color`, `color` and `border-color`, making theme switching smooth.

## 4. HTML Structure

| Element (id / class) | Role |
|---|---|
| `#reset-btn` | Opens the reset modal |
| `#theme-toggle` | Toggles the theme; contains two SVGs (`.moon-icon`, `.sun-icon`) |
| `#description` | Text input for the transaction description |
| `#amount` | Number input for the amount |
| `#add-btn` | The add button |
| `#transactions-body` | `<tbody>` where JS generates the rows |
| `#empty-state` | Message shown when there are no transactions |
| `#balance` | Balance display |
| `#reset-modal` | Confirmation modal, with `#cancel-reset` and `#confirm-reset` |

Icons are inline SVGs, so there are no external requests, and their color is controlled via `currentColor`.

## 5. JavaScript Modules

The script does not use ES modules, but it is split into sections with clear responsibilities. Each module is explained below.

### 5.1 Application State

```js
let transactions = [];
```

A single global variable holds the entire state: an array of objects shaped like `{ description: string, amount: number }`. The UI (table and balance) is always derived from this array, making it the **single source of truth**.

### 5.2 DOM References

At the top of the script, every element the app works with is selected once using `getElementById` / `querySelector` and stored in constants (`descriptionInput`, `amountInput`, `transactionsBody`, `balanceDisplay`, `themeToggle`, etc.). This avoids repeated DOM lookups and makes the code easier to read.

### 5.3 Theme Module

**Responsibility:** switching between light and dark mode and remembering the choice.

**How it works:**

1. On click of `#theme-toggle`, the current `data-theme` value is read from `<html>`.
2. The opposite theme is computed and set on the attribute. CSS reacts automatically through the defined variables.
3. The icon is swapped: moon for the light theme, sun for the dark theme (via `style.display`).
4. The preference is saved in `localStorage` under the key `finance-tracker-theme`.

**On load:** the saved key is read and, if present, the matching theme and icon are applied.

### 5.4 Reset and Modal Module

**Responsibility:** deleting all transactions, with explicit confirmation.

- **`resetButton` click** – if the list is empty, shows an `alert`; otherwise opens the modal (`display = 'flex'`).
- **`cancelResetButton` click** – closes the modal with no other effect.
- **`confirmResetButton` click** – empties the `transactions` array, saves the empty state, refreshes the table and balance, then closes the modal.
- **Overlay click** – checks `event.target === resetModal`, so the modal closes only when the user clicks outside the content, not on it.

The two-step confirmation prevents accidental data loss.

### 5.5 `addTransaction()`

**Responsibility:** validating input and adding a new transaction.

**Flow:**

1. Reads and trims the values from both fields.
2. If either is empty, shows an alert and stops (*early return*).
3. Converts the amount with `parseFloat`; if the result is `NaN`, shows "Invalid amount".
4. Pushes the `{ description, amount }` object into `transactions`.
5. Clears the fields and moves focus back to the description for fast entry.
6. Calls `saveTransactions()`, `renderTransactions()` and `updateBalance()` in order.

Sign convention: **positive amount = income**, **negative amount = expense**.

### 5.6 `renderTransactions()`

**Responsibility:** drawing the table from the state.

- Clears the `tbody` (`innerHTML = ''`) and rebuilds everything, a simple and safe technique for small lists.
- If there are no transactions, shows `#empty-state`; otherwise hides it.
- For each transaction, creates a `<tr>` with two `<td>` elements using `createElement`.
- The description is inserted with `textContent`, not `innerHTML`, which **prevents XSS attacks** if someone types HTML into the description field.
- The amount is displayed as an absolute value with two decimals (`toFixed(2)`), with a `+` or `-` prefix and a `positive` or `negative` class for color.

### 5.7 `updateBalance()`

**Responsibility:** calculating and displaying the total balance.

- Uses `Array.prototype.reduce` to sum all amounts.
- Displays the result formatted with two decimals in `#balance`.
- Sets the left border color: green for a positive balance, red for negative, gray for zero. Colors come from CSS variables, so they adapt to the theme.

### 5.8 Storage Module

**`saveTransactions()`** serializes the array with `JSON.stringify` and writes it to `localStorage` under the key `finance-tracker-data`.

**`loadTransactions()`** reads the key, parses it with `JSON.parse`, restores the state and calls `renderTransactions()` and `updateBalance()`.

| `localStorage` key | Content |
|---|---|
| `finance-tracker-data` | JSON array of transactions |
| `finance-tracker-theme` | `'light'` or `'dark'` |

### 5.9 Event Listeners Module

- `addButton` click → `addTransaction`
- `descriptionInput` + Enter → moves focus to the amount field
- `amountInput` + Enter → `addTransaction`
- `window` `load` → `loadTransactions`

These bindings connect the UI to the logic functions in a declarative, easy-to-follow style.

### 5.10 Initialization

At the end of the script, `renderTransactions()` is called to display the initial empty state, and saved data is loaded on the `load` event.

## 6. Data Flow

1. The user fills in the form and presses **Add** or Enter.
2. `addTransaction()` validates and updates the `transactions` array.
3. `saveTransactions()` writes the state to `localStorage`.
4. `renderTransactions()` and `updateBalance()` redraw the UI.
5. On the next visit, `loadTransactions()` restores everything.

The model is unidirectional: **state → persistence → rendering**.

## 7. Concepts Demonstrated

- DOM manipulation without libraries (`createElement`, `textContent`, `classList`)
- Event handling and keyboard interaction
- Functional programming: `reduce`, arrow functions, template literals
- Client-side persistence with `localStorage` and JSON
- Dynamic theming with CSS variables and a `data-theme` attribute
- Basic security: avoiding `innerHTML` for user-supplied content
- UX: confirmation for destructive actions, empty state, focus management, responsive design

## 8. Known Limitations and Possible Improvements

- **Deleting / editing a single transaction** is not supported yet; a unique `id` (e.g. `Date.now()`) could be added to each transaction along with a per-row delete button.
- **Theme icon on first load:** if no theme is saved and the OS uses dark mode, the app starts in light. `prefers-color-scheme` could be used.
- **`JSON.parse` without `try/catch`:** corrupted data in `localStorage` would break loading; it is worth wrapping in error handling.
- **`alert()` messages** could be replaced with friendlier inline error messages.
- **`keypress` is deprecated;** `keydown` is recommended.
- **Currency** is hardcoded to `$`; it could become a setting using `Intl.NumberFormat`.
- **Organization:** HTML, CSS and JavaScript are separated into dedicated files. The JavaScript code could be further organized into ES modules (`storage.js`, `theme.js`, `ui.js`, `main.js`).
- **New features:** categories, date filtering, charts, CSV export.
- **Accessibility:** add `aria-label` to icon-only buttons, `<label>` elements for inputs, and a focus trap in the modal.

## 9. Running Locally

1. Keep `index.html`, `style.css` and `script.js` in the same folder.
2. Open `index.html` in any modern browser. No server, build step or installation is required.

## 10. Portfolio Summary

> A finance tracker app built with HTML, CSS and vanilla JavaScript, featuring `localStorage` persistence, a light/dark theme based on CSS variables, form validation, a confirmation modal for destructive actions, and a responsive design. The project emphasizes clean code, safe data rendering (no `innerHTML` on user input) and a simple architecture: state → persistence → rendering.
