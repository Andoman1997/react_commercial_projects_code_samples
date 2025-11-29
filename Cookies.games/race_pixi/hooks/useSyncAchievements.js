import { useState, useCallback } from 'react';

/**
 * Hook for synchronizing game achievements with backend.
 * Handles async data submission with loading and error states.
 * Sanitizes distance values to prevent precision issues.
 * 
 * Expected requestData format:
 * {
 *   resourcesCollected: number,
 *   coinsCollected: number,
 *   distanceTraveled: number,
 *   playDuration: number
 * }
 */
const useSyncAchievements = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const syncAchievements = useCallback(async (requestData = {}) => {
    const sessionId = localStorage.getItem('session_id');
    const token = localStorage.getItem('token');

    if (!sessionId && !token) return;

    setLoading(true);

    try {
      const { distanceTraveled, ...requestWithoutDistance } = requestData;

      const requestBody = {
        session_id: sessionId,
        token,
        distance_traveled: Number(distanceTraveled.toFixed(1)),
        ...requestWithoutDistance,
      };

      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/achievements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      return response.json();
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    syncAchievements,
    loading,
    error,
  };
};

export default useSyncAchievements;

