export const initialBoard = [
  ["r", "n", "b", "q", "k", "b", "n", "r"],
  ["p", "p", "p", "p", "p", "p", "p", "p"],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["P", "P", "P", "P", "P", "P", "P", "P"],
  ["R", "N", "B", "Q", "K", "B", "N", "R"],
];

export function getColor(piece) {
  if (!piece) return null;
  return piece === piece.toUpperCase() ? "white" : "black";
}

function insideBoard(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function isSquareAttacked(board, r, c, byColor) {
  const pawn = byColor === "white" ? "P" : "p";
  const pawnDirection = byColor === "white" ? 1 : -1;

  for (const dc of [-1, 1]) {
    const pr = r + pawnDirection;
    const pc = c + dc;

    if (insideBoard(pr, pc) && board[pr][pc] === pawn) {
      return true;
    }
  }

  const knight = byColor === "white" ? "N" : "n";
  const knightMoves = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];

  for (const [dr, dc] of knightMoves) {
    const nr = r + dr;
    const nc = c + dc;

    if (insideBoard(nr, nc) && board[nr][nc] === knight) {
      return true;
    }
  }

  const directions = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
    [-1, -1], [-1, 1], [1, -1], [1, 1],
  ];

  for (let i = 0; i < directions.length; i++) {
    const [dr, dc] = directions[i];

    let nr = r + dr;
    let nc = c + dc;
    let distance = 1;

    while (insideBoard(nr, nc)) {
      const piece = board[nr][nc];

      if (piece) {
        if (getColor(piece) === byColor) {
          const type = piece.toLowerCase();

          if (
            distance === 1 &&
            (type === "k" || type === "q")
          ) return true;

          if (
            type === "q" ||
            (i < 4 && type === "r") ||
            (i >= 4 && type === "b")
          ) return true;
        }

        break;
      }

      nr += dr;
      nc += dc;
      distance++;
    }
  }

  return false;
}

export function isKingInCheck(board, color) {
  const king = color === "white" ? "K" : "k";

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === king) {
        const opponent = color === "white" ? "black" : "white";

        return isSquareAttacked(board, r, c, opponent);
      }
    }
  }

  return true;
}

export function getPseudoMoves(board, r, c) {
  const piece = board[r][c];

  if (!piece) return [];

  const color = getColor(piece);
  const type = piece.toLowerCase();
  const moves = [];

  const add = (nr, nc) => {
    if (!insideBoard(nr, nc)) return false;

    const target = board[nr][nc];

    if (target && getColor(target) === color) {
      return false;
    }

    moves.push([nr, nc]);
    return !target;
  };

  if (type === "p") {
    const direction = color === "white" ? -1 : 1;
    const startRow = color === "white" ? 6 : 1;

    const nextRow = r + direction;

    if (insideBoard(nextRow, c) && !board[nextRow][c]) {
      moves.push([nextRow, c]);

      const twoRow = r + 2 * direction;

      if (r === startRow && !board[twoRow][c]) {
        moves.push([twoRow, c]);
      }
    }

    for (const dc of [-1, 1]) {
      const nr = r + direction;
      const nc = c + dc;

      if (
        insideBoard(nr, nc) &&
        board[nr][nc] &&
        getColor(board[nr][nc]) !== color
      ) {
        moves.push([nr, nc]);
      }
    }
  }

  if (type === "n") {
    const offsets = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];

    offsets.forEach(([dr, dc]) => add(r + dr, c + dc));
  }

  if (type === "k") {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr !== 0 || dc !== 0) {
          add(r + dr, c + dc);
        }
      }
    }
  }

  if (["r", "b", "q"].includes(type)) {
    const directions = [
      [-1, 0], [1, 0], [0, -1], [0, 1],
      [-1, -1], [-1, 1], [1, -1], [1, 1],
    ];

    directions.forEach(([dr, dc], index) => {
      if (
        (type === "r" && index >= 4) ||
        (type === "b" && index < 4)
      ) return;

      let nr = r + dr;
      let nc = c + dc;

      while (add(nr, nc)) {
        nr += dr;
        nc += dc;
      }
    });
  }

  return moves;
}

export function makeMove(board, from, to) {
  const newBoard = board.map(row => [...row]);

  const [fr, fc] = from;
  const [tr, tc] = to;

  newBoard[tr][tc] = newBoard[fr][fc];
  newBoard[fr][fc] = "";

  return newBoard;
}

export function getLegalMoves(board, r, c, color) {
  return getPseudoMoves(board, r, c).filter(([nr, nc]) => {
    if (board[nr][nc]?.toLowerCase() === "k") {
      return false;
    }

    const nextBoard = makeMove(board, [r, c], [nr, nc]);

    return !isKingInCheck(nextBoard, color);
  });
}

export function hasAnyLegalMove(board, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];

      if (piece && getColor(piece) === color) {
        if (getLegalMoves(board, r, c).length > 0) {
          return true;
        }
      }
    }
  }

  return false;
}