import { subjects } from './subjects';
import { getDateRange, isWeekend } from '../utils/dateUtils';
import { DaySchedule } from '../types';

export const generateSchedule = (): DaySchedule[] => {
  const startDate = '2024-08-08';
  const endDate = '2024-09-15';
  const dates = getDateRange(startDate, endDate);
  
  const schedule: DaySchedule[] = dates.map((date, index) => {
    const subjectIndex = index % 3;
    const currentSubject = subjects[subjectIndex];
    const weekend = isWeekend(date);
    
    let studyTime = '2:30 PM - 7:00 PM';
    let specialSchedule = '';
    
    if (weekend) {
      if (date.includes('Saturday') || new Date(date).getDay() === 6) {
        studyTime = '8:00 AM - 12:00 PM & 4:00 PM - 8:00 PM';
        specialSchedule = 'Saturday Extended Schedule';
      } else {
        studyTime = '8:00 AM - 12:00 PM';
        specialSchedule = 'Sunday Morning + 4hr Ride';
      }
    }
    
    return {
      date,
      subject: currentSubject,
      studyTime,
      isWeekend: weekend,
      specialSchedule
    };
  });
  
  return schedule;
};