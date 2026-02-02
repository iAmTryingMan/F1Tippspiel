import { RACES } from '../constants';
import { 
  getAllUsers, 
  getPredictions, 
  getNotificationStatus, 
  saveNotificationStatus, 
  addAppNotification, 
  getTestRaceStartTime,
  isRaceClosed
} from './storage';
import { Race, User, NotificationStatus } from '../types';

/**
 * Periodically executed logic (simulated server-side logic / cron job)
 * This function evaluates all races and users to determine if reminders should be sent.
 */
export const runNotificationJob = () => {
  const now = Date.now();
  const users = getAllUsers();
  const OPEN_WINDOW = 24 * 60 * 60 * 1000; // 24 hours
  const ONE_HOUR = 60 * 60 * 1000;

  RACES.forEach(race => {
    // Skip closed races
    if (isRaceClosed(race.id)) return;

    // Determine tipOpenAt and tipCloseAt based on race type and test status
    let tipOpenAt: number;
    let tipCloseAt: number;

    if (race.isTestRace) {
      const start = getTestRaceStartTime();
      // Using test race logic sequence: Phase 1 opens at start + 10s
      tipOpenAt = start + 10 * 1000; 
      // Phase 4 Final Lock at start + 80s
      tipCloseAt = start + 80 * 1000; 
    } else {
      // For normal races: opens 24h before first deadline, closes at final deadline
      const firstDeadline = race.deadlinePhase1 
        ? new Date(race.deadlinePhase1).getTime() 
        : new Date(race.deadlinePhase2).getTime();
      
      tipOpenAt = firstDeadline - OPEN_WINDOW;
      tipCloseAt = new Date(race.deadlinePhase2).getTime();
    }

    users.forEach(user => {
      const status = getNotificationStatus(user.username, race.id);
      const predictions = getPredictions(race.id);
      const hasSubmitted = predictions.some(p => p.username === user.username);

      // 1. ERINNERUNG BEIM ÖFFNEN
      // Triggered at or after tipOpenAt
      if (now >= tipOpenAt && now < tipCloseAt) {
        if (!status.openReminderSent) {
          sendReminder(user, race, `Das Tippfenster für den ${race.name} GP ist jetzt geöffnet.`, 'open', status);
        }
      }

      // 2. ERINNERUNG 1 STUNDE VOR SCHLIESSEN
      // Triggered exactly 1 hour before tipCloseAt (or scaled for test race)
      const closingTriggerAt = race.isTestRace 
        ? tipCloseAt - 10 * 1000 // 10s before for test
        : tipCloseAt - ONE_HOUR;

      if (now >= closingTriggerAt && now < tipCloseAt) {
        // Sent ONLY IF submitted === false
        if (!hasSubmitted && !status.closingReminderSent) {
          const timeLabel = race.isTestRace ? '10 Sekunden' : '1 Stunde';
          sendReminder(user, race, `Dein Tipp für den ${race.name} GP schließt in ${timeLabel}.`, 'closing', status);
        }
      }
    });
  });
};

const sendReminder = (
  user: User, 
  race: Race, 
  message: string, 
  type: 'open' | 'closing', 
  status: NotificationStatus
) => {
  // Persistence of sent flag (Ensures sent only once)
  const newStatus = { ...status };
  if (type === 'open') newStatus.openReminderSent = true;
  if (type === 'closing') newStatus.closingReminderSent = true;
  saveNotificationStatus(newStatus);

  // Store actual notification for the user to see (Simulated push/in-app)
  addAppNotification({
    id: `${user.username}-${race.id}-${type}-${Date.now()}`,
    username: user.username,
    message,
    timestamp: Date.now(),
    isRead: false
  });

  // Log for "server-side" simulation tracking
  console.log(`[Notification Service] Sent ${type} reminder to ${user.username} for ${race.name}: "${message}"`);
};
