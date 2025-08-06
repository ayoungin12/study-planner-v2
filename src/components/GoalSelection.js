import React, { useState } from 'react';
import { goalOptions } from '../data';

function GoalSelection({ onGoalSelect }) {
  const [customGoal, setCustomGoal] = useState('');
  const [selectedPresetGoal, setSelectedPresetGoal] = useState('');

  const handleCustomGoalChange = (e) => {
    setCustomGoal(e.target.value);
    setSelectedPresetGoal(''); // Clear preset selection when typing custom goal
  };

  const handlePresetGoalSelect = (goal) => {
    if (selectedPresetGoal === goal) {
      // If clicking the same goal, deselect it
      setSelectedPresetGoal('');
    } else {
      // If clicking a different goal, select it
      setSelectedPresetGoal(goal);
      setCustomGoal(''); // Clear custom input when selecting preset
    }
  };

  const getCurrentGoal = () => {
    return customGoal.trim() || selectedPresetGoal;
  };

  const handleContinue = () => {
    const goal = getCurrentGoal();
    if (goal) {
      onGoalSelect(goal);
    }
  };

  return (
    <div className="screen goal-selection">
      <div className="back-button">
        <span>← Back</span>
      </div>
      
      <div className="screen-content">
        <h1>Set a goal</h1>
        
        <div className="goal-input-section">
          <input
            type="text"
            className="goal-input"
            placeholder="What would you like to work on?"
            value={customGoal}
            onChange={handleCustomGoalChange}
            autoFocus
          />
        </div>
        
        <div className="example-goals-section">
          <p className="example-label">Examples:</p>
          <div className="example-goals">
            <button
              className={`example-goal-pill ${selectedPresetGoal === 'Write a paper' ? 'selected' : ''}`}
              onClick={() => handlePresetGoalSelect('Write a paper')}
            >
              Write a paper
            </button>
          </div>
        </div>
        
        <button 
          className={`continue-button ${getCurrentGoal() ? 'active' : 'inactive'}`}
          onClick={handleContinue}
          disabled={!getCurrentGoal()}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}

export default GoalSelection;