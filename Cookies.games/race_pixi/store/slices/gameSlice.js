import { createSlice } from '@reduxjs/toolkit';

/**
 * Redux slice for game state management.
 * Handles all game-related state including sprites, player position,
 * game status, and scoring.
 */
const gameSlice = createSlice({
  name: 'game',
  initialState: {
    level: 1,
    startGameTime: null,
    endGameTime: null,
    fuelCollected: 0,
    energy: 100,
    energySprites: [],
    boxSprites: [],
    coneSprites: [],
    score: 0,
    scoreSprites: [],
    distance: 0,
    playerX: 0,
    playerY: 0,
    lane: 1,
    speed: 5,
    isGameOver: false,
    isGameStarted: false,
    isPaused: false,
    isFirstVisit: !localStorage.getItem('isFirstVisit'),
  },
  reducers: {
    initGameState: state => {
      state.isGameStarted = true;
      state.isGameOver = false;
      state.energy = 100;
      state.energySprites = [];
      state.score = 0;
      state.distance = 0;
      state.speed = 5;
      state.isPaused = false;
      state.boxSprites = [];
      state.coneSprites = [];
      state.scoreSprites = [];
      state.energySprites = [];
      state.level = 1;
    },
    setEnergy: (state, action) => {
      state.energy = action.payload;
    },
    setEnergySprites: (state, action) => {
      state.energySprites = action.payload;
    },
    setBoxSprites: (state, action) => {
      state.boxSprites = action.payload;
    },
    setConeSprites: (state, action) => {
      state.coneSprites = action.payload;
    },
    setScore: (state, action) => {
      state.score = action.payload;
    },
    setScoreSprites: (state, action) => {
      state.scoreSprites = action.payload;
    },
    setDistance: (state, action) => {
      state.distance = action.payload;
    },
    setPlayerX: (state, action) => {
      state.playerX = action.payload;
    },
    setPlayerY: (state, action) => {
      state.playerY = action.payload;
    },
    setLane: (state, action) => {
      state.lane = action.payload;
    },
    setIsGameOver: (state, action) => {
      state.isGameOver = action.payload;
    },
    setIsGameStarted: (state, action) => {
      state.isGameStarted = action.payload;
    },
    setIsPaused: (state, action) => {
      state.isPaused = action.payload;
    },
  },
});

export const {
  initGameState,
  setEnergy,
  setEnergySprites,
  setBoxSprites,
  setConeSprites,
  setScore,
  setScoreSprites,
  setDistance,
  setPlayerX,
  setPlayerY,
  setLane,
  setIsGameOver,
  setIsGameStarted,
  setIsPaused,
} = gameSlice.actions;

export default gameSlice.reducer;

