import React, { useState } from 'react';
import { goalOptions } from '../data';

function GoalSelection({ onGoalSelect }) {
  const [selectedGoal, setSelectedGoal] = useState('');

  const handleGoalChange = (goal) => {
    setSelectedGoal(goal);
  };

  const handleContinue = () => {
    if (selectedGoal) {
      onGoalSelect(selectedGoal);
    }
  };

  return (
    <div className="screen goal-selection">
      <div className="back-button">
        <span>← Back</span>
      </div>
      
      <div className="screen-content">
        <h1>Pick What You'd Like to Work On</h1>
        <p className="subtitle">Goals help you stay focused. Pick one to begin</p>
        
        <div className="goal-options">
          {goalOptions.map((goal, index) => (
            <div 
              key={index}
              className={`goal-option ${selectedGoal === goal ? 'selected' : ''}`}
              onClick={() => handleGoalChange(goal)}
            >
              <span className="goal-text">{goal}</span>
              <div className="radio-button">
                {selectedGoal === goal && <div className="radio-checked">✓</div>}
              </div>
            </div>
          ))}
        </div>
        
        <button 
          className={`continue-button ${selectedGoal ? 'active' : 'inactive'}`}
          onClick={handleContinue}
          disabled={!selectedGoal}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}

export default GoalSelection;