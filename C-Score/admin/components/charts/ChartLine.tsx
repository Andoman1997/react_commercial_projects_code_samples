import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Line } from 'react-chartjs-2';
import {
  CategoryScale,
  Chart as ChartJS,
  ChartDataset,
  LinearScale,
  LineElement,
  PointElement,
  Scale,
  Title,
  Tooltip,
  TooltipItem,
} from 'chart.js';
import pattern from 'patternomaly';
import { format, parseISO } from 'date-fns';
import { enUS, ru } from 'date-fns/locale';
import {
  deepMergeOptions,
  determinePeriodType,
  fillMissingDates,
  generateTimelineYTicks,
  processTimelineData,
} from './utils';
import { getCookie } from '@/lib/helpers';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
);

interface IChartLineProps {
  datasets: IExtendedChartDataset[];
  period?: { startDate: string; endDate: string };
  aspectRatio?: number;
  showTicks?: boolean;
  showYTicks?: boolean;
  showMinMax?: boolean;
  height?: number;
  options?: any;
  timeLine?: boolean;
  stepSize?: number;
}

export interface IExtendedChartData {
  x: string | Date;
  y: number | null;
}

export interface IExtendedChartDataset
  extends Omit<ChartDataset<'line'>, 'data'> {
  data: IExtendedChartData[];
  color?: string;
  borderColor?: string;
  backgroundColor?: string;
}

const SMALL_SCREEN_THRESHOLD = 768;
const MIN_PIXELS_PER_LABEL = 60;
const NEXT_LOCALE_DEFAULT = 'en';

/**
 * Custom Chart.js plugin that renders vertical value indicators on hover.
 * Handles overlap detection, min/max highlighting, and dynamic label positioning.
 */
