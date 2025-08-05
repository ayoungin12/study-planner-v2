import React from 'react';
import { X, Clock } from 'react-feather';

const TaskDetailModal = ({ isOpen, onClose, date, tasks }) => {
  if (!isOpen || !tasks) return null;

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr + ', 2024');
      return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric' 
      });
    } catch {
      return dateStr;
    }
  };

  const getTotalTime = () => {
    let totalMinutes = 0;
    
    tasks.forEach(task => {
      if (task.duration) {
        const timeStr = task.duration;
        const hours = (timeStr.match(/(\d+)\s*Hr/) || [0, 0])[1];
        const mins = (timeStr.match(/(\d+)\s*Min/) || [0, 0])[1];
        totalMinutes += parseInt(hours) * 60 + parseInt(mins);
      }
    });
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    if (hours > 0 && minutes > 0) {
      return `${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${minutes}m`;
    }
  };

  const getPhaseColor = (phaseId) => {
    const phaseColors = {
      'planning': '#ff6b35',
      'research': '#4ecdc4', 
      'writing': '#45b7d1',
      'finalizing': '#96ceb4'
    };
    return phaseColors[phaseId] || '#e0e0e0';
  };

  return (
    <div className="task-detail-modal-overlay" onClick={onClose}>
      <div className="task-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="task-detail-header">
          <div>
            <h2>{formatDate(date)}</h2>
            <div className="task-detail-summary">
              <Clock size={16} />
              <span>{tasks.length} task{tasks.length !== 1 ? 's' : ''} • {getTotalTime()}</span>
            </div>
          </div>
          <button className="task-detail-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <div className="task-detail-content">
          {tasks.map((task, index) => (
            <div key={task.id || index} className="task-detail-item">
              <div className="task-detail-main">
                <h3 className="task-detail-title">{task.title}</h3>
                {task.example && (
                  <p className="task-detail-description">{task.example}</p>
                )}
              </div>
              
              <div className="task-detail-meta">
                {task.stepTitle && (
                  <span 
                    className="task-detail-phase"
                    style={{ backgroundColor: getPhaseColor(task.phase) }}
                  >
                    {task.stepTitle}
                  </span>
                )}
                {task.duration && (
                  <span className="task-detail-duration">
                    <Clock size={14} />
                    {task.duration}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;