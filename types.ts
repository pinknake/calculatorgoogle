
export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

export type CalcMode = 'deg' | 'rad';

export interface KeyConfig {
  label: string;
  value: string;
  type: 'number' | 'operator' | 'function' | 'action' | 'memory' | 'scientific';
  className?: string;
}
