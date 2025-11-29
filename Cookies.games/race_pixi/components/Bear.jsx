import { useCallback, useEffect, useState } from 'react';
import { Sprite, useTick } from '@pixi/react';
import playerImage from '../assets/player.png';
import { PLAYER_HEIGHT, PLAYER_WIDTH, LANE_WIDTH, ROAD_WIDTH } from '../constants';
import useWindowDimensions from '../utils/useWindowDimensions';

/**
 * Player component with advanced gesture handling, smooth lane transitions,
 * and rotation animations. Handles both mouse and touch events with debouncing
 * and long-press detection for different interaction types.
 */
export const Bear = ({ 
  height, 
  setPlayerX, 
  setPlayerY, 
  lane, 
  setLane, 
  energy, 
  setEnergy, 
  isGameStarted, 
  isPaused 
}) => {
  const { height: windowHeight } = useWindowDimensions();
  const { width: windowWidth } = useWindowDimensions();

  const [targetLane, setTargetLane] = useState(lane);
  const [currentRotation, setCurrentRotation] = useState(0);
  const [targetRotation, setTargetRotation] = useState(0);

  const MAX_ROTATION = Math.PI / 8;
  const SHORT_PRESS_ROTATION = Math.PI / 36;
  const ROTATION_STEP = 0.005;
  const LONG_PRESS_TIME = 500;

  const [lastTouchTime, setLastTouchTime] = useState(0);

  /**
   * Handles screen interactions (mouse/touch) with debouncing and gesture recognition.
   * Detects short vs long presses for different rotation amounts, prevents invalid
   * lane transitions, and manages energy penalties for boundary violations.
   */
  const handleScreenInteractionStart = useCallback(
    e => {
      const currentTime = Date.now();
      
      // Debounce rapid interactions
      if (!isGameStarted || isPaused || currentTime - lastTouchTime < 300) return;

      setLastTouchTime(currentTime);

      const clickY = e.clientY || e.touches[0]?.clientY;
      if (clickY < windowHeight - 200) return;

      const clickX = e.clientX || e.touches[0]?.clientX;
      const isLeftSide = clickX < windowWidth / 2;

      // Initial rotation for short press
      setTargetRotation(isLeftSide ? -SHORT_PRESS_ROTATION : SHORT_PRESS_ROTATION);

      // Long press detection
      const timer = setTimeout(() => {
        setTargetRotation(isLeftSide ? -MAX_ROTATION : MAX_ROTATION);
      }, LONG_PRESS_TIME);

      const clearTimerAndResetRotation = () => {
        clearTimeout(timer);
        setTargetRotation(0);
        window.removeEventListener('mouseup', clearTimerAndResetRotation);
        window.removeEventListener('touchend', clearTimerAndResetRotation);
      };

      window.addEventListener('mouseup', clearTimerAndResetRotation);
      window.addEventListener('touchend', clearTimerAndResetRotation);

      // Boundary checking with energy penalty
      if ((targetLane === 0 && isLeftSide) || (targetLane === 2 && !isLeftSide)) {
        setEnergy(energy - 10);
        setTargetLane(1);
      } else {
        const newTargetLane = isLeftSide 
          ? Math.max(targetLane - 1, 0) 
          : Math.min(targetLane + 1, 2);
        setTargetLane(newTargetLane);
      }
    },
    [targetLane, isGameStarted, isPaused, windowWidth, windowHeight, lastTouchTime, energy, setEnergy],
  );

  useEffect(() => {
    window.addEventListener('mousedown', handleScreenInteractionStart);
    window.addEventListener('touchstart', handleScreenInteractionStart);

    return () => {
      window.removeEventListener('mousedown', handleScreenInteractionStart);
      window.removeEventListener('touchstart', handleScreenInteractionStart);
    };
  }, [handleScreenInteractionStart]);

  // Smooth interpolation for lane and rotation changes
  useTick(() => {
    setLane(lane + (targetLane - lane) * 0.1);
    
    if (currentRotation < targetRotation) {
      setCurrentRotation(Math.min(currentRotation + ROTATION_STEP, targetRotation));
    } else if (currentRotation > targetRotation) {
      setCurrentRotation(Math.max(currentRotation - ROTATION_STEP, targetRotation));
    }
  });

  const xPosition = (ROAD_WIDTH - 200) / 2 + LANE_WIDTH * lane + (LANE_WIDTH - PLAYER_WIDTH) / 3.2;

  useEffect(() => {
    setPlayerX(Math.floor(xPosition + 16));
    setPlayerY(height - PLAYER_HEIGHT - 17);
  }, [xPosition, height, setPlayerX, setPlayerY]);

  return (
    <Sprite
      image={playerImage}
      x={xPosition}
      y={height - PLAYER_HEIGHT - 67}
      width={PLAYER_WIDTH}
      height={PLAYER_HEIGHT}
      rotation={currentRotation}
    />
  );
};

export default Bear;

