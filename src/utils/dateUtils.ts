export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const getDateRange = (startDate: string, endDate: string): string[] => {
  const dates = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
    dates.push(formatDate(new Date(dt)));
  }
  
  return dates;
};

export const getWeekday = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { weekday: 'long' });
};

export const isWeekend = (dateString: string): boolean => {
  const day = getWeekday(dateString);
  return day === 'Saturday' || day === 'Sunday';
};

export const calculateSleepDuration = (bedTime: string, wakeTime: string): number => {
  const bed = new Date(`2000-01-01T${bedTime}`);
  const wake = new Date(`2000-01-01T${wakeTime}`);
  
  if (wake < bed) {
    wake.setDate(wake.getDate() + 1);
  }
  
  return (wake.getTime() - bed.getTime()) / (1000 * 60 * 60);
};

export const getToday = (): string => {
  return formatDate(new Date());
};