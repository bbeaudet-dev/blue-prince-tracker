import { useState, useEffect, useRef } from 'react';
import { Grid as GridType, GridCell, Room, OuterRoom, ChessPiece, ChessColor } from '../types';
import { storage } from '../storage';
import { ALL_ROOMS } from '../rooms';
import { isSpoilerRoom } from '../spoiler-rooms';
import { isRoomUnlocked } from '../unlocked-rooms';
import RoomManager from './RoomManager';

const CHESS_PIECES: ChessPiece[] = [null, 'King', 'Queen', 'Rook', 'Bishop', 'Knight', 'Pawn'];
const COLORS: ChessColor[] = [null, 'White', 'Black', 'Gold'];

const GRID_WIDTH = 5;
const GRID_HEIGHT = 9;
const MIDDLE_COL = Math.floor(GRID_WIDTH / 2); // Column 2 (0-indexed)

function createEmptyGrid(): GridType {
  const grid = Array(GRID_HEIGHT).fill(null).map(() =>
    Array(GRID_WIDTH).fill(null).map(() => ({
      roomName: '',
      chessPiece: null,
      color: null,
    }))
  );
  
  // Pre-fill Rank 1 (bottom row, index 8) middle with Entrance Hall
  grid[GRID_HEIGHT - 1][MIDDLE_COL] = {
    roomName: 'Entrance Hall',
    chessPiece: null,
    color: null,
  };
  
  // Pre-fill Rank 9 (top row, index 0) middle with Antechamber
  grid[0][MIDDLE_COL] = {
    roomName: 'Antechamber',
    chessPiece: null,
    color: null,
  };
  
  return grid;
}

