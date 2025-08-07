import React from 'react';
import { BookOpen, Droplets, Moon, Target, Calendar, Clock } from 'lucide-react';
import ProgressCard from './ProgressCard';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { generateSchedule } from '../data/schedule';
import { getToday, getWeekday } from '../utils/dateUtils';
import { Subject, WaterIntake, SleepData, DisciplineData } from '../types';

const Dashboard: React.FC = () => {
  const [subjects] = useLocalStorage<Subject[]>('subjects', []);
  const [waterIntake] = useLocalStorage<WaterIntake[]>('waterIntake', []);
  const [sleepData] = useLocalStorage<SleepData[]>('sleepData', []);
  const [disciplineData] = useLocalStorage<DisciplineData[]>('disciplineData', []);

  const schedule = generateSchedule();
  const today = getToday();
  const todaySchedule = schedule.find(s => s.date === today);
  const todayWater = waterIntake.find(w => w.date === today);
  const todaySleep = sleepData.find(s => s.date === today);
  const todayDiscipline = disciplineData.find(d => d.date === today);

  const totalQuestionsCompleted = subjects.reduce((total, subject) => total + subject.questionsCompleted, 0);
  const totalQuestions = subjects.reduce((total, subject) => total + subject.totalQuestions, 0);
  
  const waterProgress = todayWater ? todayWater.glasses : 0;
  const sleepQuality = todaySleep ? todaySleep.quality : 'fair';
  
  const disciplineScore = todayDiscipline 
    ? Object.values(todayDiscipline).filter(val => typeof val === 'boolean' && val).length - 1 // exclude date
    : 0;

  return (
    <div className="space-y-8">
      {/* Today's Overview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Today's Overview</h2>
            <p className="text-gray-600">{getWeekday(today)}, {new Date(today).toLocaleDateString()}</p>
          </div>
          <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
            <Calendar className="w-6 h-6 text-white" />
          </div>
        </div>

        {todaySchedule && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">Today's Subject</h3>
                <p className="text-lg font-bold" style={{ color: todaySchedule.subject.color }}>
                  {todaySchedule.subject.name}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">{todaySchedule.studyTime}</span>
                </div>
                {todaySchedule.specialSchedule && (
                  <p className="text-sm text-purple-600 font-medium mt-1">
                    {todaySchedule.specialSchedule}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ProgressCard
          title="Questions Completed"
          value={totalQuestionsCompleted}
          target={totalQuestions}
          trend="up"
          trendValue="On track"
          color="blue"
          icon={<BookOpen className="w-5 h-5" />}
        />
        <ProgressCard
          title="Water Intake"
          value={waterProgress}
          target={18}
          trend={waterProgress >= 18 ? 'up' : 'neutral'}
          trendValue={`${Math.round((waterProgress / 18) * 100)}%`}
          color="blue"
          icon={<Droplets className="w-5 h-5" />}
        />
        <ProgressCard
          title="Sleep Quality"
          value={sleepQuality.charAt(0).toUpperCase() + sleepQuality.slice(1)}
          trend="up"
          trendValue="Improving"
          color="purple"
          icon={<Moon className="w-5 h-5" />}
        />
        <ProgressCard
          title="Discipline Score"
          value={`${disciplineScore}/4`}
          trend={disciplineScore >= 3 ? 'up' : disciplineScore >= 2 ? 'neutral' : 'down'}
          trendValue={`${Math.round((disciplineScore / 4) * 100)}%`}
          color="green"
          icon={<Target className="w-5 h-5" />}
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors">
            <BookOpen className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-blue-700">Log Study</p>
          </button>
          <button className="p-4 bg-cyan-50 hover:bg-cyan-100 rounded-lg border border-cyan-200 transition-colors">
            <Droplets className="w-6 h-6 text-cyan-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-cyan-700">Add Water</p>
          </button>
          <button className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg border border-purple-200 transition-colors">
            <Moon className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-purple-700">Log Sleep</p>
          </button>
          <button className="p-4 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-colors">
            <Target className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-green-700">Update Goals</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;