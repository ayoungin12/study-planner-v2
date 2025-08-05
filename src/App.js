import React, { useState } from 'react';
import './App.css';
import GoalSelection from './components/GoalSelection';
import DateTimeSetup from './components/DateTimeSetup';
import PlanSummary from './components/PlanSummary';
import TaskList from './components/TaskList';

function App() {
  const [currentScreen, setCurrentScreen] = useState('goal-selection');
  const [selectedGoal, setSelectedGoal] = useState('');
  const [selectedHours, setSelectedHours] = useState(0);
  const [targetDate, setTargetDate] = useState('');
  const [finalizedTasks, setFinalizedTasks] = useState([]);

  const navigateToScreen = (screen) => {
    setCurrentScreen(screen);
  };

  const handleGoalSelect = (goal) => {
    setSelectedGoal(goal);
    navigateToScreen('date-time-setup');
  };

  const handleTimeSetup = (hours, date) => {
    setSelectedHours(hours);
    setTargetDate(date);
    navigateToScreen('plan-summary');
  };

  const handleGoalUpdate = (newGoal) => {
    setSelectedGoal(newGoal);
  };

  const handleFinalizePlan = (tasks) => {
    setFinalizedTasks(tasks);
    setCurrentScreen('task-list');
  };

  const handleBack = () => {
    if (currentScreen === 'date-time-setup') {
      navigateToScreen('goal-selection');
    } else if (currentScreen === 'plan-summary') {
      navigateToScreen('date-time-setup');
    } else if (currentScreen === 'task-list') {
      navigateToScreen('plan-summary');
    }
  };

  return (
    <div className="App">
      <div className="mobile-container">
        {/* Header */}
        <header className="header">
          <div className="status-bar">
            <div className="time">11:11</div>
            <div className="status-icons">
              <span>📶</span>
              <span>📱</span>
              <span>🔋</span>
            </div>
          </div>
          <div className="browser-bar">
            <span className="url">Chegg.com/guidance/14784...</span>
          </div>
          <div className="chegg-header">
            <div className="menu-icon">☰</div>
            <div className="chegg-logo">Chegg</div>
            <div className="profile-icon">👤</div>
          </div>
        </header>

        {/* Main Content */}
        <main className="main-content">
          {currentScreen === 'goal-selection' && (
            <GoalSelection onGoalSelect={handleGoalSelect} />
          )}
          
          {currentScreen === 'date-time-setup' && (
            <DateTimeSetup 
              selectedGoal={selectedGoal}
              onBack={handleBack}
              onTimeSetup={handleTimeSetup}
            />
          )}
          
          {currentScreen === 'plan-summary' && (
            <PlanSummary 
              selectedGoal={selectedGoal}
              selectedHours={selectedHours}
              targetDate={targetDate}
              onBack={handleBack}
              onGoalUpdate={handleGoalUpdate}
              onFinalize={handleFinalizePlan}
            />
          )}

          {currentScreen === 'task-list' && (
            <TaskList
              tasks={finalizedTasks}
              selectedGoal={selectedGoal}
              onBack={handleBack}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;