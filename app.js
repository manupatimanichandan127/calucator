/**
 * Modern Simple Calculator
 * Vanilla JavaScript Engine
 */

class Calculator {
  constructor(previousOperandTextElement, currentOperandTextElement) {
    this.previousOperandTextElement = previousOperandTextElement;
    this.currentOperandTextElement = currentOperandTextElement;
    this.clearAll();
  }

  clearAll() {
    this.currentOperand = '0';
    this.previousOperand = '';
    this.operation = undefined;
    this.shouldResetScreen = false;
    this.isError = false;
  }

  deleteDigit() {
    if (this.isError) {
      this.clearAll();
      return;
    }
    if (this.shouldResetScreen) {
      this.currentOperand = '0';
      this.shouldResetScreen = false;
      return;
    }
    if (this.currentOperand.length === 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
      this.currentOperand = '0';
    } else {
      this.currentOperand = this.currentOperand.slice(0, -1);
    }
  }

  appendNumber(number) {
    if (this.isError) {
      this.clearAll();
    }
    if (this.shouldResetScreen) {
      this.currentOperand = '';
      this.shouldResetScreen = false;
    }
    if (this.currentOperand.length >= 15) return; // Prevent excessive character overflow

    if (this.currentOperand === '0') {
      this.currentOperand = number.toString();
    } else {
      this.currentOperand = this.currentOperand.toString() + number.toString();
    }
  }

  appendDecimal() {
    if (this.isError) {
      this.clearAll();
    }
    if (this.shouldResetScreen) {
      this.currentOperand = '0';
      this.shouldResetScreen = false;
    }
    if (this.currentOperand.includes('.')) return;

    if (this.currentOperand === '' || this.currentOperand === undefined) {
      this.currentOperand = '0.';
    } else {
      this.currentOperand = this.currentOperand.toString() + '.';
    }
  }

  toggleSign() {
    if (this.isError || this.currentOperand === '0') return;
    if (this.currentOperand.startsWith('-')) {
      this.currentOperand = this.currentOperand.substring(1);
    } else {
      this.currentOperand = '-' + this.currentOperand;
    }
  }

  applyPercent() {
    if (this.isError || this.currentOperand === '') return;
    const current = parseFloat(this.currentOperand);
    if (isNaN(current)) return;

    if (this.previousOperand !== '' && this.operation) {
      const prev = parseFloat(this.previousOperand);
      if (!isNaN(prev)) {
        if (this.operation === '+' || this.operation === '−') {
          // e.g. 200 + 10% = 200 + (200 * 0.10)
          this.currentOperand = this.roundResult((prev * current) / 100).toString();
          return;
        } else if (this.operation === '×' || this.operation === '÷') {
          // e.g. 200 * 10% = 200 * 0.10
          this.currentOperand = this.roundResult(current / 100).toString();
          return;
        }
      }
    }
    // Standalone percent
    this.currentOperand = this.roundResult(current / 100).toString();
  }

  chooseOperation(operation) {
    if (this.isError) {
      this.clearAll();
    }
    if (this.currentOperand === '' && this.previousOperand !== '') {
      this.operation = operation;
      return;
    }
    if (this.previousOperand !== '') {
      this.compute(false);
    }
    this.operation = operation;
    this.previousOperand = this.currentOperand;
    this.currentOperand = '';
    this.shouldResetScreen = false;
  }

  compute(addToHistoryTape = true) {
    let computation;
    const prev = parseFloat(this.previousOperand);
    const current = parseFloat(this.currentOperand);

    if (isNaN(prev) || isNaN(current)) return;

    switch (this.operation) {
      case '+':
        computation = prev + current;
        break;
      case '−':
      case '-':
        computation = prev - current;
        break;
      case '×':
      case '*':
        computation = prev * current;
        break;
      case '÷':
      case '/':
        if (current === 0) {
          this.currentOperand = 'Cannot divide by 0';
          this.previousOperand = '';
          this.operation = undefined;
          this.isError = true;
          this.shouldResetScreen = true;
          return;
        }
        computation = prev / current;
        break;
      default:
        return;
    }

    const roundedComputation = this.roundResult(computation);
    const expression = `${this.formatDisplayNumber(prev.toString())} ${this.operation} ${this.formatDisplayNumber(current.toString())}`;

    if (addToHistoryTape && window.historyManager) {
      window.historyManager.addEntry(expression, roundedComputation.toString());
    }

    this.currentOperand = roundedComputation.toString();
    this.operation = undefined;
    this.previousOperand = '';
    this.shouldResetScreen = true;
    this.isError = false;
  }

