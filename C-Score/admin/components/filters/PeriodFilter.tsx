import { useContext, useEffect, useMemo, useState } from 'react';
import Datepicker, { DatepickerContext } from 'react-tailwindcss-datepicker';
import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import 'dayjs/locale/ru';
import 'dayjs/locale/en';
import { getCookie } from '@/lib/helpers';

dayjs.extend(weekday);

const NEXT_LOCALE_DEFAULT = 'en';

/**
 * Generates period label based on date range, matching common presets.
 * Returns localized preset names or formatted date range.
 */
const getPeriodLabel = (startDate: any, endDate: any, tCommon: any) => {
  const format = 'YYYY-MM-DD';
  const today = dayjs().format(format);
  const startDay = dayjs(startDate).format(format);
  const endDay = dayjs(endDate).format(format);

  const periods = [
    {
      label: tCommon('common_period_today'),
      start: today,
      end: today,
    },
    {
      label: tCommon('common_period_yesterday'),
      start: dayjs().subtract(1, 'day').format(format),
      end: dayjs().subtract(1, 'day').format(format),
    },
    {
      label: tCommon('common_period_lastWeek'),
      start: dayjs().subtract(6, 'day').format(format),
      end: today,
    },
    {
      label: tCommon('common_period_lastMonth'),
      start: dayjs().subtract(1, 'month').startOf('month').format(format),
      end: dayjs().subtract(1, 'month').endOf('month').format(format),
    },
    {
      label: tCommon('common_period_thisMonth'),
      start: dayjs().startOf('month').format(format),
      end: dayjs().endOf('month').format(format),
    },
    {
      label: tCommon('common_period_lastQuarter'),
      start: dayjs()
        .subtract(1, 'month')
        .month(Math.floor(dayjs().month() / 3) * 3 - 3)
        .startOf('month')
        .format(format),
      end: dayjs()
        .subtract(1, 'month')
        .month(Math.floor(dayjs().month() / 3) * 3 - 1)
        .endOf('month')
        .format(format),
    },
  ];

  const matchingPeriod = periods.find(
    (period) => period.start === startDay && period.end === endDay,
  );
  return matchingPeriod
    ? matchingPeriod.label
    : `${dayjs(startDate).format('DD.MM.YYYY')} - ${dayjs(endDate).format('DD.MM.YYYY')}`;
};

/**
 * Custom control component for datepicker that displays period label.
 */
const CustomControlComponent = ({ toggleDatepicker }: any) => {
  const { period } = useContext(DatepickerContext);

  const labelText = useMemo(
    () =>
      getPeriodLabel(
        period.start || dayjs().subtract(6, 'days').format('YYYY-MM-DD'),
        period.end || dayjs().format('YYYY-MM-DD'),
        (key: string) => key, // Simplified translation function
      ),
    [period.start, period.end],
  );

  return (
    <button
      onClick={toggleDatepicker}
      className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
    >
      {labelText}
    </button>
  );
};

/**
 * Custom footer with apply/cancel buttons.
 */
const CustomFooterComponent = ({ onApply, onCancel }: { onApply: () => void; onCancel: () => void }) => {
  const { period, changeDatepickerValue, hideDatepicker } =
    useContext(DatepickerContext);

  return (
    <div className="datepicker-footer flex items-center p-2 gap-4">
      <div className="flex-1"></div>
      <button
        onClick={onCancel}
        className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
      >
        Cancel
      </button>
      <button
        onClick={() => {
          if (period.start && period.end) {
            changeDatepickerValue({
              startDate: dayjs(period.start).format('YYYY-MM-DD'),
              endDate: dayjs(period.end).format('YYYY-MM-DD'),
            });
            hideDatepicker();
            onApply();
          }
        }}
        disabled={!(period.start && period.end)}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        Apply
      </button>
    </div>
  );
};

/**
 * Advanced date range filter component with localStorage persistence.
 * 
 * Features:
 * - Multiple filter instances with independent state
 * - localStorage persistence per filter name
 * - Preset shortcuts (today, yesterday, last week, etc.)
 * - Localized date formatting
 * - Custom control and footer components
 * 
 * This component is useful for dashboards where users need to filter
 * data by date ranges, with the ability to save preferences.
 */
