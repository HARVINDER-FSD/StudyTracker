import React from 'react';
import { Settings as SettingsIcon, Download, Upload, Trash2, RotateCcw } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { subjects as initialSubjects } from '../data/subjects';

const Settings: React.FC = () => {
  const [subjects, setSubjects] = useLocalStorage('subjects', initialSubjects);
  const [waterIntake, setWaterIntake] = useLocalStorage('waterIntake', []);
  const [sleepData, setSleepData] = useLocalStorage('sleepData', []);
  const [disciplineData, setDisciplineData] = useLocalStorage('disciplineData', []);
  const [dailyProgress, setDailyProgress] = useLocalStorage('dailyProgress', []);

  const exportData = () => {
    const data = {
      subjects,
      waterIntake,
      sleepData,
      disciplineData,
      dailyProgress,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `discipline-dashboard-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        if (data.subjects) setSubjects(data.subjects);
        if (data.waterIntake) setWaterIntake(data.waterIntake);
        if (data.sleepData) setSleepData(data.sleepData);
        if (data.disciplineData) setDisciplineData(data.disciplineData);
        if (data.dailyProgress) setDailyProgress(data.dailyProgress);
        
        alert('Data imported successfully!');
      } catch (error) {
        alert('Error importing data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const resetAllData = () => {
    if (confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
      setSubjects(initialSubjects);
      setWaterIntake([]);
      setSleepData([]);
      setDisciplineData([]);
      setDailyProgress([]);
      alert('All data has been reset successfully!');
    }
  };

  const resetSubjectProgress = () => {
    if (confirm('Are you sure you want to reset subject progress?')) {
      setSubjects(initialSubjects);
      alert('Subject progress has been reset!');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
            <p className="text-gray-600">Manage your dashboard preferences and data</p>
          </div>
          <div className="p-3 bg-gradient-to-r from-gray-500 to-gray-600 rounded-lg">
            <SettingsIcon className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Data Management</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Export Data */}
          <div className="p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 transition-colors">
            <div className="text-center">
              <Download className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Export Data</h4>
              <p className="text-gray-600 mb-4">Download all your data as a backup file</p>
              <button
                onClick={exportData}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Export Backup
              </button>
            </div>
          </div>

          {/* Import Data */}
          <div className="p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-400 transition-colors">
            <div className="text-center">
              <Upload className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Import Data</h4>
              <p className="text-gray-600 mb-4">Restore data from a backup file</p>
              <label className="inline-block px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium cursor-pointer">
                Import Backup
                <input
                  type="file"
                  accept=".json"
                  onChange={importData}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Options */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Reset Options</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
            <div className="flex items-center space-x-3">
              <RotateCcw className="w-5 h-5 text-orange-600" />
              <div>
                <h4 className="font-semibold text-orange-800">Reset Subject Progress</h4>
                <p className="text-sm text-orange-700">Reset all question progress to 0</p>
              </div>
            </div>
            <button
              onClick={resetSubjectProgress}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
            >
              Reset Progress
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
            <div className="flex items-center space-x-3">
              <Trash2 className="w-5 h-5 text-red-600" />
              <div>
                <h4 className="font-semibold text-red-800">Reset All Data</h4>
                <p className="text-sm text-red-700">Clear all data and start fresh</p>
              </div>
            </div>
            <button
              onClick={resetAllData}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Reset All
            </button>
          </div>
        </div>
      </div>

      {/* Study Schedule Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Study Schedule Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Regular Days (Monday-Friday)</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Training Center: 8:00 AM - 12:00 PM</li>
                <li>• Lunch & Rest: 12:00 PM - 2:30 PM</li>
                <li>• Study Time: 2:30 PM - 7:00 PM</li>
                <li>• Free Time: After 7:00 PM</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Saturday Schedule</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Morning Study: 8:00 AM - 12:00 PM</li>
                <li>• Break: 12:00 PM - 4:00 PM</li>
                <li>• Evening Study: 4:00 PM - 8:00 PM</li>
              </ul>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Sunday Schedule</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Morning Study: 8:00 AM - 12:00 PM</li>
                <li>• Afternoon: 4-hour ride</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Goals</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Complete 20 questions per subject</li>
                <li>• Drink 18 glasses of water daily</li>
                <li>• Maintain discipline goals</li>
                <li>• Healthy sleep cycle</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
        <h3 className="text-xl font-bold mb-4">About This Dashboard</h3>
        <p className="text-blue-100 mb-4">
          This comprehensive discipline and study dashboard is designed to help you achieve your academic goals 
          while maintaining healthy habits and strong self-discipline from August 8th to September 15th, 2024.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="p-3 bg-white bg-opacity-20 rounded-lg">
            <div className="text-2xl font-bold">39</div>
            <div className="text-sm text-blue-100">Days to Success</div>
          </div>
          <div className="p-3 bg-white bg-opacity-20 rounded-lg">
            <div className="text-2xl font-bold">60</div>
            <div className="text-sm text-blue-100">Total Questions</div>
          </div>
          <div className="p-3 bg-white bg-opacity-20 rounded-lg">
            <div className="text-2xl font-bold">100%</div>
            <div className="text-sm text-blue-100">Commitment</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;