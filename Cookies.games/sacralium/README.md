# Sacralium MMO - Code Samples

Multiplayer online game with real-time communication, complex state management, and interactive maps.

## Files

### `manager/managerGame.js`
Central command dispatcher for real-time game events.

**Complexity:**
- Handles 50+ different response types
- State machine logic for battle/group coordination
- Complex nested state updates
- Async data transformation
- Conditional dispatch based on game state

**Key Features:**
- Switch-based routing for response types
- Redux store access for conditional logic
- Battle turn state machine (waiting, active, completed)
- Group coordination (invites, updates, removals)
- Chat message routing (public, private, system)

**Architecture:**
- Command pattern for event handling
- Separation of concerns (routing vs transformation)
- Async/await for sequential operations
- Error handling through try/catch

### `hooks/useRequest.js`
RPC request handler with command parsing and Centrifuge integration.

**Complexity:**
- Command parsing from text input
- Multiple command types (chat, group, cheat, location)
- Character mention extraction from text
- Async request handling with response processing
- Channel subscription management

**Key Features:**
- Slash command parsing (`/to`, `/yell`, `/invite`, `/kick`)
- Character mention syntax: `%name&id*`
- Cheat commands for development
- Group management (create, invite, kick)
- Location movement requests

**Command Examples:**
- `/to %PlayerName&123* Hello` - Private message
- `/invite %PlayerName&123*` - Group invite
- `/yell Global message` - Broadcast to all
- `/cheat add_experience 1000` - Development cheat

### `components/mapWorld.jsx`
Interactive world map with pathfinding and character animation.

**Complexity:**
- Pre-computed pathfinding table
- Smooth character animation using requestAnimationFrame
- Map manipulation (drag, zoom, pan)
- Real-time location updates
- Route calculation and interpolation

**Key Features:**
- Pathfinding between 5 locations via waypoints
- Smooth interpolation along route segments
- Server-synchronized travel time
- Drag-to-pan map controls
- Mouse wheel zoom (1x to 2.2x)
- Click-to-move location selection

**Animation:**
- Uses requestAnimationFrame for 60fps
- Interpolates position based on server time
- Handles pause/resume
- Cleans up on unmount

### `components/DungeonRooms.jsx`
Matrix-based dungeon navigation with directional pathfinding.

**Complexity:**
- 10x10 room matrix generation from sparse data
- Direction calculation based on room movement constraints
- Dynamic room image selection based on room type
- Active cell tracking with visual indicators

**Key Features:**
- Converts sparse room array to 10x10 matrix
- Calculates available directions (up, down, left, right)
- Filters directions based on room movement constraints
- Handles adjacent room clicks with direction calculation
- Visual indicators for available movement paths

### `utils/CentrifugeSingleton.js`
Singleton pattern for WebSocket connection management.

**Complexity:**
- Ensures single connection instance
- Prevents resource leaks
- Reuses connection across component lifecycle

**Key Features:**
- Singleton pattern implementation
- JWT-based authentication
- Connection reuse across app

### `manager/managerGameChanger.js`
Data transformation utilities for game state updates.

**Complexity:**
- Deep object merging
- Array filtering and mapping
- Nested state updates
- Referential integrity maintenance
- Chat message formatting

**Key Functions:**
- `lvlExp` - Level/experience updates with notifications
- `toMoney` - Currency updates (multiple types)
- `toCharacters` - Character list merging
- `toInventoryUpdate` - Inventory add/remove
- `toBodyUpdate` - Equipment slot management
- `toSkillUpdate` - Skill point updates
- `toBattleChat` - Battle message formatting

## Usage Example

```jsx
import { useRequest } from './hooks/useRequest';
import { useManagerGame } from './manager/managerGame';

const GameComponent = () => {
  const [requestSend] = useRequest();
  const [command] = useManagerGame();

  // Send chat message
  requestSend.sendChat({ text: 'Hello!', type: 'chat' });

  // Move to location
  requestSend.sendData('RequestLocationMove', { dest_id: 'loc.2' });

  // Process incoming command
  command(responseData);
};
```

## Dependencies

- React (hooks, Redux)
- Centrifuge (WebSocket/RPC)
- Lodash (utilities)
- Custom manager/transformation modules
