let display = document.getElementById('result');
let expressionDisplay = document.getElementById('expression');
let currentInput = '';
let isRadian = false;
let memoryValue = 0;

function updateDisplay() {
  display.value = currentInput || '0';
}

function appendValue(val) {
  currentInput += val;
  updateDisplay();
}

function clearAll() {
  currentInput = '';
  expressionDisplay.textContent = '';
  updateDisplay();
}

function clearEntry() {
  currentInput = currentInput.slice(0, -1);
  updateDisplay();
}

function toggleDegRad() {
  isRadian = !isRadian;
  document.getElementById('deg-rad').textContent = isRadian ? 'RAD' : 'DEG';
}

function sciFunc(func) {
  switch(func) {
    case 'sin': appendValue('sin('); break;
    case 'cos': appendValue('cos('); break;
    case 'tan': appendValue('tan('); break;
    case 'asin': appendValue('asin('); break;
    case 'acos': appendValue('acos('); break;
    case 'atan': appendValue('atan('); break;
    case 'log': appendValue('log('); break;
    case 'ln': appendValue('ln('); break;
    case 'sqrt': appendValue('sqrt('); break;
    case 'square': currentInput += '²'; updateDisplay(); break;
    case 'fact': appendValue('!'); break;
  }
}

function calculate() {
  if (!currentInput) return;
  try {
    let result = evaluateExpression(currentInput);
    expressionDisplay.textContent = currentInput + ' =';
    currentInput = String(result);
    updateDisplay();
  } catch (error) {
    display.value = 'Error';
    currentInput = '';
  }
}

function evaluateExpression(expr) {
  // Replace display symbols with calculation symbols
  let calc = expr
    .replace(/÷/g, '/')
    .replace(/×/g, '*')
    .replace(/−/g, '-')
    .replace(/π/g, Math.PI.toString())
    .replace(/e(?![a-zA-Z])/g, Math.E.toString());

  // Handle functions
  calc = calc.replace(/sin\(/g, 'Math.sin(');
  calc = calc.replace(/cos\(/g, 'Math.cos(');
  calc = calc.replace(/tan\(/g, 'Math.tan(');
  calc = calc.replace(/asin\(/g, 'Math.asin(');
  calc = calc.replace(/acos\(/g, 'Math.acos(');
  calc = calc.replace(/atan\(/g, 'Math.atan(');
  calc = calc.replace(/log\(/g, 'Math.log10(');
  calc = calc.replace(/ln\(/g, 'Math.log(');
  calc = calc.replace(/sqrt\(/g, 'Math.sqrt(');
  calc = calc.replace(/\^/g, '**');

  // Handle degree to radian conversion for trig functions
  if (!isRadian) {
    calc = calc.replace(/Math\.sin\(/g, 'Math.sin(Math.PI/180*');
    calc = calc.replace(/Math\.cos\(/g, 'Math.cos(Math.PI/180*');
    calc = calc.replace(/Math\.tan\(/g, 'Math.tan(Math.PI/180*');
  }

  // Handle factorials
  const factorialRegex = /(\d+)!/g;
  calc = calc.replace(factorialRegex, (match, num) => {
    let n = parseInt(num);
    if (n < 0) return 'NaN';
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
  });

  // Handle percentage
  calc = calc.replace(/(\d+(?:\.\d+)?)\s*%/g, (match, num) => {
    return (parseFloat(num) / 100).toString();
  });

  // Handle superscript 2
  calc = calc.replace(/(\d+(?:\.\d+)?)²/g, '($1**2)');

  // Close unclosed parentheses
  let open = (calc.match(/\(/g) || []).length;
  let close = (calc.match(/\)/g) || []).length;
  if (open > close) {
    calc += ')'.repeat(open - close);
  }

  // Evaluate using Function constructor (safer than eval)
  try {
    const result = Function('"use strict"; return (' + calc + ')')();
    
    // Handle inverse trig conversion to degrees
    if (!isRadian && (expr.includes('asin') || expr.includes('acos') || expr.includes('atan'))) {
      return result * 180 / Math.PI;
    }
    
    return Number.isFinite(result) ? result : 0;
  } catch (e) {
    throw new Error('Calculation error');
  }
}

function memory(action) {
  try {
    let num = parseFloat(currentInput) || 0;
    switch(action) {
      case 'MC': memoryValue = 0; break;
      case 'MR': currentInput = memoryValue.toString(); updateDisplay(); break;
      case 'M+': memoryValue += num; break;
      case 'M-': memoryValue -= num; break;
    }
  } catch (e) {
    console.error(e);
  }
}

// Keyboard support
document.addEventListener('keydown', e => {
  if (/[0-9.]/.test(e.key)) appendValue(e.key);
  if (['+', '-', '*', '/'].includes(e.key)) {
    e.preventDefault();
    if (e.key === '+') appendValue('+');
    else if (e.key === '-') appendValue('−');
    else if (e.key === '*') appendValue('×');
    else if (e.key === '/') appendValue('÷');
  }
  if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    calculate();
  }
  if (e.key === 'Escape') clearAll();
  if (e.key === 'Backspace') clearEntry();
});

updateDisplay();