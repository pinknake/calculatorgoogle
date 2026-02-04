
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CalcMode, HistoryItem, KeyConfig } from './types';
import { evaluateExpression } from './services/mathParser';

// Components
const CalculatorButton: React.FC<{
  config: KeyConfig;
  onClick: (val: string) => void;
  isDark: boolean;
}> = ({ config, onClick, isDark }) => {
  const getBtnClass = () => {
    const base = "flex items-center justify-center text-lg md:text-xl font-medium rounded-2xl h-14 md:h-16 transition-all active:scale-95 select-none touch-none ";
    
    if (config.type === 'action') {
      return base + (isDark ? "bg-red-900/40 text-red-400 hover:bg-red-900/60" : "bg-red-50 text-red-600 hover:bg-red-100");
    }
    if (config.type === 'operator') {
      return base + (isDark ? "bg-green-900/40 text-green-400 hover:bg-green-900/60" : "bg-green-50 text-green-600 hover:bg-green-100");
    }
    if (config.type === 'function' || config.type === 'scientific' || config.type === 'memory') {
      return base + (isDark ? "bg-gray-800 text-gray-400 hover:bg-gray-700" : "bg-gray-100 text-gray-500 hover:bg-gray-200");
    }
    return base + (isDark ? "bg-gray-700/50 text-white hover:bg-gray-600" : "bg-white text-gray-800 shadow-sm border border-gray-100 hover:border-gray-200");
  };

  return (
    <button 
      className={getBtnClass() + " " + (config.className || "")}
      onClick={() => onClick(config.value)}
    >
      {config.label}
    </button>
  );
};

