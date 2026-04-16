// ── State ────────────────────────────────────────
const state = {
  current:     '0',   // number being typed
  previous:    '',    // number before the operator
  operator:    null,  // current operator symbol
  justEvaled:  false  // true right after pressing =
};

// ── DOM ──────────────────────────────────────────
const resultEl     = document.getElementById('result');
const expressionEl = document.getElementById('expression');

// ── Helpers ──────────────────────────────────────

// Update the screen
function updateDisplay() {
  resultEl.textContent = formatNumber(state.current);

  if (state.operator && state.previous !== '') {
    expressionEl.textContent = `${state.previous} ${state.operator}`;
  } else {
    expressionEl.textContent = '';
  }
}

// Add a "pop" bounce animation to the result number
function popResult() {
  resultEl.classList.remove('pop');
  void resultEl.offsetWidth;          // force reflow to restart animation
  resultEl.classList.add('pop');
}

// Trim long decimals, keep integers clean
function formatNumber(str) {
  if (str === 'Error') return 'Error';
  const num = parseFloat(str);
  if (isNaN(num)) return '0';

  // If it has decimals, limit to 10 significant digits
  if (str.includes('.') && !str.endsWith('.')) {
    return parseFloat(num.toPrecision(10)).toString();
  }
  return str;
}

// Highlight the active operator button
function setActiveOp(symbol) {
  document.querySelectorAll('.btn-op').forEach(btn => {
    btn.classList.toggle('active-op', btn.dataset.value === symbol);
  });
}

// ── Core Logic ───────────────────────────────────

// A digit or decimal point was pressed
function inputDigit(digit) {
  // If we just got a result and user types a number, start fresh
  if (state.justEvaled) {
    state.current   = digit === '.' ? '0.' : digit;
    state.justEvaled = false;
    updateDisplay();
    return;
  }

  // Prevent multiple decimals
  if (digit === '.' && state.current.includes('.')) return;

  // Replace the initial '0' unless adding a decimal
  if (state.current === '0' && digit !== '.') {
    state.current = digit;
  } else {
    // Limit display length
    if (state.current.length >= 12) return;
    state.current += digit;
  }

  updateDisplay();
}

// An operator (+, −, ×, ÷) was pressed
function inputOperator(op) {
  state.justEvaled = false;

  // If an operator is already waiting and user hasn't typed a new number yet,
  // just swap the operator
  if (state.operator && state.previous !== '' && state.current === '0' && !state.justEvaled) {
    state.operator = op;
    setActiveOp(op);
    updateDisplay();
    return;
  }

  // Chain calculations: if there's a pending operation, resolve it first
  if (state.operator && state.previous !== '') {
    calculate();
  }

  state.previous = state.current;
  state.operator = op;
  state.current  = '0';
  setActiveOp(op);
  updateDisplay();
}

// The = button was pressed — run the stored calculation
function calculate() {
  if (!state.operator || state.previous === '') return;

  const a = parseFloat(state.previous);
  const b = parseFloat(state.current);
  let result;

  switch (state.operator) {
    case '+': result = a + b; break;
    case '−': result = a - b; break;
    case '×': result = a * b; break;
    case '÷':
      result = b === 0 ? 'Error' : a / b;
      break;
    default: return;
  }

  expressionEl.textContent = `${state.previous} ${state.operator} ${state.current} =`;
  state.current    = result === 'Error' ? 'Error' : String(parseFloat(result.toPrecision(12)));
  state.previous   = '';
  state.operator   = null;
  state.justEvaled = true;
  setActiveOp(null);
  popResult();
  updateDisplay();
}

// AC — reset everything
function clearAll() {
  state.current    = '0';
  state.previous   = '';
  state.operator   = null;
  state.justEvaled = false;
  setActiveOp(null);
  updateDisplay();
}

// +/− — flip the sign of the current number
function toggleSign() {
  if (state.current === '0' || state.current === 'Error') return;
  state.current = state.current.startsWith('-')
    ? state.current.slice(1)
    : '-' + state.current;
  updateDisplay();
}

// % — convert current number to percentage
function percent() {
  if (state.current === 'Error') return;
  state.current = String(parseFloat(state.current) / 100);
  updateDisplay();
}

// ── Event Handling ────────────────────────────────

document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const { action, value } = btn.dataset;

    if (action === 'clear')  { clearAll();        return; }
    if (action === 'sign')   { toggleSign();      return; }
    if (action === 'percent'){ percent();         return; }
    if (action === 'equals') { calculate();       return; }

    // Operators
    if (['+', '−', '×', '÷'].includes(value)) {
      inputOperator(value);
      return;
    }

    // Digits and decimal
    inputDigit(value);
  });
});

// ── Keyboard Support ──────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') { inputDigit(e.key); return; }
  if (e.key === '.')                 { inputDigit('.');   return; }
  if (e.key === '+')                 { inputOperator('+'); return; }
  if (e.key === '-')                 { inputOperator('−'); return; }
  if (e.key === '*')                 { inputOperator('×'); return; }
  if (e.key === '/')                 { e.preventDefault(); inputOperator('÷'); return; }
  if (e.key === 'Enter' || e.key === '=') { calculate(); return; }
  if (e.key === 'Escape')            { clearAll(); return; }
  if (e.key === 'Backspace') {
    // Simple backspace: remove last character
    if (state.current.length > 1) {
      state.current = state.current.slice(0, -1);
    } else {
      state.current = '0';
    }
    updateDisplay();
  }
});

// ── Init ──────────────────────────────────────────
updateDisplay();
