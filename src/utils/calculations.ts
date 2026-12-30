import { ExerciseSet } from '../types/workout';

/**
 * Calculates estimated One-Rep Max (1RM) using Epley formula:
 * 1RM = weight * (1 + reps / 30)
 */
export function calculate1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

/**
 * Calculates total volume in kg for a group of completed sets (rounded cleanly to 1 decimal place)
 */
export function calculateVolume(sets: ExerciseSet[]): number {
  const total = sets
    .filter((s) => (s.isCompleted || (s.reps > 0 && s.weight > 0)) && s.reps > 0)
    .reduce((sum, s) => sum + (s.weight || 0) * (s.reps || 0), 0);
  return Math.round(total * 10) / 10;
}

/**
 * Formats seconds into mm:ss or hh:mm:ss
 */
export function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}h ${mins.toString().padStart(2, '0')}m`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Formats a Date or ISO date string into DD.MM.YY format (e.g., "19.10.26")
 */
export function formatShortDate(dateInput?: Date | string): string {
  try {
    const date = dateInput ? new Date(dateInput) : new Date();
    if (Number.isNaN(date.getTime())) return '';
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}.${month}.${year}`;
  } catch {
    return '';
  }
}

/**
 * Format ISO date string into DD.MM.YY, HH:mm format (e.g., "19.10.26, 14:30")
 */
export function formatWorkoutDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;
    const shortDate = formatShortDate(date);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${shortDate}, ${hours}:${minutes}`;
  } catch {
    return isoString;
  }
}

/**
 * Format relative date based on calendar days (e.g. "Today, 14:30", "Yesterday, 14:30", "3 days ago", or "19.10.26")
 */
export function formatRelativeDate(isoString: string): string {
  try {
    const now = new Date();
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const diffDays = Math.round((startOfToday - startOfDate) / (1000 * 60 * 60 * 24));

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    if (diffDays === 0) {
      return `Today, ${hours}:${minutes}`;
    }
    if (diffDays === 1) {
      return `Yesterday, ${hours}:${minutes}`;
    }
    if (diffDays > 1 && diffDays < 7) {
      return `${diffDays} days ago`;
    }
    return formatShortDate(date);
  } catch {
    return isoString;
  }
}
