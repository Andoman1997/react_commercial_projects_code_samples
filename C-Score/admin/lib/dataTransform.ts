/**
 * Data transformation utilities for converting raw API data into chart-ready formats.
 * Handles label customization, color mapping, and data point extraction.
 */

interface DataPoint {
  date: string;
  value: number;
}

interface RenamedData {
  [key: string]: DataPoint[];
}

interface ColorForLabel {
  [key: string]: string;
}

/**
 * Prepares chart data from raw API response.
 * Allows custom label renaming and color mapping for flexible visualization.
 * 
 * @param data - Raw data object with numeric properties
 * @param customRenamedData - Optional custom label mapping
 * @param customColorForLabel - Optional custom color mapping
 * @returns Chart-ready datasets with labels and colors
 */
export const prepareChartData = (
  data: any,
  customRenamedData?: RenamedData,
  customColorForLabel?: ColorForLabel,
) => {
  // Default label mapping
  const defaultRenamedData: RenamedData = {
    'High Risk Score': data?.risk,
    'High Social Rate': data?.social,
  };

  // Default color mapping
  const defaultColorForLabel: ColorForLabel = {
    'High Risk Score': '#ff6384',
    'High Social Rate': '#35a2eb',
  };

  const effectiveRenamedData = customRenamedData || defaultRenamedData;
  const effectiveColorForLabel = customColorForLabel || defaultColorForLabel;

  /**
   * Gets color for a label, falling back to default gray.
   */
  const getColorByLabel = (label: string): string =>
    effectiveColorForLabel[label] || '#c9cbcf';

  // Transform data into chart datasets
  const datasets = Object.entries(effectiveRenamedData).map(([key, value]) => ({
    label: key,
    data:
      value?.map(({ date, value }: DataPoint) => ({
        x: date.split('T')[0],
        y: value !== undefined ? value : 0,
      })) || [],
    color: getColorByLabel(key),
    cubicInterpolationMode: 'monotone',
  }));

  // Extract labels and colors for legend
  const datasetsLabel = datasets.map((dataset) => dataset.label);
  const datasetsColor = datasets.map((dataset) => dataset.color);

  return { datasets, datasetsLabel, datasetsColor };
};

