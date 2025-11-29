import { Tooltip } from '@chakra-ui/react';
import { Geography } from 'react-simple-maps';
import { FC, memo } from 'react';

/**
 * Memoized geography component for map rendering.
 * Handles country styling, hover states, and tooltip display.
 */
export const GeographyComponent: FC<any> = memo(
  ({ geo, countryData, hasData }) => (
    <Tooltip
      label={countryData ? countryData.join('\n') : ''}
      key={geo.rsmKey}
      placement="top"
      bg="gray.700"
      whiteSpace="pre-line"
      color="white"
      hasArrow
      isDisabled={!hasData}
    >
      <Geography
        key={geo.rsmKey}
        geography={geo}
        style={{
          default: {
            fill: hasData ? '#323C5E' : '#87A6FB17',
            stroke: '#46578899',
            strokeWidth: 0.5,
            outline: 'none',
          },
          hover: {
            fill: '#1D4ED8',
            stroke: '#1D4ED8',
            strokeWidth: 0.5,
            outline: 'none',
          },
          pressed: { outline: 'none' },
        }}
      />
    </Tooltip>
  ),
);

