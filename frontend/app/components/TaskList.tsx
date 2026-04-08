import TaskCard from "./TaskCard";
type Props = {
  tasks: any[];
};


export default function TaskList({ tasks = [] }: Props) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Tasks</h2>

      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}