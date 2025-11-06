export enum MessageType {
  USER = 'user',
  AI = 'ai',
}

export interface Message {
  id: string;
  text: string;
  type: MessageType;
}
