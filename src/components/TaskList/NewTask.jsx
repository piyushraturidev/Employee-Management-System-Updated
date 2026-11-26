import React from 'react'
import TaskDates from './TaskDates'

const NewTask = ({ data, onComplete, onFail }) => {
  return (
    <article className="task-card task-new">
      <div className="task-card-top">
        <span className="task-category">{data.category}</span>
      </div>
      <h2>{data.title}</h2>
      {data.description ? (
        <p className="task-description hide-scrollbar">{data.description}</p>
      ) : null}
      <TaskDates data={data} />
      <div className="task-actions">
        <button
          type="button"
          className="task-action action-success"
          onClick={() => onComplete && onComplete(data)}
        >
          Mark as Completed
        </button>
        <button
          type="button"
          className="task-action action-danger"
          onClick={() => onFail && onFail(data)}
        >
          Mark as Failed
        </button>
      </div>
    </article>
  )
}

export default NewTask