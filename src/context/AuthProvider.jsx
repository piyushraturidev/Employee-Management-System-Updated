import React, { createContext, useEffect, useState } from 'react'
import { employeeDisplayNames, getLocalStorage, setLocalStorage } from '../utils/LocalStorage'

export const Authcontext = createContext()

const migrateEmployeeTasks = (employees) => {
  if (!Array.isArray(employees)) return employees
  return employees.map((emp) => {
    const migratedTasks = Array.isArray(emp.tasks)
      ? emp.tasks.map((task) => {
          // If task was In Progress (active), safely migrate to New Task
          if (task.active && !task.completed && !task.failed) {
            return {
              ...task,
              active: false,
              newTask: true
            }
          }
          if (!task.completed && !task.failed && !task.newTask) {
            return {
              ...task,
              active: false,
              newTask: true
            }
          }
          return {
            ...task,
            active: false
          }
        })
      : []

    const newTaskCount = migratedTasks.filter((t) => t.newTask && !t.completed && !t.failed).length
    const completedCount = migratedTasks.filter((t) => t.completed).length
    const failedCount = migratedTasks.filter((t) => t.failed).length

    return {
      ...emp,
      firstName: employeeDisplayNames[emp.id] || emp.firstName,
      tasks: migratedTasks,
      taskCounts: {
        newTask: newTaskCount,
        completed: completedCount,
        failed: failedCount
      }
    }
  })
}

const AuthProvider = ({children}) => {
  // localStorage.clear()
    const [UserData, setUserData] = useState({})

useEffect(() => {
  if (!localStorage.getItem('employees') || !localStorage.getItem('Admin')) {
    setLocalStorage()
  }

  const { employees, Admin } = getLocalStorage()
  const migrated = migrateEmployeeTasks(employees)
  localStorage.setItem('employees', JSON.stringify(migrated))
  if (Admin && Admin.firstName !== 'Admin') {
    localStorage.setItem('Admin', JSON.stringify({ ...Admin, firstName: 'Admin' }))
  }

  const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser') || 'null')
  if (loggedInUser?.role === 'employee') {
    const employee = migrated.find((emp) => emp.id === loggedInUser.data?.id)
    if (employee) {
      localStorage.setItem('loggedInUser', JSON.stringify({ ...loggedInUser, data: employee }))
    }
  }

  setUserData(migrated)
},[])



  return (
    <div>
        <Authcontext.Provider value={[UserData,setUserData]}>
            {children}
        </Authcontext.Provider>
    </div>
  )
}

export default AuthProvider