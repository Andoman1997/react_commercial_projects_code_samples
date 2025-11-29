import React from 'react';
import { useMediaQuery } from './useMediaQuery';

/**
 * Example usage of useMediaQuery hook
 */
const ResponsiveComponent: React.FC = () => {
  const isMobile = useMediaQuery(
    bp => `@media (max-width: 768px)`,
    { defaultMatches: false }
  );
  const isTablet = useMediaQuery(
    bp => `@media (min-width: 768px) and (max-width: 1024px)`,
    { defaultMatches: false }
  );
  const isDesktop = useMediaQuery(
    bp => `@media (min-width: 1024px)`,
    { defaultMatches: true } // Assume desktop for SSR
  );

  return (
    <div>
      {isMobile && <div>Mobile layout</div>}
      {isTablet && <div>Tablet layout</div>}
      {isDesktop && <div>Desktop layout</div>}
    </div>
  );
};

export default ResponsiveComponent;