  roundResult(num) {
    // Avoid precision issues like 0.1 + 0.2 = 0.30000000000000004
    return Math.round((num + Number.EPSILON) * 1e10) / 1e10;
  }

  formatDisplayNumber(numberStr) {
    if (!numberStr && numberStr !== '0') return '';
    if (numberStr === 'Cannot divide by 0') return numberStr;

    const stringNumber = numberStr.toString();
    const isNegative = stringNumber.startsWith('-');
    const cleanNumber = isNegative ? stringNumber.substring(1) : stringNumber;

    const parts = cleanNumber.split('.');
    const integerDigits = parseFloat(parts[0]);
    const decimalDigits = parts[1];

    let integerDisplay;
    if (isNaN(integerDigits)) {
      integerDisplay = '0';
    } else {
      integerDisplay = integerDigits.toLocaleString('en-US', {
        maximumFractionDigits: 0
      });
    }

    let result = isNegative ? `-${integerDisplay}` : integerDisplay;
    if (decimalDigits != null) {
      result = `${result}.${decimalDigits}`;
    }
    return result;
  }

  updateDisplay() {
    if (this.isError) {
      this.currentOperandTextElement.innerText = this.currentOperand;
      this.previousOperandTextElement.innerText = '';
      this.currentOperandTextElement.className = 'current-operand smallest-text';
      return;
    }

    const formattedCurrent = this.formatDisplayNumber(this.currentOperand);
    this.currentOperandTextElement.innerText = formattedCurrent || '0';

    // Dynamic Font Sizing for long numbers
    const len = (formattedCurrent || '').length;
    if (len > 12) {
      this.currentOperandTextElement.className = 'current-operand smallest-text';
    } else if (len > 8) {
      this.currentOperandTextElement.className = 'current-operand smaller-text';
    } else {
      this.currentOperandTextElement.className = 'current-operand';
    }

    if (this.operation != null && this.previousOperand !== '') {
      this.previousOperandTextElement.innerText = `${this.formatDisplayNumber(this.previousOperand)} ${this.operation}`;
    } else {
      this.previousOperandTextElement.innerText = '';
    }

    // Highlight the active operator button if waiting for next operand
    document.querySelectorAll('.btn-operator').forEach((btn) => {
      if (this.operation && btn.dataset.operator === this.operation && this.currentOperand === '') {
        btn.classList.add('selected-op');
      } else {
        btn.classList.remove('selected-op');
      }
    });
  }
}

/* ==========================================================================
   Sound Feedback Synthesizer (Web Audio API)
   ========================================================================== */
class SoundEffects {
  constructor() {
    this.ctx = null;
    this.enabled = localStorage.getItem('calc_sound_enabled') === 'true';
    this.initUI();
  }

  initAudio() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playClick(type = 'number') {
    if (!this.enabled) return;
    try {
      this.initAudio();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';

      // Vary frequency depending on key type
      if (type === 'operator') {
        osc.frequency.setValueAtTime(440, this.ctx.currentTime); // A4
        osc.frequency.exponentialRampToValueAtTime(220, this.ctx.currentTime + 0.04);
      } else if (type === 'equals') {
        osc.frequency.setValueAtTime(587.33, this.ctx.currentTime); // D5
        osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.06);
      } else if (type === 'action') {
        osc.frequency.setValueAtTime(320, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(160, this.ctx.currentTime + 0.04);
      } else {
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.03);
      }

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch (e) {
      // Ignore audio synthesis errors on autoplay policy
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('calc_sound_enabled', this.enabled);
    this.updateUI();
    if (this.enabled) {
      this.playClick('equals');
    }
  }

  initUI() {
    this.updateUI();
    const btn = document.getElementById('sound-btn');
    if (btn) {
      btn.addEventListener('click', () => this.toggle());
    }
  }

  updateUI() {
    const onIcon = document.querySelector('.sound-on-icon');
    const offIcon = document.querySelector('.sound-off-icon');
    if (onIcon && offIcon) {
      if (this.enabled) {
        onIcon.classList.remove('hidden');
        offIcon.classList.add('hidden');
      } else {
        onIcon.classList.add('hidden');
        offIcon.classList.remove('hidden');
      }
    }
  }
}

/* ==========================================================================
   History Manager
   ========================================================================== */
class HistoryManager {
  constructor(calculator) {
    this.calculator = calculator;
    this.history = JSON.parse(localStorage.getItem('calc_history') || '[]');
    this.drawer = document.getElementById('history-drawer');
    this.list = document.getElementById('history-list');
    this.badge = document.getElementById('history-badge');
    this.toggleBtn = document.getElementById('history-toggle-btn');
    this.closeBtn = document.getElementById('close-history-btn');
    this.clearBtn = document.getElementById('clear-history-btn');

    this.initEvents();
    this.render();
  }

