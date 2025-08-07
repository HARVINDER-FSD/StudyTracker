import React, { useState } from 'react';
import { BookOpen, Plus, Minus, CheckCircle, Circle } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { generateSchedule } from '../data/schedule';
import { subjects as initialSubjects } from '../data/subjects';
import { getToday } from '../utils/dateUtils';
import { Subject, DailyProgress } from '../types';

const StudyTracker: React.FC = () => {
  const [subjects, setSubjects] = useLocalStorage<Subject[]>('subjects', initialSubjects);
  const [dailyProgress, setDailyProgress] = useLocalStorage<DailyProgress[]>('dailyProgress', []);
  const [selectedDate, setSelectedDate] = useState(getToday());

  const schedule = generateSchedule();
  const selectedSchedule = schedule.find(s => s.date === selectedDate);
  const todayProgress = dailyProgress.find(p => p.date === selectedDate);

  const updateQuestionCount = (subjectId: string, increment: boolean) => {
    setSubjects(prev => prev.map(subject => {
      if (subject.id === subjectId) {
        const newCount = increment 
          ? Math.min(subject.questionsCompleted + 1, subject.totalQuestions)
          : Math.max(subject.questionsCompleted - 1, 0);
        return { ...subject, questionsCompleted: newCount };
      }
      return subject;
    }));

    // Update daily progress
    const questionsAnsweredToday = subjects.find(s => s.id === subjectId)?.questionsCompleted || 0;
    setDailyProgress(prev => {
      const existing = prev.find(p => p.date === selectedDate);
      if (existing) {
        return prev.map(p => p.date === selectedDate 
          ? { ...p, questionsAnswered: increment ? questionsAnsweredToday + 1 : questionsAnsweredToday - 1 }
          : p
        );
      } else {
        return [...prev, {
          date: selectedDate,
          studyCompleted: false,
          questionsAnswered: increment ? 1 : 0,
          waterGoalMet: false,
          disciplineScore: 0
        }];
      }
    });
  };

  const toggleStudyComplete = () => {
    setDailyProgress(prev => {
      const existing = prev.find(p => p.date === selectedDate);
      if (existing) {
        return prev.map(p => p.date === selectedDate 
          ? { ...p, studyCompleted: !p.studyCompleted }
          : p
        );
      } else {
        return [...prev, {
          date: selectedDate,
          studyCompleted: true,
          questionsAnswered: 0,
          waterGoalMet: false,
          disciplineScore: 0
        }];
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Study Tracker</h2>
            <p className="text-gray-600">Track your daily study progress</p>
          </div>
          <div className="p-3 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg">
            <BookOpen className="w-6 h-6 text-white" />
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
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Today's Subject */}
      {selectedSchedule && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">
              {selectedDate === getToday() ? "Today's" : "Selected Day's"} Subject
            </h3>
            <button
              onClick={toggleStudyComplete}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                todayProgress?.studyCompleted
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {todayProgress?.studyCompleted ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <Circle className="w-4 h-4" />
              )}
              <span>{todayProgress?.studyCompleted ? 'Completed' : 'Mark Complete'}</span>
            </button>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-2xl font-bold" style={{ color: selectedSchedule.subject.color }}>
                  {selectedSchedule.subject.name}
                </h4>
                <p className="text-gray-600 mt-1">{selectedSchedule.studyTime}</p>
                {selectedSchedule.specialSchedule && (
                  <p className="text-sm text-purple-600 font-medium mt-2">
                    {selectedSchedule.specialSchedule}
                  </p>
                )}
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900">
                  {selectedSchedule.subject.questionsCompleted}/{selectedSchedule.subject.totalQuestions}
                </div>
                <p className="text-sm text-gray-500">Questions</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subject Progress */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {subjects.map((subject) => (
          <div key={subject.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">{subject.name}</h3>
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: subject.color }}
              />
            </div>

            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Progress</span>
                <span>{subject.questionsCompleted}/{subject.totalQuestions}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full transition-all duration-300"
                  style={{ 
                    backgroundColor: subject.color,
                    width: `${(subject.questionsCompleted / subject.totalQuestions) * 100}%`
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => updateQuestionCount(subject.id, false)}
                disabled={subject.questionsCompleted === 0}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Minus className="w-4 h-4 text-gray-600" />
              </button>
              
              <span className="text-2xl font-bold text-gray-900">
                {subject.questionsCompleted}
              </span>
              
              <button
                onClick={() => updateQuestionCount(subject.id, true)}
                disabled={subject.questionsCompleted === subject.totalQuestions}
                className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Plus className="w-4 h-4 text-blue-600" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Study Schedule */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Complete Study Schedule</h3>
        <div className="overflow-x-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schedule.slice(0, 12).map((day) => (
              <div 
                key={day.date}
                className={`p-4 rounded-lg border-2 transition-all ${
                  day.date === selectedDate
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium text-gray-900">
                      {new Date(day.date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                  </div>
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: day.subject.color }}
                  />
                </div>
                <p className="font-medium text-sm" style={{ color: day.subject.color }}>
                  {day.subject.name}
                </p>
                <p className="text-xs text-gray-500 mt-1">{day.studyTime}</p>
                {day.specialSchedule && (
                  <p className="text-xs text-purple-600 font-medium mt-1">
                    {day.specialSchedule}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyTracker;