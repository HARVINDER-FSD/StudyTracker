import React, { useState } from 'react';
import { Target, Shield, Clock, Smartphone, CheckCircle, Circle, Calendar } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { getToday } from '../utils/dateUtils';
import { DisciplineData } from '../types';

const DisciplineTracker: React.FC = () => {
  const [disciplineData, setDisciplineData] = useLocalStorage<DisciplineData[]>('disciplineData', []);
  const [selectedDate, setSelectedDate] = useState(getToday());

  const todayData = disciplineData.find(d => d.date === selectedDate) || {
    date: selectedDate,
    noMB: false,
    screenTimeLimit: false,
    noSocialDistraction: false,
    fitnessActivity: false
  };

  const updateDisciplineData = (field: keyof DisciplineData, value: boolean) => {
    setDisciplineData(prev => {
      const existing = prev.find(d => d.date === selectedDate);
      if (existing) {
        return prev.map(d => d.date === selectedDate 
          ? { ...d, [field]: value }
          : d
        );
      } else {
        return [...prev, {
          date: selectedDate,
          noMB: field === 'noMB' ? value : false,
          screenTimeLimit: field === 'screenTimeLimit' ? value : false,
          noSocialDistraction: field === 'noSocialDistraction' ? value : false,
          fitnessActivity: field === 'fitnessActivity' ? value : false
        }];
      }
    });
  };

  const getDisciplineScore = () => {
    const goals = ['noMB', 'screenTimeLimit', 'noSocialDistraction', 'fitnessActivity'];
    const completed = goals.filter(goal => todayData[goal as keyof DisciplineData]).length;
    return { completed, total: goals.length };
  };

  const getStreakData = () => {
    const sortedData = [...disciplineData].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    let currentStreak = 0;
    
    for (const data of sortedData) {
      const score = getDisciplineScoreForData(data);
      if (score.completed >= 3) {
        currentStreak++;
      } else {
        break;
      }
    }
    
    return currentStreak;
  };

  const getDisciplineScoreForData = (data: DisciplineData) => {
    const goals = ['noMB', 'screenTimeLimit', 'noSocialDistraction', 'fitnessActivity'];
    const completed = goals.filter(goal => data[goal as keyof DisciplineData]).length;
    return { completed, total: goals.length };
  };

  const disciplineGoals = [
    {
      id: 'noMB',
      title: 'No MB',
      description: 'Maintain abstinence until January',
      icon: Shield,
      color: 'red',
      value: todayData.noMB
    },
    {
      id: 'screenTimeLimit',
      title: 'Screen Time Limit',
      description: 'No unnecessary screen time during study hours',
      icon: Smartphone,
      color: 'blue',
      value: todayData.screenTimeLimit
    },
    {
      id: 'noSocialDistraction',
      title: 'No Social Distraction',
      description: 'Avoid social media and distractions',
      icon: Clock,
      color: 'orange',
      value: todayData.noSocialDistraction
    },
    {
      id: 'fitnessActivity',
      title: 'Fitness Activity',
      description: 'Complete daily physical activity',
      icon: Target,
      color: 'green',
      value: todayData.fitnessActivity
    }
  ];

  const score = getDisciplineScore();
  const streak = getStreakData();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Discipline Tracker</h2>
            <p className="text-gray-600">Build consistency and self-control</p>
          </div>
          <div className="p-3 bg-gradient-to-r from-red-500 to-purple-600 rounded-lg">
            <Target className="w-6 h-6 text-white" />
          </div>
        </div>

        {/* Date Selector */}
        <div className="mt-6">
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
            Select Date
          </label>
          <input
            type="date"
            id="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            min="2024-08-08"
            max="2024-09-15"
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Daily Score & Streak */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Daily Discipline Score</h3>
            <div className="relative w-32 h-32 mx-auto mb-4">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#E5E7EB"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#8B5CF6"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - score.completed / score.total)}`}
                  className="transition-all duration-500 ease-in-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {score.completed}/{score.total}
                  </div>
                  <div className="text-sm text-purple-600 font-medium">
                    {Math.round((score.completed / score.total) * 100)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Current Streak</h3>
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Calendar className="w-8 h-8 text-green-600" />
              <span className="text-4xl font-bold text-gray-900">{streak}</span>
            </div>
            <p className="text-gray-600">
              {streak === 0 ? 'Start your streak today!' : 
               streak === 1 ? 'Great start! Keep going.' :
               streak < 7 ? 'Building momentum!' :
               'Excellent consistency!'}
            </p>
          </div>
        </div>
      </div>

      {/* Discipline Goals */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Daily Goals</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {disciplineGoals.map((goal) => {
            const Icon = goal.icon;
            const colorClasses = {
              red: 'bg-red-50 border-red-200 text-red-700',
              blue: 'bg-blue-50 border-blue-200 text-blue-700',
              orange: 'bg-orange-50 border-orange-200 text-orange-700',
              green: 'bg-green-50 border-green-200 text-green-700'
            };

            return (
              <div
                key={goal.id}
                className={`p-6 rounded-lg border-2 transition-all ${
                  goal.value
                    ? `${colorClasses[goal.color as keyof typeof colorClasses]} border-opacity-100`
                    : 'bg-gray-50 border-gray-200 text-gray-700'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${
                      goal.value ? colorClasses[goal.color as keyof typeof colorClasses] : 'bg-gray-100'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{goal.title}</h4>
                      <p className="text-sm opacity-75 mt-1">{goal.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => updateDisciplineData(goal.id as keyof DisciplineData, !goal.value)}
                    className="p-1 transition-colors"
                  >
                    {goal.value ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : (
                      <Circle className="w-6 h-6 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress History */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Weekly Progress</h3>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            const dateString = date.toISOString().split('T')[0];
            const dayData = disciplineData.find(d => d.date === dateString);
            const dayScore = dayData ? getDisciplineScoreForData(dayData) : { completed: 0, total: 4 };
            const percentage = (dayScore.completed / dayScore.total) * 100;

            return (
              <div key={i} className="text-center">
                <div
                  className={`w-full h-16 rounded-lg mb-2 ${
                    percentage >= 75 ? 'bg-green-500' :
                    percentage >= 50 ? 'bg-yellow-500' :
                    percentage >= 25 ? 'bg-orange-500' :
                    percentage > 0 ? 'bg-red-500' : 'bg-gray-200'
                  }`}
                  title={`${dayScore.completed}/${dayScore.total} goals completed`}
                />
                <p className="text-xs text-gray-600">
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Motivation Section */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl shadow-sm p-6 text-white">
        <h3 className="text-xl font-bold mb-4">Daily Motivation</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-2">Mind Clarity</h4>
            <p className="text-purple-100">
              Every disciplined choice strengthens your willpower and brings crystal clear focus to your studies.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Goal Achievement</h4>
            <p className="text-purple-100">
              Consistency in small habits leads to extraordinary results. Stay committed to your vision.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisciplineTracker;