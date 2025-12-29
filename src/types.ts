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