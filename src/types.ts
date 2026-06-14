export interface ConsoleLine {
  id: string;
  type: 'menu' | 'prompt' | 'input' | 'output' | 'error' | 'system';
  text: string;
}

export type TerminalStep = 'SELECTING_OPTION' | 'WAITING_NUM1' | 'WAITING_NUM2' | 'SYSTEM_EXITED';

export interface CalculationResult {
  id: string;
  option: string;
  num1: number;
  num2: number;
  result?: number;
  error?: string;
  timestamp: string;
}
