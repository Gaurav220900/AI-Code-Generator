export default function LogsPanel({ logs }) {
  return (
    <div className="bg-black text-green-400 p-3 h-[500px] overflow-auto">
      <h2 className="text-white mb-2">Logs</h2>

      {logs.map((log, index) => (
        <div key={index} className="text-xs">
          {log}
        </div>
      ))}
    </div>
  );
}

