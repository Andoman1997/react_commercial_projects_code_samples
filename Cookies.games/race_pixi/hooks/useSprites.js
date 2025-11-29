import { useCallback, useEffect, useRef, useState, memo } from 'react';
import { useSelector } from 'react-redux';
import { useActions, useResize } from '../utils';
import { ROAD_WIDTH, LANE_WIDTH } from '../constants';

/**
 * Custom hook managing sprite lifecycle, collision detection, and game mechanics.
 * Handles multiple sprite types (energy, obstacles, collectibles) with spatial
 * collision detection to prevent sprite overlap and manage game state.
 */
const useSprites = ({ 
  syncAchievementsData, 
  energy, 
  distance, 
  setDistance, 
  setEnergy, 
  playerX, 
  playerY 
}) => {
  const lastSpriteCreationTime = useRef(0);
  const { dimensions } = useResize();
  
  const {
    energySprites,
    boxSprites,
    coneSprites,
    scoreSprites,
    isGameStarted,
    isPaused,
    score,
    speed: initialSpeed,
  } = useSelector(state => state.game);

  const [speed, setSpeed] = useState(initialSpeed);

  const laneStart = (ROAD_WIDTH - 204) / 2;
  const offset = 22;
  const originalGameWidth = 640;
  const originalGameHeight = 1000;
  const scale = dimensions.height / originalGameHeight;

  // Calculate lane centers for sprite placement
  const lane1Center = laneStart + LANE_WIDTH / 2 - offset;
  const lane2Center = laneStart + LANE_WIDTH + LANE_WIDTH / 2 - offset;
  const lane3Center = laneStart + 2 * LANE_WIDTH + LANE_WIDTH / 2 - offset;

  const lanes = memo(() => [lane1Center, lane2Center, lane3Center], []);

  const {
    setBoxSprites,
    setConeSprites,
    setScoreSprites,
    setIsGameOver,
    setIsGameStarted,
    setEnergySprites,
    setScore,
  } = useActions();

  /**
   * Creates a new sprite with collision detection to prevent overlap.
   * Uses spatial distance calculation (both square and diagonal) to ensure
   * sprites aren't placed too close to existing ones or the player.
   */
  const createSprite = useCallback(
    (spriteArray, setSpriteArray, otherSpriteArrays) => {
      const currentTime = Date.now();
      
      // Throttle sprite creation to prevent spam
      if (Date.now() - lastSpriteCreationTime.current < 300) {
        return;
      }

      const newSprites = [];
      const randomLaneIndex = Math.floor(Math.random() * lanes.length);
      const spriteX = lanes[randomLaneIndex];
      const spriteY = 0;

      const playerZoneSize = 130;

      // Check both square and diagonal distance for collision
      const isTooClose = sprite => {
        const dx = Math.abs(sprite.x - spriteX);
        const dy = Math.abs(sprite.y - spriteY);
        const isInsideSquare = dx <= playerZoneSize && dy <= playerZoneSize;
        const isTooCloseDiagonally = Math.sqrt(dx * dx + dy * dy) <= playerZoneSize;
        return isInsideSquare || isTooCloseDiagonally;
      };

      const tooClose = [...spriteArray, ...otherSpriteArrays.flat()].some(isTooClose);

      if (!tooClose) {
        const newSprite = {
          id: `${currentTime}-${Math.random()}`,
          x: spriteX,
          y: spriteY,
        };

        newSprites.push(newSprite);
        lastSpriteCreationTime.current = Date.now();
      }

      setSpriteArray(spriteArray.concat(newSprites));
    },
    [lanes],
  );

  // Energy depletion timer
  useEffect(() => {
    const nextEnergy = energy > 0 ? energy - 1 : 0;

    const EnergyInterval = setInterval(() => {
      setEnergy(nextEnergy);

      if (nextEnergy <= 0) {
        syncAchievementsData();
        setIsGameOver(true);
        setIsGameStarted(false);
      }
    }, 1000);

    return () => {
      clearInterval(EnergyInterval);
    };
  }, [energy, setIsGameOver, setIsGameStarted, syncAchievementsData, setEnergy]);

  // Progressive speed increase
  useEffect(() => {
    const SpeedInterval = setInterval(() => {
      setSpeed(speed * 1.25);
    }, 90000);

    return () => {
      clearInterval(SpeedInterval);
    };
  }, [speed, setSpeed]);

  // Collision detection for energy sprites
  useEffect(() => {
    if (!isGameStarted || isPaused) return;

    const energySprite = energySprites.find(
      sprite => sprite.y >= playerY && sprite.x === playerX && !sprite.used
    );
    
    if (energySprite) {
      setEnergy(energy + 20);
      setEnergySprites(energySprites.filter(sprite => sprite.id !== energySprite.id));
      energySprite.used = true;
    }
  }, [isGameStarted, isPaused, energySprites, playerY, playerX, setEnergy, setEnergySprites]);

  // Collision detection for obstacle sprites
  useEffect(() => {
    if (!isGameStarted || isPaused) return;

    const box = boxSprites.find(
      sprite => sprite.y >= playerY && sprite.x === playerX && !sprite.used
    );

    if (box) {
      setEnergy(energy - 10);
      setBoxSprites(boxSprites.filter(sprite => sprite.id !== box.id));
      box.used = true;
    }
  }, [isGameStarted, isPaused, boxSprites, playerY, playerX, energy, setEnergy, setBoxSprites]);

  useEffect(() => {
    if (!isGameStarted || isPaused) return;

    const cone = coneSprites.find(
      sprite => sprite.y >= playerY && sprite.x === playerX && !sprite.used
    );
    
    if (cone) {
      setEnergy(energy - 30);
      setConeSprites(coneSprites.filter(sprite => sprite.id !== cone.id));
      cone.used = true;
    }
  }, [isGameStarted, isPaused, coneSprites, playerY, playerX, energy, setEnergy, setConeSprites]);

  // Score collection with cap
  useEffect(() => {
    if (!isGameStarted || isPaused || score >= 2500) return;

    const scoreSprite = scoreSprites.find(
      sprite => sprite.y >= playerY && sprite.x === playerX && !sprite.used
    );
    
    if (scoreSprite) {
      const newScore = score + 10;
      setScore(newScore > 2500 ? 2500 : newScore);
      setScoreSprites(scoreSprites.filter(sprite => sprite.id !== scoreSprite.id));
      scoreSprite.used = true;
    }
  }, [isGameStarted, isPaused, scoreSprites, playerY, playerX, score, setScore]);

  // Main game loop: sprite creation and movement
  useEffect(() => {
    if (!isGameStarted || isPaused) return;

    const createSpriteInterval = (sprites, setSprites, collisionGroups, interval) => {
      return setInterval(() => {
        createSprite(sprites, setSprites, collisionGroups);
      }, interval);
    };

    // Different spawn rates for different sprite types
    const EnergySpriteInterval = createSpriteInterval(
      energySprites,
      setEnergySprites,
      [boxSprites, scoreSprites, coneSprites],
      3000,
    );
    const BoxSpriteInterval = createSpriteInterval(
      boxSprites,
      setBoxSprites,
      [energySprites, scoreSprites, coneSprites],
      3000,
    );
    const ConeSpriteInterval = createSpriteInterval(
      coneSprites,
      setConeSprites,
      [energySprites, scoreSprites, boxSprites],
      6000,
    );
    const ScoreSpriteInterval = createSpriteInterval(
      scoreSprites,
      setScoreSprites,
      [energySprites, boxSprites, coneSprites],
      1300,
    );

    // Sprite movement animation
    const moveSprites = (setSprites, sprites) => {
      return setInterval(() => {
        setSprites(
          sprites
            .map(sprite => ({
              ...sprite,
              y: sprite.y + speed * 6.45,
            }))
            .filter(sprite => sprite.y <= dimensions.height && !sprite.used),
        );
      }, 100);
    };

    const EnergySpriteMoveInterval = moveSprites(setEnergySprites, energySprites);
    const BoxSpriteMoveInterval = moveSprites(setBoxSprites, boxSprites);
    const ConeSpriteMoveInterval = moveSprites(setConeSprites, coneSprites);
    const ScoreSpriteMoveInterval = moveSprites(setScoreSprites, scoreSprites);

    return () => {
      clearInterval(EnergySpriteInterval);
      clearInterval(EnergySpriteMoveInterval);
      clearInterval(BoxSpriteInterval);
      clearInterval(BoxSpriteMoveInterval);
      clearInterval(ConeSpriteMoveInterval);
      clearInterval(ConeSpriteInterval);
      clearInterval(ScoreSpriteInterval);
      clearInterval(ScoreSpriteMoveInterval);
    };
  }, [isGameStarted, isPaused, speed, dimensions.height, energySprites, boxSprites, coneSprites, scoreSprites, createSprite]);

  return {
    energySprites,
    boxSprites,
    coneSprites,
    scoreSprites,
    dimensions,
    originalGameWidth,
    scale,
  };
};

export default useSprites;

