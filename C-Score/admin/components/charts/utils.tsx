import { IExtendedChartDataset } from './ChartLine';
import { format, Locale, parseISO } from 'date-fns';
import dayjs from 'dayjs';

/**
 * Fills missing dates in datasets to ensure continuous time series visualization.
 * Useful for line charts where gaps in data should be visually represented as zero values.
 */
export const fillMissingDates = (
  datasets: IExtendedChartDataset[],
): IExtendedChartDataset[] => {
  return datasets.map((dataset) => {
    if (!dataset.data || dataset.data.length === 0) {
      return dataset;
    }

    const sortedData = dataset.data.sort(
      (a, b) => new Date(a.x).getTime() - new Date(b.x).getTime(),
    );

    if (sortedData.length === 0) {
      return { ...dataset, data: [] };
    }

    const startDate = new Date(sortedData[0].x);
    const endDate = new Date(sortedData[sortedData.length - 1].x);

    const dateRange = [];
    for (
      let date = new Date(startDate);
      date <= endDate;
      date.setDate(date.getDate() + 1)
    ) {
      dateRange.push(new Date(date).toISOString().split('T')[0]);
    }

    const filledData = dateRange.map((date) => {
      const existingData = dataset.data.find((data) => data.x === date);
      return existingData ? existingData : { x: date, y: 0 };
    });

    return {
      ...dataset,
      data: filledData,
    };
  });
};

/**
 * Groups time series data by day, handling multiple datasets and ensuring proper alignment.
 * Returns sorted labels, aligned dataset values, and original dates for rendering.
 */
export const groupDatesByDay = (datasets: any[]) => {
  const labels: string[] = [];
  const datasetValues: Record<string, Array<number | null>> = {};
  const originalDates: Date[] = [];

  datasets.forEach((dataset) => {
    const datasetName = dataset.label || 'default';
    datasetValues[datasetName] = [];

    dataset.data.forEach((point: any) => {
      if (!point.date) return;

      let date: Date;
      try {
        date =
          typeof point.date === 'string'
            ? new Date(point.date)
            : (point.date as Date);

        if (isNaN(date.getTime())) return;
      } catch (e) {
        return;
      }

      const dateStr = date.toISOString().split('T')[0];

      if (!labels.includes(dateStr)) {
        labels.push(dateStr);
        originalDates.push(date);
      }

      const index = labels.indexOf(dateStr);

      while (datasetValues[datasetName].length <= index) {
        datasetValues[datasetName].push(null);
      }

      datasetValues[datasetName][index] = point.value;
    });
  });

  // Sort labels chronologically
  const sortedIndices = labels
    .map((label, index) => ({ label, index }))
    .sort((a, b) => a.label.localeCompare(b.label))
    .map((item) => item.index);

  const sortedLabels = sortedIndices.map((index) => labels[index]);
  const sortedDates = sortedIndices.map((index) => originalDates[index]);

  // Reorder values to match sorted labels
  Object.keys(datasetValues).forEach((dataset) => {
    datasetValues[dataset] = sortedIndices.map((index) =>
      index < datasetValues[dataset].length
        ? datasetValues[dataset][index]
        : null,
    );
  });

  return {
    labels: sortedLabels,
    datasetValues,
    originalDates: sortedDates,
  };
};

/**
 * Groups time series data by month, aggregating daily values.
 * For months with multiple values, takes the maximum value.
 */
