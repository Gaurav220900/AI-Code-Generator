export default function TaskCard({ task }) {
 const getColor = () => {
  switch (task.status) {
    case "done":
      return "bg-green-100";
    case "failed":
      return "bg-red-100";
    case "running":
      return "bg-blue-100";
    case "retrying":
      return "bg-orange-100";
    default:
      return "bg-yellow-100";
  }
};

  return (
    <div className={`p-3 mb-2 rounded ${getColor()}`}>
      <h3 className="font-bold">
        {task.id}. {task.title}
      </h3>

      <p className="text-sm">{task.description}</p>

      <p className="text-xs mt-1">
        Status: <b>{task.status}</b>
      </p>

      {task.output && (
        <details className="mt-2">
          <summary className="cursor-pointer text-blue-600">
            View Output
          </summary>
          <pre className="text-xs mt-2 whitespace-pre-wrap">
            {task.output}
          </pre>
        </details>
      )}
    </div>
  );
}