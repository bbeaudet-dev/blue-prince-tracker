export type ChessPiece = 'King' | 'Queen' | 'Rook' | 'Bishop' | 'Knight' | 'Pawn' | null;
export type ChessColor = 'White' | 'Black' | 'Gold' | null;

export interface Room {
  id: string;
  name: string;
  chessPiece: ChessPiece;
  color: ChessColor;
  notes?: string;
}

export interface GridCell {
  roomName: string;
  chessPiece: ChessPiece;
  color: ChessColor;
}

export type Grid = GridCell[][];

export interface OuterRoom {
  roomName: string;
  chessPiece: ChessPiece;
  color: ChessColor;
}

export interface ChessPieceTracker {
  foundPieces: {
    King: { row: number; col: number } | null;
    Queen: { row: number; col: number } | null;
    Rook: { row: number; col: number } | null;
    Bishop: { row: number; col: number } | null;
    Knight: { row: number; col: number } | null;
    Pawn: { row: number; col: number } | null;
  };
}

export interface PaintingPuzzle {
  word1: string;
  word2: string;
  letter: string | null;
}

export type PaintingGrid = (PaintingPuzzle | null)[][];
