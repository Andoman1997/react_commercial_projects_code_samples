import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRequest } from '../hooks/useRequest';
import { setOpenMap } from '../store/reducer/Slices/SlicesMap';
import characterImage from '../assets/character.png';
import './mapWorld.scss';

/**
 * Interactive world map component with pathfinding, character animation,
 * and map manipulation (drag, zoom, pan).
 * 
 * Features:
 * - Pre-computed pathfinding between locations
 * - Smooth character animation using requestAnimationFrame
 * - Drag-to-pan and wheel-to-zoom map controls
 * - Real-time location updates from server
 */
const MapWorld = () => {
  const dispatch = useDispatch();
  const userDataLocation = useSelector(
    (state) => state.allUserData.data.h_location,
  );
  const [requestSend] = useRequest();

  // Map objects (locations and intermediate waypoints)
  const [objects, setObjects] = useState([
    {
      id: 'loc.1',
      x: 28,
      y: 11,
      width: '5%',
      height: '5%',
      color: 'transparent',
      name: 'Location 1',
    },
    {
      id: 'loc.2',
      x: 32,
      y: 23,
      width: '5%',
      height: '5%',
      color: 'transparent',
      name: 'Location 2',
    },
    {
      id: 'loc.3',
      x: 20,
      y: 20,
      width: '5%',
      height: '5%',
      color: 'transparent',
      name: 'Location 3',
    },
    {
      id: 'loc.4',
      x: 41.5,
      y: 21,
      width: '5%',
      height: '5%',
      color: 'transparent',
      name: 'Location 4',
    },
    {
      id: 'loc.5',
      x: 36.5,
      y: 33,
      width: '5%',
      height: '5%',
      color: 'transparent',
      name: 'Location 5',
    },
    // Intermediate waypoints for pathfinding
    { id: 'C', x: 31.5, y: 19, width: '6px', height: '6px', color: 'transparent' },
    { id: 'D', x: 32.5, y: 21, width: '6px', height: '6px', color: 'transparent' },
    { id: 'A', x: 27, y: 15.5, width: '6px', height: '6px', color: 'transparent' },
    { id: 'B', x: 25, y: 17, width: '6px', height: '6px', color: 'transparent' },
    { id: 'E', x: 35, y: 29, width: '6px', height: '6px', color: 'transparent' },
    { id: 'F', x: 36, y: 32, width: '6px', height: '6px', color: 'transparent' },
    { id: 'G', x: 39, y: 28, width: '6px', height: '6px', color: 'transparent' },
    { id: 'J', x: 40.4, y: 24, width: '6px', height: '6px', color: 'transparent' },
    { id: 'U', x: 39, y: 20, width: '6px', height: '6px', color: 'transparent' },
    { id: 'Y', x: 35.4, y: 17, width: '6px', height: '6px', color: 'transparent' },
  ]);

  const initLocation = objects.find(
    (e) => e.id === userDataLocation?.placeId,
  );

  const [character, setCharacter] = useState({
    id: initLocation?.id || 'loc.1',
    x: `calc(${initLocation?.x || 28}% + 1.2vw)`,
    y: `calc(${initLocation?.y || 11}% + 0.4vw)`,
    width: '1vw',
    height: '1vw',
    color: 'transparent',
    target: null,
    currentRoute: [],
    currentLocation: { x: 28, y: 13 },
  });

  const [isPaused, setIsPaused] = useState(false);
  const [activeBack, setActiveBack] = useState(false);
  const [closeButton, setCloseButton] = useState(true);

  const currentLocation = useRef({ x: 10, y: 30 });
  const animationRef = useRef(null);
  const stopTimeout = useRef(null);

  /**
   * Pre-computed pathfinding table for all location pairs.
   * Returns the path array for a given start and target location.
   */
  const findPath = (startId, targetId) => {
    const paths = [
      ['loc.1', 'C', 'D', 'loc.2'],
      ['loc.1', 'C', 'D', 'loc.2', 'E', 'F', 'loc.5'],
      ['loc.1', 'A', 'B', 'loc.3'],
      ['loc.1', 'Y', 'U', 'loc.4'],
      ['loc.2', 'D', 'C', 'loc.1'],
      ['loc.2', 'E', 'F', 'loc.5'],
      ['loc.2', 'D', 'C', 'loc.1', 'A', 'B', 'loc.3'],
      ['loc.2', 'E', 'F', 'loc.5', 'G', 'J', 'loc.4'],
      ['loc.3', 'B', 'A', 'loc.1'],
      ['loc.3', 'B', 'A', 'loc.1', 'C', 'D', 'loc.2'],
      ['loc.4', 'U', 'Y', 'loc.1', 'A', 'B', 'loc.3'],
      ['loc.3', 'B', 'A', 'loc.1', 'Y', 'U', 'loc.4'],
      ['loc.3', 'B', 'A', 'loc.1', 'C', 'D', 'loc.2', 'E', 'F', 'loc.5'],
      ['loc.4', 'U', 'Y', 'loc.1'],
      ['loc.4', 'U', 'Y', 'loc.1', 'A', 'B', 'loc.3'],
      ['loc.4', 'J', 'G', 'loc.5'],
      ['loc.4', 'J', 'G', 'loc.5', 'F', 'E', 'loc.2'],
      ['loc.5', 'F', 'E', 'loc.2'],
      ['loc.5', 'F', 'E', 'loc.2', 'D', 'C', 'loc.1'],
      ['loc.5', 'F', 'E', 'loc.2', 'D', 'C', 'loc.1', 'A', 'B', 'loc.3'],
      ['loc.5', 'G', 'J', 'loc.4'],
    ];

    return (
      paths.find(
        (path) => path[0] === startId && path[path.length - 1] === targetId,
      ) || []
    );
  };

  /**
   * Calculates route from current location to target, converting
   * path IDs to pixel coordinates.
   */
  const calculateRoute = (targetId) => {
    const startId = character.id;
    const path = findPath(startId, targetId);

    if (path.length > 0) {
      const route = path
        .map((pointId) => {
          const obj = objects.find((obj) => obj.id === pointId);
          if (obj.name === undefined) {
            return obj ? { x: `${obj.x}%`, y: `${obj.y}%` } : null;
          } else {
            return obj
              ? {
                  x: `calc(${obj.x}% + 1.2vw)`,
                  y: `calc(${obj.y}% + 0.4vw)`,
                }
              : null;
          }
        })
        .filter(Boolean);

      return route;
    } else {
      console.log('No path found between locations');
      return [];
    }
  };

  /**
   * Smooth character animation using requestAnimationFrame.
   * Interpolates character position along route segments, respecting
   * server-provided travel time.
   */
  const moveCharacter = (route) => {
    let currentSegmentStartTime = Date.now();

    const move = () => {
      if (isPaused) {
        animationRef.current = requestAnimationFrame(move);
        return;
      }

      const currentTime = Date.now();
      const elapsed = currentTime - currentSegmentStartTime;
      const time =
        +(userDataLocation?.finish_time * 1000 - currentTime) /
        (route.length - 1);
      const progress = Math.min(1, elapsed / time);

      if (progress === 1) {
        if (route.length === 0) {
          cancelAnimationFrame(animationRef.current);
          return;
        }
        route.shift();
        currentSegmentStartTime = currentTime;
      }

      const currentPoint = route[0];

      if (currentPoint) {
        setCharacter((prevCharacter) => ({
          ...prevCharacter,
          x: currentPoint.x,
          y: currentPoint.y,
        }));

        currentLocation.current = {
          x: currentPoint.x,
          y: currentPoint.y,
        };

        animationRef.current = requestAnimationFrame(move);
      }
    };

    animationRef.current = requestAnimationFrame(move);
  };

  useEffect(() => {
    if (character.currentRoute.length > 0) {
      moveCharacter(character.currentRoute);
    }
    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [character.currentRoute, isPaused]);

  /**
   * Handles location click, sends move request to server,
   * and calculates route for animation.
   */
  const handleObjectClick = (targetId) => {
    requestSend
      .sendData('RequestLocationMove', { dest_id: targetId })
      .then((resp) => {
        if (resp[0].$type === 4) {
          return;
        } else {
          setCloseButton(false);

          const route = calculateRoute(targetId);

          if (route.length > 0) {
            setCharacter((prevCharacter) => ({
              ...prevCharacter,
              id: targetId,
              target: null,
              currentRoute: route,
            }));
          }
        }
      });
  };

  // Map drag and zoom state
  const [mapState, setMapState] = useState({
    scale: 1,
    position: { x: 0, y: 0 },
    isDragging: false,
    origin: { x: 0, y: 0 },
  });

  const handleMouseDown = (e) => {
    setMapState((prevState) => ({
      ...prevState,
      isDragging: true,
      origin: { x: e.clientX, y: e.clientY },
    }));
  };

  const handleMouseMove = (e) => {
    if (!mapState.isDragging) return;

    const newX = mapState.position.x + (e.clientX - mapState.origin.x);
    const newY = mapState.position.y + (e.clientY - mapState.origin.y);

    setMapState((prevState) => ({
      ...prevState,
      position: { x: newX, y: newY },
      origin: { x: e.clientX, y: e.clientY },
    }));
  };

  const handleMouseUp = () => {
    setMapState((prevState) => ({
      ...prevState,
      isDragging: false,
    }));
  };

  const handleWheel = (e) => {
    const newScale = mapState.scale + e.deltaY * -0.01;
    const scale = Math.min(Math.max(1, newScale), 2.2);

    setMapState((prevState) => ({
      ...prevState,
      scale,
    }));
  };

  const mapStyle = {
    transform: `translate(${mapState.position.x}px, ${mapState.position.y}px) scale(${mapState.scale})`,
  };

  const objectStyle = (object) => ({
    left: `${object.x}%`,
    top: `${object.y}%`,
    width: `calc(${object.width})`,
    height: `calc(${object.height})`,
    backgroundColor: object.color,
  });

  const closeMap = () => {
    dispatch(setOpenMap(false));
  };

  useEffect(() => {
    setActiveBack(true);
    clearTimeout(stopTimeout.current);
    stopTimeout.current = setTimeout(() => {
      setActiveBack(false);
    }, 500);
  }, [animationRef.current]);

  // Initialize route if destination exists
  useEffect(() => {
    if (!!userDataLocation?.targetPlaceId) {
      setCloseButton(false);

      const route = calculateRoute(userDataLocation?.targetPlaceId);

      if (route.length > 0) {
        setCharacter((prevCharacter) => ({
          ...prevCharacter,
          id: userDataLocation?.targetPlaceId,
          target: null,
          currentRoute: route,
        }));
      }
    }
  }, []);

  return (
    <div
      className="map"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      {closeButton && (
        <div className="map__close" onClick={() => closeMap()}>
          ×
        </div>
      )}
      <div
        className={`map--content ${activeBack && 'PENone'}`}
        style={mapStyle}
      >
        <div className="map--content--inner">
          <div className="map--content--inner--map" />
        </div>
        {objects.map((object) => (
          <div
            key={object.id}
            className={`map-object ${object.id === character.id ? 'characterMap' : ''}`}
            onClick={() => handleObjectClick(object.id)}
            style={objectStyle(object)}
            name={object.name}
            id={object.id}
          />
        ))}
        <div
          className="map-object characterMap"
          style={{
            left: character.x,
            top: character.y,
            width: character.width,
            height: character.height,
            backgroundColor: character.color,
          }}
        >
          <img src={characterImage} alt="" />
        </div>
      </div>
    </div>
  );
};

export default MapWorld;

