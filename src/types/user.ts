export type UserRole = 'SUPER_ADMIN' | 'INSTITUTION_ADMIN' | 'TEACHER' | 'STUDENT';

export interface PublicUserProfile {
  id: string;
  name: string;
  username: string | null;
  avatar: string | null;
  bio: string | null;
  country: string | null;
  countryCode: string | null;
  xpPoints: number;
  level: number;
  streak: number;
  createdAt: string;
}

export interface ProfileStats {
  totalSessions: number;
  testCount: number;
  avgWpm: number;
  bestWpm: number;
  avgAccuracy: number;
  bestAccuracy: number;
  totalTime: number;
  lessonsCompleted: number;
  certificatesCount: number;
}
