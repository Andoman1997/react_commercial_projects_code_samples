import { useEffect, useState } from 'react';
import useWindowDimensions from './useWindowDimensions';

/**
 * Hook that tracks window dimensions and provides responsive sizing.
 * Updates dimensions on window resize events.
 */
const useResize = () => {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const [dimensions, setDimensions] = useState({
    width: windowWidth,
    height: windowHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return {
    dimensions,
  };
};

export default useResize;

