# Race Game - Code Samples

Real-time racing game with advanced sprite management and gesture handling.

## Files

### `hooks/useSprites.js`
Custom hook managing sprite lifecycle, collision detection, and game mechanics.

**Complexity:**
- Manages 4 different sprite types (energy, obstacles, collectibles) simultaneously
- Spatial collision detection using both square and diagonal distance calculations
- Multiple interval timers for sprite creation and movement
- Progressive speed increase algorithm
- Energy depletion with game-over logic

**Key Features:**
- Throttled sprite creation (300ms minimum interval)
- Collision detection prevents sprite overlap
- Real-time sprite movement with speed scaling
- Automatic cleanup of off-screen sprites

### `components/Bear.jsx`
Player component with advanced gesture handling and smooth animations.

**Complexity:**
- Multi-touch and mouse event handling
- Debouncing to prevent rapid interactions
- Long-press detection for different rotation amounts
- Smooth interpolation for lane transitions
- Boundary checking with energy penalties

**Key Features:**
- Short press: small rotation, lane change
- Long press: maximum rotation, continuous movement
- Boundary violation detection
- Smooth rotation interpolation using requestAnimationFrame

### `hooks/useSyncAchievements.js`
Data synchronization hook for backend communication.

**Complexity:**
- Async/await error handling
- Loading and error state management
- Data sanitization (distance precision)
- Session/token validation

## Usage Example

```jsx
import { useSprites } from './hooks/useSprites';
import { useGame } from './hooks/useGame';

const GameComponent = () => {
  const gameState = useGame();
  const sprites = useSprites({
    syncAchievementsData: gameState.syncAchievementsData,
    playerX: gameState.playerX,
    playerY: gameState.playerY,
    setEnergy: gameState.setEnergy,
    energy: gameState.energy,
    distance: gameState.distance,
    setDistance: gameState.setDistance,
  });

  // Render game with sprites
};
```

## Dependencies

- React (hooks, useEffect, useCallback, useRef)
- Redux (useSelector, useDispatch)
- PixiJS (for rendering)
- Custom utilities (useResize, useActions)

