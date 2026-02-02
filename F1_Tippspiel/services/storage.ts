import { User, Prediction, RaceResult, SeasonStats, RacePoints, Race, NotificationStatus, AppNotification } from '../types';
import { RACES } from '../constants';
import { calculateRacePoints, calculateWeekendWinners } from './scoring';

const KEYS = {
  USERS: 'f1_26_users',
  CURRENT_USER: 'f1_26_current_user',
  PREDICTIONS: 'f1_26_predictions',
  RESULTS: 'f1_26_results',
  RACE_STATUS: 'f1_26_race_status',
  SEASON_STATS: 'f1_26_season_stats',
  RACE_POINTS: 'f1_26_race_points',
  TEST_RACE_START: 'f1_26_test_race_start',
  NOTIFICATION_STATUS: 'f1_26_notification_status',
  APP_NOTIFICATIONS: 'f1_26_app_notifications'
};

// --- Initialization ---

const getStorageItem = <T>(key: string, fallback: T): T => {
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : fallback;
};

const setStorageItem = (key: string, value: any) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// --- Auth ---

export const registerUser = (username: string): boolean => {
  const users = getStorageItem<User[]>(KEYS.USERS, []);
  if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
    return false;
  }
  const newUser: User = {
    username,
    role: username === 'Admin' ? 'ADMIN' : 'USER',
    createdAt: Date.now(),
  };
  users.push(newUser);
  setStorageItem(KEYS.USERS, users);
  
  // Initialize Stats for new user
  const stats = getStorageItem<SeasonStats[]>(KEYS.SEASON_STATS, []);
  if (!stats.find(s => s.username === username)) {
    stats.push({ username, totalPoints: 0, wins: 0, podiums: 0, raceCount: 0 });
    setStorageItem(KEYS.SEASON_STATS, stats);
  }
  
  return true;
};

export const loginUser = (username: string): User | null => {
  const users = getStorageItem<User[]>(KEYS.USERS, []);
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
  if (user) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    return user;
  }
  return null;
};

export const getCurrentUser = (): User | null => {
  return getStorageItem<User | null>(KEYS.CURRENT_USER, null);
};

export const logoutUser = () => {
  localStorage.removeItem(KEYS.CURRENT_USER);
};

export const getAllUsers = (): User[] => {
  return getStorageItem<User[]>(KEYS.USERS, []);
};

export const updateUserAvatar = (username: string, avatar: string) => {
  const users = getStorageItem<User[]>(KEYS.USERS, []);
  const idx = users.findIndex(u => u.username === username);
  if (idx >= 0) {
    users[idx].avatar = avatar;
    setStorageItem(KEYS.USERS, users);
    
    // Update current session if needed
    const currentUser = getCurrentUser();
    if (currentUser?.username === username) {
      currentUser.avatar = avatar;
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(currentUser));
    }
  }
};

// --- Test Race Logic ---

export const getTestRaceStartTime = (): number => {
  const start = getStorageItem<number>(KEYS.TEST_RACE_START, 0);
  if (start === 0) {
    const now = Date.now();
    setStorageItem(KEYS.TEST_RACE_START, now);
    return now;
  }
  return start;
};

export const resetTestRace = () => {
  const TEST_ID = 'test_race';
  setStorageItem(KEYS.TEST_RACE_START, Date.now());
  
  // Clear test data
  const results = getStorageItem<Record<string, RaceResult>>(KEYS.RESULTS, {});
  delete results[TEST_ID];
  setStorageItem(KEYS.RESULTS, results);

  const predictions = getStorageItem<Record<string, Prediction[]>>(KEYS.PREDICTIONS, {});
  delete predictions[TEST_ID];
  setStorageItem(KEYS.PREDICTIONS, predictions);

  const points = getStorageItem<Record<string, RacePoints[]>>(KEYS.RACE_POINTS, {});
  delete points[TEST_ID];
  setStorageItem(KEYS.RACE_POINTS, points);

  const closed = getClosedRaces().filter(id => id !== TEST_ID);
  setStorageItem(KEYS.RACE_STATUS, closed);

  // Clear notification flags for test race
  const notifStatus = getStorageItem<NotificationStatus[]>(KEYS.NOTIFICATION_STATUS, []);
  const filteredNotifs = notifStatus.filter(ns => ns.raceId !== TEST_ID);
  setStorageItem(KEYS.NOTIFICATION_STATUS, filteredNotifs);

  // Recalculate stats to remove test points
  recalculateSeasonStats();
};


// --- Data Access ---

export const getPredictions = (raceId: string): Prediction[] => {
  const all = getStorageItem<Record<string, Prediction[]>>(KEYS.PREDICTIONS, {});
  return all[raceId] || [];
};

export const getMyPrediction = (raceId: string, username: string): Prediction | undefined => {
  const predictions = getPredictions(raceId);
  return predictions.find(p => p.username === username);
};

export const savePrediction = (prediction: Prediction) => {
  const all = getStorageItem<Record<string, Prediction[]>>(KEYS.PREDICTIONS, {});
  const racePreds = all[prediction.raceId] || [];
  
  const existingIndex = racePreds.findIndex(p => p.username === prediction.username);
  if (existingIndex >= 0) {
    racePreds[existingIndex] = prediction;
  } else {
    racePreds.push(prediction);
  }
  
  all[prediction.raceId] = racePreds;
  setStorageItem(KEYS.PREDICTIONS, all);
};

