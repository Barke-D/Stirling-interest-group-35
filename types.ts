
export interface EngineState {
  speed: number;
  isRunning: boolean;
  temperatureDelta: number; // Delta T in Kelvin
  showHeatMap: boolean;
  viewMode: 'perspective' | 'orthographic';
  hoveredPart: string | null;
  showPVGraph: boolean;
  showEfficiencyGraph: boolean;
  showWorkGraph: boolean;
  pressureMax: number;
  efficiency: number;
  workDone: number;
  theme: 'light' | 'dark';
}

/**
 * Interface representing a chat message in the AI assistant.
 */
export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}