const VerticalValuesPlugin = {
  id: 'verticalValuesPlugin',
  beforeDraw(chart: any) {
    const activeElements = chart.getActiveElements();

    const isTimeLine = chart.options.plugins.isTimeLine === true;
    const verticalValuesEnabled =
      chart.options.plugins.verticalValuesEnabled === true;

    if (
      !activeElements ||
      !activeElements.length ||
      !verticalValuesEnabled ||
      !isTimeLine
    ) {
      return;
    }

    const activePoint = activeElements[0];
    const { ctx, scales } = chart;
    const { x: xScale, y: yScale } = scales;
    const index = activePoint.index;
    const xPos = activePoint.element.x;

    const chartArea = {
      top: yScale.top + 10,
      bottom: yScale.bottom - 20,
      left: xScale.left,
      right: xScale.right,
    };

    const pointValues: Array<{
      value: number;
      color: string;
      label: string;
      isMin?: boolean;
      isMax?: boolean;
      yPosition: number;
    }> = [];

    let maxValueForDate = -Infinity;
    let minValueForDate = Infinity;

    // Collect all point values for the active date
    chart.data.datasets.forEach((dataset: any) => {
      const dataPoint = dataset.data[index];
      let value = null;

      if (dataPoint && typeof dataPoint === 'object') {
        if (dataPoint.y !== undefined && dataPoint.y !== null) {
          value = parseFloat(dataPoint.y);
        } else if (dataPoint.value !== undefined && dataPoint.value !== null) {
          value = parseFloat(dataPoint.value);
        }
      } else if (typeof dataPoint === 'number') {
        value = dataPoint;
      }

      if (value !== null && isFinite(value)) {
        const yPosition = yScale.getPixelForValue(value);

        pointValues.push({
          value,
          color:
            dataset.color ||
            dataset.borderColor ||
            dataset.backgroundColor ||
            '#666',
          label: dataset.label || 'Unnamed dataset',
          yPosition,
        });

        maxValueForDate = Math.max(maxValueForDate, value);
        minValueForDate = Math.min(minValueForDate, value);
      }
    });

    if (pointValues.length === 0) return;

    // Mark min/max values
    pointValues.forEach((point) => {
      if (point.value === maxValueForDate) point.isMax = true;
      if (point.value === minValueForDate) point.isMin = true;
    });

    pointValues.sort((a, b) => b.value - a.value);

    // Draw vertical line
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([5, 3]);
    ctx.moveTo(xPos, chartArea.top);
    ctx.lineTo(xPos, chartArea.bottom);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(150, 150, 150, 0.6)';
    ctx.stroke();
    ctx.restore();

    // Check for label overlap
    const MIN_LABEL_DISTANCE = 25;
    let hasOverlap = false;
    for (let i = 0; i < pointValues.length - 1; i++) {
      const curr = pointValues[i];
      const next = pointValues[i + 1];
      if (Math.abs(curr.yPosition - next.yPosition) < MIN_LABEL_DISTANCE) {
        hasOverlap = true;
        break;
      }
    }

    // Render labels without overlap
    if (!hasOverlap) {
      pointValues.forEach((point) => {
        const yPos = point.yPosition;

        ctx.save();
        ctx.beginPath();
        ctx.arc(xPos, yPos, point.isMin || point.isMax ? 6 : 4, 0, 2 * Math.PI);
        ctx.fillStyle = point.color;
        ctx.fill();

        if (point.isMin || point.isMax) {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = point.color;
        ctx.font =
          point.isMin || point.isMax ? 'bold 12px Arial' : '12px Arial';

        const labelPrefix = point.isMin ? 'Min: ' : point.isMax ? 'Max: ' : '';
        const labelText = `${labelPrefix}${point.label}: ${point.value.toLocaleString()}`;

        const textWidth = ctx.measureText(labelText).width;
        const textX = xPos + 8;
        const finalX =
          textX + textWidth > chartArea.right ? xPos - 8 - textWidth : textX;

        ctx.fillText(labelText, finalX, yPos);
        ctx.restore();
      });
    } else {
      // Render with spacing to avoid overlap
      const availableHeight = chartArea.bottom - chartArea.top;
      const intervals = pointValues.length + 1;
      const spacing = availableHeight / intervals;

      pointValues.forEach((point, i) => {
        const yPos = chartArea.top + spacing * (i + 1);

        // Draw connecting line if label is far from actual point
        if (Math.abs(yPos - point.yPosition) > 10) {
          ctx.save();
          ctx.beginPath();
          ctx.setLineDash([2, 2]);
          ctx.moveTo(xPos, yPos);
          ctx.lineTo(xPos - 15, point.yPosition);
          ctx.strokeStyle = point.color;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(xPos, yPos, point.isMin || point.isMax ? 6 : 4, 0, 2 * Math.PI);
        ctx.fillStyle = point.color;
        ctx.fill();

        if (point.isMin || point.isMax) {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = point.color;
        ctx.font =
          point.isMin || point.isMax ? 'bold 12px Arial' : '12px Arial';

        const labelPrefix = point.isMin ? 'Min: ' : point.isMax ? 'Max: ' : '';
        const labelText = `${labelPrefix}${point.label}: ${point.value.toLocaleString()}`;

        const textWidth = ctx.measureText(labelText).width;
        const textX = xPos + 8;
        const finalX =
          textX + textWidth > chartArea.right ? xPos - 8 - textWidth : textX;

        ctx.fillText(labelText, finalX, yPos);
        ctx.restore();
      });
    }

    // Draw legend if multiple datasets
    if (pointValues.length > 1) {
      const rightSpace = chartArea.right - xPos;
      const leftSpace = xPos - chartArea.left;
      const showOnRight = rightSpace > leftSpace && rightSpace > 150;

      const legendWidth = 120;
      const legendHeight = pointValues.length * 15 + 10;

      const legendX = showOnRight
        ? Math.min(xPos + 15, chartArea.right - legendWidth)
        : Math.max(chartArea.left, xPos - 15 - legendWidth);

      const legendY = Math.min(
        chartArea.top + 10,
        chartArea.bottom - legendHeight - 10,
      );

      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(legendX, legendY, legendWidth, legendHeight);
      ctx.restore();

      pointValues.forEach((point, i) => {
        ctx.save();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = point.color;
        ctx.font = '11px Arial';

        ctx.beginPath();
        ctx.arc(legendX + 10, legendY + 10 + i * 15, 4, 0, 2 * Math.PI);
        ctx.fill();

        ctx.fillText(point.label, legendX + 20, legendY + 10 + i * 15);
        ctx.restore();
      });
    }
  },
};

ChartJS.register(VerticalValuesPlugin);

/**
 * Custom debounce hook for performance optimization.
 * Prevents excessive function calls during rapid state changes (e.g., window resize).
 */
function useDebounce(fn: (...args: any[]) => void, delay: number) {
  const timeoutRef = useRef<number | null>(null);

  const debouncedFn = useCallback(
    (...args: any[]) => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = window.setTimeout(() => {
        fn(...args);
      }, delay);
    },
    [fn, delay],
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedFn;
}

/**
 * Advanced line chart component with timeline support, custom plugins, and responsive design.
 * Features:
 * - Automatic period type detection (days/months/quarters)
 * - Custom vertical value indicators on hover
 * - Responsive label rendering based on container width
 * - Dark/light theme support
 * - Missing date filling for continuous visualization
 */
export default function ChartLine({
  datasets,
  period,
  aspectRatio = 4.5,
  showTicks = true,
  showYTicks,
  showMinMax = false,
  height,
  options: customOptions,
  timeLine = false,
  stepSize,
}: IChartLineProps) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const [gridPattern, setGridPattern] = useState<CanvasPattern | string>(
    '#6F7594',
  );
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  const effectiveShowYTicks = showYTicks !== undefined ? showYTicks : timeLine;

  const localeFromCookie = useMemo(() => {
    return (getCookie('NEXT_LOCALE') || NEXT_LOCALE_DEFAULT) as 'ru' | 'en';
  }, []);

  const dateLocale = useMemo(() => {
    return localeFromCookie === 'ru' ? ru : enUS;
  }, [localeFromCookie]);

  const debouncedSetContainerWidth = useDebounce((width: number) => {
    setContainerWidth(width);
  }, 100);

  // Handle responsive container sizing
  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < SMALL_SCREEN_THRESHOLD);

      if (chartContainerRef.current) {
        debouncedSetContainerWidth(chartContainerRef.current.clientWidth);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    if (typeof ResizeObserver !== 'undefined' && chartContainerRef.current) {
      const observer = new ResizeObserver((entries) => {
        if (entries[0]?.target === chartContainerRef.current) {
          debouncedSetContainerWidth(entries[0].contentRect.width);
        }
      });

      observer.observe(chartContainerRef.current);
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', handleResize);
      };
    }

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initialize grid pattern and theme detection
  useEffect(() => {
    setGridPattern(pattern.draw('line-vertical', 'transparent', '#6F7594', 30));

    const detectColorScheme = () => {
      if (window.matchMedia?.('(prefers-color-scheme: dark)')?.matches) {
        setIsDarkTheme(true);
        return;
      }
      const bg = window.getComputedStyle(document.body).backgroundColor;
      const rgb = bg.match(/\d+/g);
      if (rgb) setIsDarkTheme((+rgb[0] + +rgb[1] + +rgb[2]) / 3 < 128);
    };

    detectColorScheme();

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e: MediaQueryListEvent) => setIsDarkTheme(e.matches);

    if (mq.addEventListener) {
      mq.addEventListener('change', listener);
      return () => mq.removeEventListener('change', listener);
    } else if (mq.addListener) {
      mq.addListener(listener);
      return () => mq.removeListener(listener);
    }
  }, []);

  // Determine period type based on date range
  const periodType = useMemo(() => {
    if (!period?.startDate || !period?.endDate) {
      return 'days';
    }

    try {
      const startDate = parseISO(period.startDate);
      const endDate = parseISO(period.endDate);
      return determinePeriodType(startDate, endDate);
    } catch (e) {
      console.error('Error parsing period dates:', e);
      return 'days';
    }
  }, [period]);

  // Configure tooltip styles based on theme and period type
  const tooltipStyles = useMemo(() => {
    const baseStyles = {
      borderWidth: 1,
      titleFont: { size: 12, weight: 'bold' as const },
      bodyFont: { size: 12 },
      padding: 10,
      boxPadding: 5,
      usePointStyle: true,
    };

    const timelineCallbacks = {
      title: function (tooltipItems: TooltipItem<'line'>[]) {
        if (!tooltipItems.length) return '';

        const label = tooltipItems[0].label;
        try {
          if (periodType === 'days') {
            const parts = label.split('-');
            if (parts.length === 3) {
              const date = new Date(
                parseInt(parts[0]),
                parseInt(parts[1]) - 1,
                parseInt(parts[2]),
              );
              return format(date, 'dd.MM.yyyy', { locale: dateLocale });
            }
          } else if (periodType === 'months') {
            const parts = label.split('-');
            if (parts.length === 2) {
              const date = new Date(
                parseInt(parts[0]),
                parseInt(parts[1]) - 1,
                1,
              );
              return format(date, 'LLLL yyyy', { locale: dateLocale });
            }
          } else {
            const parts = label.split('-');
            if (parts.length === 2 && parts[0].startsWith('Q')) {
              const quarter = parseInt(parts[0].substring(1));
              const year = parseInt(parts[1]);
              const romanNumerals = ['I', 'II', 'III', 'IV'];
              return `${romanNumerals[quarter - 1]} квартал ${year}`;
            }
          }
        } catch (e) {
          console.error('Error formatting tooltip date:', e);
        }
        return label;
      },
      label: function (context: any) {
        const datasetLabel = context.dataset.label || '';
        const value = context.parsed.y;
        const formattedValue =
          value !== null && isFinite(value) ? value.toLocaleString() : 'N/A';
        return `${datasetLabel}: ${formattedValue}`;
      },
    };

    return isDarkTheme
      ? {
          ...baseStyles,
          backgroundColor: 'rgba(50, 53, 70, 0.9)',
          borderColor: '#4b4d63',
          titleColor: '#ffffff',
          bodyColor: '#e4e4e4',
          callbacks: timeLine ? timelineCallbacks : undefined,
        }
      : {
          ...baseStyles,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderColor: '#e2e2e2',
          titleColor: '#333333',
          bodyColor: '#444444',
          callbacks: timeLine ? timelineCallbacks : undefined,
        };
  }, [isDarkTheme, dateLocale, periodType, timeLine]);

  // Process timeline data with aggregation
  const timelineData = useMemo(() => {
    if (!timeLine || !datasets || !datasets.length) {
      return {
        labels: [],
        datasets: [],
        dateMap: new Map(),
        minValue: 0,
        maxValue: 0,
      };
    }

    const result = processTimelineData(datasets, periodType, dateLocale);

    let minValue = Infinity;
    let maxValue = -Infinity;

    result.datasets.forEach((dataset) => {
      dataset.data.forEach((point) => {
        if (point.y !== null && isFinite(point.y as number)) {
          minValue = Math.min(minValue, point.y as number);
          maxValue = Math.max(maxValue, point.y as number);
        }
      });
    });

    if (minValue === Infinity) minValue = 0;
    if (maxValue === -Infinity) maxValue = 10;

    return {
      ...result,
      minValue,
      maxValue,
    };
  }, [timeLine, datasets, periodType, dateLocale]);

  // Calculate visible labels based on container width
  const visibleLabels = useMemo(() => {
    if (!timeLine) return [];

    const labels = timelineData.labels;
    if (!labels?.length || containerWidth <= 0) return labels;

    const availableWidth = Math.max(100, containerWidth - 80);
    const maxLabelsCanFit = Math.max(
      2,
      Math.floor(availableWidth / MIN_PIXELS_PER_LABEL),
    );

    if (labels.length <= maxLabelsCanFit || labels.length <= 2) {
      return labels;
    }

    if (periodType === 'days') {
      const everySecondLabel = labels.filter((_, i) => i % 2 === 0);

      if (everySecondLabel.length > maxLabelsCanFit) {
        const step = Math.ceil(everySecondLabel.length / maxLabelsCanFit);
        const result = everySecondLabel.filter((_, i) => i % step === 0);

        const firstLabel = labels[0];
        const lastLabel = labels[labels.length - 1];
        if (!result.includes(firstLabel)) result.unshift(firstLabel);
        if (!result.includes(lastLabel)) result.push(lastLabel);

        return result;
      }

      return everySecondLabel;
    }

    const step = Math.ceil(labels.length / maxLabelsCanFit);
    const result = [];

    result.push(labels[0]);

    for (let i = step; i < labels.length - step / 2; i += step) {
      result.push(labels[i]);
    }

    if (labels.length > 1 && !result.includes(labels[labels.length - 1])) {
      result.push(labels[labels.length - 1]);
    }

    return result;
  }, [timeLine, timelineData.labels, containerWidth, periodType]);

  // Configure scale options for timeline mode
  const scaleOptions = useMemo(() => {
    if (!timeLine) return null;

    return {
      x: {
        type: 'category' as const,
        grid: { display: false },
        border: { display: false },
        ticks: {
          padding: 18,
          color: '#6F7594',
          font: { size: 12 },
          display: showTicks,
          autoSkip: false,
          maxRotation: 0,
          minRotation: 0,
          callback: (value: any, index: number): string => {
            const label = timelineData.labels[index];
            if (!label) return '';

            if (!visibleLabels.includes(label)) return '';

            const date = timelineData.dateMap.get(label);
            if (!date) return label;

            if (periodType === 'days') {
              return format(date, 'dd.MM', { locale: dateLocale });
            } else if (periodType === 'months') {
              return format(date, 'LLL', { locale: dateLocale });
            } else {
              const quarter = Math.floor(date.getMonth() / 3) + 1;
              const year = date.getFullYear();
              const romanNumerals = ['I', 'II', 'III', 'IV'];
              return `${romanNumerals[quarter - 1]} ${year}`;
            }
          },
        },
      },
      y: {
        border: { display: false },
        grid: { color: gridPattern },
        ticks: {
          display: effectiveShowYTicks,
          padding: 18,
          color: '#6F7594',
          font: { size: 12 },
          stepSize,
          callback: (value: any): string => {
            return value.toLocaleString();
          },
        },
        afterBuildTicks: (axis: Scale) => {
          if (!effectiveShowYTicks) {
            axis.ticks = [];
            return;
          }

          const minValue = timelineData.minValue;
          const maxValue = timelineData.maxValue;

          const tickValues = generateTimelineYTicks(minValue, maxValue);

          axis.ticks = tickValues.map((val) => ({
            value: val,
            label: val.toLocaleString(),
          }));

          const range = maxValue - minValue;
          const padding = range * 0.1;

          axis.min =
            minValue > 0 ? Math.max(0, minValue - padding) : minValue - padding;
          axis.max = maxValue + padding;
        },
      },
    };
  }, [
    timeLine,
    periodType,
    gridPattern,
    showTicks,
    effectiveShowYTicks,
    stepSize,
    visibleLabels,
    timelineData,
    dateLocale,
  ]);

  // Configure chart options
  const chartOptions = useMemo(() => {
    if (timeLine && scaleOptions) {
      return {
        scales: scaleOptions,
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: 'index' as const,
        },
        plugins: {
          tooltip: tooltipStyles,
          legend: { display: false },
          verticalValuesEnabled: showMinMax,
          isTimeLine: true,
        },
      };
    } else {
      const scales = {
        x: {
          border: { display: false },
          grid: { display: false },
          ticks: {
            display: false,
            padding: 18,
            color: '#6F7594',
            font: { size: 12 },
          },
        },
        y: {
          border: { display: false },
          grid: { color: gridPattern },
          ticks: {
            padding: 18,
            color: '#6F7594',
            stepSize,
            display: effectiveShowYTicks,
            font: { size: 12 },
            callback: (value: any): string => {
              return value.toLocaleString();
            },
          },
        },
      };

      return {
        scales,
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: 'index' as const,
        },
        plugins: {
          tooltip: tooltipStyles,
          legend: { display: false },
          verticalValuesEnabled: false,
          isTimeLine: false,
        },
      };
    }
  }, [
    timeLine,
    scaleOptions,
    tooltipStyles,
    showMinMax,
    gridPattern,
    stepSize,
    effectiveShowYTicks,
  ]);

  // Prepare chart data
  const chartData = useMemo(() => {
    if (timeLine) {
      return {
        labels: timelineData.labels,
        datasets: timelineData.datasets.map((ds) => ({
          ...ds,
          borderColor: ds.color || ds.borderColor,
          backgroundColor: ds.color || ds.backgroundColor,
          tension: 0.4,
          cubicInterpolationMode: 'monotone' as const,
          pointHoverRadius: 5,
          spanGaps: true,
        })),
      };
    } else {
      if (!datasets || !datasets.length) {
        return { datasets: [] };
      }

      const filledDatasets = fillMissingDates(datasets);

      return {
        datasets: filledDatasets?.map((dataset: IExtendedChartDataset) => ({
          label: dataset.label,
          data: dataset.data,
          borderColor: dataset.color || dataset.borderColor,
          backgroundColor: dataset.color || dataset.backgroundColor,
          cubicInterpolationMode: 'monotone' as const,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 5,
          spanGaps: true,
        })),
      };
    }
  }, [timeLine, timelineData, datasets]);

  const finalOptions = useMemo(() => {
    return deepMergeOptions(chartOptions, customOptions || {});
  }, [chartOptions, customOptions]);

  if (!datasets || !datasets.length) {
    return <div ref={chartContainerRef}>No data available</div>;
  }

  return (
    <div
      ref={chartContainerRef}
      className="chart-container"
      style={{ width: '100%' }}
    >
      <Line
        options={finalOptions}
        data={chartData as any}
        style={{
          height,
          paddingRight: 30,
          paddingLeft: effectiveShowYTicks ? 10 : 30,
          paddingTop: 20,
        }}
      />
    </div>
  );
}

