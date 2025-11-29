import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';

/**
 * Custom styled date picker with animated calendar transitions.
 * Features keyframe animations for smooth calendar appearance/disappearance.
 */
export const CustomDatePickerStyled = styled(DesktopDatePicker)<{
  disabled?: boolean;
  marginBottom?: string;
  borderColor?: string;
  height?: string;
  width?: string;
  paddingTop?: string;
  isSelect?: boolean;
  isVisible?: boolean;
}>`
  label {
    left: 7px;
  }

  .MuiInputLabel-root {
    top: 15px;
    color: #7f80aa;
  }

  .MuiInputLabel-root.Mui-focused {
    color: #7f80aa;
  }

  margin-bottom: ${({ marginBottom }) => marginBottom};
  padding-top: ${({ paddingTop }) => paddingTop};

  .MuiOutlinedInput-input {
    margin-top: ${({ isSelect }) => (isSelect ? '15px' : '0')};
  }

  .MuiInputBase-root {
    height: ${({ height }) => height || '44px'};
    width: ${({ width }) => width || '420px'};
    padding: 12px 20px 12px 6px;
    background: #fff;
    border-radius: 16px;
    overflow: hidden;
    color: ${({ isSelect }) => (isSelect ? '#1E2057' : '#7f80aa')};
    font-size: 16px;
    font-weight: ${({ isSelect }) => (isSelect ? '600' : '500')};
    line-height: 24px;
    border: 1px solid #eaeaef;
  }

  .MuiDateCalendar-root {
    width: ${({ width }) => width || '420px'};
  }

  .MuiOutlinedInput-root.Mui-focused {
    fieldset {
      border: none;
    }
  }

  .MuiOutlinedInput-notchedOutline {
    border: none;
    ${({ disabled }) => disabled && 'cursor: not-allowed;'}
  }
`;

/**
 * Keyframe animation for calendar slide-in effect
 */
export const slideCalendar = keyframes`
  0% {
    opacity: 0;
    transform: translateY(-10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
`;

/**
 * Keyframe animation for calendar slide-out effect
 */
export const slideCalendarReverse = keyframes`
  0% {
    opacity: 1;
    height: 376px;
  }
  50% {
    opacity: 0;
  }
  100% {
    opacity: 0;
    height: 0;
  }
`;