  initEvents() {
    if (this.toggleBtn) {
      this.toggleBtn.addEventListener('click', () => this.toggleDrawer());
    }
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.closeDrawer());
    }
    if (this.clearBtn) {
      this.clearBtn.addEventListener('click', () => this.clearHistory());
    }

    // Close when clicking outside drawer
    document.addEventListener('click', (e) => {
      if (this.drawer && this.drawer.classList.contains('open')) {
        if (!this.drawer.contains(e.target) && !this.toggleBtn.contains(e.target)) {
          this.closeDrawer();
        }
      }
    });
  }

  toggleDrawer() {
    if (this.drawer) {
      this.drawer.classList.toggle('open');
      const isOpen = this.drawer.classList.contains('open');
      this.drawer.setAttribute('aria-hidden', !isOpen);
    }
  }

  closeDrawer() {
    if (this.drawer) {
      this.drawer.classList.remove('open');
      this.drawer.setAttribute('aria-hidden', 'true');
    }
  }

  addEntry(expression, result) {
    const entry = {
      id: Date.now(),
      expression,
      result
    };
    this.history.unshift(entry);
    if (this.history.length > 30) {
      this.history.pop();
    }
    this.save();
    this.render();
  }

  clearHistory() {
    this.history = [];
    this.save();
    this.render();
  }

  save() {
    localStorage.setItem('calc_history', JSON.stringify(this.history));
  }

  render() {
    if (!this.list) return;

    if (this.badge) {
      if (this.history.length > 0) {
        this.badge.innerText = this.history.length;
        this.badge.classList.remove('hidden');
      } else {
        this.badge.classList.add('hidden');
      }
    }

    if (this.history.length === 0) {
      this.list.innerHTML = '<div class="empty-history">No history yet</div>';
      return;
    }

    this.list.innerHTML = '';
    this.history.forEach((item) => {
      const el = document.createElement('div');
      el.className = 'history-item';
      el.innerHTML = `
        <div class="hist-expr">${item.expression} =</div>
        <div class="hist-res">${this.calculator.formatDisplayNumber(item.result)}</div>
      `;
      el.addEventListener('click', () => {
        this.calculator.currentOperand = item.result;
        this.calculator.previousOperand = '';
        this.calculator.operation = undefined;
        this.calculator.shouldResetScreen = true;
        this.calculator.updateDisplay();
        this.closeDrawer();
      });
      this.list.appendChild(el);
    });
  }
}

/* ==========================================================================
   Theme Manager
   ========================================================================== */