export const groupDatesByMonth = (datasets: any[], locale: Locale) => {
  const monthLabels: string[] = [];
  const datasetValues: Record<string, Array<number | null>> = {};
  const originalDates: Date[] = [];

  datasets.forEach((dataset) => {
    const datasetName = dataset.label || 'default';
    datasetValues[datasetName] = [];

    dataset.data.forEach((point: any) => {
      if (!point.date) return;

      let date: Date;
      try {
        date =
          typeof point.date === 'string'
            ? new Date(point.date)
            : (point.date as Date);

        if (isNaN(date.getTime())) return;
      } catch (e) {
        return;
      }

      const year = date.getFullYear();
      const month = date.getMonth();
      const monthLabel = `${year}-${String(month + 1).padStart(2, '0')}`;

      if (!monthLabels.includes(monthLabel)) {
        monthLabels.push(monthLabel);
        originalDates.push(new Date(year, month, 1));
      }

      const index = monthLabels.indexOf(monthLabel);

      while (datasetValues[datasetName].length <= index) {
        datasetValues[datasetName].push(null);
      }

      // For months with multiple values, use the maximum
      const currentValue = datasetValues[datasetName][index];
      datasetValues[datasetName][index] =
        currentValue !== null
          ? Math.max(currentValue, point.value)
          : point.value;
    });
  });

  // Sort labels chronologically
  const sortedIndices = monthLabels
    .map((label, index) => ({ label, index }))
    .sort((a, b) => a.label.localeCompare(b.label))
    .map((item) => item.index);

  const sortedLabels = sortedIndices.map((index) => monthLabels[index]);
  const sortedDates = sortedIndices.map((index) => originalDates[index]);

  // Reorder values to match sorted labels
  Object.keys(datasetValues).forEach((dataset) => {
    datasetValues[dataset] = sortedIndices.map((index) =>
      index < datasetValues[dataset].length
        ? datasetValues[dataset][index]
        : null,
    );
  });

  return {
    labels: sortedLabels,
    datasetValues,
    originalDates: sortedDates,
  };
};

/**
 * Groups time series data by quarters, aggregating monthly values.
 * For quarters with multiple values, takes the maximum value.
 */
export const groupDatesByQuarters = (datasets: any[], locale: Locale) => {
  const quarterLabels: string[] = [];
  const datasetValues: Record<string, Array<number | null>> = {};
  const originalDates: Date[] = [];

  datasets.forEach((dataset) => {
    const datasetName = dataset.label || 'default';
    datasetValues[datasetName] = [];

    dataset.data.forEach((point: any) => {
      if (!point.date) return;

      let date: Date;
      try {
        date =
          typeof point.date === 'string'
            ? new Date(point.date)
            : (point.date as Date);

        if (isNaN(date.getTime())) return;
      } catch (e) {
        return;
      }

      const year = date.getFullYear();
      const month = date.getMonth();
      const quarter = Math.floor(month / 3) + 1;
      const quarterLabel = `Q${quarter}-${year}`;

      if (!quarterLabels.includes(quarterLabel)) {
        quarterLabels.push(quarterLabel);
        originalDates.push(new Date(year, (quarter - 1) * 3, 1));
      }

      const index = quarterLabels.indexOf(quarterLabel);

      while (datasetValues[datasetName].length <= index) {
        datasetValues[datasetName].push(null);
      }

      // For quarters with multiple values, use the maximum
      const currentValue = datasetValues[datasetName][index];
      datasetValues[datasetName][index] =
        currentValue !== null
          ? Math.max(currentValue, point.value)
          : point.value;
    });
  });

  // Sort labels chronologically (by year, then quarter)
  const sortedIndices = quarterLabels
    .map((label, index) => ({ label, index }))
    .sort((a, b) => {
      const [q1, y1] = a.label.split('-');
      const [q2, y2] = b.label.split('-');

      if (y1 !== y2) return parseInt(y1) - parseInt(y2);
      return q1.localeCompare(q2);
    })
    .map((item) => item.index);

  const sortedLabels = sortedIndices.map((index) => quarterLabels[index]);
  const sortedDates = sortedIndices.map((index) => originalDates[index]);

  // Reorder values to match sorted labels
  Object.keys(datasetValues).forEach((dataset) => {
    datasetValues[dataset] = sortedIndices.map((index) =>
      index < datasetValues[dataset].length
        ? datasetValues[dataset][index]
        : null,
    );
  });

  return {
    labels: sortedLabels,
    datasetValues,
    originalDates: sortedDates,
  };
};

/**
 * Determines the appropriate time period granularity based on date range.
 * Automatically selects days, months, or quarters for optimal visualization.
 */
export const determinePeriodType = (
  startDate: Date,
  endDate: Date,
): 'days' | 'months' | 'quarters' => {
  const diffDays = dayjs(endDate).diff(dayjs(startDate), 'day');

  if (diffDays >= 365) {
    return 'quarters';
  } else if (diffDays <= 31) {
    return 'days';
  } else {
    return 'months';
  }
};

/**
 * Processes timeline data for chart visualization, handling aggregation by period type.
 * Supports days, months, and quarters with proper date formatting and value aggregation.
 */
