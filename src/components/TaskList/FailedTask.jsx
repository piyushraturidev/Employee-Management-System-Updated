import React from 'react'
import TaskDates from './TaskDates'

const FailedTask = ({ data }) => {
  return (
    <article className="task-card task-failed">
      <div className="task-card-top">
        <span className="task-category">{data.category}</span>
      </div>
      <h2>{data.title}</h2>
      {data.description ? (
        <p className="task-description hide-scrollbar">{data.description}</p>
      ) : null}
      <TaskDates data={data} />
      <button type="button" className="task-action action-danger" disabled>Failed Task</button>
    </article>
  )
}

export default FailedTask