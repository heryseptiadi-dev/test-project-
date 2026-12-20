import { useEffect, useState } from 'react';

type Operator = '+' | '−' | '×' | '÷' | '%';

function format(value: number) {
  if (!Number.isFinite(value)) return 'Error';
  const rounded = Number.parseFloat(value.toPrecision(12));
  return String(rounded);
}

function App() {
  const [display, setDisplay] = useState('0');
  const [stored, setStored] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [expression, setExpression] = useState('');

  const clear = () => {
    setDisplay('0'); setStored(null); setOperator(null);
    setWaiting(false); setExpression('');
  };

  const inputDigit = (digit: string) => {
    if (display === 'Error' || waiting) {
      setDisplay(digit); setWaiting(false); return;
    }
    setDisplay(display === '0' ? digit : display.length < 14 ? display + digit : display);
  };

  const inputDecimal = () => {
    if (display === 'Error' || waiting) { setDisplay('0.'); setWaiting(false); return; }
    if (!display.includes('.')) setDisplay(display + '.');
  };

  const calculate = (a: number, b: number, op: Operator) => {
    switch (op) {
      case '+': return a + b;
      case '−': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? Number.NaN : a / b;
      case '%': return a % b;
    }
  };

  const chooseOperator = (next: Operator) => {
    const current = Number(display);
    if (display === 'Error') return;
    if (stored !== null && operator && !waiting) {
      const result = calculate(stored, current, operator);
      setDisplay(format(result)); setStored(result); setExpression(format(result) + ' ' + next);
    } else {
      setStored(current); setExpression(format(current) + ' ' + next);
    }
    setOperator(next); setWaiting(true);
  };

  const equals = () => {
    if (stored === null || !operator || display === 'Error') return;
    const result = calculate(stored, Number(display), operator);
    setExpression(format(stored) + ' ' + operator + ' ' + display + ' =');
    setDisplay(format(result)); setStored(null); setOperator(null); setWaiting(true);
  };

  const backspace = () => {
    if (display === 'Error' || waiting) { setDisplay('0'); setWaiting(false); return; }
    setDisplay(display.length <= 1 || (display.length === 2 && display.startsWith('-')) ? '0' : display.slice(0, -1));
  };

  const toggleSign = () => {
    if (display !== '0' && display !== 'Error') setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
  };

  const press = (key: string) => {
    if (/^\d$/.test(key)) inputDigit(key);
    else if (key === '.') inputDecimal();
    else if (['+', '−', '×', '÷', '%'].includes(key)) chooseOperator(key as Operator);
    else if (key === '=') equals();
    else if (key === 'AC') clear();
    else if (key === '±') toggleSign();
    else if (key === '⌫') backspace();
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const keyMap: Record<string, string> = { '*': '×', '/': '÷', '-': '−', Enter: '=', '=': '=', Escape: 'AC', Backspace: '⌫', '.': '.' };
      const key = keyMap[event.key] ?? event.key;
      if (/^\d$/.test(key) || ['+', '−', '×', '÷', '%', '=', 'AC', '⌫', '.'].includes(key)) {
        event.preventDefault(); press(key);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const keys = [
    { label: 'AC', style: 'utility' }, { label: '±', style: 'utility' }, { label: '%', style: 'utility' }, { label: '÷', style: 'operator' },
    { label: '7', style: '' }, { label: '8', style: '' }, { label: '9', style: '' }, { label: '×', style: 'operator' },
    { label: '4', style: '' }, { label: '5', style: '' }, { label: '6', style: '' }, { label: '−', style: 'operator' },
    { label: '1', style: '' }, { label: '2', style: '' }, { label: '3', style: '' }, { label: '+', style: 'operator' },
    { label: '⌫', style: 'utility' }, { label: '0', style: 'zero' }, { label: '.', style: '' }, { label: '=', style: 'equals' },
  ];

  return (
    <main className="page">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <section className="calculator">
        <header className="topline">
          <div className="brand"><span className="brand-icon">⌗</span><span>calc<span className="brand-dot">.</span></span></div>
          <span className="mode">STANDARD</span>
        </header>
        <div className="screen">
          <div className="expression">{expression || ' '}</div>
          <div className={`display ${display.length > 10 ? 'small-display' : ''}`} aria-live="polite">{display}</div>
        </div>
        <div className="keypad">
          {keys.map(key => <button
            key={key.label}
            type="button"
            className={`key ${key.style} ${operator === key.label ? 'active' : ''}`}
            onClick={() => press(key.label)}
            aria-label={key.label === '⌫' ? 'Backspace' : key.label}
          >{key.label}</button>)}
        </div>
        <footer><span><i /> READY TO CALCULATE</span><span>⌨ KEYBOARD ENABLED</span></footer>
      </section>
      <p className="hint">A little clarity, one calculation at a time.</p>
    </main>
  );
}

export default App;