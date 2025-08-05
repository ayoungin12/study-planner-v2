import React, { useState } from 'react';
import { Info, Calendar } from 'react-feather';
import { researchPaperPhases } from '../data';
import TaskCalendar from './Calendar';
import TaskDetailModal from './TaskDetailModal';

function TaskList({ tasks, selectedGoal, onBack }) {
  const [completedTasks, setCompletedTasks] = useState(new Set());
  const [selectedFilter, setSelectedFilter] = useState('All Task');
  const [showExampleModal, setShowExampleModal] = useState(false);
  const [currentExample, setCurrentExample] = useState(null);
  const [expandedExamples, setExpandedExamples] = useState(new Set());
  
  // Calendar modal states
  const [showCalendar, setShowCalendar] = useState(false);
  const [showTaskDetailModal, setShowTaskDetailModal] = useState(false);
  const [selectedDateTasks, setSelectedDateTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');

  // Group tasks by date
  const groupTasksByDate = () => {
    const grouped = {};
    tasks.forEach(task => {
      const date = task.date;
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(task);
    });
    return grouped;
  };

  // Calculate total time for a day's tasks
  const calculateDayTotal = (dayTasks) => {
    const totalMinutes = dayTasks.reduce((sum, task) => {
      const timeMatch = task.duration.match(/(\d+)/);
      const timeValue = timeMatch ? parseInt(timeMatch[1]) : 0;
      const isHours = task.duration.includes('hour');
      return sum + (isHours ? timeValue * 60 : timeValue);
    }, 0);

    if (totalMinutes >= 60) {
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      return mins > 0 ? `${hours} Hr ${mins} Min` : `${hours} Hr`;
    }
    return `${totalMinutes} Min`;
  };

  // Calculate task duration in minutes
  const getTaskDurationMinutes = (task) => {
    const timeMatch = task.duration.match(/(\d+)/);
    const timeValue = timeMatch ? parseInt(timeMatch[1]) : 0;
    const isHours = task.duration.includes('hour');
    return isHours ? timeValue * 60 : timeValue;
  };

  // Calculate progress percentage based on time
  const calculateProgress = () => {
    const totalMinutes = tasks.reduce((sum, task) => sum + getTaskDurationMinutes(task), 0);
    const completedMinutes = tasks
      .filter(task => completedTasks.has(task.id))
      .reduce((sum, task) => sum + getTaskDurationMinutes(task), 0);
    
    if (totalMinutes === 0) return 0;
    return Math.round((completedMinutes / totalMinutes) * 100);
  };

  // Format total time for display
  const formatTotalTime = () => {
    const totalMinutes = tasks.reduce((sum, task) => sum + getTaskDurationMinutes(task), 0);
    const completedMinutes = tasks
      .filter(task => completedTasks.has(task.id))
      .reduce((sum, task) => sum + getTaskDurationMinutes(task), 0);
    
    const formatTime = (minutes) => {
      if (minutes >= 60) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
      }
      return `${minutes}m`;
    };
    
    return `${formatTime(completedMinutes)} / ${formatTime(totalMinutes)}`;
  };

  // Toggle task completion
  const toggleTaskCompletion = (taskId) => {
    const newCompletedTasks = new Set(completedTasks);
    if (completedTasks.has(taskId)) {
      newCompletedTasks.delete(taskId);
    } else {
      newCompletedTasks.add(taskId);
    }
    setCompletedTasks(newCompletedTasks);
  };

  // Example modal handlers
  const showExample = (task) => {
    if (task.example) {
      setCurrentExample({
        title: task.title,
        example: task.example
      });
      setShowExampleModal(true);
    }
  };

  const closeExampleModal = () => {
    setShowExampleModal(false);
    setCurrentExample(null);
  };

  // Helper function to get phase info
  const getPhaseInfo = (phaseId) => {
    return researchPaperPhases.find(phase => phase.id === phaseId) || { name: 'Unknown', color: '#f8f9fa' };
  };

  // Helper function to truncate example text
  const getTruncatedExample = (text, taskId) => {
    if (!text) return '';
    const maxLength = 80;
    const isExpanded = expandedExamples.has(taskId);
    
    if (isExpanded || text.length <= maxLength) {
      return text;
    }
    
    return text.slice(0, maxLength) + '...';
  };

  // Toggle example expansion
  const toggleExampleExpansion = (taskId) => {
    const newExpanded = new Set(expandedExamples);
    if (expandedExamples.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedExamples(newExpanded);
  };

  // Filter tasks based on selected filter
  const getFilteredTasks = () => {
    if (selectedFilter === 'All Task') return tasks;
    if (selectedFilter === 'Research paper') {
      return tasks.filter(task => 
        selectedGoal.toLowerCase().includes('research paper') || 
        selectedGoal.toLowerCase().includes('write a paper')
      );
    }
    return tasks;
  };

  // Get filter options
  const getFilterOptions = () => {
    const options = ['All Task'];
    if (selectedGoal.toLowerCase().includes('research paper') || 
        selectedGoal.toLowerCase().includes('write a paper')) {
      options.push('Research paper');
    }
    return options;
  };

  // Calendar handlers
  const handleCalendarClick = () => {
    setShowCalendar(true);
  };

  const handleCalendarClose = () => {
    setShowCalendar(false);
  };

  const handleDateClick = (date, tasksForDate) => {
    setSelectedDate(date);
    setSelectedDateTasks(tasksForDate);
    setShowTaskDetailModal(true);
  };

  const handleTaskDetailClose = () => {
    setShowTaskDetailModal(false);
    setSelectedDateTasks([]);
    setSelectedDate('');
  };

  const filteredTasks = getFilteredTasks();
  const groupedTasks = groupTasksByDate();
  const filteredGroupedTasks = {};
  
  Object.keys(groupedTasks).forEach(date => {
    const dayTasks = groupedTasks[date].filter(task => 
      filteredTasks.some(ft => ft.id === task.id)
    );
    if (dayTasks.length > 0) {
      filteredGroupedTasks[date] = dayTasks;
    }
  });

  return (
    <div className="screen task-list">
      <div className="task-list-header">
        <div className="greeting">
          <h2>Hey User 👋</h2>
          <h1>Task for the day</h1>
        </div>
        <div className="header-actions">
          <button 
            onClick={handleCalendarClick} 
            className="calendar-icon-btn"
            title="View Calendar"
          >
            <Calendar size={20} />
          </button>
          <button className="your-goals-btn" onClick={onBack}>
            🎯 Your Goals
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-section">
        <div className="progress-header">
          <span className="progress-label">Overall Progress</span>
          <span className="progress-stats">{calculateProgress()}% • {formatTotalTime()}</span>
        </div>
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill" 
            style={{ width: `${calculateProgress()}%` }}
          ></div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        {getFilterOptions().map(filter => (
          <button
            key={filter}
            className={`filter-tab ${selectedFilter === filter ? 'active' : ''}`}
            onClick={() => setSelectedFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="tasks-container">
        {Object.entries(filteredGroupedTasks).map(([date, dayTasks]) => {
          const parsedDate = new Date(date + ', 2024'); // Add year to help parsing
          const dateNumber = parsedDate.getDate() || date.split(' ')[1] || '1';
          const dateMonth = parsedDate.toLocaleDateString('en-US', { month: 'short' }) || date.split(' ')[0] || 'Jan';
          
          return (
            <div key={date} className="day-section">
              <div className="day-header">
                <div className="date-info">
                  <div className="date-number">{dateNumber}</div>
                  <div className="date-month">{dateMonth}</div>
                </div>
                <div className="day-total">
                  <span className="total-time">⏱ {calculateDayTotal(dayTasks)}</span>
                </div>
              </div>

            <div className="day-tasks">
              {dayTasks.map(task => {
                const phaseInfo = getPhaseInfo(task.phase);
                const truncatedExample = getTruncatedExample(task.example, task.id);
                const isExpanded = expandedExamples.has(task.id);
                const shouldShowMore = task.example && task.example.length > 80 && !isExpanded;
                
                return (
                  <div key={task.id} className={`task-item subtask-item ${completedTasks.has(task.id) ? 'completed' : ''}`}>
                    <div className="task-content-full">
                      <div className="task-header">
                        <h3 className="task-title">{task.title}</h3>
                      </div>
                      
                      {task.example && (
                        <div className="task-example">
                          <p className="example-text">
                            {truncatedExample}
                            {shouldShowMore && (
                              <span 
                                className="more-link" 
                                onClick={() => toggleExampleExpansion(task.id)}
                              >
                                {' '}more
                              </span>
                            )}
                            {isExpanded && task.example.length > 80 && (
                              <span 
                                className="less-link" 
                                onClick={() => toggleExampleExpansion(task.id)}
                              >
                                {' '}less
                              </span>
                            )}
                          </p>
                        </div>
                      )}
                      
                      <div className="task-meta-full">
                        <span 
                          className="task-phase-pill"
                          style={{ backgroundColor: phaseInfo.color }}
                        >
                          {task.stepTitle}
                        </span>
                        <span className="task-date">{task.date}</span>
                        <span className="task-duration">{task.duration}</span>
                      </div>
                    </div>
                    
                    <button 
                      className={`completion-checkbox ${completedTasks.has(task.id) ? 'completed' : ''}`}
                      onClick={() => toggleTaskCompletion(task.id)}
                    >
                      {completedTasks.has(task.id) && <span className="checkmark">✓</span>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
          );
        })}
      </div>

      {/* Add New Task Button */}
      <button className="add-new-task-btn">
        + Add New Task
      </button>

      {/* Example Modal */}
      {showExampleModal && currentExample && (
        <div className="modal-overlay" onClick={closeExampleModal}>
          <div className="example-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>💡 Task Example</h3>
              <button className="close-modal" onClick={closeExampleModal}>✕</button>
            </div>
            
            <div className="modal-content">
              <h4 className="example-task-title">{currentExample.title}</h4>
              <div className="example-content">
                <p>{currentExample.example}</p>
              </div>
            </div>
            
            <div className="modal-actions">
              <button 
                className="got-it-button"
                onClick={closeExampleModal}
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Calendar Modal */}
      <TaskCalendar
        tasks={tasks}
        isOpen={showCalendar}
        onClose={handleCalendarClose}
        onDateClick={handleDateClick}
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        isOpen={showTaskDetailModal}
        onClose={handleTaskDetailClose}
        date={selectedDate}
        tasks={selectedDateTasks}
      />
    </div>
  );
}

export default TaskList;