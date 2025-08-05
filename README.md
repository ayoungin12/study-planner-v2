# 📚 Study Planner App

A comprehensive React web application designed to help students plan and execute their research papers with intelligent task scheduling and progress tracking.

## ✨ Features

### 🎯 Goal Planning
- Interactive goal selection and customization
- Editable goal names with pencil icon interface
- Support for research paper planning with detailed templates

### 📅 Smart Scheduling
- Date range picker for project start and end dates
- Intelligent task distribution based on daily time commitment
- Final submission tasks automatically scheduled for deadline day
- Dynamic scheduling text showing working days and time allocation

### 📋 Task Management
- **Phase Organization**: Tasks organized into distinct phases (Planning, Research & Structuring, Writing, Finalizing)
- **Collapsible Subtopics**: Individual steps within phases can be expanded/collapsed
- **Drag & Drop Reordering**: Intuitive task reordering with visual feedback
- **Task Editing**: Click any task to edit title, description, due date, and duration
- **Delete Confirmation**: Safety modal before task deletion

### 🗓️ Calendar View
- Custom calendar grid with Sunday-Saturday layout
- Purple circular badges showing task counts on dates with work due
- "9+" display for dates with more than 9 tasks
- Click dates to view detailed task lists in modal
- Today's date highlighted with bold text and purple border
- Month navigation with arrow controls

### ⚡ Smart Features
- **Undo/Redo System**: 25-step history for all editing actions
- **Progress Tracking**: Time-weighted completion percentage
- **Task Examples**: Detailed examples and guidance for each task
- **Hot Reloading**: Real-time updates during development

### 🔄 Execution Mode
- **Task List View**: Separate execution screen for completing tasks
- **Progress Bar**: Visual progress tracking weighted by task duration
- **Filter Tabs**: Filter tasks by goal type
- **Completion Checkboxes**: Mark tasks complete with visual feedback
- **Phase Pills**: Color-coded categories for easy identification

## 🚀 Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/study-planner-app.git
   cd study-planner-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) to view the app in your browser.

## 📖 How to Use

### Creating a Plan
1. **Select Your Goal**: Choose "Write a research paper" or customize your own
2. **Set Time Commitment**: Choose daily hours (1-8 hours per day)
3. **Pick Dates**: Select start date and deadline using date pickers
4. **Review Plan**: Tasks are automatically distributed across your timeline

### Managing Tasks
1. **Expand Phases**: Click phase headers to see task categories
2. **View Subtasks**: Click step headers (with ▶ arrows) to expand individual subtopics
3. **Edit Tasks**: Click any task card to modify details
4. **Reorder**: Drag and drop tasks to change sequence
5. **Get Help**: Click info buttons for detailed task examples

### Using the Calendar
1. **Open Calendar**: Click calendar icon in header
2. **View Tasks**: Purple badges show task counts per day
3. **Task Details**: Click dates with tasks to see what's due
4. **Navigate**: Use arrow buttons to browse months

### Executing Your Plan
1. **Finalize Plan**: Button appears only on or after the last day
2. **Track Progress**: Visual progress bar shows completion percentage
3. **Complete Tasks**: Check off tasks as you finish them
4. **Filter View**: Use tabs to focus on specific goals

## 🛠️ Technical Details

### Built With
- **React** - Frontend framework
- **Create React App** - Project setup and build tools
- **React Feather** - Icon library
- **CSS3** - Custom styling with flexbox and grid
- **Local Storage** - Client-side data persistence

### Key Components
- `DateTimeSetup.js` - Initial goal and time configuration
- `PlanSummary.js` - Main planning interface with editing capabilities
- `TaskList.js` - Execution view for completing tasks
- `Calendar.js` - Custom calendar component with task visualization
- `TaskDetailModal.js` - Detailed task information display

### Data Structure
- Research paper template with 33 detailed subtasks
- Phase-based organization with color coding
- Time estimates in 15-minute increments
- Comprehensive examples for each task

## 🎨 Design Features
- **Responsive Design**: Works on desktop and mobile devices
- **Visual Hierarchy**: Clear information organization with proper spacing
- **Interactive Elements**: Hover effects, transitions, and visual feedback
- **Accessibility**: Keyboard navigation and screen reader support
- **Color Coding**: Phase-specific colors for easy categorization

## 📅 Version History
- **v1.0.0** - Initial release with core planning features
- **v1.1.0** - Added calendar view and task completion tracking
- **v1.2.0** - Enhanced with collapsible subtopics and final task scheduling

## 🤝 Contributing
This is a personal project, but suggestions and feedback are welcome!

## 📝 License
This project is for educational purposes.

## 🎯 Future Enhancements
- Multiple goal types and templates
- Data export/import functionality
- Collaboration features
- Mobile app version
- Integration with calendar applications

---

Built with ❤️ for students who want to master their research paper workflow!