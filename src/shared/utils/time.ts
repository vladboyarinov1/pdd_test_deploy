export const timeToSeconds = (timeString: string): number => {
  if (!timeString) return 0;

  const parts = timeString.split(':').map((part) => parseInt(part, 10));

  try {
    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
    return 0;
  } catch {
    console.error('Invalid time format:', timeString);
    return 0;
  }
};
