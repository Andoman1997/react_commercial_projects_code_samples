# Code Samples Portfolio

This folder contains standout code samples from various projects, demonstrating complex technical implementations, architectural patterns, and problem-solving approaches.

## Projects Overview

### Race Game (`race/`)
A real-time racing game with sprite management, collision detection, and gesture handling.

**Key Samples:**
- **`hooks/useSprites.js`** - Advanced sprite lifecycle management with spatial collision detection, multiple sprite types, and performance optimizations
- **`components/Bear.jsx`** - Player component with gesture recognition, smooth animations, and boundary checking
- **`hooks/useSyncAchievements.js`** - Data synchronization hook with error handling

### Sacralium MMO (`sacralium/`)
A multiplayer online game with real-time communication, complex state management, and interactive maps.

**Key Samples:**
- **`manager/managerGame.js`** - Central command dispatcher handling 50+ response types with state machine logic
- **`hooks/useRequest.js`** - RPC request handler with command parsing, Centrifuge integration, and async processing
- **`components/mapWorld.jsx`** - Interactive map with pathfinding, character animation, and drag/zoom controls
- **`components/DungeonRooms.jsx`** - Matrix-based dungeon navigation with directional pathfinding
- **`utils/CentrifugeSingleton.js`** - Singleton pattern for WebSocket connection management
- **`manager/managerGameChanger.js`** - Data transformation utilities for complex nested state updates


## Technical Highlights

### Performance Optimizations
- Memoization of expensive calculations
- RequestAnimationFrame for smooth animations
- Throttled sprite creation to prevent spam
- Efficient collision detection algorithms

### State Management
- Redux with complex nested state updates
- Command pattern for event handling
- State machine for battle/group coordination
- Optimistic UI updates with server sync

### Real-time Communication
- Centrifuge WebSocket integration
- RPC pattern for request/response handling
- Channel subscriptions for live updates
- Command routing and transformation

### Algorithms & Data Structures
- Pathfinding with pre-computed routes
- Spatial collision detection (square + diagonal)
- Graph traversal for location navigation
- Efficient array filtering and mapping

### Architecture Patterns
- Custom hooks for reusable logic
- Command dispatcher pattern
- Data transformation layer
- Separation of concerns (UI, state, API)

## Usage

Each sample includes:
- Source code with comments
- Usage examples where applicable
- Dependencies and imports
- Explanation of complex logic

All sensitive data (API URLs, tokens, domain names) has been sanitized for security.

