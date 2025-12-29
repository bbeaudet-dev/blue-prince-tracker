# Blue Prince Tracker

A tracking app for the Blue Prince game to manage rooms, chess pieces, and house layouts.

## Features

- **Room Management**: Add, edit, and delete rooms with their associated chess pieces and colors
- **9×5 Grid**: Interactive grid to map rooms to house positions
- **Auto-population**: When you enter a room name in the grid, it automatically fills in the chess piece and color if that room exists in your room list
- **Persistent Storage**: All data is saved locally in your browser

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open your browser to the URL shown in the terminal (usually http://localhost:5173)

## Usage

### Room Management Tab

- Add rooms with their chess piece and color
- Search and filter rooms
- Edit or delete existing rooms

### House Grid Tab

- Click any cell to add or edit a room name
- If the room exists in your room list, the chess piece and color will be automatically filled in
- Press Enter to save, Escape to cancel
- Use "Clear Grid" to reset the entire grid

## Chess Pieces

Supported chess pieces:

- King
- Queen
- Rook
- Bishop
- Knight
- Pawn

Colors: White, Black
# blue-prince
