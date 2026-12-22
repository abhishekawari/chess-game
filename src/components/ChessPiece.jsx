const pieces = {
  white: {
    king: "♔",
    queen: "♕",
    rook: "♖",
    bishop: "♗",
    knight: "♘",
    pawn: "♙",
  },
  black: {
    king: "♚",
    queen: "♛",
    rook: "♜",
    bishop: "♝",
    knight: "♞",
    pawn: "♟",
  },
};

function ChessPiece({ piece }) {
  if (!piece) return null;

  return (
    <span className={`chess-piece ${piece.color}`}>
      {pieces[piece.color][piece.type]}
    </span>
  );
}

export default ChessPiece;