export const getRaceResult = (raceId: string): RaceResult | null => {
  const all = getStorageItem<Record<string, RaceResult>>(KEYS.RESULTS, {});
  return all[raceId] || null;
};

export const getClosedRaces = (): string[] => {
  return getStorageItem<string[]>(KEYS.RACE_STATUS, []);
};

export const isRaceClosed = (raceId: string): boolean => {
  const closed = getClosedRaces();
  return closed.includes(raceId);
};

// --- Admin & Scoring Logic ---

export const saveRaceResult = (result: RaceResult) => {
  const all = getStorageItem<Record<string, RaceResult>>(KEYS.RESULTS, {});
  all[result.raceId] = result;
  setStorageItem(KEYS.RESULTS, all);
};

export const closeRaceAndCalculate = (raceId: string) => {
  // 1. Mark closed
  const closed = getClosedRaces();
  if (!closed.includes(raceId)) {
    closed.push(raceId);
    setStorageItem(KEYS.RACE_STATUS, closed);
  }

  // 2. Load Data
  const race = RACES.find(r => r.id === raceId);
  if (!race) return;

  const predictions = getPredictions(raceId);
  const result = getRaceResult(raceId);
  if (!result) return;

  // 3. Calculate Base Points for everyone
  const userPointsMap: { username: string; points: number; timestamp: number }[] = predictions.map(pred => {
    const points = calculateRacePoints(pred, result, race.type);
    return {
      username: pred.username,
      points,
      timestamp: pred.timestamp
    };
  });

  // 4. Calculate Weekend Winners (Bonuses)
  const winners = calculateWeekendWinners(userPointsMap);

  // 5. Store Final Race Points
  const allRacePoints = getStorageItem<Record<string, RacePoints[]>>(KEYS.RACE_POINTS, {});
  const racePoints: RacePoints[] = userPointsMap.map(up => {
    const winnerBonusObj = winners.find(w => w.username === up.username);
    const winnerBonus = winnerBonusObj ? winnerBonusObj.bonus : 0;
    return {
      username: up.username,
      raceId,
      points: up.points + winnerBonus,
      details: {
        basePoints: up.points,
        weekendWinnerBonus: winnerBonus
      }
    };
  });
  allRacePoints[raceId] = racePoints;
  setStorageItem(KEYS.RACE_POINTS, allRacePoints);

  // 6. Recalculate Season Stats from Scratch (Aggregation)
  recalculateSeasonStats();
};

function recalculateSeasonStats() {
  const allRacePoints = getStorageItem<Record<string, RacePoints[]>>(KEYS.RACE_POINTS, {});
  const users = getStorageItem<User[]>(KEYS.USERS, []);
  
  const newStats: SeasonStats[] = users.map(u => ({
    username: u.username,
    totalPoints: 0,
    wins: 0,
    podiums: 0,
    raceCount: 0
  }));

  // Iterate all closed races stored in points
  Object.values(allRacePoints).forEach(racePointsList => {
    if (racePointsList.length === 0) return;
    
    const sorted = [...racePointsList].sort((a, b) => b.points - a.points);
    
    sorted.forEach((rp, index) => {
      const userStat = newStats.find(s => s.username === rp.username);
      if (userStat) {
        userStat.totalPoints += rp.points;
        userStat.raceCount += 1; 
        
        if (index === 0) userStat.wins += 1;
        if (index <= 2) userStat.podiums += 1;
      }
    });
  });

  setStorageItem(KEYS.SEASON_STATS, newStats);
}

export const getSeasonStats = (): SeasonStats[] => {
  return getStorageItem<SeasonStats[]>(KEYS.SEASON_STATS, []);
};

export const getSeasonStatsForUser = (username: string): SeasonStats => {
  const stats = getSeasonStats();
  return stats.find(s => s.username === username) || {
    username, totalPoints: 0, wins: 0, podiums: 0, raceCount: 0
  };
};

export const getPointsForRace = (raceId: string): RacePoints[] => {
  const all = getStorageItem<Record<string, RacePoints[]>>(KEYS.RACE_POINTS, {});
  return all[raceId] || [];
};

// --- Notification Status Persistence ---

export const getNotificationStatus = (username: string, raceId: string): NotificationStatus => {
  const all = getStorageItem<NotificationStatus[]>(KEYS.NOTIFICATION_STATUS, []);
  return all.find(ns => ns.username === username && ns.raceId === raceId) || {
    username,
    raceId,
    openReminderSent: false,
    closingReminderSent: false
  };
};

export const saveNotificationStatus = (status: NotificationStatus) => {
  const all = getStorageItem<NotificationStatus[]>(KEYS.NOTIFICATION_STATUS, []);
  const idx = all.findIndex(ns => ns.username === status.username && ns.raceId === status.raceId);
  if (idx >= 0) {
    all[idx] = status;
  } else {
    all.push(status);
  }
  setStorageItem(KEYS.NOTIFICATION_STATUS, all);
};

export const addAppNotification = (notif: AppNotification) => {
  const all = getStorageItem<AppNotification[]>(KEYS.APP_NOTIFICATIONS, []);
  all.push(notif);
  setStorageItem(KEYS.APP_NOTIFICATIONS, all);
};

export const getAppNotifications = (username: string): AppNotification[] => {
  const all = getStorageItem<AppNotification[]>(KEYS.APP_NOTIFICATIONS, []);
  return all.filter(n => n.username === username);
};
