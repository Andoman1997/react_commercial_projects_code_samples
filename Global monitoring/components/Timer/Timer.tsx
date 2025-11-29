import React, { useEffect, useMemo, useState } from 'react';
import { differenceInSeconds } from 'date-fns';

interface ITimer {
  deadline: any;
  page?: string;
}

/**
 * Real-time countdown timer component with:
 * - Precise time calculations using date-fns
 * - Automatic updates every second
 * - Memoized countdown calculations
 * - Zero-padding for display
 */
export const zeroPad = (num: number) => String(num).padStart(2, '0');

export const Timer: React.FC<ITimer> = ({ deadline, page }) => {
  const ONE_DAY = 60 * 60 * 24;
  const ONE_HOUR = 60 * 60;
  const ONE_MINUTE = 60;

  if (!deadline) return null;

  const [currentTime, setCurrentTime] = useState(new Date().getTime());

  // Calculate difference in seconds
  const diffInSeconds = differenceInSeconds(deadline, currentTime);

  // Memoized countdown calculation to prevent unnecessary recalculations
  const getCountDown = () => {
    if (diffInSeconds <= 1) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
      };
    }
    
    const days = Math.floor(diffInSeconds / ONE_DAY);
    const hours = Math.floor((diffInSeconds - days * ONE_DAY) / ONE_HOUR);
    const minutes = Math.floor(
      (diffInSeconds - days * ONE_DAY - hours * ONE_HOUR) / ONE_MINUTE,
    );
    const seconds =
      diffInSeconds - days * ONE_DAY - hours * ONE_HOUR - minutes * ONE_MINUTE;
    
    return {
      days,
      hours,
      minutes,
      seconds,
    };
  };

  const countdown = useMemo(getCountDown, [diffInSeconds]);

  // Update timer every second
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      setCurrentTime(now);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {page === 'Lot' ? (
        <div>
          <span>{zeroPad(countdown.days * 24 + countdown.hours)}</span>
          <span>:</span>
          <span>{zeroPad(countdown.minutes)}</span>
          <span>:</span>
          <span>{zeroPad(countdown.seconds)}</span>
        </div>
      ) : (
        <div>
          <span>{zeroPad(countdown.days * 24 + countdown.hours)}:</span>
          <span>{zeroPad(countdown.minutes)}:</span>
          <span>{zeroPad(countdown.seconds)}</span>
        </div>
      )}
    </>
  );
};

