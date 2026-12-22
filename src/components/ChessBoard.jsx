import { useState } from "react";
import ChessPiece from "./ChessPiece";

import {
  initialBoard,
  getColor,
  getLegalMoves,
  isKingInCheck,
  makeMove,
  hasAnyLegalMove,
} from "../logic/chessLogic";

function ChessBoard() {
  const [board, setBoard] = useState(initialBoard);
  const [selected, setSelected] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [turn, setTurn] = useState("white");
  const [gameResult, setGameResult] = useState("");

  const handleSquareClick = (r, c) => {
    if (gameResult) return;

    const piece = board[r][c];

    if (selected) {
      const validMove = legalMoves.some(
        ([mr, mc]) => mr === r && mc === c
      );

      if (validMove) {
        const newBoard = makeMove(
          board,
          selected,
          [r, c]
        );

        const nextTurn =
          turn === "white" ? "black" : "white";

        setBoard(newBoard);
        setTurn(nextTurn);
        setSelected(null);
        setLegalMoves([]);

        const check = isKingInCheck(
          newBoard,
          nextTurn
        );

        const canMove = hasAnyLegalMove(
          newBoard,
          nextTurn
        );

        if (!canMove && check) {
          setGameResult(
            `${turn.toUpperCase()} WINS BY CHECKMATE!`
          );
        } else if (!canMove && !check) {
          setGameResult("DRAW BY STALEMATE!");
        }

        return;
      }
    }

    if (piece && getColor(piece) === turn) {
      setSelected([r, c]);
      setLegalMoves(getLegalMoves(board, r, c));
    } else {
      setSelected(null);
      setLegalMoves([]);
    }
  };

  const check = isKingInCheck(board, turn);

  return (
    <div className="game-container">

      <div className="turn-info">
        <h2>
          {turn === "white" ? "⚪ White" : "⚫ Black"}'s Turn
        </h2>

        {check && (
          <p className="check-message">
            ⚠️ Check!
          </p>
        )}
      </div>

      {gameResult && (
        <div className="game-result">
          🏆 {gameResult}
        </div>
      )}

      <div className="chess-board">

        {board.map((row, r) =>
          row.map((item, c) => {

            const piece = item
              ? {
                  color: getColor(item),
                  type: {
                    p: "pawn",
                    r: "rook",
                    n: "knight",
                    b: "bishop",
                    q: "queen",
                    k: "king",
                  }[item.toLowerCase()],
                }
              : null;

            const isSelected =
              selected?.[0] === r &&
              selected?.[1] === c;

            const isLegal = legalMoves.some(
              ([mr, mc]) => mr === r && mc === c
            );

            return (
              <div
                key={`${r}-${c}`}
                className={`
                  square
                  ${(r + c) % 2 === 0 ? "light" : "dark"}
                  ${isSelected ? "selected" : ""}
                  ${isLegal ? "legal-move" : ""}
                `}
                onClick={() => handleSquareClick(r, c)}
              >
                <ChessPiece piece={piece} />

                {isLegal && !item && (
                  <span className="move-dot"></span>
                )}
              </div>
            );
          })
        )}

      </div>

      <button
        className="reset-button"
        onClick={() => {
          setGameResult("");
          setBoard(initialBoard);
          setTurn("white");
          setSelected(null);
          setLegalMoves([]);
        }}
      >
        New Game
      </button>

    </div>
  );
}

export default ChessBoard;