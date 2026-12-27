import { Agent } from "@openai/agents";
import { userAgentBehavior } from "../constants/agents";
import { defaultMCPClient } from "../MCPs/DefaultMCPClient";

export const UsersHandoff = new Agent({
  name: "Users Agent",
  instructions: userAgentBehavior,
  mcpServers: [defaultMCPClient.toMCP()],
  model: 'gpt-4.1-mini',
});