class ThemeManager {
  constructor() {
    this.themeBtn = document.getElementById('theme-btn');
    this.sunIcon = document.querySelector('.sun-icon');
    this.moonIcon = document.querySelector('.moon-icon');
    
    // Check saved or preferred theme
    const savedTheme = localStorage.getItem('calc_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.currentTheme = savedTheme || (prefersDark ? 'dark' : 'light');

    this.applyTheme(this.currentTheme);
    this.initEvents();
  }

  initEvents() {
    if (this.themeBtn) {
      this.themeBtn.addEventListener('click', () => {
        const nextTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(nextTheme);
      });
    }
  }

  applyTheme(theme) {
    this.currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('calc_theme', theme);

    if (this.sunIcon && this.moonIcon) {
      if (theme === 'dark') {
        this.sunIcon.classList.remove('hidden');
        this.moonIcon.classList.add('hidden');
      } else {
        this.sunIcon.classList.add('hidden');
        this.moonIcon.classList.remove('hidden');
      }
    }
  }
}

/* ==========================================================================
   Application Initialization & Event Listeners
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const previousOperandTextElement = document.getElementById('previous-operand');
  const currentOperandTextElement = document.getElementById('current-operand');
  const displayContainer = document.getElementById('display-container');
  const copyTooltip = document.getElementById('copy-tooltip');

  const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);
  const soundEffects = new SoundEffects();
  window.historyManager = new HistoryManager(calculator);
  const themeManager = new ThemeManager();

  calculator.updateDisplay();

  // Helper to trigger visual feedback for buttons
  function triggerButtonFeedback(selector) {
    const btn = document.querySelector(selector);
    if (btn) {
      btn.classList.add('active-key');
      setTimeout(() => btn.classList.remove('active-key'), 120);
    }
  }

  // Keypad Click Event Delegation
  document.querySelector('.keypad').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    if (btn.dataset.number != null) {
      soundEffects.playClick('number');
      calculator.appendNumber(btn.dataset.number);
      calculator.updateDisplay();
      return;
    }

    if (btn.dataset.action != null) {
      const action = btn.dataset.action;
      switch (action) {
        case 'all-clear':
          soundEffects.playClick('action');
          calculator.clearAll();
          calculator.updateDisplay();
          break;
        case 'delete':
          soundEffects.playClick('action');
          calculator.deleteDigit();
          calculator.updateDisplay();
          break;
        case 'percent':
          soundEffects.playClick('action');
          calculator.applyPercent();
          calculator.updateDisplay();
          break;
        case 'toggle-sign':
          soundEffects.playClick('action');
          calculator.toggleSign();
          calculator.updateDisplay();
          break;
        case 'decimal':
          soundEffects.playClick('number');
          calculator.appendDecimal();
          calculator.updateDisplay();
          break;
        case 'operator':
          soundEffects.playClick('operator');
          calculator.chooseOperation(btn.dataset.operator);
          calculator.updateDisplay();
          break;
        case 'equals':
          soundEffects.playClick('equals');
          calculator.compute(true);
          calculator.updateDisplay();
          break;
      }
    }
  });

  // Copy to Clipboard on Display Click
  if (displayContainer) {
    displayContainer.addEventListener('click', () => {
      const textToCopy = calculator.currentOperand;
      if (textToCopy && textToCopy !== 'Cannot divide by 0') {
        navigator.clipboard.writeText(textToCopy).then(() => {
          if (copyTooltip) {
            copyTooltip.classList.add('show');
            setTimeout(() => copyTooltip.classList.remove('show'), 1500);
          }
        }).catch(() => {
          // Fallback if clipboard API fails
        });
      }
    });
  }

  // Keyboard Event Support
  window.addEventListener('keydown', (e) => {
    // Digits
    if (e.key >= '0' && e.key <= '9') {
      soundEffects.playClick('number');
      triggerButtonFeedback(`.btn-number[data-number="${e.key}"]`);
      calculator.appendNumber(e.key);
      calculator.updateDisplay();
      return;
    }

    // Decimal
    if (e.key === '.' || e.key === ',') {
      soundEffects.playClick('number');
      triggerButtonFeedback(`.btn[data-action="decimal"]`);
      calculator.appendDecimal();
      calculator.updateDisplay();
      return;
    }

    // Operators
    if (e.key === '+') {
      soundEffects.playClick('operator');
      triggerButtonFeedback(`.btn-operator[data-operator="+"]`);
      calculator.chooseOperation('+');
      calculator.updateDisplay();
      return;
    }
    if (e.key === '-') {
      soundEffects.playClick('operator');
      triggerButtonFeedback(`.btn-operator[data-operator="−"]`);
      calculator.chooseOperation('−');
      calculator.updateDisplay();
      return;
    }
    if (e.key === '*' || e.key === 'x' || e.key === 'X') {
      soundEffects.playClick('operator');
      triggerButtonFeedback(`.btn-operator[data-operator="×"]`);
      calculator.chooseOperation('×');
      calculator.updateDisplay();
      return;
    }
    if (e.key === '/') {
      e.preventDefault(); // Prevent Firefox quick search
      soundEffects.playClick('operator');
      triggerButtonFeedback(`.btn-operator[data-operator="÷"]`);
      calculator.chooseOperation('÷');
      calculator.updateDisplay();
      return;
    }
    if (e.key === '%') {
      soundEffects.playClick('action');
      triggerButtonFeedback(`.btn[data-action="percent"]`);
      calculator.applyPercent();
      calculator.updateDisplay();
      return;
    }

    // Equals
    if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      soundEffects.playClick('equals');
      triggerButtonFeedback(`.btn-equals`);
      calculator.compute(true);
      calculator.updateDisplay();
      return;
    }

    // Backspace
    if (e.key === 'Backspace') {
      soundEffects.playClick('action');
      triggerButtonFeedback(`.btn[data-action="delete"]`);
      calculator.deleteDigit();
      calculator.updateDisplay();
      return;
    }

    // Escape / Clear
    if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
      soundEffects.playClick('action');
      triggerButtonFeedback(`.btn[data-action="all-clear"]`);
      calculator.clearAll();
      calculator.updateDisplay();
      return;
    }
  });
});
