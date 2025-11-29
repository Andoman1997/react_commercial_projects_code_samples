import { createTheme } from '@mui/material';
import { slideCalendar } from './CustomDatePicker';

/**
 * Creates a custom MUI theme for the date picker with:
 * - Custom calendar animations
 * - Styled month/year selectors
 * - Custom scrollbar styling
 * - Responsive layout adjustments
 */
export const createCustomDatePickerTheme = (
  calendarWidth: string,
  calendarHeight: string,
  calendarPadding: string,
  calendarPositionBottom: string,
  calendarPositionTop: string,
) =>
  createTheme({
    typography: {
      fontFamily: 'Montserrat, sans-serif',
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            position: 'absolute',
            bottom: calendarPositionBottom,
            top: calendarPositionTop,
            left: 0,
            borderRadius: '16px',
            width: calendarWidth || '360px',
            height: calendarHeight,
            padding: calendarPadding,
            border: '1px solid #EAEAEF',
            boxShadow: 'none',
            animation: `${slideCalendar} 0.3s ease-in-out`,

            '& .MuiPickersDay-today': {
              backgroundColor: '#F1F1F6',
              border: 'none',
            },

            '& .MuiDateCalendar-root': {
              width: '100%',
              margin: 0,
              animation: `${slideCalendar} 0.3s ease-in-out`,
            },

            '& .MuiDayCalendar-weekContainer': {
              justifyContent: 'space-between',
            },

            '& .MuiDayCalendar-header': {
              justifyContent: 'space-between',
              borderBottom: '1px solid #EAEAEF',
            },

            '& .MuiMonthCalendar-root': {
              width: '100%',
              padding: 0,
              borderTop: '1px solid #EAEAEF',
              paddingTop: '12px',
              color: '#1E2057',
            },

            '& .MuiPickersMonth-monthButton': {
              fontSize: '12px',
              lineHeight: '16px',
              fontWeight: '500',
              color: '#1E2057',
              width: '92px',
              height: '48px',
              borderRadius: '24px',
            },

            '& .MuiPickersMonth-monthButton:hover': {
              background: '#F1F1F6',
            },

            '& .MuiPickersMonth-monthButton.Mui-selected': {
              background: '#FD6E08 !important',
              color: '#FFF',
            },

            '& .MuiYearCalendar-root': {
              width: '100%',
              padding: 0,
              borderTop: '1px solid #EAEAEF',
              paddingTop: '12px',
              color: '#1E2057',
            },

            '& .MuiYearCalendar-root::-webkit-scrollbar': {
              width: '4px',
            },

            '& .MuiYearCalendar-root::-webkit-scrollbar-thumb': {
              backgroundColor: '#7F80AA',
              borderRadius: '8px',
            },

            '& .MuiYearCalendar-root::-webkit-scrollbar-track': {
              backgroundColor: 'transparent',
            },

            '& .MuiPickersYear-yearButton': {
              fontSize: '12px',
              lineHeight: '16px',
              fontWeight: '500',
              color: '#1E2057',
              width: '56px',
              height: '40px',
              borderRadius: '24px',
            },

            '& .MuiPickersYear-yearButton.Mui-selected': {
              background: '#FD6E08 !important',
              color: '#FFF',
            },
          },
        },
      },
      MuiTypography: {
        styleOverrides: {
          root: {
            '&.MuiDayCalendar-weekDayLabel': {
              fontSize: '12px',
              lineHeight: '16px',
              fontWeight: '600',
              color: '#7F80AA',
            },
          },
        },
      },
    },
  });

