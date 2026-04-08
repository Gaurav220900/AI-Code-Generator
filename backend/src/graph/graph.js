import { StateGraph } from "@langchain/langgraph";
import { planner } from "../agents/planner.js";

export function createGraph() {
  const graph = new StateGraph({
    channels: {
      userGoal: "string",
      tasks: "json",
      context: "json", 
    },
  });

  graph.addNode("planner", planner);

  graph.setEntryPoint("planner");

  return graph.compile();
}