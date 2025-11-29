import React from 'react';
import { Timer } from './Timer';

/**
 * Example usage of Timer component
 */
const TimerExample: React.FC = () => {
  // Deadline: 2 hours from now
  const deadline = new Date(Date.now() + 2 * 60 * 60 * 1000);

  return (
    <div>
      <h3>Time remaining:</h3>
      <Timer deadline={deadline} page="Lot" />
    </div>
  );
};

export default TimerExample;

