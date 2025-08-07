import React, { useState } from 'react';
import { Droplets, Plus, Minus, Target, TrendingUp } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { getToday } from '../utils/dateUtils';
import { WaterIntake } from '../types';

const HealthTracker: React.FC = () => {
  const [waterIntake, setWaterIntake] = useLocalStorage<WaterIntake[]>('waterIntake', []);
  const [selectedDate, setSelectedDate] = useState(getToday());

  const todayWater = waterIntake.find(w => w.date === selectedDate) || { date: selectedDate, glasses: 0, target: 18 };

  const updateWaterIntake = (increment: boolean) => {
    setWaterIntake(prev => {
      const existing = prev.find(w => w.date === selectedDate);
      if (existing) {
        return prev.map(w => w.date === selectedDate 
          ? { 
              ...w, 
              glasses: increment 
                ? Math.min(w.glasses + 1, 25) 
                : Math.max(w.glasses - 1, 0) 
            }
          : w
        );
      } else {
        return [...prev, {
          date: selectedDate,
          glasses: increment ? 1 : 0,
          target: 18
        }];
      }
    });
  };

  const getWeeklyAverage = () => {
    const weekData = waterIntake.filter(w => {
      const date = new Date(w.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return date >= weekAgo;
    });
    
    if (weekData.length === 0) return 0;
    return Math.round(weekData.reduce((sum, w) => sum + w.glasses, 0) / weekData.length);
  };

  const getProgress = () => {
    return Math.min((todayWater.glasses / todayWater.target) * 100, 100);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Health Tracker</h2>
            <p className="text-gray-600">Monitor your daily health habits</p>
          </div>
          <div className="p-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg">
            <Droplets className="w-6 h-6 text-white" />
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
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Water Intake Tracker */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Water Intake</h3>
          <div className="flex items-center space-x-2 text-cyan-600">
            <Target className="w-5 h-5" />
            <span className="font-medium">{todayWater.target} glasses/day</span>
          </div>
        </div>

        {/* Progress Circle */}
        <div className="flex items-center justify-center mb-8">
          <div className="relative w-48 h-48">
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
                stroke="#06B6D4"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 40}`}
                strokeDashoffset={`${2 * Math.PI * 40 * (1 - getProgress() / 100)}`}
                className="transition-all duration-500 ease-in-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900">
                  {todayWater.glasses}
                </div>
                <div className="text-sm text-gray-500">of {todayWater.target}</div>
                <div className="text-lg font-medium text-cyan-600">
                  {Math.round(getProgress())}%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center space-x-8">
          <button
            onClick={() => updateWaterIntake(false)}
            disabled={todayWater.glasses === 0}
            className="p-4 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Minus className="w-6 h-6 text-gray-600" />
          </button>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-cyan-600 mb-1">
              {todayWater.glasses}
            </div>
            <div className="text-sm text-gray-500">glasses</div>
          </div>
          
          <button
            onClick={() => updateWaterIntake(true)}
            disabled={todayWater.glasses >= 25}
            className="p-4 rounded-full bg-cyan-100 hover:bg-cyan-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Plus className="w-6 h-6 text-cyan-600" />
          </button>
        </div>

        {/* Water Glass Visualization */}
        <div className="mt-8">
          <p className="text-sm font-medium text-gray-700 mb-4">Daily Progress</p>
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: todayWater.target }, (_, i) => (
              <div
                key={i}
                className={`h-8 rounded-lg border-2 flex items-center justify-center ${
                  i < todayWater.glasses
                    ? 'bg-cyan-500 border-cyan-500'
                    : 'bg-gray-100 border-gray-300'
                }`}
              >
                <Droplets 
                  className={`w-4 h-4 ${
                    i < todayWater.glasses ? 'text-white' : 'text-gray-400'
                  }`} 
                />
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Average */}
        <div className="mt-8 p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Weekly Average</p>
              <p className="text-2xl font-bold text-cyan-600">{getWeeklyAverage()} glasses</p>
            </div>
            <div className="flex items-center space-x-2 text-green-600">
              <TrendingUp className="w-5 h-5" />
              <span className="font-medium">Improving</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hydration Tips */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Hydration Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">Morning Boost</h4>
            <p className="text-sm text-blue-700">Start your day with 2-3 glasses of water to kickstart your metabolism.</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-800 mb-2">Study Sessions</h4>
            <p className="text-sm text-green-700">Drink water regularly during study breaks to maintain focus and concentration.</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <h4 className="font-semibold text-purple-800 mb-2">Pre-Meal</h4>
            <p className="text-sm text-purple-700">Have a glass of water 30 minutes before meals for better digestion.</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
            <h4 className="font-semibold text-orange-800 mb-2">Evening Wind-down</h4>
            <p className="text-sm text-orange-700">Complete your intake by 7 PM to avoid disrupting your sleep cycle.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthTracker;