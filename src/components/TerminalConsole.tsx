import React, { useRef, useEffect, useState } from 'react';
import { Terminal, RefreshCw, AlertCircle, Play } from 'lucide-react';
import { ConsoleLine, TerminalStep } from '../types';

interface TerminalConsoleProps {
  lines: ConsoleLine[];
  step: TerminalStep;
  onSendInput: (input: string) => void;
  onReset: () => void;
}

export default function TerminalConsole({ lines, step, onSendInput, onReset }: TerminalConsoleProps) {
  const [inputValue, setInputValue] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll to bottom whenever lines change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed || step === 'SELECTING_OPTION' || step === 'WAITING_NUM1' || step === 'WAITING_NUM2') {
      onSendInput(trimmed);
      setInputValue('');
    }
  };

  const getPromptLabel = () => {
    switch (step) {
      case 'SELECTING_OPTION':
        return 'Digite a opção (0-4):';
      case 'WAITING_NUM1':
        return 'Digite o primeiro valor:';
      case 'WAITING_NUM2':
        return 'Digite o segundo valor:';
      case 'SYSTEM_EXITED':
        return '[Sessão Encerrada]';
      default:
        return 'python3:';
    }
  };

  const focusInput = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div 
      className="flex flex-col bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden h-[540px] font-mono text-sm group"
      id="terminal-emulator-container"
    >
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 border-b border-slate-800/80 shrink-0 select-none">
        <div className="flex items-center gap-2">
          {/* Mac-style Window Controls */}
          <div className="flex gap-1.5 mr-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/90 hover:bg-rose-600 transition-colors cursor-pointer" onClick={onReset} title="Reiniciar Programa" />
            <span className="w-3 h-3 rounded-full bg-amber-500/90" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/90" />
          </div>
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-slate-400 tracking-wide">calculadora.py — Python Shell</span>
        </div>
        <div className="flex items-center gap-3">
          {step === 'SYSTEM_EXITED' ? (
            <button 
              onClick={onReset}
              className="flex items-center gap-1 text-[11px] bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-md transition-all font-sans cursor-pointer font-semibold"
            >
              <Play className="w-3 h-3" />
              Executar Python
            </button>
          ) : (
            <span className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-sans tracking-tight font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Ativo
            </span>
          )}
        </div>
      </div>

      {/* Terminal Scroll Area */}
      <div 
        ref={scrollRef}
        onClick={focusInput}
        className="flex-1 overflow-y-auto p-5 space-y-2.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent cursor-text"
        id="terminal-scroll-area"
      >
        <div className="text-slate-500 text-xs pb-2 border-b border-slate-900 leading-normal">
          <span>Python 3.10.12 (default, Jun 14 2026, 11:49:49)</span><br />
          <span>Type "help" or let GUI inputs calculate automatically. Click terminal to type directly.</span>
        </div>

        {lines.map((line) => {
          switch (line.type) {
            case 'menu':
              return (
                <pre key={line.id} className="whitespace-pre-wrap text-emerald-400/90 font-mono leading-relaxed pl-1">
                  {line.text}
                </pre>
              );
            case 'prompt':
              return (
                <div key={line.id} className="text-amber-400 font-medium leading-relaxed pl-1">
                  {line.text}
                </div>
              );
            case 'input':
              return (
                <div key={line.id} className="text-sky-300 font-bold leading-relaxed flex items-center gap-1.5 pl-1">
                  <span className="text-slate-500 select-none animate-pulse">&gt;</span>
                  <span>{line.text}</span>
                </div>
              );
            case 'output':
              return (
                <div key={line.id} className="bg-emerald-500/10 border-l-2 border-emerald-500 pl-3 py-1.5 text-emerald-300 font-bold leading-normal rounded-r-md my-1">
                  {line.text}
                </div>
              );
            case 'error':
              return (
                <div key={line.id} className="bg-rose-500/10 border-l-2 border-rose-500 pl-3 py-1.5 text-rose-400 font-medium leading-relaxed rounded-r-md my-1 flex items-start gap-1.5">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{line.text}</span>
                </div>
              );
            case 'system':
              return (
                <div key={line.id} className="text-purple-400/95 font-medium leading-relaxed border-t border-b border-purple-950/40 py-1 my-2">
                  {line.text}
                </div>
              );
            default:
              return (
                <div key={line.id} className="text-slate-300 leading-relaxed pl-1">
                  {line.text}
                </div>
              );
          }
        })}

        {/* Process Exited System Message */}
        {step === 'SYSTEM_EXITED' && (
          <div className="bg-slate-900 border border-slate-800 text-slate-400 text-center py-4 rounded-xl space-y-2 mt-4 font-sans">
            <p className="text-xs font-mono font-semibold text-slate-300">
              [Processo encerrado com código 0]
            </p>
            <p className="text-xs text-slate-500">
              O programa foi encerrado. Para executar a calculadora novamente, clique no botão abaixo.
            </p>
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer font-semibold shadow-md"
            >
              <RefreshCw className="w-3 h-3 animate-spin duration-1000" />
              Reiniciar calculadora()
            </button>
          </div>
        )}
      </div>

      {/* Terminal Input Bar */}
      {step !== 'SYSTEM_EXITED' && (
        <form 
          onSubmit={handleSubmit}
          className="flex items-center gap-2 px-5 py-3.5 bg-slate-950 border-t border-slate-900 font-mono text-sm shrink-0"
        >
          <span className="text-amber-400/80 font-bold select-none shrink-0">
            {getPromptLabel()}
          </span>
          <div className="relative flex-1 flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Digite aqui e pressione Enter..."
              className="w-full bg-transparent border-0 outline-none p-0 text-sky-300 font-bold placeholder-slate-700 text-sm focus:ring-0 focus:autofill:bg-transparent"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
            />
            {inputValue === '' && (
              <span className="absolute left-0 w-2 h-4.5 bg-sky-300 animate-[pulse_1s_infinite] pointer-events-none opacity-80" />
            )}
          </div>
        </form>
      )}
    </div>
  );
}
