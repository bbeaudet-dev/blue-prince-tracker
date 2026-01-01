import { useState, useEffect, useRef } from 'react';
import { Grid as GridType, GridCell, Room, ChessPiece, ChessColor, PaintingGrid, PaintingPuzzle, ChessPieceTracker } from '../types';
import { storage } from '../storage';
import { ALL_ROOMS } from '../rooms';
import { isSpoilerRoom } from '../spoiler-rooms';
import { isRoomUnlocked } from '../unlocked-rooms';
import RoomManager from './RoomManager';
import { findMissingLetter, createEmptyPaintingGrid, generateMessage } from '../utils/letterPuzzle';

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

function createEmptyChessTracker(): ChessPieceTracker {
  return {
    foundPieces: {
      King: null,
      Queen: null,
      Rook: null,
      Bishop: null,
      Knight: null,
      Pawn: null,
    },
  };
}

export default function Grid() {
  const [grid, setGrid] = useState<GridType>(createEmptyGrid());
  const [rooms, setRooms] = useState<Room[]>([]);
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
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
  const [chessTracker, setChessTracker] = useState<ChessPieceTracker>(createEmptyChessTracker());
  
  // Painting puzzle state
  const [paintingGrid, setPaintingGrid] = useState<PaintingGrid>(createEmptyPaintingGrid());
  const [editingPainting, setEditingPainting] = useState<{ row: number; col: number } | null>(null);
  const [paintingWord1, setPaintingWord1] = useState('');
  const [paintingWord2, setPaintingWord2] = useState('');
  const [paintingLetter, setPaintingLetter] = useState('');
    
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
    

    const savedPaintingGrid = storage.getPaintingGrid();
    if (savedPaintingGrid) {
      setPaintingGrid(savedPaintingGrid);
    } else {
      const defaultPaintingGrid = createEmptyPaintingGrid();
      setPaintingGrid(defaultPaintingGrid);
      storage.savePaintingGrid(defaultPaintingGrid);
    }

    const savedChessTracker = storage.getChessTracker();
    if (savedChessTracker) {
      setChessTracker(savedChessTracker);
    } else {
      const defaultTracker = createEmptyChessTracker();
      setChessTracker(defaultTracker);
      storage.saveChessTracker(defaultTracker);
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
  }, [editingCell]);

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

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setAutocompleteSuggestions(getMatchingRooms(value));
    setSelectedSuggestionIndex(-1);
  };

  const selectRoom = (roomName: string) => {
    const rooms = storage.getRooms();
    const room = rooms.find(r => r.name.toLowerCase() === roomName.toLowerCase());
    
    const cellData = {
      roomName: roomName,
      chessPiece: room?.chessPiece || null,
      color: room?.color || null,
    };

    if (editingCell) {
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
        selectRoom(inputValue.trim());
      } else {
        setEditingCell(null);
        setInputValue('');
        setAutocompleteSuggestions([]);
      }
    }, 200);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedSuggestionIndex >= 0 && autocompleteSuggestions.length > 0) {
        selectRoom(autocompleteSuggestions[selectedSuggestionIndex]);
      } else if (inputValue.trim()) {
        selectRoom(inputValue.trim());
      }
    } else if (e.key === 'Escape') {
      setEditingCell(null);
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

  const getCellBackgroundColor = (cell: GridCell): string => {
    if (!cell.roomName) return 'bg-white';
    if (cell.chessPiece) {
      if (cell.color === 'White') return 'bg-blue-100';
      if (cell.color === 'Black') return 'bg-gray-700';
      if (cell.color === 'Gold') return 'bg-yellow-200';
    }
    // Room exists but no piece - check if we have info for it
    const roomInList = rooms.find(r => r.name.toLowerCase() === cell.roomName.toLowerCase());
    if (!roomInList) return 'bg-red-50'; // Missing info - pale red
    return 'bg-gray-100'; // No piece but has info - pale gray
  };
  
  const getCellTextColor = (cell: GridCell): string => {
    if (!cell.roomName) return 'text-gray-900';
    if (cell.chessPiece && cell.color === 'Black') return 'text-white';
    return 'text-gray-900';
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
    
    // Check if room already exists - if so, update it instead of adding
    const existingRoomIndex = rooms.findIndex(r => r.name.toLowerCase() === roomName.toLowerCase());
    let updatedRooms: Room[];
    
    if (existingRoomIndex >= 0) {
      // Update existing room
      updatedRooms = rooms.map((r, index) =>
        index === existingRoomIndex
          ? {
              ...r,
              chessPiece: addChessPiece,
              color: addChessPiece ? addColor : null,
            }
          : r
      );
    } else {
      // Add new room
      const room: Room = {
        id: Date.now().toString(),
        name: roomName,
        chessPiece: addChessPiece,
        color: addChessPiece ? addColor : null,
      };
      updatedRooms = [...rooms, room];
    }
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


  // Update chess piece tracker when grid changes
  useEffect(() => {
    const newTracker = createEmptyChessTracker();
    const pieceTypes: (ChessPiece & {})[] = ['King', 'Queen', 'Rook', 'Bishop', 'Knight', 'Pawn'];
    
    for (const pieceType of pieceTypes) {
      if (newTracker.foundPieces[pieceType]) continue; // Already found
      
      // Search through grid to find first occurrence
      for (let row = 0; row < GRID_HEIGHT; row++) {
        for (let col = 0; col < GRID_WIDTH; col++) {
          const cell = grid[row]?.[col];
          if (cell?.chessPiece === pieceType) {
            newTracker.foundPieces[pieceType] = { row, col };
            break;
          }
        }
        if (newTracker.foundPieces[pieceType]) break;
      }
    }
    
    setChessTracker(newTracker);
    storage.saveChessTracker(newTracker);
  }, [grid]);

  const allPiecesFound = (): boolean => {
    return Object.values(chessTracker.foundPieces).every(pos => pos !== null);
  };
  
  // Painting puzzle handlers - trigger on double-click or right-click
  const handlePaintingCellClick = (row: number, col: number, e: React.MouseEvent) => {
    // Don't open painting editor if clicking on the room name input
    if ((e.target as HTMLElement).closest('input')) return;
    
    // Don't allow editing Antechamber (row 0, col 2)
    if (row === 0 && col === MIDDLE_COL) return;
    
    e.stopPropagation();
    e.preventDefault();
    const existing = paintingGrid[row]?.[col];
    setEditingPainting({ row, col });
    setPaintingWord1(existing?.word1 || '');
    setPaintingWord2(existing?.word2 || '');
    setPaintingLetter(existing?.letter || '');
  };

  const handleSavePainting = () => {
    if (!editingPainting) return;
    
    const { row, col } = editingPainting;
    let letter = paintingLetter.trim().toUpperCase();
    
    // Auto-detect letter if words are provided but letter is not
    if (!letter && paintingWord1.trim() && paintingWord2.trim()) {
      const detected = findMissingLetter(paintingWord1, paintingWord2);
      if (detected) {
        letter = detected;
      }
    }
    
    const puzzle: PaintingPuzzle = {
      word1: paintingWord1.trim(),
      word2: paintingWord2.trim(),
      letter: letter || null,
    };
    
    const newGrid = paintingGrid.map((paintingRow, r) =>
      paintingRow.map((p, c) => (r === row && c === col ? puzzle : p))
    );
    
    setPaintingGrid(newGrid);
    storage.savePaintingGrid(newGrid);
    setEditingPainting(null);
    setPaintingWord1('');
    setPaintingWord2('');
    setPaintingLetter('');
  };

  const handleCancelPainting = () => {
    setEditingPainting(null);
    setPaintingWord1('');
    setPaintingWord2('');
    setPaintingLetter('');
  };

  // Auto-detect letter when words change
  useEffect(() => {
    if (paintingWord1.trim() && paintingWord2.trim() && !paintingLetter.trim()) {
      const detected = findMissingLetter(paintingWord1, paintingWord2);
      if (detected) {
        setPaintingLetter(detected);
      }
    }
  }, [paintingWord1, paintingWord2]);


  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900">House Grid (5×9)</h2>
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
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Grid */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="w-full">
              {grid.map((row, rowIndex) => (
                <div
                  key={`row-${rowIndex}`}
                  className="grid gap-1 mb-1"
                  style={{ gridTemplateColumns: '50px repeat(5, 1fr)' }}
                >
              {/* Rank label */}
              <div className="border-2 border-transparent rounded p-1 h-[70px] flex items-center justify-center font-semibold text-gray-600 text-xs">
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
                        border-2 border-gray-300 rounded p-1 h-[70px] cursor-pointer
                        hover:border-blue-500 transition-colors flex flex-col
                        ${getCellBackgroundColor(cell)} ${getCellTextColor(cell)}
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
                                      px-3 py-2 cursor-pointer hover:bg-blue-50 relative text-gray-900
                                      ${idx === selectedSuggestionIndex ? 'bg-blue-100' : ''}
                                      ${isSpoiler && !showSpoilers ? 'blur-sm' : ''}
                                    `}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      selectRoom(suggestion);
                                    }}
                                  >
                                    <span className="text-gray-900">{suggestion}</span>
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
                        <div className="flex h-full gap-2">
                          {/* Room name and chess piece column */}
                          <div className="flex-1 flex flex-col">
                            {cell.roomName ? (
                              <div>
                                <div className="text-xs font-medium break-words leading-tight">
                                  {cell.roomName}
                                </div>
                                {cell.chessPiece && (
                                  <div className="text-[9px] mt-0.5 opacity-75">
                                    {cell.chessPiece}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-[10px] italic opacity-60">Click to add</span>
                            )}
                          </div>
                          {/* Letter puzzle column */}
                          <div className="flex items-center">
                            {(() => {
                              const puzzle = paintingGrid[rowIndex]?.[colIndex];
                              const hasLetter = puzzle?.letter;
                              return (
                                <div
                                  className={`text-center ${hasLetter ? 'bg-white' : 'bg-red-50'} rounded border ${cell.chessPiece && cell.color === 'Black' ? 'border-gray-600' : 'border-gray-300'} px-2 py-1 cursor-pointer hover:ring-2 hover:ring-blue-400`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handlePaintingCellClick(rowIndex, colIndex, e);
                                  }}
                                  title="Click to edit letter puzzle"
                                >
                                  {hasLetter ? (
                                    <span className="text-base font-bold text-gray-900">
                                      {puzzle.letter}
                                    </span>
                                  ) : (
                                    <span className="text-xs text-gray-500">?</span>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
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


          {/* Message Display */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-base font-semibold mb-3 text-gray-900">Letter Puzzle Message</h3>
            <div className="font-mono text-sm p-3 bg-gray-100 rounded border border-gray-300 break-all text-gray-900">
              {generateMessage(paintingGrid)}
            </div>
          </div>

        </div>

        {/* Painting Puzzle Editor Modal */}
        {editingPainting && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold mb-4 text-gray-900">
                Edit Painting Puzzle (Rank {GRID_HEIGHT - editingPainting.row}, Col {editingPainting.col + 1})
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">Word 1</label>
                  <input
                    type="text"
                    value={paintingWord1}
                    onChange={(e) => setPaintingWord1(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., face"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">Word 2</label>
                  <input
                    type="text"
                    value={paintingWord2}
                    onChange={(e) => setPaintingWord2(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., ace"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">Letter</label>
                  <input
                    type="text"
                    value={paintingLetter}
                    onChange={(e) => setPaintingLetter(e.target.value.toUpperCase())}
                    className="w-full border border-gray-300 rounded px-3 py-2 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Auto-detected or manual"
                    maxLength={1}
                  />
                  {paintingWord1 && paintingWord2 && (
                    <p className="mt-1 text-xs text-gray-500">
                      {findMissingLetter(paintingWord1, paintingWord2)
                        ? `Detected: ${findMissingLetter(paintingWord1, paintingWord2)}`
                        : 'Could not detect letter'}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-2 mt-6">
                <button
                  onClick={handleSavePainting}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Save
                </button>
                <button
                  onClick={handleCancelPainting}
                  className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Right column - Chess Piece Tracker, Add Room, Rooms Missing Info, and Room Management */}
        <div className="lg:col-span-1 space-y-6">
          {/* Chess Piece Tracker */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-base font-semibold mb-3 text-gray-900">Chess Piece Tracker</h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-4 text-xs">
              {(['King', 'Queen', 'Rook', 'Bishop', 'Knight', 'Pawn'] as const).map((piece) => {
                const found = chessTracker.foundPieces[piece];
                const displayName = piece === 'Knight' ? 'Knight (N)' : piece;
                return (
                  <div key={piece} className="flex items-center justify-between">
                    <span className={found ? 'text-green-600 font-semibold' : 'text-gray-500'}>
                      {displayName}
                    </span>
                    <span className={found ? 'text-green-600' : 'text-gray-400'}>
                      {found ? '✓' : '✗'}
                    </span>
                  </div>
                );
              })}
            </div>
            {allPiecesFound() && (
              <div className="mt-4 pt-4 border-t border-gray-300">
                <h4 className="text-sm font-semibold mb-2 text-gray-900">All Pieces Found!</h4>
                <div className="grid grid-cols-5 gap-0.5 max-w-[150px]">
                  {Array(GRID_HEIGHT).fill(null).map((_, rowIndex) =>
                    Array(GRID_WIDTH).fill(null).map((_, colIndex) => {
                      let pieceLabel = '';
                      const pieceTypes = (['King', 'Queen', 'Rook', 'Bishop', 'Knight', 'Pawn'] as const);
                      for (const pieceType of pieceTypes) {
                        const pos = chessTracker.foundPieces[pieceType];
                        if (pos && pos.row === rowIndex && pos.col === colIndex) {
                          pieceLabel = pieceType === 'Knight' ? 'N' : pieceType.charAt(0);
                          break;
                        }
                      }
                      return (
                        <div
                          key={`tracker-${rowIndex}-${colIndex}`}
                          className="aspect-square border border-gray-300 rounded text-center text-[10px] flex items-center justify-center bg-gray-50 text-gray-900"
                        >
                          {pieceLabel || ''}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Combined Section: Add Room, Rooms Missing Info, and Room Management */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-base font-semibold mb-3 text-gray-900">Room Management</h3>
            
            {/* Add Room Section */}
            <div className="mb-6">
              <div className="relative mb-2">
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
                        setRoomValidationError('');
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
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white text-sm ${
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
                            px-3 py-2 cursor-pointer hover:bg-blue-50 relative text-gray-900 text-sm
                            ${idx === addSelectedSuggestionIndex ? 'bg-blue-100' : ''}
                            ${existingRoom ? 'bg-yellow-50' : ''}
                            ${shouldBlur ? 'blur-sm' : ''}
                          `}
                          onClick={() => {
                            setAddRoomName(suggestion);
                            setShowAddAutocomplete(false);
                            setRoomValidationError('');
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
              <div className="grid grid-cols-2 gap-2 mb-2">
                <select
                  value={addChessPiece || ''}
                  onChange={(e) => setAddChessPiece(e.target.value as ChessPiece)}
                  disabled={!addRoomName.trim()}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white disabled:bg-gray-100 disabled:cursor-not-allowed text-sm"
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
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900 text-sm"
                >
                  {COLORS.map(color => (
                    <option key={color || 'none'} value={color || ''}>
                      {color || 'No Color'}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleAddRoom}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
              >
                Add Room Info
              </button>
            </div>

            {/* Rooms Missing Info List */}
            <div className="mb-6">
            <h4 className="text-sm font-semibold mb-2 text-gray-900">Rooms Missing Info</h4>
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

            {/* Spoiler Toggle */}
            <div className="mb-6">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-semibold text-gray-900">Spoiler Protection</h4>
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
            </div>
          </div>

          {/* Room List Section */}
          <RoomManager />
        </div>
      </div>
    </div>
  );
}