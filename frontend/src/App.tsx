import { Sidebar, Header, Board } from './components';

function App() {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <Board />
      </div>
    </div>
  );
}

export default App;
