import { PaintingGrid } from '../types';

/**
 * Finds the missing letter by comparing two words.
 * One word should be the result of removing one letter from the other word.
 * 
 * Returns the missing letter if found, or null if the words don't match the pattern.
 * 
 * Examples:
 * - "face" and "ace" -> "F" (removing F from face gives ace)
 * - "ace" and "face" -> "F" (adding F to ace gives face)
 */
export function findMissingLetter(word1: string, word2: string): string | null {
  const w1 = word1.toLowerCase().trim();
  const w2 = word2.toLowerCase().trim();

  if (!w1 || !w2) return null;

  if (w1.length === w2.length) {
    // Same length - check if they differ by one letter in the same position
    // This is a different pattern than "one letter removed"
    return null; // Same length means no letter was removed
  }

  // Different lengths - one should be one character longer
  const longer = w1.length > w2.length ? w1 : w2;
  const shorter = w1.length > w2.length ? w2 : w1;

  if (longer.length !== shorter.length + 1) {
    return null; // Not a valid pair
  }

  // Find the position where the extra letter is
  let i = 0;
  let j = 0;
  while (i < longer.length && j < shorter.length) {
    if (longer[i] === shorter[j]) {
      i++;
      j++;
    } else {
      // Found the extra letter
      return longer[i].toUpperCase();
    }
  }

  // If we've exhausted the shorter word, the last letter of the longer word is the extra one
  if (i < longer.length && j === shorter.length) {
    return longer[i].toUpperCase();
  }

  return null;
}

/**
 * Creates an empty painting grid (9x5, same size as the main grid)
 */
export function createEmptyPaintingGrid(): PaintingGrid {
  return Array(9).fill(null).map(() =>
    Array(5).fill(null).map(() => null)
  );
}

/**
 * Generates the message string from the painting grid.
 * Reads from Rank 9 (top) to Rank 1 (bottom).
 * Each row is a word, separated by spaces.
 * Antechamber (rank 9, middle) counts as a space.
 */
export function generateMessage(paintingGrid: PaintingGrid): string {
  const words: string[] = [];

  // Read from top (rank 9) to bottom (rank 1)
  for (let row = 0; row < 9; row++) {
    let currentWord = '';
    
    if (row === 0) {
      // Rank 9: process columns 0-1, skip 2 (Antechamber), process 3-4
      for (let col = 0; col < 5; col++) {
        if (col === 2) continue; // Skip Antechamber column
        const puzzle = paintingGrid[row]?.[col];
        if (puzzle?.letter) {
          currentWord += puzzle.letter;
        } else {
          currentWord += '_';
        }
      }
    } else {
      // Ranks 8-1: process all 5 columns
      for (let col = 0; col < 5; col++) {
        const puzzle = paintingGrid[row]?.[col];
        if (puzzle?.letter) {
          currentWord += puzzle.letter;
        } else {
          currentWord += '_';
        }
      }
    }

    words.push(currentWord);
  }

  return words.join(' ');
}

