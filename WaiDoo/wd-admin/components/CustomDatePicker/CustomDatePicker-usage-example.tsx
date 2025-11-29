/**
 * CustomDatePicker - Animated Date Selection Component
 * 
 * Demonstrates a custom-styled date picker with:
 * - Keyframe animations for calendar transitions
 * - Custom MUI theme configuration
 * - Responsive layout and styling
 */

import React from 'react';
import { ThemeProvider } from '@mui/material';
import { CustomDatePickerStyled } from './CustomDatePicker';
import { createCustomDatePickerTheme } from './DatePickerTheme';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

function DatePickerExample() {
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);

  const customTheme = createCustomDatePickerTheme(
    '420px', // calendarWidth
    'auto', // calendarHeight
    '24px', // calendarPadding
    'auto', // calendarPositionBottom
    'auto', // calendarPositionTop
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <ThemeProvider theme={customTheme}>
        <CustomDatePickerStyled
          label='Select Date'
          value={selectedDate}
          onChange={newValue => setSelectedDate(newValue)}
          width='420px'
          height='44px'
        />
      </ThemeProvider>
    </LocalizationProvider>
  );
}

export default DatePickerExample;