const App: React.FC = () => {
  const [expression, setExpression] = useState('');
  const [preview, setPreview] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [memory, setMemory] = useState<number>(0);
  const [mode, setMode] = useState<CalcMode>('deg');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [isScientific, setIsScientific] = useState(false);

  const displayRef = useRef<HTMLDivElement>(null);

  const updatePreview = useCallback((expr: string) => {
    if (!expr) {
      setPreview('');
      return;
    }
    const result = evaluateExpression(expr, mode);
    setPreview(result === 'Invalid Input' ? '' : result);
  }, [mode]);

  const handleInput = useCallback((val: string) => {
    setExpression(prev => {
      let next = prev;
      if (val === 'AC') {
        next = '';
      } else if (val === 'C') {
        next = prev.slice(0, -1);
      } else if (val === '=') {
        const result = evaluateExpression(prev, mode);
        if (result !== 'Invalid Input' && result !== '') {
          const newItem: HistoryItem = {
            id: Math.random().toString(36).substr(2, 9),
            expression: prev,
            result,
            timestamp: Date.now()
          };
          setHistory(h => [newItem, ...h].slice(0, 10));
          next = result;
        } else {
          next = result; // show error
        }
      } else if (val === 'M+') {
        const result = evaluateExpression(prev, mode);
        if (result !== 'Invalid Input' && result !== '') {
          setMemory(m => m + parseFloat(result));
        }
        return prev;
      } else if (val === 'M-') {
        const result = evaluateExpression(prev, mode);
        if (result !== 'Invalid Input' && result !== '') {
          setMemory(m => m - parseFloat(result));
        }
        return prev;
      } else if (val === 'MR') {
        next = prev + memory.toString();
      } else if (val === 'MC') {
        setMemory(0);
        return prev;
      } else {
        next = prev + val;
      }

      updatePreview(next);
      return next;
    });
  }, [mode, memory, updatePreview]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const keyMap: { [key: string]: string } = {
        'Enter': '=',
        'Backspace': 'C',
        'Escape': 'AC',
        '*': '×',
        '/': '÷',
        '-': '−',
        '+': '+',
        '(': '(',
        ')': ')',
        '%': 'mod',
        '.': '.',
        '^': '^',
      };
      
      if (e.key >= '0' && e.key <= '9') {
        handleInput(e.key);
      } else if (keyMap[e.key]) {
        handleInput(keyMap[e.key]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput]);

  useEffect(() => {
    if (displayRef.current) {
      displayRef.current.scrollLeft = displayRef.current.scrollWidth;
    }
  }, [expression]);

  const keys: KeyConfig[] = [
    { label: mode.toUpperCase(), value: 'MODE_TOGGLE', type: 'scientific' },
    { label: isScientific ? 'Basic' : 'Sci', value: 'SCI_TOGGLE', type: 'scientific' },
    { label: '(', value: '(', type: 'function' },
    { label: ')', value: ')', type: 'function' },
    
    { label: 'MC', value: 'MC', type: 'memory' },
    { label: 'MR', value: 'MR', type: 'memory' },
    { label: 'M+', value: 'M+', type: 'memory' },
    { label: 'M−', value: 'M-', type: 'memory' },

    { label: 'AC', value: 'AC', type: 'action' },
    { label: 'C', value: 'C', type: 'action' },
    { label: '%', value: 'mod', type: 'operator' },
    { label: '÷', value: '÷', type: 'operator' },

    { label: '7', value: '7', type: 'number' },
    { label: '8', value: '8', type: 'number' },
    { label: '9', value: '9', type: 'number' },
    { label: '×', value: '×', type: 'operator' },

    { label: '4', value: '4', type: 'number' },
    { label: '5', value: '5', type: 'number' },
    { label: '6', value: '6', type: 'number' },
    { label: '−', value: '−', type: 'operator' },

    { label: '1', value: '1', type: 'number' },
    { label: '2', value: '2', type: 'number' },
    { label: '3', value: '3', type: 'number' },
    { label: '+', value: '+', type: 'operator' },

    { label: '0', value: '0', type: 'number' },
    { label: '.', value: '.', type: 'number' },
    { label: 'π', value: 'π', type: 'number' },
    { label: '=', value: '=', type: 'operator', className: 'bg-green-500 text-white !hover:bg-green-600' },
  ];

  const scientificKeys: KeyConfig[] = [
    { label: 'sin', value: 'sin(', type: 'scientific' },
    { label: 'cos', value: 'cos(', type: 'scientific' },
    { label: 'tan', value: 'tan(', type: 'scientific' },
    { label: 'log', value: 'log(', type: 'scientific' },
    { label: 'ln', value: 'ln(', type: 'scientific' },
    { label: '√', value: '√(', type: 'scientific' },
    { label: 'x!', value: '!', type: 'scientific' },
    { label: 'x²', value: '^2', type: 'scientific' },
    { label: 'x³', value: '^3', type: 'scientific' },
    { label: 'xʸ', value: '^', type: 'scientific' },
    { label: 'e', value: 'e', type: 'scientific' },
    { label: 'Exp', value: 'e^', type: 'scientific' },
  ];

  const handleKeyClick = (val: string) => {
    if (val === 'MODE_TOGGLE') {
      setMode(prev => prev === 'deg' ? 'rad' : 'deg');
    } else if (val === 'SCI_TOGGLE') {
      setIsScientific(prev => !prev);
    } else {
      handleInput(val);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-300 ${isDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-gray-100 text-gray-900'}`}>
      <div className={`w-full max-w-md bg-opacity-70 backdrop-blur-xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col relative border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-gray-200'}`}>
        
        {/* Top bar */}
        <div className="px-6 pt-6 pb-2 flex justify-between items-center z-10">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-gray-100 text-gray-500'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </button>
          
          <div className="flex gap-2">
             <div className={`px-3 py-1 text-xs font-semibold rounded-full uppercase tracking-wider ${isDarkMode ? 'bg-zinc-800 text-zinc-500' : 'bg-gray-200 text-gray-500'}`}>
                {mode}
             </div>
             {memory !== 0 && (
               <div className={`px-3 py-1 text-xs font-semibold rounded-full uppercase tracking-wider ${isDarkMode ? 'bg-blue-900/40 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                 M
               </div>
             )}
          </div>

          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-gray-100 text-gray-500'}`}
          >
            {isDarkMode ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            )}
          </button>
        </div>

        {/* Display Area */}
        <div className="px-8 py-4 flex flex-col items-end justify-end h-48 md:h-56">
          <div 
            ref={displayRef}
            className={`w-full text-right overflow-x-auto whitespace-nowrap scrollbar-hide text-2xl md:text-3xl font-medium transition-all ${isDarkMode ? 'text-zinc-500' : 'text-gray-400'}`}
          >
            {expression || '0'}
          </div>
          <div className={`w-full text-right text-5xl md:text-6xl font-semibold mt-2 break-all line-clamp-2 ${expression === 'Invalid Input' ? 'text-red-500 text-2xl' : (isDarkMode ? 'text-zinc-100' : 'text-gray-900')}`}>
            {preview || (expression ? '' : '0')}
          </div>
        </div>

        {/* Keypad */}
        <div className={`p-6 md:p-8 grid grid-cols-4 gap-3 md:gap-4 ${isDarkMode ? 'bg-zinc-900/50' : 'bg-white'}`}>
          {isScientific && (
            <div className="col-span-4 grid grid-cols-4 gap-3 md:gap-4 mb-4 animate-in fade-in slide-in-from-top-4 duration-300">
              {scientificKeys.map((key, idx) => (
                <CalculatorButton 
                  key={idx} 
                  config={key} 
                  onClick={handleKeyClick} 
                  isDark={isDarkMode} 
                />
              ))}
              <div className="col-span-4 border-b border-zinc-800/50 my-2"></div>
            </div>
          )}
          {keys.map((key, idx) => (
            <CalculatorButton 
              key={idx} 
              config={key} 
              onClick={handleKeyClick} 
              isDark={isDarkMode} 
            />
          ))}
        </div>

        {/* History Panel Overlay */}
        {showHistory && (
          <div className={`absolute inset-0 z-20 flex flex-col p-6 animate-in slide-in-from-left duration-300 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">History</h3>
              <button onClick={() => setShowHistory(false)} className="p-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
              {history.length === 0 ? (
                <p className="text-gray-500 text-center mt-10">No history yet</p>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id} 
                    className={`p-4 rounded-2xl cursor-pointer hover:scale-[1.02] transition-transform ${isDarkMode ? 'bg-zinc-800' : 'bg-gray-50'}`}
                    onClick={() => {
                      setExpression(item.result);
                      updatePreview(item.result);
                      setShowHistory(false);
                    }}
                  >
                    <div className="text-sm text-gray-500 mb-1">{item.expression}</div>
                    <div className="text-xl font-bold">{item.result}</div>
                  </div>
                ))
              )}
            </div>
            <button 
              onClick={() => setHistory([])}
              className="mt-4 py-3 w-full rounded-2xl text-red-500 font-medium hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              Clear History
            </button>
          </div>
        )}
      </div>
      
      <p className={`mt-6 text-sm ${isDarkMode ? 'text-zinc-600' : 'text-gray-400'}`}>
        Precision: 10 Decimal Places | Keyboard Supported
      </p>
    </div>
  );
};

export default App;
