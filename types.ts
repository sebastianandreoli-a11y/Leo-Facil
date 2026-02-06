
export interface User {
  id: string;
  name: string;
  color: string;
}

export interface ReadingSession {
  id: string;
  userId: string;
  date: string;
  durationSeconds: number;
  wordCount: number;
  wpm: number;
  text: string;
}

export enum AppTab {
  DICTATION = 'dictation',
  STORIES = 'stories',
  AWARDS = 'awards',
  PROFILE = 'profile',
  HISTORY = 'history'
}
