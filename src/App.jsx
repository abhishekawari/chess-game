import ChessBoard from "./components/ChessBoard";
import "./App.css";

function App() {
  return (
    <div className="app">
      <h1>♟ Chess Game</h1>
      <p>Two Player Chess Game</p>

      <ChessBoard />
    </div>
  );
}

export default App;