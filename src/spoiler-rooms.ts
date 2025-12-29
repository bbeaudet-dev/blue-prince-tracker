// Rooms that are spoilers and should be hidden by default
export const SPOILER_ROOMS = [
  // Studio Additions
  'Dovecote',
  'The Kennel',
  'Clock Tower',
  'Classroom',
  'Solarium',
  'Dormitory',
  'Vestibule',
  'Casino',
  
  // Found Floorplans
  'Planetarium',
  'Mechanarium',
  'Treasure Trove',
  'Throne Room',
  'Tunnel',
  'Conservatory',
  'Lost & Found',
  'Closed Exhibit',
  
  // Outer Rooms
  'Toolshed',
  'Shelter',
  'Schoolhouse',
  'Shrine',
  'Root Cellar',
  'Hovel',
  'Trading Post',
  'Tomb',
];

export function isSpoilerRoom(roomName: string): boolean {
  return SPOILER_ROOMS.some(spoiler => 
    spoiler.toLowerCase() === roomName.toLowerCase()
  );
}