export default function Grid() {
  const [grid, setGrid] = useState<GridType>(createEmptyGrid());
  const [outerRoom, setOuterRoom] = useState<OuterRoom>({ roomName: '', chessPiece: null, color: null });
  const [rooms, setRooms] = useState<Room[]>([]);
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const [editingOuterRoom, setEditingOuterRoom] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<string[]>([]);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  
  // Add Room form state
  const [addRoomName, setAddRoomName] = useState('');
  const [addChessPiece, setAddChessPiece] = useState<ChessPiece>(null);
  const [addColor, setAddColor] = useState<ChessColor>(null);
  const [addAutocompleteSuggestions, setAddAutocompleteSuggestions] = useState<string[]>([]);
  const [addSelectedSuggestionIndex, setAddSelectedSuggestionIndex] = useState(-1);
  const [showAddAutocomplete, setShowAddAutocomplete] = useState(false);
  const [roomValidationError, setRoomValidationError] = useState<string>('');
  const [showSpoilers, setShowSpoilers] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const addRoomInputRef = useRef<HTMLInputElement>(null);
  const addAutocompleteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Import initial data on first load
    storage.loadInitialData();
    setRooms(storage.getRooms());
    setShowSpoilers(storage.getShowSpoilers());
    
    const savedGrid = storage.getGrid();
    if (savedGrid) {
      setGrid(savedGrid);
    } else {
      // Initialize with default values if no saved grid
      const defaultGrid = createEmptyGrid();
      setGrid(defaultGrid);
      storage.saveGrid(defaultGrid);
    }
    
    const savedOuterRoom = storage.getOuterRoom();
    if (savedOuterRoom) {
      setOuterRoom(savedOuterRoom);
    }
  }, []);
  
  // Refresh rooms list when it changes
  useEffect(() => {
    setRooms(storage.getRooms());
  }, []);

  useEffect(() => {
    if (editingCell && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
    if (editingOuterRoom && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingCell, editingOuterRoom]);

  // Helper function to check if a room should be blurred
  const shouldBlurRoom = (roomName: string): boolean => {
    if (showSpoilers) return false; // Never blur if spoilers are shown
    
    // Check if room is in the rooms list (user has added info for it)
    const roomInList = rooms.find(r => r.name.toLowerCase() === roomName.toLowerCase());
    if (roomInList) return false; // Don't blur if user has added it
    
    // Check if room is unlocked in the game
    if (isRoomUnlocked(roomName)) return false; // Don't blur if unlocked
    
    // Blur rooms that are not unlocked
    return true;
  };

  const getMatchingRooms = (query: string): string[] => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return ALL_ROOMS.filter(room => 
      room.toLowerCase().includes(lowerQuery)
    ).slice(0, 8); // Limit to 8 suggestions
  };

  const handleCellClick = (row: number, col: number) => {
    const isFixed = (row === 0 && col === MIDDLE_COL) || (row === GRID_HEIGHT - 1 && col === MIDDLE_COL);
    
    if (isFixed) {
      // For fixed cells, update chess piece info from room list if available
      const fixedName = row === 0 ? 'Antechamber' : 'Entrance Hall';
      const rooms = storage.getRooms();
      const room = rooms.find(r => r.name.toLowerCase() === fixedName.toLowerCase());
      
      if (room) {
        const newGrid = grid.map((gridRow, r) =>
          gridRow.map((cell, c) => {
            if (r === row && c === col) {
              return {
                roomName: fixedName,
                chessPiece: room.chessPiece,
                color: room.color,
              };
            }
            return cell;
          })
        );
        setGrid(newGrid);
        storage.saveGrid(newGrid);
      }
      // Don't enter edit mode for fixed cells
      return;
    }
    
    setEditingCell({ row, col });
    setInputValue(grid[row][col].roomName);
    setAutocompleteSuggestions(getMatchingRooms(grid[row][col].roomName));
    setSelectedSuggestionIndex(-1);
  };

  const handleOuterRoomClick = () => {
    setEditingOuterRoom(true);
    setInputValue(outerRoom.roomName);
    setAutocompleteSuggestions(getMatchingRooms(outerRoom.roomName));
    setSelectedSuggestionIndex(-1);
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setAutocompleteSuggestions(getMatchingRooms(value));
    setSelectedSuggestionIndex(-1);
  };

  const selectRoom = (roomName: string, isOuterRoom: boolean = false) => {
    const rooms = storage.getRooms();
    const room = rooms.find(r => r.name.toLowerCase() === roomName.toLowerCase());
    
    const cellData = {
      roomName: roomName,
      chessPiece: room?.chessPiece || null,
      color: room?.color || null,
    };

    if (isOuterRoom) {
      setOuterRoom(cellData);
      storage.saveOuterRoom(cellData);
      setEditingOuterRoom(false);
    } else if (editingCell) {
      const { row, col } = editingCell;
      const newGrid = grid.map((gridRow, r) =>
        gridRow.map((cell, c) => {
          if (r === row && c === col) {
            return cellData;
          }
          return cell;
        })
      );
      setGrid(newGrid);
      storage.saveGrid(newGrid);
      setEditingCell(null);
    }
    
    setInputValue('');
    setAutocompleteSuggestions([]);
    setSelectedSuggestionIndex(-1);
  };

  const handleInputBlur = () => {
    // Delay to allow click on suggestion
    setTimeout(() => {
      if (inputValue.trim()) {
        selectRoom(inputValue.trim(), editingOuterRoom);
      } else {
        setEditingCell(null);
        setEditingOuterRoom(false);
        setInputValue('');
        setAutocompleteSuggestions([]);
      }
    }, 200);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedSuggestionIndex >= 0 && autocompleteSuggestions.length > 0) {
        selectRoom(autocompleteSuggestions[selectedSuggestionIndex], editingOuterRoom);
      } else if (inputValue.trim()) {
        selectRoom(inputValue.trim(), editingOuterRoom);
      }
    } else if (e.key === 'Escape') {
      setEditingCell(null);
      setEditingOuterRoom(false);
      setInputValue('');
      setAutocompleteSuggestions([]);
      setSelectedSuggestionIndex(-1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (autocompleteSuggestions.length > 0) {
        setSelectedSuggestionIndex(prev => 
          prev < autocompleteSuggestions.length - 1 ? prev + 1 : prev
        );
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : -1);
    }
  };

  const handleClearGrid = () => {
    if (confirm('Are you sure you want to clear the entire grid? (Entrance Hall and Antechamber will be restored)')) {
      const emptyGrid = createEmptyGrid();
      setGrid(emptyGrid);
      storage.saveGrid(emptyGrid);
    }
  };

  const getCellDisplay = (cell: GridCell) => {
    if (!cell.roomName) return '';
    const parts = [cell.roomName];
    if (cell.chessPiece) {
      parts.push(`(${cell.chessPiece}${cell.color ? ` ${cell.color}` : ''})`);
    }
    return parts.join(' ');
  };

  const getCellColor = (cell: GridCell) => {
    if (!cell.roomName) return 'bg-white';
    if (cell.chessPiece) {
      if (cell.color === 'White') return 'bg-blue-100';
      if (cell.color === 'Black') return 'bg-gray-800 text-white';
      if (cell.color === 'Gold') return 'bg-yellow-200';
    }
    return 'bg-yellow-50';
  };

  const getRankLabel = (rowIndex: number) => {
    // Rank 9 is top (row 0), Rank 1 is bottom (row 8)
    return GRID_HEIGHT - rowIndex;
  };

  const handleAddRoom = () => {
    const roomName = addRoomName.trim();
    
    // Validate room name
    if (!roomName) {
      setRoomValidationError('Please enter a room name');
      return;
    }
    
    // Check if it's a valid room
    const isValidRoom = ALL_ROOMS.some(r => r.toLowerCase() === roomName.toLowerCase());
    if (!isValidRoom) {
      setRoomValidationError('Not a valid room name');
      return;
    }
    
    // Check if room already exists
    const existingRoom = rooms.find(r => r.name.toLowerCase() === roomName.toLowerCase());
    if (existingRoom) {
      setRoomValidationError('This room has already been added');
      return;
    }
    
    // Add the room
    const room: Room = {
      id: Date.now().toString(),
      name: roomName,
      chessPiece: addChessPiece,
      color: addChessPiece ? addColor : null,
    };

    const updatedRooms = [...rooms, room];
    setRooms(updatedRooms);
    storage.saveRooms(updatedRooms);
    
    // Reset form
    setAddRoomName('');
    setAddChessPiece(null);
    setAddColor(null);
    setRoomValidationError('');
    setShowAddAutocomplete(false);
    setAddAutocompleteSuggestions([]);
    
    // Refresh autocomplete to update blur status
    if (addRoomName.trim()) {
      const suggestions = getMatchingRooms(addRoomName);
      setAddAutocompleteSuggestions(suggestions);
    }
  };

  const toggleSpoilers = () => {
    const newValue = !showSpoilers;
    setShowSpoilers(newValue);
    storage.setShowSpoilers(newValue);
  };

  const handleExportData = () => {
    const data = storage.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blue-prince-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        storage.importData(data);
        // Reload all state
        setRooms(storage.getRooms());
        setGrid(storage.getGrid() || createEmptyGrid());
        setOuterRoom(storage.getOuterRoom() || { roomName: '', chessPiece: null, color: null });
        setShowSpoilers(storage.getShowSpoilers());
        alert('Data imported successfully!');
      } catch (error) {
        alert('Error importing data: Invalid JSON file');
        console.error(error);
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">House Grid (5×9)</h2>
        <div className="flex gap-2">
          <button
            onClick={toggleSpoilers}
            className={`px-4 py-2 rounded-md transition-colors ${
              showSpoilers
                ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {showSpoilers ? 'Hide Spoilers' : 'Show Spoilers'}
          </button>
          <button
            onClick={handleClearGrid}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
          >
            Clear Grid
          </button>
          <button
            onClick={handleExportData}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
          >
            Export Data
          </button>
          <label className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 cursor-pointer">
            Import Data
            <input
              type="file"
              accept=".json"
              onChange={handleImportData}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Grid */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-4 overflow-x-auto mb-6">
            <div className="inline-block min-w-full">
              {grid.map((row, rowIndex) => (
                <div
                  key={`row-${rowIndex}`}
                  className="grid gap-1 mb-1"
                  style={{ gridTemplateColumns: '60px repeat(5, minmax(100px, 1fr))' }}
                >
              {/* Rank label */}
              <div className="border-2 border-transparent rounded p-1 min-h-[60px] flex items-center justify-center font-semibold text-gray-600 text-sm">
                Rank {getRankLabel(rowIndex)}
              </div>
              
              {/* Grid cells for this row */}
              {row.map((cell, colIndex) => {
                const isEditing = editingCell?.row === rowIndex && editingCell?.col === colIndex;
                const isFixed = (rowIndex === 0 && colIndex === MIDDLE_COL) || 
                               (rowIndex === GRID_HEIGHT - 1 && colIndex === MIDDLE_COL);
                
                return (
                  <div key={`${rowIndex}-${colIndex}`} className="relative">
                    <div
                      className={`
                        border-2 border-gray-300 rounded p-1 min-h-[60px] cursor-pointer
                        hover:border-blue-500 transition-colors
                        ${getCellColor(cell)}
                        ${isEditing ? 'border-blue-600 ring-2 ring-blue-300' : ''}
                        ${isFixed ? 'ring-1 ring-green-400' : ''}
                      `}
                      onClick={() => handleCellClick(rowIndex, colIndex)}
                    >
                      {isEditing ? (
                        <div className="relative">
                          <input
                            ref={inputRef}
                            type="text"
                            value={inputValue}
                            onChange={(e) => handleInputChange(e.target.value)}
                            onBlur={handleInputBlur}
                            onKeyDown={handleInputKeyDown}
                            className="w-full bg-transparent border-none outline-none text-sm"
                            placeholder="Type room name..."
                          />
                          {autocompleteSuggestions.length > 0 && (
                            <div
                              ref={suggestionsRef}
                              className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto"
                            >
                              {autocompleteSuggestions.map((suggestion, idx) => {
                                const isSpoiler = isSpoilerRoom(suggestion);
                                return (
                                  <div
                                    key={suggestion}
                                    className={`
                                      px-3 py-2 cursor-pointer hover:bg-blue-50 relative
                                      ${idx === selectedSuggestionIndex ? 'bg-blue-100' : ''}
                                      ${isSpoiler && !showSpoilers ? 'blur-sm' : ''}
                                    `}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      selectRoom(suggestion, false);
                                    }}
                                  >
                                    {suggestion}
                                    {isSpoiler && !showSpoilers && (
                                      <span className="absolute top-1 right-1 text-xs bg-yellow-400 text-yellow-900 px-1 rounded">
                                        SPOILER
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-xs break-words leading-tight">
                          {getCellDisplay(cell) || (
                            <span className="text-gray-400 italic text-[10px]">Click to add</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
                </div>
              ))}
            </div>
          </div>

          {/* Outer Room */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-lg font-semibold mb-3">Outer Room</h3>
            <div className="relative">
              <div
                className={`
                  border-2 border-gray-300 rounded p-4 min-h-[80px] cursor-pointer
                  hover:border-blue-500 transition-colors
                  ${getCellColor(outerRoom)}
                  ${editingOuterRoom ? 'border-blue-600 ring-2 ring-blue-300' : ''}
                `}
                onClick={handleOuterRoomClick}
              >
            {editingOuterRoom ? (
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onBlur={handleInputBlur}
                  onKeyDown={handleInputKeyDown}
                  className="w-full bg-transparent border-none outline-none text-sm"
                  placeholder="Type outer room name..."
                />
                {autocompleteSuggestions.length > 0 && (
                  <div
                    ref={suggestionsRef}
                    className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto"
                  >
                    {autocompleteSuggestions.map((suggestion, idx) => {
                      const shouldBlur = shouldBlurRoom(suggestion);
                      return (
                        <div
                          key={suggestion}
                          className={`
                            px-3 py-2 cursor-pointer hover:bg-blue-50 relative
                            ${idx === selectedSuggestionIndex ? 'bg-blue-100' : ''}
                            ${shouldBlur ? 'blur-sm' : ''}
                          `}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectRoom(suggestion, true);
                          }}
                        >
                          {suggestion}
                          {shouldBlur && (
                            <span className="absolute top-1 right-1 text-xs bg-yellow-400 text-yellow-900 px-1 rounded">
                              SPOILER
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-sm">
                {getCellDisplay(outerRoom) || (
                  <span className="text-gray-400 italic">Click to add outer room</span>
                )}
              </div>
            )}
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-500">This room changes each game after unlocking the West Gate Path</p>
          </div>
        </div>

        {/* Right column - Add Room, Rooms Missing Info, and Room Management */}
        <div className="lg:col-span-1 space-y-6">
          {/* Add Room Section */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-base font-semibold mb-3">Add Room</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <input
              ref={addRoomInputRef}
              type="text"
              placeholder="Room name"
              value={addRoomName}
              onChange={(e) => {
                const value = e.target.value;
                setAddRoomName(value);
                setRoomValidationError('');
                const suggestions = getMatchingRooms(value);
                setAddAutocompleteSuggestions(suggestions);
                setShowAddAutocomplete(suggestions.length > 0 && value.trim().length > 0);
                setAddSelectedSuggestionIndex(-1);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (addSelectedSuggestionIndex >= 0 && addAutocompleteSuggestions.length > 0) {
                    e.preventDefault();
                    const selected = addAutocompleteSuggestions[addSelectedSuggestionIndex];
                    setAddRoomName(selected);
                    setShowAddAutocomplete(false);
                    const existingRoom = rooms.find(r => r.name.toLowerCase() === selected.toLowerCase());
                    if (existingRoom) {
                      setRoomValidationError(`Room already added: ${existingRoom.chessPiece ? `${existingRoom.chessPiece} ${existingRoom.color || ''}`.trim() : 'No piece'}`);
                    }
                  } else if (addRoomName.trim()) {
                    e.preventDefault();
                    handleAddRoom();
                  }
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  if (addAutocompleteSuggestions.length > 0) {
                    setAddSelectedSuggestionIndex(prev => 
                      prev < addAutocompleteSuggestions.length - 1 ? prev + 1 : prev
                    );
                  }
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setAddSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : -1);
                } else if (e.key === 'Escape') {
                  setShowAddAutocomplete(false);
                }
              }}
              onFocus={() => {
                const suggestions = getMatchingRooms(addRoomName);
                setShowAddAutocomplete(suggestions.length > 0 && addRoomName.trim().length > 0);
              }}
              onBlur={() => {
                setTimeout(() => setShowAddAutocomplete(false), 200);
              }}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white ${
                roomValidationError ? 'border-red-500' : 'border-gray-300'
              }`}
              />
            {showAddAutocomplete && addAutocompleteSuggestions.length > 0 && (
              <div
                ref={addAutocompleteRef}
                className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto"
              >
                {addAutocompleteSuggestions.map((suggestion, idx) => {
                  const existingRoom = rooms.find(r => r.name.toLowerCase() === suggestion.toLowerCase());
                  const shouldBlur = shouldBlurRoom(suggestion);
                  return (
                    <div
                      key={suggestion}
                      className={`
                        px-3 py-2 cursor-pointer hover:bg-blue-50 relative text-gray-900
                        ${idx === addSelectedSuggestionIndex ? 'bg-blue-100' : ''}
                        ${existingRoom ? 'bg-yellow-50' : ''}
                        ${shouldBlur ? 'blur-sm' : ''}
                      `}
                      onClick={() => {
                        setAddRoomName(suggestion);
                        setShowAddAutocomplete(false);
                        if (existingRoom) {
                          setRoomValidationError(`Room already added: ${existingRoom.chessPiece ? `${existingRoom.chessPiece} ${existingRoom.color || ''}`.trim() : 'No piece'}`);
                        } else {
                          setRoomValidationError('');
                        }
                      }}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-gray-900">{suggestion}</span>
                        <div className="flex items-center gap-2">
                          {shouldBlur && (
                            <span className="text-xs bg-yellow-400 text-yellow-900 px-1 rounded">
                              SPOILER
                            </span>
                          )}
                          {existingRoom && (
                            <span className="text-xs text-yellow-700">
                              {existingRoom.chessPiece 
                                ? `${existingRoom.chessPiece} ${existingRoom.color || ''}`.trim()
                                : 'Added (no piece)'
                              }
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {roomValidationError && (
              <p className="mt-1 text-xs text-red-600">{roomValidationError}</p>
            )}
              </div>
            <select
              value={addChessPiece || ''}
              onChange={(e) => setAddChessPiece(e.target.value as ChessPiece)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 text-sm"
            >
              {CHESS_PIECES.map(piece => (
                <option key={piece || 'none'} value={piece || ''}>
                  {piece || 'No Piece'}
                </option>
              ))}
            </select>
            <select
              value={addColor || ''}
              onChange={(e) => setAddColor(e.target.value as ChessColor)}
              disabled={!addChessPiece}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900 text-sm"
            >
              {COLORS.map(color => (
                <option key={color || 'none'} value={color || ''}>
                  {color || 'No Color'}
                </option>
              ))}
            </select>
            <button
              onClick={handleAddRoom}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Add
            </button>
            </div>
          </div>

          {/* Rooms Missing Info List */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-base font-semibold mb-3">Rooms Missing Info</h3>
            <div>
              {(() => {
                const addedRoomNames = new Set(rooms.map(r => r.name.toLowerCase()));
                const unaddedRooms = ALL_ROOMS.filter(room => {
                  // Filter out added rooms
                  if (addedRoomNames.has(room.toLowerCase())) return false;
                  return true;
                });
                
                if (unaddedRooms.length === 0) {
                  return <p className="text-gray-500 text-xs">All rooms have been added!</p>;
                }
                
                return (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
                    {unaddedRooms.map(room => {
                      const shouldBlur = shouldBlurRoom(room);
                      return (
                        <div
                          key={room}
                      className={`
                        px-3 py-2 bg-gray-50 rounded text-xs hover:bg-gray-100 cursor-pointer relative text-gray-900
                        ${shouldBlur ? 'blur-sm' : ''}
                      `}
                          onClick={() => {
                            setAddRoomName(room);
                            setShowAddAutocomplete(false);
                          }}
                        >
                          {room}
                          {shouldBlur && (
                            <span className="absolute top-1 right-1 text-xs bg-yellow-400 text-yellow-900 px-1 rounded">
                              SPOILER
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Room Management Section */}
          <RoomManager />
        </div>
      </div>
    </div>
  );
}