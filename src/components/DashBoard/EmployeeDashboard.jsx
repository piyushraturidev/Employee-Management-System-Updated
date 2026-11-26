import React, { useState } from 'react'
import Header from '../other/Header'
import TaskList from '../TaskList/TaskList'
import { parseDateEntryToISO } from '../../utils/formatDate'

const taskSections = [
  { id: 'new', label: 'New Tasks', emptyMessage: 'No new tasks assigned.' },
  { id: 'completed', label: 'Completed Tasks', emptyMessage: 'No completed tasks yet.' },
  { id: 'failed', label: 'Failed Tasks', emptyMessage: 'No failed tasks yet.' },
]

const getTaskAssignedDateTimestamp = (task) => {
  const assignedDate = task?.date || task?.assignedDate || task?.assignmentDate
  if (assignedDate == null || assignedDate === '') return null

  const normalizedDate = typeof assignedDate === 'string'
    ? parseDateEntryToISO(assignedDate) || assignedDate
    : assignedDate
  const timestamp = normalizedDate instanceof Date
    ? normalizedDate.getTime()
    : typeof normalizedDate === 'number'
      ? normalizedDate
      : Date.parse(normalizedDate)

  return Number.isNaN(timestamp) ? null : timestamp
}

const sortTasksByAssignedDateDesc = (tasks) => {
  return tasks
    .map((task, index) => ({ task, index, timestamp: getTaskAssignedDateTimestamp(task) }))
    .sort((a, b) => {
      if (a.timestamp === null && b.timestamp === null) return a.index - b.index
      if (a.timestamp === null) return 1
      if (b.timestamp === null) return -1
      return b.timestamp - a.timestamp || a.index - b.index
    })
    .map(({ task }) => task)
}

const isTaskInSection = (task, sectionId) => {
  if (sectionId === 'completed') return task.completed
  if (sectionId === 'failed') return !task.completed && task.failed
  return !task.completed && !task.failed && task.newTask
}

const EmployeeDashboard = (props) => {
  const [selectedSection, setSelectedSection] = useState('new')
  const employeeData = props.data || {}
  const tasks = Array.isArray(employeeData.tasks) ? employeeData.tasks : []
  const currentSection = taskSections.find((section) => section.id === selectedSection) || taskSections[0]
  const visibleTasks = sortTasksByAssignedDateDesc(
    tasks.filter((task) => isTaskInSection(task, currentSection.id))
  )

  return (
    <div className="dashboard-shell">
      <Header changeUser={props.changeUser} data={employeeData} />
      <main className="dashboard-main">
        <section className="welcome-row">
          <div>
            <h1>Your workspace</h1>
            <p>Here&apos;s what&apos;s happening with your tasks today.</p>
          </div>
        </section>
        <section className="tasks-section">
          <div className="employee-task-filters" role="group" aria-label="Filter your tasks by status">
            {taskSections.map((section) => (
              <button
                type="button"
                key={section.id}
                className={`employee-task-filter${selectedSection === section.id ? ' is-active' : ''}`}
                aria-pressed={selectedSection === section.id}
                onClick={() => setSelectedSection(section.id)}
              >
                {section.label}
              </button>
            ))}
          </div>
          <h2 className="section-label">{currentSection.label}</h2>
          {visibleTasks.length > 0 ? (
            <TaskList data={{ ...employeeData, tasks: visibleTasks }} />
          ) : (
            <p className="employee-task-empty">{currentSection.emptyMessage}</p>
          )}
        </section>
      </main>
    </div>
  )
}

export default EmployeeDashboard
