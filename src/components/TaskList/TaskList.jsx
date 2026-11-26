import React, { useContext } from 'react'
import NewTask from './NewTask'
import FailedTask from './FailedTask'
import CompleteTask from './CompleteTask'
import { Authcontext } from '../../context/AuthProvider'

const TaskList = ({ data }) => {
  const [UserData, setUserData] = useContext(Authcontext)

  const updateTaskStatus = (taskToUpdate, newStatus) => {
    if (!Array.isArray(UserData) || !data) return

    const updatedEmployees = UserData.map((emp) => {
      if (emp.id === data.id || emp.email === data.email) {
        const updatedTasks = (emp.tasks || []).map((t) => {
          if (t === taskToUpdate || (t.title === taskToUpdate.title && t.date === taskToUpdate.date)) {
            return {
              ...t,
              active: false,
              newTask: newStatus === 'new',
              completed: newStatus === 'completed',
              failed: newStatus === 'failed',
            }
          }
          return t
        })

        const newTaskCount = updatedTasks.filter((t) => t.newTask && !t.completed && !t.failed).length
        const completedCount = updatedTasks.filter((t) => t.completed).length
        const failedCount = updatedTasks.filter((t) => t.failed).length

        return {
          ...emp,
          tasks: updatedTasks,
          taskCounts: {
            newTask: newTaskCount,
            completed: completedCount,
            failed: failedCount,
          },
        }
      }
      return emp
    })

    setUserData(updatedEmployees)
    localStorage.setItem('employees', JSON.stringify(updatedEmployees))
    const currentEmp = updatedEmployees.find((e) => e.id === data.id || e.email === data.email)
    if (currentEmp) {
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'employee', data: currentEmp }))
    }
  }

  const tasks = Array.isArray(data?.tasks) ? data.tasks : []

  return (
    <div id='TaskList' className='task-list hide-scrollbar'>
      {tasks.map((elem, idx) => {
        if (elem.completed) {
          return <CompleteTask key={idx} data={elem} />
        }
        if (elem.failed) {
          return <FailedTask key={idx} data={elem} />
        }
        return (
          <NewTask
            key={idx}
            data={elem}
            onComplete={(task) => updateTaskStatus(task, 'completed')}
            onFail={(task) => updateTaskStatus(task, 'failed')}
          />
        )
      })}
    </div>
  )
}

export default TaskList