export default function PeriodFilter({
  setValue,
  value,
  filterName,
}: {
  setValue: any;
  value: any;
  filterName: string;
}) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const initialLastWeekValue = useMemo(() => {
    const lastWeekStart = dayjs().subtract(6, 'days').format('YYYY-MM-DD');
    const lastWeekEnd = dayjs().format('YYYY-MM-DD');
    return { startDate: lastWeekStart, endDate: lastWeekEnd };
  }, []);

  // Initialize with default value if none provided
  useEffect(() => {
    if (!value || !value.startDate || !value.endDate) {
      setValue(initialLastWeekValue);
    }
  }, [value, setValue, initialLastWeekValue]);

  const localStorageKey = 'all_date_filters';

  // Load from or save to localStorage
  useEffect(() => {
    if (value && value.startDate && value.endDate) {
      const allFilters = JSON.parse(
        localStorage.getItem(localStorageKey) || '{}',
      );
      allFilters[filterName] = value;
      localStorage.setItem(localStorageKey, JSON.stringify(allFilters));
    } else {
      const allFilters = JSON.parse(
        localStorage.getItem(localStorageKey) || '{}',
      );
      const savedValue = allFilters[filterName];
      if (savedValue) {
        setValue(savedValue);
      } else {
        setValue(initialLastWeekValue);
      }
    }
    setIsLoading(false);
  }, [value, setValue, filterName, initialLastWeekValue]);

  const handleValueChange = (newValue: any) => {
    const allFilters =
      JSON.parse(localStorage.getItem(localStorageKey) as any) || {};
    allFilters[filterName] = newValue;
    localStorage.setItem(localStorageKey, JSON.stringify(allFilters));
    setValue(newValue);
  };

  const localeFromCookie = (getCookie('NEXT_LOCALE') || NEXT_LOCALE_DEFAULT) as
    | 'ru'
    | 'en';

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-[100%]">
      <Datepicker
        i18n={localeFromCookie}
        value={value || initialLastWeekValue}
        onChange={handleValueChange}
        useRange={true}
        controlComponent={CustomControlComponent}
        footerComponent={({ hideDatepicker, changeDatepickerValue }) => (
          <CustomFooterComponent
            onApply={() => {}}
            onCancel={hideDatepicker}
          />
        )}
        showFooter={true}
        showShortcuts={true}
        containerClassName="relative"
        configs={{
          shortcuts: {
            common_period_today: {
              text: 'Today',
              period: {
                start: dayjs().format('YYYY-MM-DD'),
                end: dayjs().format('YYYY-MM-DD'),
              },
            },
            common_period_yesterday: {
              text: 'Yesterday',
              period: {
                start: dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
                end: dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
              },
            },
            lastWeek: {
              text: 'Last 7 days',
              period: {
                start: dayjs().subtract(6, 'days').format('YYYY-MM-DD'),
                end: dayjs().format('YYYY-MM-DD'),
              },
            },
            thisMonth: {
              text: 'This month',
              period: {
                start: dayjs().startOf('month').format('YYYY-MM-DD'),
                end: dayjs().endOf('month').format('YYYY-MM-DD'),
              },
            },
            lastMonth: {
              text: 'Last month',
              period: {
                start: dayjs()
                  .subtract(1, 'month')
                  .startOf('month')
                  .format('YYYY-MM-DD'),
                end: dayjs()
                  .subtract(1, 'month')
                  .endOf('month')
                  .format('YYYY-MM-DD'),
              },
            },
            lastQuarter: {
              text: 'Last quarter',
              period: {
                start: dayjs()
                  .subtract(1, 'month')
                  .month(Math.floor(dayjs().month() / 3) * 3 - 3)
                  .startOf('month')
                  .format('YYYY-MM-DD'),
                end: dayjs()
                  .subtract(1, 'month')
                  .month(Math.floor(dayjs().month() / 3) * 3 - 1)
                  .endOf('month')
                  .format('YYYY-MM-DD'),
              },
            },
          },
        }}
      />
    </div>
  );
}

