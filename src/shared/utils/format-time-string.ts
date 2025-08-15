export const formatTime = (time: number | string): string => {
  const timeString =
    typeof time === 'number' ? convertSecondsToHMS(time) : time;
  const [hours, minutes, seconds] = timeString.split(':');
  if (hours === '00') {
    return `${minutes}:${seconds}`;
  }
  return timeString;
};

const convertSecondsToHMS = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hrs, mins, secs].map((v) => v.toString().padStart(2, '0')).join(':');
};
