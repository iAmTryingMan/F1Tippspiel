export type Role = 'USER' | 'ADMIN';

export interface User {
  username: string;
  role: Role;
  createdAt: number; // timestamp
  avatar?: string; // Base64 encoded image
}

export interface Driver {
  id: string;
  name: string;
  team: string;
}

export interface SeasonStats {
  username: string;
  totalPoints: number;
  wins: number;
  podiums: number;
  raceCount: number;
}

export type RaceType = 'NORMAL' | 'SPRINT';

export interface Race {
  id: string;
  raceNumber: number;
  name: string; // Grand Prix Name (e.g., "Australien")
  location: string;
  date: string; // ISO string for the main race start (for sorting/countdown)
  type: RaceType;
  isClosed: boolean;
  isTestRace?: boolean;
  
  // Display fields
  raceDateDisplay: string; // DD.MM.YYYY
  qualifyingStartDisplay: string; // HH:mm
  raceStartDisplay: string; // HH:mm
  sprintShootoutStartDisplay?: string; // HH:mm
  sprintRaceStartDisplay?: string; // HH:mm

  // ISO Timestamps for Deadlines
  deadlinePhase1?: string; // For Sprint Shootout (Sprint weekends only)
  deadlinePhase2: string; // For Qualifying (Main deadline for Normal, 2nd for Sprint)
}

// Prediction Model
export interface Prediction {
  username: string;
  raceId: string;
  timestamp: number;
  // Phase 2 Data (Quali + Race)
  qualifyingTop3: string[]; 
  raceTop5: string[]; 
  driverOfTheDay: string;
  // Phase 1 Data (Sprint)
  sprintShootoutTop3?: string[];
  sprintRaceTop3?: string[];
}

// Official Result Model
export interface RaceResult {
  raceId: string;
  qualifyingTop3: string[];
  raceTop5: string[];
  driverOfTheDay: string;
  sprintShootoutTop3?: string[];
  sprintRaceTop3?: string[];
}

export interface RacePoints {
  username: string;
  raceId: string;
  points: number;
  details: {
    basePoints: number;
    weekendWinnerBonus: number;
  };
}

export interface NotificationStatus {
  username: string;
  raceId: string;
  openReminderSent: boolean;
  closingReminderSent: boolean;
}

export interface AppNotification {
  id: string;
  username: string;
  message: string;
  timestamp: number;
  isRead: boolean;
}
