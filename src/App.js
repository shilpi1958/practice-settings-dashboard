import React, { useState } from 'react';
import PracticeSettingsDashboard from './views/PracticeSettingsDashboard';
import OpsDashboard from './views/OpsDashboard';

function App() {
  const [view, setView] = useState('pm'); // 'pm' or 'ops'

  return (
    <div className="App">
      {/* View Switcher - Bottom left corner */}
      <div className="fixed bottom-4 left-4 z-50 bg-white rounded-lg shadow-lg p-2 border border-gray-200">
        <div className="flex gap-2">
          <button
            onClick={() => setView('pm')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              view === 'pm'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            PM View
          </button>
          <button
            onClick={() => setView('ops')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              view === 'ops'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Ops View
          </button>
        </div>
      </div>

      {/* Render appropriate view */}
      {view === 'pm' ? <PracticeSettingsDashboard /> : <OpsDashboard />}
    </div>
  );
}

export default App;
