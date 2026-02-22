import { useEffect } from 'react';
import socket from './utils/socket';
import Home from './pages/Home';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Game from './pages/Game';
import Body from './component/body';

function App() {
  // useEffect(() => {
  //   socket.on('connect', () => {
  //     console.log('Socket connection established:', socket.id);
  //   });
  // }, []);
  return (
    <div>
      <BrowserRouter basename="/">
        <Routes>
          <Route path="/" element={<Body />}>
            <Route path="/" element={<Home />} />
            <Route path="/game" element={<Game />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
