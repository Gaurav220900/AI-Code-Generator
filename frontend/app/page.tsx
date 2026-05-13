"use client";

import { useState, useEffect } from "react";
import TaskList from "./components/TaskList";
import LogsPanel from "./components/LogsPanel";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  output?: string;
}

export default function Home() {
  const [goal, setGoal] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [jobStatus, setJobStatus] = useState("idle");
  const [jobId, setJobId] = useState<string | null>(null);

  useEffect(() => {
  socket.on("log", (newLog) => {
    setLogs((prev) => [...prev, newLog]);
  });

  return () => {
    socket.off("log");
  };
}, []);

useEffect(() => {
  socket.on("task_update", (update) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === update.id
          ? { ...task, ...update }
          : task
      )
    );
  });

  return () => {
    socket.off("task_update");
  };
}, []);

useEffect(() => {
  socket.on("init_tasks", (tasks: Task[]) => {
    setTasks(tasks.map(t => ({ ...t, status: "pending" })));
  });

  return () => {
    socket.off("init_tasks");
  };
}, []);

useEffect(() => {
  socket.on("job_update", (update) => {
    if (update.jobId === jobId) {
      setJobStatus(update.status);
    }
  });

  return () => {
    socket.off("job_update");
  };
}, [jobId]);

  const handleRun = async () => {
    setLogs([]);
    setTasks([]);
    const res = await fetch("http://localhost:5000/run-project", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ goal }),
    });

    const data = await res.json();

    setJobId(data.jobId);
    setJobStatus("queued");
    setLogs(data.logs || []);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">AI Project Manager</h1>

      <input
        className="border p-2 w-full mb-4"
        placeholder="Enter your goal..."
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
      />

      <button
        className="bg-blue-500 text-white px-4 py-2 mb-6"
        onClick={handleRun}
      >
        Run
      </button>

      <button
      onClick={() =>
        window.open(`http://localhost:5000/download/${jobId}`)
      }
      >
        Download Project
      </button>
     
      <div className="grid grid-cols-2 gap-4">
        <TaskList tasks={tasks} />
        <LogsPanel logs={logs} />
      </div>
    </div>
  );
}