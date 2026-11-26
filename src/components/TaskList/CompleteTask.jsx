import React from 'react'
import TaskDates from './TaskDates'

const CompleteTask = ({ data }) => {
  return (
    <article className="task-card task-complete">
      <div className="task-card-top">
        <span className="task-category">{data.category}</span>
      </div>
      <h2>{data.title}</h2>
      {data.description ? (
        <p className="task-description hide-scrollbar">{data.description}</p>
      ) : null}
      <TaskDates data={data} />
      <button type="button" className="task-action action-success" disabled>Completed</button>
    </article>
  )
}

export default CompleteTask