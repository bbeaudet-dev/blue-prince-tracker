import { Room, Grid, OuterRoom, PaintingGrid, ChessPieceTracker } from './types';
import initialData from './data.json';

const ROOMS_STORAGE_KEY = 'blue-prince-rooms';
const GRID_STORAGE_KEY = 'blue-prince-grid';
const OUTER_ROOM_STORAGE_KEY = 'blue-prince-outer-room';
const SHOW_SPOILERS_KEY = 'blue-prince-show-spoilers';
const CHESS_TRACKER_STORAGE_KEY = 'blue-prince-chess-tracker';
const PAINTING_GRID_STORAGE_KEY = 'blue-prince-painting-grid';

export interface AppData {
  rooms: Room[];
  grid: Grid | null;
  outerRoom: OuterRoom | null;
  showSpoilers: boolean;
  chessTracker: ChessPieceTracker | null;
  paintingGrid: PaintingGrid | null;
}

export const storage = {
  getRooms: (): Room[] => {
    const stored = localStorage.getItem(ROOMS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  saveRooms: (rooms: Room[]): void => {
    localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(rooms));
  },

  getGrid: (): Grid | null => {
    const stored = localStorage.getItem(GRID_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  saveGrid: (grid: Grid): void => {
    localStorage.setItem(GRID_STORAGE_KEY, JSON.stringify(grid));
  },

  getOuterRoom: (): OuterRoom | null => {
    const stored = localStorage.getItem(OUTER_ROOM_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  saveOuterRoom: (outerRoom: OuterRoom): void => {
    localStorage.setItem(OUTER_ROOM_STORAGE_KEY, JSON.stringify(outerRoom));
  },

  getShowSpoilers: (): boolean => {
    const stored = localStorage.getItem(SHOW_SPOILERS_KEY);
    return stored ? JSON.parse(stored) : false;
  },

  setShowSpoilers: (show: boolean): void => {
    localStorage.setItem(SHOW_SPOILERS_KEY, JSON.stringify(show));
  },

  getChessTracker: (): ChessPieceTracker | null => {
    const stored = localStorage.getItem(CHESS_TRACKER_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  saveChessTracker: (tracker: ChessPieceTracker): void => {
    localStorage.setItem(CHESS_TRACKER_STORAGE_KEY, JSON.stringify(tracker));
  },

  getPaintingGrid: (): PaintingGrid | null => {
    const stored = localStorage.getItem(PAINTING_GRID_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  savePaintingGrid: (paintingGrid: PaintingGrid): void => {
    localStorage.setItem(PAINTING_GRID_STORAGE_KEY, JSON.stringify(paintingGrid));
  },

  // Export all data to JSON
  exportData: (): AppData => {
    return {
      rooms: storage.getRooms(),
      grid: storage.getGrid(),
      outerRoom: storage.getOuterRoom(),
      showSpoilers: storage.getShowSpoilers(),
      chessTracker: storage.getChessTracker(),
      paintingGrid: storage.getPaintingGrid(),
    };
  },

  // Import data from JSON
  importData: (data: Partial<AppData>): void => {
    if (data.rooms) storage.saveRooms(data.rooms);
    if (data.grid !== undefined) {
      if (data.grid === null) {
        localStorage.removeItem(GRID_STORAGE_KEY);
      } else {
        storage.saveGrid(data.grid);
      }
    }
    if (data.outerRoom !== undefined) {
      if (data.outerRoom === null) {
        localStorage.removeItem(OUTER_ROOM_STORAGE_KEY);
      } else {
        storage.saveOuterRoom(data.outerRoom);
      }
    }
    if (data.showSpoilers !== undefined) {
      storage.setShowSpoilers(data.showSpoilers);
    }
    if (data.paintingGrid !== undefined) {
      if (data.paintingGrid === null) {
        localStorage.removeItem(PAINTING_GRID_STORAGE_KEY);
      } else {
        storage.savePaintingGrid(data.paintingGrid);
      }
    }
    if (data.chessTracker !== undefined) {
      if (data.chessTracker === null) {
        localStorage.removeItem(CHESS_TRACKER_STORAGE_KEY);
      } else {
        storage.saveChessTracker(data.chessTracker);
      }
    }
  },

  // Load initial data from data.json if localStorage is empty
  loadInitialData: (): void => {
    const hasRooms = storage.getRooms().length > 0;
    if (!hasRooms && initialData.rooms && initialData.rooms.length > 0) {
      storage.importData(initialData as Partial<AppData>);
    }
  },
};