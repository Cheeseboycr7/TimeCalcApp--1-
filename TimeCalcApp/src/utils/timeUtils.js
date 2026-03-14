// Parse "HH:MM:SS" or "HH:MM" string to total seconds
export const parseTimeToSeconds = (timeStr) => {
  if (!timeStr || typeof timeStr !== 'string') return 0;
  const parts = timeStr.trim().split(':').map(Number);
  if (parts.some(isNaN)) return 0;

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    return parts[0] * 3600 + parts[1] * 60;
  }
  return parseInt(parts[0], 10) || 0;
};

// Convert total seconds to { hours, minutes, seconds }
export const secondsToComponents = (totalSeconds) => {
  const sign = totalSeconds < 0 ? -1 : 1;
  const abs = Math.abs(totalSeconds);
  return {
    sign,
    hours: Math.floor(abs / 3600),
    minutes: Math.floor((abs % 3600) / 60),
    seconds: abs % 60,
  };
};

// Format seconds to "HH:MM:SS" string
export const formatSeconds = (totalSeconds) => {
  const { sign, hours, minutes, seconds } = secondsToComponents(totalSeconds);
  const prefix = sign < 0 ? '-' : '';
  const h = String(hours).padStart(2, '0');
  const m = String(minutes).padStart(2, '0');
  const s = String(seconds).padStart(2, '0');
  return `${prefix}${h}:${m}:${s}`;
};

// Human-readable duration
export const humanDuration = (totalSeconds) => {
  const { sign, hours, minutes, seconds } = secondsToComponents(totalSeconds);
  const prefix = sign < 0 ? '-' : '';
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);
  return `${prefix}${parts.join(' ')}`;
};

// Add two time strings
export const addTimes = (t1, t2) => {
  const s1 = parseTimeToSeconds(t1);
  const s2 = parseTimeToSeconds(t2);
  return formatSeconds(s1 + s2);
};

// Subtract t2 from t1
export const subtractTimes = (t1, t2) => {
  const s1 = parseTimeToSeconds(t1);
  const s2 = parseTimeToSeconds(t2);
  return formatSeconds(s1 - s2);
};

// Multiply time by a number
export const multiplyTime = (t, factor) => {
  const s = parseTimeToSeconds(t);
  return formatSeconds(Math.round(s * factor));
};

// Divide time by a number
export const divideTime = (t, divisor) => {
  if (!divisor || divisor === 0) return '00:00:00';
  const s = parseTimeToSeconds(t);
  return formatSeconds(Math.round(s / divisor));
};

// Convert seconds to hours (decimal)
export const toDecimalHours = (totalSeconds) => {
  return (totalSeconds / 3600).toFixed(4);
};

// Convert decimal hours to seconds
export const decimalHoursToSeconds = (decHours) => {
  return Math.round(parseFloat(decHours) * 3600);
};

// Validate time input format
export const isValidTimeInput = (input) => {
  return /^\d{1,3}(:\d{0,2}(:\d{0,2})?)?$/.test(input.trim());
};

// Format date for display
export const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
