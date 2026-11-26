import { formatDisplayDate } from '../../utils/formatDate'

const TaskDates = ({ data }) => (
  <dl className="employee-task-meta">
    <dt>Assigned Date</dt>
    <dd>
      {formatDisplayDate(
        data.date || data.assignedDate || data.assignmentDate,
        'Date not available'
      )}
    </dd>
    <dt>Deadline</dt>
    <dd>{formatDisplayDate(data.deadline ?? data.dueDate, 'Not specified')}</dd>
  </dl>
)

export default TaskDates
