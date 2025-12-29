// List of rooms the user has unlocked (all rooms EXCEPT the ones listed below)
// Rooms NOT in this list should be blurred

export const UNLOCKED_ROOMS = [
  // Rooms 001-012 (all except Room 8)
  'The Foundation',
  'Entrance Hall',
  'Spare Room',
  'Rotunda',
  'Parlor',
  'Billiard Room',
  'Gallery',
  // 'Room 8', // NOT UNLOCKED
  'Closet',
  'Walk-in Closet',
  'Attic',
  'Storeroom',
  
  // Rooms 013-024 (all unlocked)
  'Nook',
  'Garage',
  'Music Room',
  'Locker Room',
  'Den',
  'Wine Cellar',
  'Trophy Room',
  'Ballroom',
  'Pantry',
  'Rumpus Room',
  'Vault',
  'Office',
  
  // Rooms 025-036 (all unlocked)
  'Drawing Room',
  'Study',
  'Library',
  'Chamber of Mirrors',
  'The Pool',
  'Drafting Studio',
  'Utility Closet',
  'Boiler Room',
  'Pump Room',
  'Security',
  'Workshop',
  'Laboratory',
  
  // Rooms 037-046 (all unlocked)
  'Sauna',
  'Coat Check',
  'Mail Room',
  'Freezer',
  'Dining Room',
  'Observatory',
  'Conference Room',
  'Aquarium',
  'Antechamber',
  'Room 46',
  
  // Bedrooms (all except last 2)
  'Bedroom',
  'Boudoir',
  'Guest Bedroom',
  'Nursery',
  'Servant\'s Quarters',
  'Bunk Room',
  // 'Her Ladyship\'s Chamber', // NOT UNLOCKED
  // 'Master Bedroom', // NOT UNLOCKED
  
  // Hallways (all unlocked)
  'Hallway',
  'West Wing Hall',
  'East Wing Hall',
  'Corridor',
  'Passageway',
  'Secret Passage',
  'Foyer',
  'Great Hall',
  
  // Green Rooms (all except 1st and 8th)
  // 'Terrace', // NOT UNLOCKED (1st)
  'Patio',
  'Courtyard',
  'Cloister',
  'Veranda',
  'Greenhouse',
  'Morning Room',
  // 'Secret Garden', // NOT UNLOCKED (8th)
  
  // Shops (all except 7th)
  'Commissary',
  'Kitchen',
  'Locksmith',
  'Showroom',
  'Laundry Room',
  'Bookshop',
  // 'The Armory', // NOT UNLOCKED (7th)
  'Gift Shop',
  
  // Red Rooms (all unlocked)
  'Lavatory',
  'Chapel',
  'Maid\'s Chamber',
  'Archives',
  'Gymnasium',
  'Darkroom',
  'Weight Room',
  'Furnace',
  
  // Studio Additions (only Solarium, Casino, Classroom)
  // 'Dovecote', // NOT UNLOCKED
  // 'The Kennel', // NOT UNLOCKED
  // 'Clock Tower', // NOT UNLOCKED
  'Classroom',
  'Solarium',
  // 'Dormitory', // NOT UNLOCKED
  // 'Vestibule', // NOT UNLOCKED
  'Casino',
  
  // Found Floorplans (only Mechanarium and Tunnel)
  // 'Planetarium', // NOT UNLOCKED
  'Mechanarium',
  // 'Treasure Trove', // NOT UNLOCKED
  // 'Throne Room', // NOT UNLOCKED
  'Tunnel',
  // 'Conservatory', // NOT UNLOCKED
  // 'Lost & Found', // NOT UNLOCKED
  // 'Closed Exhibit', // NOT UNLOCKED
  
  // Outer Rooms (all 8 unlocked)
  'Toolshed',
  'Shelter',
  'Schoolhouse',
  'Shrine',
  'Root Cellar',
  'Hovel',
  'Trading Post',
  'Tomb',
];

export function isRoomUnlocked(roomName: string): boolean {
  return UNLOCKED_ROOMS.some(unlocked => 
    unlocked.toLowerCase() === roomName.toLowerCase()
  );
}
