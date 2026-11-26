import React, { useContext, useEffect, useState } from "react";
import { FaArrowCircleLeft, FaPlus } from "react-icons/fa";
import { Authcontext } from "../../context/AuthProvider";
import {
  getDeadlineValidationError,
  getLocalDateISO,
  parseDateEntryToISO,
} from "../../utils/formatDate";

const DAILY_TASK_LIMIT = 5
const DAILY_TASK_LIMIT_MESSAGE = "You can assign a maximum of 5 tasks to an employee per day. This employee has already reached today's limit."

const getTaskAssignedDate = (task) => task?.date || task?.assignedDate || task?.assignmentDate

const countTasksAssignedOnDate = (employee, assignedDate) => {
  const tasks = Array.isArray(employee?.tasks) ? employee.tasks : []
  return tasks.filter((task) => getTaskAssignedDate(task) === assignedDate).length
}

const CreateTask = ({ setShowCreateTask }) => {
  const [UserData, setUserData] = useContext(Authcontext)
  const [taskTitle, setTaskTitle] = useState("")
  const [taskDescription, settaskDescription] = useState("")
  const [taskDeadline, setTaskDeadline] = useState("")
  const [asignTo, setAsignTo] = useState("")
  const [category, setCategory] = useState("")
  const [todayISO, setTodayISO] = useState(() => getLocalDateISO())

  useEffect(() => {
    const now = new Date()
    const nextLocalMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    const timeoutId = window.setTimeout(
      () => setTodayISO(getLocalDateISO()),
      nextLocalMidnight.getTime() - now.getTime()
    )

    return () => window.clearTimeout(timeoutId)
  }, [todayISO])

  const employeeList = Array.isArray(UserData) ? UserData : []
  const trimmedAssignee = asignTo.trim().toLowerCase()
  const selectedEmployee = employeeList.find(
    (employee) => employee.firstName?.toLowerCase() === trimmedAssignee
  )
  const dailyLimitReached =
    selectedEmployee && countTasksAssignedOnDate(selectedEmployee, todayISO) >= DAILY_TASK_LIMIT

  const submitHandler = (e) => {
    e.preventDefault()

    const trimmedTitle = taskTitle.trim()
    const trimmedAssignTo = asignTo.trim()
    const trimmedCategory = category.trim()
    const taskDeadlineISO = parseDateEntryToISO(taskDeadline)

    if (!trimmedTitle || !trimmedAssignTo || !trimmedCategory || !taskDeadline) {
      alert("Please fill in all required fields, including the task deadline.")
      return
    }

    const deadlineError = getDeadlineValidationError(taskDeadline)
    if (deadlineError) {
      alert(deadlineError)
      return
    }

    if (!Array.isArray(UserData)) {
      console.error('UserData is not an array', UserData)
      return
    }

    const targetEmployee = UserData.find(
      (employee) => employee.firstName?.toLowerCase() === trimmedAssignTo.toLowerCase()
    )
    if (!targetEmployee) {
      alert(`Employee "${trimmedAssignTo}" not found. Please enter a valid employee name.`)
      return
    }

    const assignedAt = new Date()
    const assignedDate = getLocalDateISO(assignedAt)
    if (countTasksAssignedOnDate(targetEmployee, assignedDate) >= DAILY_TASK_LIMIT) {
      alert(DAILY_TASK_LIMIT_MESSAGE)
      return
    }

    const newTask = {
      title: trimmedTitle,
      description: taskDescription.trim(),
      date: assignedDate,
      assignedAt: assignedAt.toISOString(),
      deadline: taskDeadlineISO,
      category: trimmedCategory,
      active: false,
      newTask: true,
      failed: false,
      completed: false,
    }

    const updatedEmployees = UserData.map((employee) => {
      if (employee.id !== targetEmployee.id) return employee

      const updatedTasks = Array.isArray(employee.tasks) ? [...employee.tasks, newTask] : [newTask]
      const updatedTaskCounts = {
        ...employee.taskCounts,
        newTask: (Number(employee.taskCounts?.newTask) || 0) + 1
      }

      return {
        ...employee,
        tasks: updatedTasks,
        taskCounts: updatedTaskCounts
      }
    })

    setUserData(updatedEmployees)
    if (typeof globalThis.setLocalStorage === 'function') {
      globalThis.setLocalStorage(updatedEmployees)
    } else {
      localStorage.setItem('employees', JSON.stringify(updatedEmployees))
    }

    console.log(updatedEmployees)
    setTaskTitle('')
    settaskDescription('')
    setTaskDeadline('')
    setCategory('')
    setAsignTo('')
  }

  return (
    <section className="create-task-panel">
      <div className="form-heading">
        <button
          type="button"
          className="form-back-button"
          onClick={() => setShowCreateTask(false)}
          aria-label="Hide task form"
        >
          <FaArrowCircleLeft />
        </button>
        <FaPlus />
        <h2>Create Task</h2>
      </div>
      <form onSubmit={submitHandler} className="task-form">
        <label className="form-field">
          Task Title
          <input
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            type="text"
            placeholder="Make a UI design"
            required
          />
        </label>

        <label className="form-field">
          Task Deadline (DD/MM/YYYY)
          <input
            value={taskDeadline}
            onChange={(e) => setTaskDeadline(e.target.value)}
            type="text"
            inputMode="numeric"
            placeholder="DD/MM/YYYY"
            pattern="\d{2}/\d{2}/\d{4}"
            maxLength={10}
            autoComplete="off"
            aria-invalid={Boolean(getDeadlineValidationError(taskDeadline))}
            required
          />
          {getDeadlineValidationError(taskDeadline) ? (
            <span className="form-field-error" role="alert">
              {getDeadlineValidationError(taskDeadline)}
            </span>
          ) : null}
        </label>

        <label className="form-field">
          Assign to
          <input
            value={asignTo}
            onChange={(e) => setAsignTo(e.target.value)}
            type="text"
            placeholder="Employee name"
            aria-invalid={Boolean(dailyLimitReached)}
            required
          />
          {dailyLimitReached ? (
            <span className="form-field-error" role="alert">
              {DAILY_TASK_LIMIT_MESSAGE}
            </span>
          ) : null}
        </label>

        <label className="form-field">
          Category
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            type="text"
            placeholder="Design, development, etc."
            required
          />
        </label>

        <label className="form-field field-wide">
          Description
          <textarea
            value={taskDescription}
            onChange={(e) => settaskDescription(e.target.value)}
            placeholder="Describe the task here..."
          />
        </label>

        <button type="submit" className="primary-button field-wide">Create Task</button>
      </form>
    </section>
  )
}

export default CreateTask
