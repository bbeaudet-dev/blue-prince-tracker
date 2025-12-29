import { Room, Grid, OuterRoom } from './types';
import initialData from './data.json';

const ROOMS_STORAGE_KEY = 'blue-prince-rooms';
const GRID_STORAGE_KEY = 'blue-prince-grid';
const OUTER_ROOM_STORAGE_KEY = 'blue-prince-outer-room';
const SHOW_SPOILERS_KEY = 'blue-prince-show-spoilers';

export interface AppData {
  rooms: Room[];
  grid: Grid | null;
  outerRoom: OuterRoom | null;
  showSpoilers: boolean;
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

  // Export all data to JSON
  exportData: (): AppData => {
    return {
      rooms: storage.getRooms(),
      grid: storage.getGrid(),
      outerRoom: storage.getOuterRoom(),
      showSpoilers: storage.getShowSpoilers(),
    };
  },

  // Import data from JSON
  importData: (data: AppData): void => {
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
  },

  // Load initial data from data.json if localStorage is empty
  loadInitialData: (): void => {
    const hasRooms = storage.getRooms().length > 0;
    if (!hasRooms && initialData.rooms.length > 0) {
      storage.importData(initialData);
    }
  },
};