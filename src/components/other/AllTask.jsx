import React, { useContext, useEffect, useState } from 'react'
import { FaArrowLeft, FaUsers } from 'react-icons/fa'
import { Authcontext } from '../../context/AuthProvider'
import { formatDisplayDate } from '../../utils/formatDate'

const getTaskStatus = (task) => {
  if (task.completed) return 'Completed'
  if (task.failed) return 'Failed'
  return 'New Task'
}

const getStatusClass = (status) => {
  if (status === 'Failed') return 'status-failed'
  if (status === 'Completed') return 'status-completed'
  return 'status-new'
}

const taskSections = [
  { id: 'new', label: 'New Tasks', status: 'New Task' },
  { id: 'completed', label: 'Completed Tasks', status: 'Completed' },
  { id: 'failed', label: 'Failed Tasks', status: 'Failed' },
]

const NEW_TASK_LABEL_DURATION = 24 * 60 * 60 * 1000

const getAssignmentTimestamp = (task) => {
  if (typeof task?.assignedAt !== 'string' || !task.assignedAt.includes('T')) return null

  const timestamp = Date.parse(task.assignedAt)
  return Number.isNaN(timestamp) ? null : timestamp
}

const hasRecentAssignment = (task, now) => {
  const assignedAt = getAssignmentTimestamp(task)
  return assignedAt !== null && assignedAt <= now && now - assignedAt < NEW_TASK_LABEL_DURATION
}

