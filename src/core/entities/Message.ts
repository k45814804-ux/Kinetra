import type { ChatMessage } from "@/core/types/chat.types";

export class MessageEntity {
  constructor(private readonly data: ChatMessage) {}

  get value() {
    return this.data;
  }
}
