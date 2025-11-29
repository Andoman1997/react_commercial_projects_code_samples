/**
 * GameComponent - Integration of useSprites and useGame hooks
 * 
 * This demonstrates how to integrate the sprite management system
 * with game state and player interactions.
 */

import { useEffect } from 'react';
import { useSprites } from './useSprites';
import { useGame } from './useGame';

const GameComponent = () => {
  const {
    playerX,
    playerY,
    score,
    distance,
    isPaused,
    isGameStarted,
    energy,
    lane,
    isGameOver,
    setIsPaused,
    setEnergy,
    setPlayerX,
    setPlayerY,
    setLane,
    setDistance,
    syncAchievementsData,
    startGame,
  } = useGame();

  useEffect(() => {
    startGame();
  }, []);

  const { 
    energySprites, 
    boxSprites, 
    coneSprites, 
    scoreSprites, 
    dimensions 
  } = useSprites({
    syncAchievementsData,
    playerX,
    playerY,
    setEnergy,
    energy,
    distance,
    setDistance,
  });

  // Render sprites using the returned arrays
  return (
    <div>
      {/* Game rendering logic */}
      <div>Energy: {energy}</div>
      <div>Score: {score}</div>
      <div>Distance: {distance}</div>
    </div>
  );
};

export default GameComponent;

