import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ComposableMap, Geographies } from 'react-simple-maps';
import chartMapCountries from './ChartMap.json';
import { countryNameToCodeMap } from '@/lib/helpers';
import Card from '@/components/ui/Card';
import MapWidgetSummaryCard from '@/view/dashboard/components/map/MapWidgetSummaryCard';
import { GeographyComponent } from '@/components/charts/ChartMap/Geography';
import Loader from '@/components/common/Loader';
import { useLocale } from '@/config/LocaleContext';
import { CountrySchema } from '@/src/api/types/DashboardTypes';
import { IDatePeriod } from '@/types/dashboard';

interface IStatSummaryMap {
  [key: string]: CountrySchema;
}

/**
 * Interactive world map component with responsive scaling and data visualization.
 * Features:
 * - Dynamic map scaling based on viewport width
 * - Country data lookup and tooltip display
 * - Responsive layout with summary cards
 * - Memoized for performance optimization
 */
const ChartMap = React.memo(
  ({
    statSummary,
    isLoading,
    datePeriod,
  }: {
    statSummary: CountrySchema[];
    isLoading: boolean;
    datePeriod: IDatePeriod;
  }) => {
    const { tDashboard, tCommon } = useLocale();

    const [scale, setScale] = useState<number>(210);

    // Create lookup map for O(1) country data access
    const statSummaryMap: IStatSummaryMap = useMemo(() => {
      const map: IStatSummaryMap = {};
      statSummary?.forEach((item) => {
        map[item.country] = item;
      });
      return map;
    }, [statSummary]);

    // Memoized country data finder with translation support
    const findCountryData = useCallback(
      (countryName: string): string[] | null => {
        const countryCode = countryNameToCodeMap[countryName];
        const countryData = statSummaryMap[countryCode];
        return countryData
          ? [
              `${tCommon('common_country')}: ${countryData.country}`,
              `${tDashboard('dashboard_statSummary_allCount')}: ${countryData.all_count}`,
              `${tDashboard('dashboard_statSummary_suspiciousTraffic')}: ${countryData.suspicious_traffic}`,
              `${tDashboard('dashboard_statSummary_profitableTraffic')}: ${countryData.profitable_traffic}`,
            ]
          : null;
      },
      [statSummaryMap, tCommon, tDashboard],
    );

    // Responsive scaling calculation
    useEffect(() => {
      const calculateScale = (width: number) => {
        const minWidth = 768;
        const maxWidth = 1800;

        const minScale = 140;
        const maxScale = 200;

        // Normalize width to 0-1 range
        const normalizedWidth = Math.min(
          Math.max((width - minWidth) / (maxWidth - minWidth), 0),
          1,
        );

        return minScale + (maxScale - minScale) * normalizedWidth;
      };

      const updateScale = () => {
        const width = window.innerWidth;
        setScale(calculateScale(width));
      };

      window.addEventListener('resize', updateScale);
      updateScale();

      return () => window.removeEventListener('resize', updateScale);
    }, []);

    return (
      <Card
        className="flex flex-col 2xl:flex-row overflow-hidden"
        style={{ padding: 0 }}
      >
        {isLoading ? (
          <div className="flex justify-center items-center w-full h-full min-h-[300px]">
            <Loader />
          </div>
        ) : (
          <>
            <div className="flex-1 self-center w-full min-w-0 min-h-[300px] flex items-center justify-center overflow-hidden">
              <ComposableMap
                projectionConfig={{ scale }}
                style={{ width: '100%', height: 'auto', maxHeight: 480 }}
              >
                <Geographies geography={chartMapCountries}>
                  {({ geographies }) =>
                    geographies.map((geo) => {
                      const countryName = geo.properties.name;
                      const countryData = findCountryData(countryName);
                      const hasData = !!countryData;
                      return (
                        <GeographyComponent
                          key={geo.rsmKey}
                          geo={geo}
                          countryData={countryData}
                          hasData={hasData}
                        />
                      );
                    })
                  }
                </Geographies>
              </ComposableMap>
            </div>

            <div className="max-h-[481px] w-full 2xl:max-w-[480px] overflow-y-auto overflow-x-hidden no-scrollbar">
              <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-1 gap-2.5 p-4">
                {statSummary?.map((country: CountrySchema) => (
                  <MapWidgetSummaryCard
                    key={country.country}
                    data={country}
                    datePeriod={datePeriod}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </Card>
    );
  },
);

ChartMap.displayName = 'ChartMap';

export default ChartMap;

