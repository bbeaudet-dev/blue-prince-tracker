import { useState, useEffect } from 'react';
import { Room, ChessPiece, ChessColor } from '../types';
import { storage } from '../storage';

const CHESS_PIECES: ChessPiece[] = [null, 'King', 'Queen', 'Rook', 'Bishop', 'Knight', 'Pawn'];
const COLORS: ChessColor[] = [null, 'White', 'Black', 'Gold'];

export default function RoomManager() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  
  // Edit form state
  const [editRoomName, setEditRoomName] = useState('');
  const [editChessPiece, setEditChessPiece] = useState<ChessPiece>(null);
  const [editColor, setEditColor] = useState<ChessColor>(null);
  const [editNotes, setEditNotes] = useState('');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showSpoilers, setShowSpoilers] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'piece' | 'color' | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    setRooms(storage.getRooms());
    setShowSpoilers(storage.getShowSpoilers());
  }, []);

  const handleEditRoom = (room: Room) => {
    setEditingRoom(room);
    setEditRoomName(room.name);
    setEditChessPiece(room.chessPiece);
    setEditColor(room.color);
    setEditNotes(room.notes || '');
  };

  const handleSaveEdit = () => {
    if (!editingRoom || !editRoomName.trim()) return;

    const updatedRooms = rooms.map(r =>
      r.id === editingRoom.id
        ? {
            ...r,
            name: editRoomName.trim(),
            chessPiece: editChessPiece,
            color: editChessPiece ? editColor : null,
            notes: editNotes.trim() || undefined,
          }
        : r
    );

    setRooms(updatedRooms);
    storage.saveRooms(updatedRooms);
    setEditingRoom(null);
    setEditRoomName('');
    setEditChessPiece(null);
    setEditColor(null);
    setEditNotes('');
  };

  const handleDeleteRoom = (id: string) => {
    if (confirm('Are you sure you want to delete this room?')) {
      const updatedRooms = rooms.filter(r => r.id !== id);
      setRooms(updatedRooms);
      storage.saveRooms(updatedRooms);
    }
  };

  const filteredRooms = rooms.filter(room =>
    room.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSort = (column: 'name' | 'piece' | 'color') => {
    if (sortBy === column) {
      // Toggle direction if clicking the same column
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new column and default to ascending
      setSortBy(column);
      setSortDirection('asc');
    }
  };

  const sortedRooms = [...filteredRooms].sort((a, b) => {
    if (!sortBy) return 0;

    let aValue: string | null;
    let bValue: string | null;

    switch (sortBy) {
      case 'name':
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
        break;
      case 'piece':
        aValue = a.chessPiece || '';
        bValue = b.chessPiece || '';
        break;
      case 'color':
        aValue = a.color || '';
        bValue = b.color || '';
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const toggleSpoilers = () => {
    const newValue = !showSpoilers;
    setShowSpoilers(newValue);
    storage.setShowSpoilers(newValue);
  };

  const getSortIcon = (column: 'name' | 'piece' | 'color') => {
    if (sortBy !== column) {
      return <span className="text-gray-400">↕</span>;
    }
    return sortDirection === 'asc' ? <span>↑</span> : <span>↓</span>;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-base font-bold">Room Management</h2>
        <button
          onClick={toggleSpoilers}
          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
            showSpoilers
              ? 'bg-yellow-600 text-white hover:bg-yellow-700'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {showSpoilers ? 'Hide Spoilers' : 'Show Spoilers'}
      </button>
      </div>

      {/* Edit Room Modal/Form */}
      {editingRoom && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <h3 className="text-base font-semibold mb-3">Edit Room</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <input
              type="text"
              placeholder="Room name"
              value={editRoomName}
              onChange={(e) => setEditRoomName(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 text-sm"
            />
            <select
              value={editChessPiece || ''}
              onChange={(e) => setEditChessPiece(e.target.value as ChessPiece)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 text-sm"
            >
              {CHESS_PIECES.map(piece => (
                <option key={piece || 'none'} value={piece || ''}>
                  {piece || 'No Piece'}
                </option>
              ))}
            </select>
            <select
              value={editColor || ''}
              onChange={(e) => setEditColor(e.target.value as ChessColor)}
              disabled={!editChessPiece}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900 text-sm"
            >
              {COLORS.map(color => (
                <option key={color || 'none'} value={color || ''}>
                  {color || 'No Color'}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                onClick={handleSaveEdit}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setEditingRoom(null);
                  setEditRoomName('');
                  setEditChessPiece(null);
                  setEditColor(null);
                  setEditNotes('');
                }}
                className="flex-1 bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              placeholder="Add notes about this room..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px] text-gray-900 text-sm"
            />
          </div>
        </div>
      )}

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search rooms..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 text-sm"
        />
      </div>

      {/* Room List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th 
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-2">
                    Room Name
                    {getSortIcon('name')}
                  </div>
                </th>
                <th 
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                  onClick={() => handleSort('piece')}
                >
                  <div className="flex items-center gap-2">
                    Chess Piece
                    {getSortIcon('piece')}
                  </div>
                </th>
                <th 
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                  onClick={() => handleSort('color')}
                >
                  <div className="flex items-center gap-2">
                    Color
                    {getSortIcon('color')}
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Notes
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedRooms.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    {searchTerm ? 'No rooms found' : 'No rooms added yet'}
                  </td>
                </tr>
              ) : (
                sortedRooms.map(room => {
                  // Rooms in the list should never be blurred (user has unlocked them)
                  return (
                    <tr key={room.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-xs font-medium text-gray-900">
                        {room.name}
                      </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                      {room.chessPiece || '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                      {room.color || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 max-w-xs">
                      {room.notes ? (
                        <span className="text-xs italic">{room.notes}</span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs font-medium">
                      <button
                        onClick={() => handleEditRoom(room)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteRoom(room.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}