export interface Message {
  id: string;
  senderId: number;
  text: string;
  createdAt: string | null;
  readBy: Record<string, string | null>;
}

export interface ChatSummary {
  id: number;
  memberIds: number[];
  createdAt: Date;
}
