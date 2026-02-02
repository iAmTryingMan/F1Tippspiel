import { Prediction, RaceResult, RaceType } from '../types';

/**
 * Calculates the score for a single prediction based on the race result.
 * 
 * SCORING RULES:
 * 1. BASE POINTS: 3 points for every correct position (Quali, Race, Sprint parts).
 * 2. DRIVER OF THE DAY: 5 points if correct.
 * 3. BONUSES:
 *    - Qualifying: +3 if P1-P3 all correct.
 *    - Race: +5 if P1-P5 all correct OR +3 if P1-P3 all correct (Mutually Exclusive).
 *    - Sprint Shootout: +3 if P1-P3 all correct.
 *    - Sprint Race: +3 if P1-P3 all correct.
 * 
 * Weekend Winner Bonus is applied separately after aggregating these points.
 */
export const calculateRacePoints = (
  prediction: Prediction,
  result: RaceResult,
  type: RaceType
): number => {
  let points = 0;

  // Helper: Check if prediction matches result at specific index
  const isCorrect = (predArr: string[] | undefined, resArr: string[] | undefined, index: number) => {
    return (
      predArr && 
      resArr && 
      predArr[index] && 
      resArr[index] && 
      predArr[index] === resArr[index]
    );
  };

  // -----------------------------------------------------------
  // 1. BASE POINTS
  // -----------------------------------------------------------

  // Qualifying Base Points (P1-P3) - Applies to NORMAL and SPRINT
  let qualiCorrectCount = 0;
  for (let i = 0; i < 3; i++) {
    if (isCorrect(prediction.qualifyingTop3, result.qualifyingTop3, i)) {
      points += 3;
      qualiCorrectCount++;
    }
  }

  // Race Base Points (P1-P5) - Applies to NORMAL and SPRINT
  let raceCorrectCount = 0;
  let podiumCorrectCount = 0; // Counts P1-P3 correct for bonus check
  for (let i = 0; i < 5; i++) {
    if (isCorrect(prediction.raceTop5, result.raceTop5, i)) {
      points += 3;
      raceCorrectCount++;
      if (i < 3) podiumCorrectCount++;
    }
  }

  // Sprint Sessions Base Points
  let shootoutCorrectCount = 0;
  let sprintRaceCorrectCount = 0;

  if (type === 'SPRINT') {
    // Sprint Shootout (P1-P3)
    for (let i = 0; i < 3; i++) {
      if (isCorrect(prediction.sprintShootoutTop3, result.sprintShootoutTop3, i)) {
        points += 3;
        shootoutCorrectCount++;
      }
    }
    // Sprint Race (P1-P3)
    for (let i = 0; i < 3; i++) {
      if (isCorrect(prediction.sprintRaceTop3, result.sprintRaceTop3, i)) {
        points += 3;
        sprintRaceCorrectCount++;
      }
    }
  }

  // -----------------------------------------------------------
  // 2. DRIVER OF THE DAY
  // -----------------------------------------------------------
  if (
    prediction.driverOfTheDay && 
    result.driverOfTheDay && 
    prediction.driverOfTheDay === result.driverOfTheDay
  ) {
    points += 5;
  }

  // -----------------------------------------------------------
  // 3. SESSION BONUSES
  // -----------------------------------------------------------

  // Qualifying Bonus (All 3 correct)
  if (qualiCorrectCount === 3) {
    points += 3;
  }

  // Race Bonus (Mutually Exclusive)
  // If FULL Race (P1-P5) is correct: +5
  // Else If Podium (P1-P3) is correct: +3
  if (raceCorrectCount === 5) {
    points += 5;
  } else if (podiumCorrectCount === 3) {
    points += 3;
  }

  // Sprint Bonuses
  if (type === 'SPRINT') {
    // Sprint Shootout Bonus (All 3 correct)
    if (shootoutCorrectCount === 3) {
      points += 3;
    }
    // Sprint Race Bonus (All 3 correct)
    if (sprintRaceCorrectCount === 3) {
      points += 3;
    }
  }

  return points;
};

export interface UserScore {
  username: string;
  points: number;
  timestamp: number;
}

/**
 * Calculates the Weekend Winner Bonuses based on aggregated points.
 * 
 * Rules:
 * 1st Place: +3 points
 * 2nd Place: +2 points
 * 3rd Place: +1 point
 * 
 * Tie-breaker: Earlier prediction submission wins.
 */
export const calculateWeekendWinners = (scores: UserScore[]): { username: string; bonus: number }[] => {
  // Sort: Points DESC, Timestamp ASC (Earlier is better)
  const sorted = [...scores].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return a.timestamp - b.timestamp;
  });

  const bonuses: { username: string; bonus: number }[] = [];
  
  // Assign bonuses to top 3
  if (sorted[0]) bonuses.push({ username: sorted[0].username, bonus: 3 });
  if (sorted[1]) bonuses.push({ username: sorted[1].username, bonus: 2 });
  if (sorted[2]) bonuses.push({ username: sorted[2].username, bonus: 1 });

  return bonuses;
};