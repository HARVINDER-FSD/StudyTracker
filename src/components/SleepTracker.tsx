import React, { useState } from 'react';
import { Moon, Sun, Clock, TrendingUp, Star } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { getToday, calculateSleepDuration } from '../utils/dateUtils';
import { SleepData } from '../types';

const SleepTracker: React.FC = () => {
  const [sleepData, setSleepData] = useLocalStorage<SleepData[]>('sleepData', []);
  const [selectedDate, setSelectedDate] = useState(getToday());

  const todayData = sleepData.find(s => s.date === selectedDate) || {
    date: selectedDate,
    bedTime: '',
    wakeTime: '',
    sleepDuration: 0,
    quality: 'fair' as const
  };

  const updateSleepData = (field: keyof SleepData, value: string) => {
    setSleepData(prev => {
      const existing = prev.find(s => s.date === selectedDate);
      const updatedData = {
        date: selectedDate,
        bedTime: field === 'bedTime' ? value : todayData.bedTime,
        wakeTime: field === 'wakeTime' ? value : todayData.wakeTime,
        quality: field === 'quality' ? value as SleepData['quality'] : todayData.quality,
        sleepDuration: 0
      };

      if (updatedData.bedTime && updatedData.wakeTime) {
        updatedData.sleepDuration = calculateSleepDuration(updatedData.bedTime, updatedData.wakeTime);
      }

      if (existing) {
        return prev.map(s => s.date === selectedDate ? updatedData : s);
      } else {
        return [...prev, updatedData];
      }
    });
  };

  const getWeeklyAverage = () => {
    const weekData = sleepData.filter(s => {
      const date = new Date(s.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return date >= weekAgo && s.sleepDuration > 0;
    });
    
    if (weekData.length === 0) return 0;
    return weekData.reduce((sum, s) => sum + s.sleepDuration, 0) / weekData.length;
  };

  const getSleepScore = () => {
    if (!todayData.sleepDuration) return 0;
    
    // Optimal sleep is 7-9 hours
    if (todayData.sleepDuration >= 7 && todayData.sleepDuration <= 9) return 100;
    if (todayData.sleepDuration >= 6 && todayData.sleepDuration < 7) return 80;
    if (todayData.sleepDuration >= 5 && todayData.sleepDuration < 6) return 60;
    if (todayData.sleepDuration >= 9 && todayData.sleepDuration <= 10) return 80;
    return 40;
  };

  const qualityOptions = [
    { value: 'poor', label: 'Poor', color: 'red', stars: 1 },
    { value: 'fair', label: 'Fair', color: 'orange', stars: 2 },
    { value: 'good', label: 'Good', color: 'blue', stars: 3 },
    { value: 'excellent', label: 'Excellent', color: 'green', stars: 4 }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Sleep Tracker</h2>
            <p className="text-gray-600">Monitor your sleep patterns and quality</p>
          </div>
          <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg">
            <Moon className="w-6 h-6 text-white" />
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

      {/* Sleep Time Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Moon className="w-5 h-5 text-indigo-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Bedtime</h3>
          </div>
          <input
            type="time"
            value={todayData.bedTime}
            onChange={(e) => updateSleepData('bedTime', e.target.value)}
            className="w-full px-4 py-3 text-2xl font-mono border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-2">When did you go to bed?</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Sun className="w-5 h-5 text-yellow-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Wake Time</h3>
          </div>
          <input
            type="time"
            value={todayData.wakeTime}
            onChange={(e) => updateSleepData('wakeTime', e.target.value)}
            className="w-full px-4 py-3 text-2xl font-mono border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-2">What time did you wake up?</p>
        </div>
      </div>

      {/* Sleep Duration & Score */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Sleep Duration</h3>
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
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - Math.min(todayData.sleepDuration / 8, 1))}`}
                  className="transition-all duration-500 ease-in-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {todayData.sleepDuration.toFixed(1)}
                  </div>
                  <div className="text-sm text-purple-600">hours</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Sleep Score</h3>
            <div className="text-5xl font-bold text-purple-600 mb-2">{getSleepScore()}</div>
            <div className="text-sm text-gray-500 mb-4">out of 100</div>
            <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
              getSleepScore() >= 80 ? 'bg-green-100 text-green-700' :
              getSleepScore() >= 60 ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {getSleepScore() >= 80 ? 'Excellent' :
               getSleepScore() >= 60 ? 'Good' :
               getSleepScore() >= 40 ? 'Fair' : 'Poor'}
            </div>
          </div>
        </div>
      </div>

      {/* Sleep Quality */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Sleep Quality</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {qualityOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => updateSleepData('quality', option.value)}
              className={`p-4 rounded-lg border-2 transition-all ${
                todayData.quality === option.value
                  ? `border-${option.color}-500 bg-${option.color}-50`
                  : 'border-gray-200 bg-gray-50 hover:border-gray-300'
              }`}
            >
              <div className="text-center">
                <div className="flex justify-center mb-2">
                  {Array.from({ length: option.stars }, (_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        todayData.quality === option.value
                          ? `text-${option.color}-500 fill-current`
                          : 'text-gray-400'
                      }`}
                    />
                  ))}
                </div>
                <p className={`font-medium ${
                  todayData.quality === option.value
                    ? `text-${option.color}-700`
                    : 'text-gray-700'
                }`}>
                  {option.label}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Stats */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Weekly Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Clock className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{getWeeklyAverage().toFixed(1)}h</div>
            <p className="text-sm text-gray-600">Average Sleep</p>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">7.5h</div>
            <p className="text-sm text-gray-600">Target Sleep</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <Star className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">85%</div>
            <p className="text-sm text-gray-600">Consistency</p>
          </div>
        </div>
      </div>

      {/* Sleep Tips */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
        <h3 className="text-xl font-bold mb-4">Sleep Optimization Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-2">Study Schedule Alignment</h4>
            <p className="text-indigo-100">
              Go to bed by 10:30 PM to wake up refreshed for your 8 AM training sessions.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Mind Clarity</h4>
            <p className="text-indigo-100">
              Quality sleep enhances memory consolidation and focus during study hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SleepTracker;