export type Role = "user" | "assistant" | "system" | "tool";

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt?: string;
  messages: Message[];
}

export interface AgentResponse {
  result: string;
  session_id?: string;
  actor_id?: string;
  links?: { label: string; url: string }[];
}
