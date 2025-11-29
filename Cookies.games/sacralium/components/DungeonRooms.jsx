import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useRequest } from '../hooks/useRequest';
import './DungeonRooms.scss';

/**
 * DungeonRooms - Matrix-based dungeon navigation with directional pathfinding.
 * 
 * Features:
 * - 10x10 room matrix generation from sparse data
 * - Direction calculation based on room movement constraints
 * - Dynamic room image selection based on room type
 * - Active cell tracking with visual indicators
 */
function DungeonRooms({ userLocation }) {
  const [requestSend] = useRequest();
  const userLocationData = useSelector(
    (state) => state.allUserData.data.h_location,
  );
  const dungeonRooms = useSelector((state) => state.DungeonsData.rooms);
  const [activeCell, setActiveCell] = useState(
    `${userLocation.dungeonRow}-${userLocation.dungeonCol}` || null,
  );
  const [activeRoom, setActiveRoom] = useState(null);
  const [level, setLevel] = useState(userLocationData.dungeonLevel || 1);

  useEffect(() => {
    if (dungeonRooms.length > 0) {
      const nowRoom = dungeonRooms.filter(
        (el) =>
          el.y === userLocationData.dungeonRow &&
          el.x === userLocationData.dungeonCol,
      );
      setActiveRoom(nowRoom[0]);
      setActiveCell(
        `${userLocationData.dungeonRow}-${userLocationData.dungeonCol}`,
      );
      setLevel(dungeonRooms[0]?.level);
    } else {
      requestSend.sendData('RequestDungeonRooms', {});
    }
  }, [dungeonRooms, userLocationData]);

  // Build 10x10 matrix from sparse room data
  const roomMatrix = Array.from({ length: 10 }, () =>
    Array.from({ length: 10 }, () => false),
  );

  dungeonRooms?.forEach((room) => {
    const { x, y } = room;
    if (x >= 0 && x < 10 && y >= 0 && y < 10) {
      roomMatrix[y][x] = room;
    }
  });

  /**
   * Calculates available movement directions for a room.
   * Checks both adjacency and room-specific movement constraints.
   */
  const calculateAvailableDirections = (
    rowIndex,
    colIndex,
    roomMatrix,
    room,
  ) => {
    const availableDirections = [];
    
    // Check adjacent rooms
    if (colIndex > 0 && roomMatrix[rowIndex][colIndex - 1]) {
      availableDirections.push('left');
    }
    if (rowIndex > 0 && roomMatrix[rowIndex - 1][colIndex]) {
      availableDirections.push('up');
    }
    if (
      colIndex < roomMatrix[rowIndex].length - 1 &&
      roomMatrix[rowIndex][colIndex + 1]
    ) {
      availableDirections.push('right');
    }
    if (
      rowIndex < roomMatrix.length - 1 &&
      roomMatrix[rowIndex + 1][colIndex]
    ) {
      availableDirections.push('down');
    }
    
    // Filter by room movement constraints
    const { move_directions } = room;
    if (move_directions && move_directions.length > 0) {
      // Direction codes: 1=up, 2=down, 3=left, 4=right
      if (!move_directions.includes(1)) {
        const index = availableDirections.indexOf('up');
        if (index !== -1) availableDirections.splice(index, 1);
      }
      if (!move_directions.includes(2)) {
        const index = availableDirections.indexOf('down');
        if (index !== -1) availableDirections.splice(index, 1);
      }
      if (!move_directions.includes(3)) {
        const index = availableDirections.indexOf('left');
        if (index !== -1) availableDirections.splice(index, 1);
      }
      if (!move_directions.includes(4)) {
        const index = availableDirections.indexOf('right');
        if (index !== -1) availableDirections.splice(index, 1);
      }
    }
    return availableDirections;
  };

  /**
   * Handles room click, calculates movement direction,
   * and sends move request to server.
   */
  const handleCellClick = (x, y, room) => {
    if (room) {
      let nowDirection = 0;
      const [activeX, activeY] = activeCell
        .split('-')
        .map((coord) => parseInt(coord));
      
      // Check if clicked room is adjacent
      if (
        (Math.abs(x - activeX) === 1 && y === activeY) ||
        (Math.abs(y - activeY) === 1 && x === activeX)
      ) {
        if (activeCell !== `${x}-${y}`) {
          // Calculate direction based on position and movement constraints
          if (
            y < activeY &&
            (activeRoom.move_directions.length === 0 ||
              activeRoom.move_directions.includes(3))
          ) {
            nowDirection = 3; // left
          } else if (
            y > activeY &&
            (activeRoom.move_directions.length === 0 ||
              activeRoom.move_directions.includes(4))
          ) {
            nowDirection = 4; // right
          } else if (
            x < activeX &&
            (activeRoom.move_directions.length === 0 ||
              activeRoom.move_directions.includes(1))
          ) {
            nowDirection = 1; // up
          } else if (
            x > activeX &&
            (activeRoom.move_directions.length === 0 ||
              activeRoom.move_directions.includes(2))
          ) {
            nowDirection = 2; // down
          }
        }
      }

      if (nowDirection !== 0) {
        setActiveRoom(room);
        setActiveCell(`${x}-${y}`);
        requestSend.sendData('RequestDungeonMove', {
          move: nowDirection,
        });
        setLevel(room.level);
      }
    }
  };

  // Dynamic positioning based on active cell
  const roomStyles = activeCell
    ? {
        top: '-20%',
        left: `calc(20% - ${parseInt(activeCell.split('-')[1]) * 10}%)`,
      }
    : {
        top: '10%',
        left: '10%',
      };

  /**
   * Selects appropriate room image based on room type and state.
   */
  const getRoomImage = (room) => {
    if (room.typeId.startsWith('d.chst') && !room.is_open) {
      return 'chest';
    } else if (
      room.typeId.startsWith('exit') ||
      room.typeId.startsWith('enter')
    ) {
      return 'door';
    } else if (room.typeId.startsWith('floor')) {
      return 'floor';
    } else if (room.typeId.startsWith('d.mob')) {
      return 'mob';
    } else if (
      room.typeId.startsWith('d.rmn') ||
      (room.typeId.startsWith('d.chst') && room.is_open)
    ) {
      return 'done';
    } else {
      return null;
    }
  };

  return (
    <div className="dungeon_container--dungeon">
      <div className="dungeon_container--dungeon--map">
        <div className="dungeon_container--dungeon--rooms" style={roomStyles}>
          {roomMatrix.map((row, rowIndex) =>
            row.map((room, colIndex) => {
              const availableDirections = calculateAvailableDirections(
                rowIndex,
                colIndex,
                roomMatrix,
                room,
              );
              const roomImage =
                room && room.game_model && getRoomImage(room.game_model);

              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={`dungeon_container--dungeon--rooms--cell ${room ? 'content' : 'empty'} ${activeCell === `${rowIndex}-${colIndex}` ? 'active' : ''}`}
                  onClick={() => handleCellClick(rowIndex, colIndex, room)}
                >
                  {activeCell === `${rowIndex}-${colIndex}` ? (
                    <div className="active-indicator" />
                  ) : roomImage ? (
                    <div className={`room-image ${roomImage}`} />
                  ) : (
                    room?.game_model?.typeId
                  )}
                  {room && availableDirections.includes('right') && (
                    <span className="arrow_right" />
                  )}
                  {room && availableDirections.includes('down') && (
                    <span className="arrow_down" />
                  )}
                  {room && availableDirections.includes('left') && (
                    <span className="arrow_left" />
                  )}
                  {room && availableDirections.includes('up') && (
                    <span className="arrow_up" />
                  )}
                </div>
              );
            }),
          )}
        </div>
        <div className="dungeon_container--dungeon--map--level">{level}</div>
      </div>
    </div>
  );
}

export default DungeonRooms;