export const processTimelineData = (
  datasets: IExtendedChartDataset[],
  periodType: 'days' | 'months' | 'quarters',
  dateLocale: Locale,
) => {
  const allDates: Date[] = [];
  const labelsMap = new Map<string, Date>();
  const values: Record<string, Record<string, number | null>> = {};

  // Process each dataset
  datasets.forEach((dataset) => {
    const label = dataset.label || 'unnamed';
    values[label] = {};

    dataset.data?.forEach((point) => {
      if (!point || point.y === null) return;

      let date: Date;
      try {
        date =
          typeof point.x === 'string' ? parseISO(point.x) : (point.x as Date);
      } catch (e) {
        console.error('Invalid date:', point.x);
        return;
      }

      // Generate key based on period type
      let key: string;
      if (periodType === 'days') {
        key = format(date, 'yyyy-MM-dd');
      } else if (periodType === 'months') {
        key = format(date, 'yyyy-MM');
      } else {
        // quarters
        const quarter = Math.floor(date.getMonth() / 3) + 1;
        key = `Q${quarter}-${date.getFullYear()}`;
      }

      // Store date for this label
      if (!labelsMap.has(key)) {
        labelsMap.set(key, date);
        allDates.push(date);
      }

      // Aggregate values for months and quarters
      if (periodType !== 'days') {
        if (values[label][key] !== undefined && values[label][key] !== null) {
          values[label][key] =
            (values[label][key] as number) + (point.y as number);
        } else {
          values[label][key] = point.y;
        }
      } else {
        // For days, just store the value
        values[label][key] = point.y;
      }
    });
  });

  // Sort labels chronologically
  const sortedLabels = Array.from(labelsMap.keys()).sort();

  // Generate processed datasets
  const processedDatasets = datasets.map((dataset) => {
    const label = dataset.label || 'unnamed';
    return {
      ...dataset,
      data: sortedLabels.map((key) => ({
        x: key,
        y: values[label]?.[key] !== undefined ? values[label][key] : null,
      })),
    };
  });

  return {
    labels: sortedLabels,
    datasets: processedDatasets,
    dateMap: labelsMap,
  };
};

/**
 * Rounds values for timeline Y-axis scale based on magnitude.
 * Ensures clean, readable tick labels for charts with varying value ranges.
 */
export const roundValueForTimelineScale = (value: number): number => {
  if (!isFinite(value) || value === 0) return 0;

  const absValue = Math.abs(value);
  const valueStr = Math.floor(absValue).toString();
  const length = valueStr.length;

  // Don't round 1-2 digit numbers
  if (length <= 2) return Math.round(value);

  // Round 3-digit numbers to nearest 10
  if (length === 3) {
    return Math.round(value / 10) * 10;
  }

  // Round 4-digit numbers to nearest 100
  if (length === 4) {
    return Math.round(value / 100) * 100;
  }

  // For 5+ digit numbers, round to appropriate magnitude
  const divisor = Math.pow(10, length - 2);
  return Math.round(value / divisor) * divisor;
};

/**
 * Generates evenly distributed Y-axis tick values for timeline charts.
 * Creates 5 tick points (min, 3 intermediate, max) with proper rounding.
 */
export const generateTimelineYTicks = (
  minValue: number,
  maxValue: number,
): number[] => {
  if (minValue >= maxValue) {
    return [0, 2, 4, 6, 8, 10];
  }

  const range = maxValue - minValue;
  const step = range / 4; // 5 points: min, 3 intermediate, max

  return [
    minValue,
    minValue + step,
    minValue + 2 * step,
    minValue + 3 * step,
    maxValue,
  ].map(roundValueForTimelineScale);
};

/**
 * Deep merges chart configuration options, handling nested plugin configurations.
 * Useful for extending default chart options with custom overrides.
 */
export const deepMergeOptions = (defaultOptions: any, customOptions: any) => {
  if (!customOptions) return defaultOptions;

  const result = { ...defaultOptions };

  for (const key in customOptions) {
    if (Object.prototype.hasOwnProperty.call(customOptions, key)) {
      if (
        key === 'plugins' &&
        typeof customOptions[key] === 'object' &&
        customOptions[key] !== null &&
        typeof defaultOptions[key] === 'object' &&
        defaultOptions[key] !== null
      ) {
        result[key] = deepMergeOptions(defaultOptions[key], customOptions[key]);
      } else {
        result[key] = customOptions[key];
      }
    }
  }

  return result;
};

