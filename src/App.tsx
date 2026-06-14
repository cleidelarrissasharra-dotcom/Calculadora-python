import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Minus, 
  X, 
  Percent, 
  LogOut, 
  Calculator, 
  History, 
  Trash2, 
  RotateCcw, 
  Play, 
  Sparkles,
  Info,
  HelpCircle,
  TrendingUp,
  CheckCircle,
  HelpCircle as QuestionIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ConsoleLine, TerminalStep, CalculationResult } from './types';
import TerminalConsole from './components/TerminalConsole';

export default function App() {
  // Console Line Emulator History
  const [consoleLines, setConsoleLines] = useState<ConsoleLine[]>([]);
  const [terminalStep, setTerminalStep] = useState<TerminalStep>('SELECTING_OPTION');
  
  // Terminal calculation temporary variables
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [terminalNum1, setTerminalNum1] = useState<number | null>(null);

  // GUI variables
  const [guiOption, setGuiOption] = useState<string>('1'); // Default to Soma
  const [guiNum1, setGuiNum1] = useState<string>('10');
  const [guiNum2, setGuiNum2] = useState<string>('5');
  const [guiError, setGuiError] = useState<string>('');

  // Execution History List
  const [calculationHistory, setCalculationHistory] = useState<CalculationResult[]>([]);

  // Initialize the application with standard python prints
  useEffect(() => {
    resetSystem();
    // Pre-populate history with one sample item for user friendliness
    setCalculationHistory([
      {
        id: 'sample-1',
        option: '1',
        num1: 15,
        num2: 25,
        result: 40,
        timestamp: new Date().toLocaleTimeString(),
      }
    ]);
  }, []);

  const resetSystem = () => {
    const initId = Date.now().toString();
    const initLines: ConsoleLine[] = [
      {
        id: `sys-run-${initId}`,
        type: 'system',
        text: '>>> python3 calculadora.py'
      },
      {
        id: `menu-title-${initId}`,
        type: 'menu',
        text: `\n--- MENU DE OPERAÇÕES ---
1: Soma
2: Subtração
3: Multiplicação
4: Divisão
0: Sair`
      },
      {
        id: `prompt-init-${initId}`,
        type: 'prompt',
        text: 'Digite o número para a operação correspondente:'
      }
    ];
    setConsoleLines(initLines);
    setTerminalStep('SELECTING_OPTION');
    setSelectedOption('');
    setTerminalNum1(null);
    setGuiError('');
  };

  // Process standard console typing input
  const processTerminalInput = (rawInput: string) => {
    const lineId = Date.now().toString() + Math.random().toString(36).substring(2, 5);

    // Append user input
    setConsoleLines(prev => [...prev, {
      id: `user-input-${lineId}`,
      type: 'input',
      text: rawInput === '' ? ' ' : rawInput
    }]);

    if (terminalStep === 'SELECTING_OPTION') {
      if (rawInput === '0') {
        setConsoleLines(prev => [
          ...prev,
          {
            id: `exit-${lineId}`,
            type: 'system',
            text: 'Sistema encerrado. Até mais!'
          }
        ]);
        setTerminalStep('SYSTEM_EXITED');
        setGuiOption('');
        return;
      }

      if (!['1', '2', '3', '4'].includes(rawInput)) {
        setConsoleLines(prev => [
          ...prev,
          {
            id: `err-opt-${lineId}`,
            type: 'error',
            text: 'Essa opção não existe'
          },
          {
            id: `menu-rem-${lineId}`,
            type: 'menu',
            text: `\n--- MENU DE OPERAÇÕES ---
1: Soma
2: Subtração
3: Multiplicação
4: Divisão
0: Sair`
          },
          {
            id: `prompt-rem-${lineId}`,
            type: 'prompt',
            text: 'Digite o número para a operação correspondente:'
          }
        ]);
        return;
      }

      // Valid option picked
      setSelectedOption(rawInput);
      setGuiOption(rawInput); // Sync GUI selector
      setTerminalStep('WAITING_NUM1');
      setConsoleLines(prev => [
        ...prev,
        {
          id: `p1-${lineId}`,
          type: 'prompt',
          text: 'Digite o primeiro valor:'
        }
      ]);

    } else if (terminalStep === 'WAITING_NUM1') {
      const val = parseFloat(rawInput.replace(',', '.'));
      if (isNaN(val)) {
        setConsoleLines(prev => [
          ...prev,
          {
            id: `err-val1-${lineId}`,
            type: 'error',
            text: 'Erro: Por favor, digite apenas números válidos.'
          },
          {
            id: `prompt-re1-${lineId}`,
            type: 'prompt',
            text: 'Digite o primeiro valor:'
          }
        ]);
        return;
      }

      setTerminalNum1(val);
      setTerminalStep('WAITING_NUM2');
      setConsoleLines(prev => [
        ...prev,
        {
          id: `p2-${lineId}`,
          type: 'prompt',
          text: 'Digite o segundo valor:'
        }
      ]);

    } else if (terminalStep === 'WAITING_NUM2') {
      const val2 = parseFloat(rawInput.replace(',', '.'));
      if (isNaN(val2)) {
        setConsoleLines(prev => [
          ...prev,
          {
            id: `err-val2-${lineId}`,
            type: 'error',
            text: 'Erro: Por favor, digite apenas números válidos.'
          },
          {
            id: `prompt-re2-${lineId}`,
            type: 'prompt',
            text: 'Digite o segundo valor:'
          }
        ]);
        return;
      }

      // Execute calculation
      const val1 = terminalNum1!;
      const op = selectedOption;
      let result: number | undefined;
      let hasError = false;
      let errorText = '';

      if (op === '1') {
        result = val1 + val2;
      } else if (op === '2') {
        result = val1 - val2;
      } else if (op === '3') {
        result = val1 * val2;
      } else if (op === '4') {
        if (val2 === 0) {
          hasError = true;
          errorText = 'Erro: Não é possível dividir por zero.';
        } else {
          result = val1 / val2;
        }
      }

      const endLines: ConsoleLine[] = [];
      if (hasError) {
        endLines.push({
          id: `eval-err-${lineId}`,
          type: 'error',
          text: `\n${errorText}`
        });
      } else {
        const opNames: { [key: string]: string } = {
          '1': 'Soma',
          '2': 'Subtração',
          '3': 'Multiplicação',
          '4': 'Divisão'
        };
        endLines.push({
          id: `eval-ok-${lineId}`,
          type: 'output',
          text: `Resultado da ${opNames[op]}: ${result}`
        });

        // Add history
        setCalculationHistory(prev => [
          {
            id: lineId,
            option: op,
            num1: val1,
            num2: val2,
            result,
            timestamp: new Date().toLocaleTimeString()
          },
          ...prev
        ]);
      }

      // Repeat Menu
      endLines.push(
        {
          id: `menu-loop-${lineId}`,
          type: 'menu',
          text: `\n--- MENU DE OPERAÇÕES ---
1: Soma
2: Subtração
3: Multiplicação
4: Divisão
0: Sair`
        },
        {
          id: `prompt-loop-${lineId}`,
          type: 'prompt',
          text: 'Digite o número para a operação correspondente:'
        }
      );

      setConsoleLines(prev => [...prev, ...endLines]);
      setTerminalStep('SELECTING_OPTION');
      setSelectedOption('');
      setTerminalNum1(null);
    }
  };

  // Perform a full simulation run from GUI Input instantly
  const handleGuiCalculation = (e: React.FormEvent) => {
    e.preventDefault();
    setGuiError('');

    if (terminalStep === 'SYSTEM_EXITED') {
      setGuiError('O interpretador Python está encerrado. Ligue-o novamente para calcular.');
      return;
    }

    const val1 = parseFloat(guiNum1.replace(',', '.'));
    const val2 = parseFloat(guiNum2.replace(',', '.'));

    if (isNaN(val1) || isNaN(val2)) {
      setGuiError('Erro: Por favor, digite apenas números válidos.');
      return;
    }

    if (guiOption === '4' && val2 === 0) {
      setGuiError('Erro: Não é possível dividir por zero.');
      
      // Simulate this error inside the console as well
      const rId = Date.now().toString() + Math.random().toString(36).substring(2, 5);
      setConsoleLines(prev => [
        ...prev,
        { id: `g-p-${rId}`, type: 'prompt', text: 'Digite o número para a operação correspondente:' },
        { id: `g-i-${rId}`, type: 'input', text: '4' },
        { id: `g-p1-${rId}`, type: 'prompt', text: 'Digite o primeiro valor:' },
        { id: `g-i1-${rId}`, type: 'input', text: val1.toString() },
        { id: `g-p2-${rId}`, type: 'prompt', text: 'Digite o segundo valor:' },
        { id: `g-i2-${rId}`, type: 'input', text: '0' },
        { id: `g-err-${rId}`, type: 'error', text: '\nErro: Não é possível dividir por zero.' },
        {
          id: `g-menu-re-${rId}`,
          type: 'menu',
          text: `\n--- MENU DE OPERAÇÕES ---
1: Soma
2: Subtração
3: Multiplicação
4: Divisão
0: Sair`
        },
        { id: `g-prompt-re-${rId}`, type: 'prompt', text: 'Digite o número para a operação correspondente:' }
      ]);
      setTerminalStep('SELECTING_OPTION');
      setSelectedOption('');
      setTerminalNum1(null);
      return;
    }

    // Process valid GUI calculation
    const randId = Date.now().toString() + Math.random().toString(36).substring(2, 5);

    // Create calculation result
    let result = 0;
    if (guiOption === '1') result = val1 + val2;
    if (guiOption === '2') result = val1 - val2;
    if (guiOption === '3') result = val1 * val2;
    if (guiOption === '4') result = val1 / val2;

    const opNames: { [key: string]: string } = {
      '1': 'Soma',
      '2': 'Subtração',
      '3': 'Multiplicação',
      '4': 'Divisão'
    };

    // Print step-by-step simulated input output in terminal
    const simulatedSequence: ConsoleLine[] = [
      { id: `gui-prompt-op-${randId}`, type: 'prompt', text: 'Digite o número para a operação correspondente:' },
      { id: `gui-in-op-${randId}`, type: 'input', text: guiOption },
      { id: `gui-prompt-n1-${randId}`, type: 'prompt', text: 'Digite o primeiro valor:' },
      { id: `gui-in-n1-${randId}`, type: 'input', text: val1.toString() },
      { id: `gui-prompt-n2-${randId}`, type: 'prompt', text: 'Digite o segundo valor:' },
      { id: `gui-in-n2-${randId}`, type: 'input', text: val2.toString() },
      { id: `gui-res-ok-${randId}`, type: 'output', text: `Resultado da ${opNames[guiOption]}: ${result}` },
      {
        id: `gui-menu-re-${randId}`,
        type: 'menu',
        text: `\n--- MENU DE OPERAÇÕES ---
1: Soma
2: Subtração
3: Multiplicação
4: Divisão
0: Sair`
      },
      { id: `gui-prompt-re-${randId}`, type: 'prompt', text: 'Digite o número para a operação correspondente:' }
    ];

    setConsoleLines(prev => [...prev, ...simulatedSequence]);
    setCalculationHistory(prev => [
      {
        id: randId,
        option: guiOption,
        num1: val1,
        num2: val2,
        result,
        timestamp: new Date().toLocaleTimeString()
      },
      ...prev
    ]);

    // Ensure state remains synchronized
    setTerminalStep('SELECTING_OPTION');
    setSelectedOption('');
    setTerminalNum1(null);
  };

  const handleGuiExitSim = () => {
    const rId = Date.now().toString();
    const simulatedSequence: ConsoleLine[] = [
      { id: `g-exit-p-${rId}`, type: 'prompt', text: 'Digite o número para a operação correspondente:' },
      { id: `g-exit-i-${rId}`, type: 'input', text: '0' },
      { id: `g-exit-o-${rId}`, type: 'system', text: 'Sistema encerrado. Até mais!' }
    ];
    setConsoleLines(prev => [...prev, ...simulatedSequence]);
    setTerminalStep('SYSTEM_EXITED');
    setGuiOption('');
    setSelectedOption('');
    setTerminalNum1(null);
    setGuiError('');
  };

  const loadHistoryItem = (item: CalculationResult) => {
    if (terminalStep === 'SYSTEM_EXITED') {
      resetSystem();
    }
    setGuiOption(item.option);
    setGuiNum1(item.num1.toString());
    setGuiNum2(item.num2.toString());
    setGuiError('');
  };

  const clearHistory = () => {
    setCalculationHistory([]);
  };

  const deleteHistoryItem = (id: string) => {
    setCalculationHistory(prev => prev.filter(item => item.id !== id));
  };

  const getOpBadge = (op: string) => {
    switch (op) {
      case '1': return { icon: <Plus className="w-3.5 h-3.5" />, text: 'Soma', color: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' };
      case '2': return { icon: <Minus className="w-3.5 h-3.5" />, text: 'Subtração', color: 'bg-sky-500/10 text-sky-600 border border-sky-500/20' };
      case '3': return { icon: <X className="w-3.5 h-3.5" />, text: 'Multiplicação', color: 'bg-amber-500/10 text-amber-600 border border-amber-500/20' };
      case '4': return { icon: <Percent className="w-3.5 h-3.5" />, text: 'Divisão', color: 'bg-purple-500/10 text-purple-600 border border-purple-500/20' };
      default: return { icon: <QuestionIcon className="w-3.5 h-3.5" />, text: 'Opção', color: 'bg-slate-500/10 text-slate-600 border border-slate-500/20' };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased pb-12 flex flex-col items-center">
      
      {/* Decorative top header */}
      <header className="w-full bg-white border-b border-slate-200/80 py-4.5 px-6 shrink-0 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2 rounded-xl shadow-md shadow-emerald-600/10">
              <Calculator className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Calculadora Python CLI
                <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-2 py-0.5 rounded border border-slate-200 uppercase font-bold select-none">
                  v1.0.0
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Emulador web interativo com integração de console de comando e fluxo reativo
              </p>
            </div>
          </div>
          
          {/* Quick Stats / Info */}
          <div className="flex items-center gap-4.5">
            <div className="text-right hidden md:block">
              <p className="text-[11px] text-slate-400 font-semibold font-mono uppercase tracking-wider">
                Sessão Status
              </p>
              <div className="flex items-center gap-1.5 justify-end">
                <span className={`w-2 h-2 rounded-full ${terminalStep === 'SYSTEM_EXITED' ? 'bg-amber-400 animate-none' : 'bg-emerald-500 animate-pulse'}`} />
                <span className="text-xs font-bold text-slate-700">
                  {terminalStep === 'SYSTEM_EXITED' ? 'Desconectado' : 'Pronto'}
                </span>
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200/80 hidden md:block" />
            <div className="text-right">
              <p className="text-[11px] text-slate-400 font-semibold font-mono uppercase tracking-wider">
                Operações Salvas
              </p>
              <p className="text-xs font-mono font-bold text-slate-800 text-right">
                {calculationHistory.length}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="w-full max-w-6xl mx-auto px-4 md:px-6 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
        
        {/* Left Side: Interactive controls */}
        <div className="lg:col-span-6 flex flex-col gap-6" id="calculator-setup-pane">
          
          {/* Main GUI Input Mode */}
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-6 relative overflow-hidden flex flex-col justify-between">
            {/* Background design accents */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
            
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-50 text-emerald-700 p-1.5 rounded-lg border border-emerald-100">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <h2 className="text-base font-bold text-slate-900 tracking-tight">
                    Painel Interativo de Controle (GUI)
                  </h2>
                </div>
                <div className="text-xs text-slate-400 font-mono font-medium">
                  Modo Assistido
                </div>
              </div>

              {terminalStep === 'SYSTEM_EXITED' ? (
                /* Exited warning overlay with reset action */
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 text-center mb-6 space-y-4"
                >
                  <div className="mx-auto w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
                    <LogOut className="w-5 h-5 rotate-180" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      Interpretador Python Interrompido
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                      Você digitou a opção <code className="font-mono bg-amber-100 px-1 py-0.5 rounded text-amber-800 text-[11px] font-bold">0</code> (Sair). Para reatar as comunicações e executar novos cálculos, inicie o interpretador.
                    </p>
                  </div>
                  <button
                    onClick={resetSystem}
                    className="inline-flex items-center gap-2 text-xs bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-md shadow-emerald-600/10"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Iniciar calculadora()
                  </button>
                </motion.div>
              ) : null}

              {/* Input Form */}
              <form onSubmit={handleGuiCalculation} className={`space-y-5.5 ${terminalStep === 'SYSTEM_EXITED' ? 'opacity-40 pointer-events-none' : ''}`}>
                
                {/* Opcao selector buttons */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                    Selecione a Operação correspondente no Menu:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    
                    <button
                      type="button"
                      onClick={() => { setGuiOption('1'); setGuiError(''); }}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
                        guiOption === '1' 
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/10' 
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <Plus className={`w-5 h-5 mb-1 ${guiOption === '1' ? 'text-white' : 'text-emerald-500'}`} />
                      <span className="text-[11px] font-bold tracking-tight">1: Soma</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setGuiOption('2'); setGuiError(''); }}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
                        guiOption === '2' 
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/10' 
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <Minus className={`w-5 h-5 mb-1 ${guiOption === '2' ? 'text-white' : 'text-sky-500'}`} />
                      <span className="text-[11px] font-bold tracking-tight">2: Subtração</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setGuiOption('3'); setGuiError(''); }}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
                        guiOption === '3' 
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/10' 
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <X className={`w-5 h-5 mb-1 ${guiOption === '3' ? 'text-white' : 'text-amber-500'}`} />
                      <span className="text-[11px] font-bold tracking-tight">3: Mult.</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setGuiOption('4'); setGuiError(''); }}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
                        guiOption === '4' 
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/10' 
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <Percent className={`w-5 h-5 mb-1 ${guiOption === '4' ? 'text-white' : 'text-purple-600'}`} />
                      <span className="text-[11px] font-bold tracking-tight">4: Divisão</span>
                    </button>

                  </div>
                </div>

                {/* Values entry inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  
                  {/* First Value input */}
                  <div>
                    <label htmlFor="gui-num1-input" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Primeiro Valor (num1)
                    </label>
                    <div className="relative">
                      <input
                        id="gui-num1-input"
                        type="text"
                        value={guiNum1}
                        onChange={(e) => { setGuiNum1(e.target.value); setGuiError(''); }}
                        className="w-full bg-slate-50 text-slate-800 font-mono font-bold text-lg px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/5 transition-all text-left"
                        placeholder="0"
                      />
                    </div>
                    {/* Presets block */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      {[-10, 0, 5, 10, 100].map((preset) => (
                        <button
                          key={`n1-p-${preset}`}
                          type="button"
                          onClick={() => { setGuiNum1(preset.toString()); setGuiError(''); }}
                          className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 font-mono font-bold px-2 py-1 rounded transition-colors cursor-pointer border border-slate-200/50"
                        >
                          {preset > 0 ? `+${preset}` : preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Second Value input */}
                  <div>
                    <label htmlFor="gui-num2-input" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Segundo Valor (num2)
                    </label>
                    <div className="relative">
                      <input
                        id="gui-num2-input"
                        type="text"
                        value={guiNum2}
                        onChange={(e) => { setGuiNum2(e.target.value); setGuiError(''); }}
                        className="w-full bg-slate-50 text-slate-800 font-mono font-bold text-lg px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/5 transition-all text-left"
                        placeholder="0"
                      />
                    </div>
                    {/* Presets block */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      {[-5, 0, 2, 5, 10].map((preset) => (
                        <button
                          key={`n2-p-${preset}`}
                          type="button"
                          onClick={() => { setGuiNum2(preset.toString()); setGuiError(''); }}
                          className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 font-mono font-bold px-2 py-1 rounded transition-colors cursor-pointer border border-slate-200/50"
                        >
                          {preset > 0 ? `+${preset}` : preset}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Inline error feedback block */}
                <AnimatePresence>
                  {guiError && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-xs bg-rose-50 text-rose-600 px-4 py-2.5 rounded-xl border border-rose-200 font-medium flex items-center gap-2"
                    >
                      <Info className="w-4 h-4 shrink-0" />
                      <span>{guiError}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Primary calculating execution triggers */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold py-3 px-5 rounded-xl transition-all cursor-pointer shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2"
                  >
                    <Calculator className="w-4.5 h-4.5" />
                    Executar Operação
                  </button>

                  <button
                    type="button"
                    onClick={handleGuiExitSim}
                    className="bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-600 hover:text-slate-800 font-bold p-3 rounded-xl transition-all cursor-pointer border border-slate-200/60 flex items-center justify-center gap-1.5 shrink-0"
                    title="Parar / Encerrar o script"
                  >
                    <LogOut className="w-4.5 h-4.5 text-rose-500" />
                    <span className="text-xs font-bold uppercase tracking-wide hidden sm:inline">Fechar (0)</span>
                  </button>
                </div>

              </form>

            </div>
          </section>

          {/* Quick Explainer Box */}
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4.5 flex gap-3 text-slate-600 text-xs leading-relaxed" id="calculadora-guide-box">
            <Info className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-800">Sobre o emulador calculadora():</p>
              <p className="mt-0.5">
                O fluxo de loops <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-emerald-800">while True</code> do código Python original é replicado fielmente. Cada vez que uma operação ocorre (via botões ou escrita), o console emite os mesmos textos e o menu é redesenhado aguardando novas entradas de valores.
              </p>
            </div>
          </section>
        </div>

        {/* Right Side: Virtual Python terminal screen */}
        <div className="lg:col-span-6 flex flex-col gap-6" id="python-terminal-pane">
          <TerminalConsole
            lines={consoleLines}
            step={terminalStep}
            onSendInput={processTerminalInput}
            onReset={resetSystem}
          />
        </div>

      </main>

      {/* History analysis log panel */}
      <section className="w-full max-w-6xl mx-auto px-4 md:px-6 pt-8 shrink-0">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden" id="calculation-history-block">
          
          {/* Header of analysis log */}
          <div className="px-6 py-4.5 border-b border-slate-150 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-50 text-emerald-700 p-1.5 rounded-lg border border-emerald-100">
                <History className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  Histórico de Execuções Recorrentes
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 text-left">
                  Visualização estruturada e carregamento rápido de cálculos anteriores
                </p>
              </div>
            </div>
            
            {calculationHistory.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-xs font-bold text-rose-600 hover:text-rose-500 transition-colors flex items-center gap-1.5 ml-auto sm:ml-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Limpar Histórico
              </button>
            )}
          </div>

          {/* List display */}
          <div className="overflow-x-auto">
            {calculationHistory.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-2">
                <div className="mx-auto w-10 h-10 rounded-full bg-slate-50 border border-slate-150 flex items-center justify-center text-slate-400">
                  <Calculator className="w-5 h-5 opacity-60" />
                </div>
                <p className="text-xs font-medium text-slate-500">Nenhum cálculo efetuado nesta sessão.</p>
                <p className="text-[10px] text-slate-400">Insira valores acima ou interaja com o terminal Python à direita.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-150">
                    <th className="py-3 px-6">Horário</th>
                    <th className="py-3 px-6">Operação</th>
                    <th className="py-3 px-6">Valores Inputs</th>
                    <th className="py-3 px-6">Resultado</th>
                    <th className="py-3 px-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {calculationHistory.map((item) => {
                    const badge = getOpBadge(item.option);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/40 transition-colors">
                        
                        {/* Time cell */}
                        <td className="py-4 px-6 font-mono text-slate-500 font-medium">
                          {item.timestamp}
                        </td>

                        {/* Operation Badge item */}
                        <td className="py-4 px-6 flex items-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${badge.color}`}>
                            {badge.icon}
                            {badge.text}
                          </span>
                        </td>

                        {/* Inputs cell */}
                        <td className="py-4 px-6 font-mono font-bold text-slate-700">
                          <span className="text-slate-400">num1:</span> {item.num1} <span className="text-slate-300 mx-1">|</span> <span className="text-slate-400">num2:</span> {item.num2}
                        </td>

                        {/* Result cell */}
                        <td className="py-4 px-6">
                          {item.error ? (
                            <span className="text-rose-500 font-semibold font-mono text-[11px]">{item.error}</span>
                          ) : (
                            <span className="text-emerald-600 font-bold font-mono text-sm leading-none">
                              {item.result}
                            </span>
                          )}
                        </td>

                        {/* Actions item */}
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-3.5">
                            <button
                              onClick={() => loadHistoryItem(item)}
                              className="text-[11px] font-bold text-emerald-600 hover:text-emerald-500 hover:underline transition-all cursor-pointer"
                              title="Recarregar esta configuração de operação e valores no formulário"
                            >
                              Carregar Valores
                            </button>
                            <button
                              onClick={() => deleteHistoryItem(item.id)}
                              className="text-slate-400 hover:text-rose-500 p-1.5 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Excluir este registro"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </section>

    </div>
  );
}
