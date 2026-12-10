export type TypingTrack = 'BN' | 'EN';
export type TypingMode = 'BIJOY' | 'AVRO' | 'ENGLISH';

export interface TypingSessionSummary {
  id: string;
  mode: TypingMode | string;
  isTest: boolean;
  wpm: number;
  accuracy: number;
  duration: number;
  timeSpent: number;
  createdAt: string;
}

export interface ProblemKeyMetric {
  key: string;
  mistakes: number;
  attempts: number;
  errorRate: number;
}
