import { Agent } from "@openai/agents";
import { orderAgentBehavior } from "../constants/agents";
import { defaultMCPClient } from "../MCPs/DefaultMCPClient";

export const OrdersHandoff = new Agent({
  name: "Orders Agent",
  instructions: orderAgentBehavior,
  mcpServers: [defaultMCPClient.toMCP()],
  model: 'gpt-4.1-mini',
});
