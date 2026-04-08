let logs = [];

import { io } from "../index.js";

export function log(message) {
  const entry = `[${new Date().toISOString()}] ${message}`;
  console.log(entry);
  logs.push(entry);
  io.emit("log", entry);
}

export function getLogs() {
  return logs;
}

export function clearLogs() {
  logs = [];
}