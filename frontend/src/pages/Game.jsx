/* eslint-disable no-unused-vars */
import React, { useRef } from 'react';
import { useEffect } from 'react';
import { useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { useNavigate } from 'react-router-dom';
import socket from '../utils/socket';

const Game = () => {
  const navigate = useNavigate();

  const gameRef = useRef(new Chess());
  console.log('Initial FEN:', gameRef);
  const [fen, setFen] = useState(gameRef.current.fen());
  const [status, setStatus] = useState('Waiting for opponent...');
  const [roomId, setRoomId] = useState(null);
  const [isStarted, setIsStarted] = useState(false);

  console.log(gameRef.current.fen());

  useEffect(() => {
    socket.connect();
    socket.emit('joinGame');
    socket.on('waiting', () => {
      setStatus('Waiting for opponent...');
    });

    socket.on('startGame', ({ roomId }) => {
      setStatus('Game Started!');
      setRoomId(roomId);
      setIsStarted(true);
    });

    socket.on('opponentMove', (move) => {
      gameRef.current.move(move);
      setFen(gameRef.current.fen());
    });

    socket.on('opponentLeft', () => {
      alert('Opponent left the game');
      socket.disconnect();
      navigate('/'); // if using react-router
    });

    return () => {
      socket.disconnect();
      socket.off('startGame');
      socket.off('opponentMove');
    };
  }, []);

  const onDrop = (sourceSquare, targetSquare) => {
    console.log('DROP TRIGGERED');
    console.log(sourceSquare, targetSquare);
    const move = gameRef.current.move({
      from: sourceSquare,
      to: targetSquare,
      promotion: 'q',
    });
    console.log('Move made:', move);
    if (!move) return false;

    // Update your board instantly
    setFen(gameRef.current.fen());

    // Send move to backend
    socket.emit('makeMove', {
      roomId,
      move,
    });

    return true;
  };

  const handleBack = () => {
    // socket.emit('leaveGame');
    console.log('Leaving game, disconnecting socket', socket.id);
    socket.disconnect();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-base-300 flex items-center justify-center">
      {isStarted ? (
        <div className="text-center">
          <h1 className="text-3xl font-bold text-success">{status}</h1>
          <div className="w-100">
            <Chessboard position={fen} onPieceDrop={onDrop} />
          </div>
          {/* <div className="w-100 mt-6">
            <Chessboard
              position={fen}
              onPieceDrop={(source, target) => {
                console.log('DROP TEST');
                return true;
              }}
            />
          </div> */}
          <button onClick={handleBack} className="btn btn-error mt-6">
            Leave Game
          </button>
        </div>
      ) : (
        <div className="card w-96 bg-base-100 shadow-xl">
          <div className="card-body items-center text-center">
            <span className="loading loading-spinner loading-lg text-primary"></span>
            <h1 className="text-xl font-semibold m-3">{status}</h1>
            <div className="card-actions mt-6">
              <button
                onClick={handleBack}
                className="btn btn-outline btn-error"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Game;
