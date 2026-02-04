
import { CalcMode } from '../types';

export const factorial = (n: number): number => {
  if (n < 0) return NaN;
  if (n === 0) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
};

export const evaluateExpression = (expr: string, mode: CalcMode): string => {
  try {
    if (!expr || expr.trim() === '') return '';

    let processed = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/π/g, 'Math.PI')
      .replace(/e/g, 'Math.E')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/√\(/g, 'Math.sqrt(')
      .replace(/mod/g, '%');

    // Handle trigonometric functions with deg/rad
    const trigs = ['sin', 'cos', 'tan'];
    trigs.forEach(func => {
      const regex = new RegExp(`${func}\\(`, 'g');
      if (mode === 'deg') {
        processed = processed.replace(regex, `Math.${func}((Math.PI/180)*`);
      } else {
        processed = processed.replace(regex, `Math.${func}(`);
      }
    });

    // Handle factorial (simple regex for digits followed by !)
    processed = processed.replace(/(\d+)!/g, (_, n) => {
      return factorial(parseInt(n)).toString();
    });

    // Handle power x^y (using ^ as exponent for the user, but replacing with JS notation or simple Math.pow if bracketed)
    // Actually, simple eval works for ** in JS
    processed = processed.replace(/\^/g, '**');

    // Use a safer evaluation
    // Note: In a production environment, use a real math parser like mathjs.
    // Here we use a Function constructor for performance and zero external dependencies as requested.
    const result = new Function(`return ${processed}`)();
    
    if (isNaN(result) || !isFinite(result)) return 'Invalid Input';
    
    // Format to avoid long floating point tails
    return parseFloat(result.toFixed(10)).toString();
  } catch (error) {
    return 'Invalid Input';
  }
};