const parseDateToTimestamp = (rawDate) => {
  if (rawDate == null || rawDate === '') return null

  if (rawDate instanceof Date) {
    const time = rawDate.getTime()
    return Number.isNaN(time) ? null : time
  }

  if (typeof rawDate === 'number') {
    return Number.isNaN(rawDate) ? null : rawDate
  }

  if (typeof rawDate === 'string') {
    const trimmed = rawDate.trim()
    if (!trimmed) return null

    const timestamp = Date.parse(trimmed)
    if (!Number.isNaN(timestamp)) {
      return timestamp
    }

    // Support DD-MM-YYYY or DD/MM/YYYY formats
    const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)
    if (dmyMatch) {
      const [, day, month, year] = dmyMatch
      const dmyTimestamp = Date.parse(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`)
      if (!Number.isNaN(dmyTimestamp)) {
        return dmyTimestamp
      }
    }
  }

  return null
}

const getTaskTimestamp = (task) => {
  // Use the actual date field present in the project (date), with fallbacks for assignedDate/assignmentDate
  const rawDate = task?.date ?? task?.assignedDate ?? task?.assignmentDate
  return parseDateToTimestamp(rawDate)
}

const sortTasksByDateDesc = (tasks) => {
  if (!Array.isArray(tasks)) return []

  // Create an indexed copy to ensure stability for tasks with equal or invalid dates
  // and guarantee the original tasks array is never mutated
  return tasks
    .map((task, index) => ({ task, index }))
    .sort((a, b) => {
      const timeA = getTaskTimestamp(a.task)
      const timeB = getTaskTimestamp(b.task)
      const aInvalid = timeA === null
      const bInvalid = timeB === null

      // Tasks with missing or invalid dates are safely placed at the bottom
      if (aInvalid && bInvalid) return a.index - b.index
      if (aInvalid) return 1
      if (bInvalid) return -1

      // Descending order: newest date (larger timestamp) first
      if (timeB !== timeA) return timeB - timeA

      // Preserve existing relative order for tasks with identical dates
      return a.index - b.index
    })
    .map(({ task }) => task)
}

const AllTask = () => {
  const [UserData] = useContext(Authcontext)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null)
  const [selectedTaskSection, setSelectedTaskSection] = useState('new')
  const [now, setNow] = useState(() => Date.now())

  const employees = Array.isArray(UserData) ? UserData : []
  useEffect(() => {
    const employeeList = Array.isArray(UserData) ? UserData : []
    const nextExpiry = employeeList
      .flatMap((employee) => Array.isArray(employee.tasks) ? employee.tasks : [])
      .filter((task) => !task.completed && !task.failed)
      .map((task) => getAssignmentTimestamp(task))
      .filter((assignedAt) =>
        assignedAt !== null &&
        assignedAt <= now &&
        assignedAt + NEW_TASK_LABEL_DURATION > now
      )
      .reduce(
        (earliest, assignedAt) => Math.min(earliest, assignedAt + NEW_TASK_LABEL_DURATION),
        Number.POSITIVE_INFINITY
      )

    if (!Number.isFinite(nextExpiry)) return undefined

    const timeoutId = window.setTimeout(
      () => setNow(Date.now()),
      Math.max(0, nextExpiry - Date.now())
    )
    return () => window.clearTimeout(timeoutId)
  }, [UserData, now])

  const selectedEmployee = employees.find((emp) => emp.id === selectedEmployeeId) || null
  const selectedTasks = Array.isArray(selectedEmployee?.tasks) ? selectedEmployee.tasks : []
  const sortedTasks = sortTasksByDateDesc(selectedTasks)
  const activeSection = taskSections.find((section) => section.id === selectedTaskSection) || taskSections[0]
  const visibleTasks = sortedTasks.filter((task) => getTaskStatus(task) === activeSection.status)

  return (
    <section className="all-task-panel">
      <div className="all-task-heading">
        <h2>{selectedEmployee ? `${selectedEmployee.firstName}'s tasks` : 'Team task overview'}</h2>
        <span className="metric-icon"><FaUsers /></span>
      </div>

      {selectedEmployee ? (
        <div className="employee-task-view">
          <button
            type="button"
            className="back-link"
            onClick={() => {
              setSelectedEmployeeId(null)
              setSelectedTaskSection('new')
            }}
          >
            <FaArrowLeft /> Back to team overview
          </button>

          <div className="employee-task-filters" role="group" aria-label="Filter task history by status">
            {taskSections.map((section) => (
              <button
                type="button"
                key={section.id}
                className={`employee-task-filter${selectedTaskSection === section.id ? ' is-active' : ''}`}
                aria-pressed={selectedTaskSection === section.id}
                onClick={() => setSelectedTaskSection(section.id)}
              >
                {section.label}
              </button>
            ))}
          </div>

          {visibleTasks.length === 0 ? (
            <p className="employee-task-empty">No {activeSection.label.toLowerCase()}.</p>
          ) : (
            <div className="employee-task-list hide-scrollbar">
              {visibleTasks.map((task, idx) => {
                const status = getTaskStatus(task)
                return (
                  <article key={`${selectedEmployee.id}-${idx}`} className="employee-task-card">
                    <div className="task-card-top">
                      {task.category ? <span className="task-category">{task.category}</span> : <span />}
                      {status !== 'New Task' || hasRecentAssignment(task, now) ? (
                        <span className={`task-status-badge ${getStatusClass(status)}`}>{status}</span>
                      ) : null}
                    </div>
                    <h3>{task.title}</h3>
                    {task.description ? (
                      <p className="task-description hide-scrollbar">{task.description}</p>
                    ) : null}
                    <dl className="employee-task-meta">
                      <dt>Assigned Date</dt>
                      <dd>
                        {formatDisplayDate(
                          task.date || task.assignedDate || task.assignmentDate,
                          'Date not available'
                        )}
                      </dd>
                      <dt>Deadline</dt>
                      <dd>{formatDisplayDate(task.deadline ?? task.dueDate, 'Not specified')}</dd>
                    </dl>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="employee-list team-overview-list hide-scrollbar">
            {employees.map((employee) => (
              <button
                type="button"
                key={employee.id}
                className="employee-row employee-row-button"
                onClick={() => {
                  setSelectedEmployeeId(employee.id)
                  setSelectedTaskSection('new')
                }}
              >
                <strong>{employee.firstName}</strong>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default AllTask
