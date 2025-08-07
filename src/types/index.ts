export interface Subject {
  id: string;
  name: string;
  color: string;
  questionsCompleted: number;
  totalQuestions: number;
}

export interface DaySchedule {
  date: string;
  subject: Subject;
  studyTime: string;
  isWeekend: boolean;
  specialSchedule?: string;
}

export interface WaterIntake {
  date: string;
  glasses: number;
  target: number;
}

export interface SleepData {
  date: string;
  bedTime: string;
  wakeTime: string;
  sleepDuration: number;
  quality: 'poor' | 'fair' | 'good' | 'excellent';
}

export interface DisciplineData {
  date: string;
  noMB: boolean;
  screenTimeLimit: boolean;
  noSocialDistraction: boolean;
  fitnessActivity: boolean;
}

export interface DailyProgress {
  date: string;
  studyCompleted: boolean;
  questionsAnswered: number;
  waterGoalMet: boolean;
  disciplineScore: number;
}