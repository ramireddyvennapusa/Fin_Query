
export enum MessageAuthor {
  USER = 'user',
  AI = 'ai',
}

export interface Message {
  author: MessageAuthor;
  text: string;
}

export interface DocumentFile {
  name: string;
  mimeType: string;
  base64: string;
}
