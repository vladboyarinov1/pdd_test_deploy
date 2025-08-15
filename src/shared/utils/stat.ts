export const getSafePercent = (success: number, total: number): number => {
  if (!total || isNaN(total) || isNaN(success)) return 0;
  return Math.round((success / total) * 100);
};
