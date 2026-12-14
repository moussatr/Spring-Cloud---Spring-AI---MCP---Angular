import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { BankingApiService } from '../services/banking-api.service';

interface ChatMessage {
  author: 'user' | 'assistant';
  text: string;
}

@Component({
  selector: 'app-chat',
  imports: [ReactiveFormsModule],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.css'
})
export class ChatComponent {
  private readonly api = inject(BankingApiService);
  private readonly conversationId = this.getConversationId();

  readonly messageControl = new FormControl('', { nonNullable: true, validators: [Validators.required] });
  readonly messages: ChatMessage[] = [{
    author: 'assistant',
    text: 'Bonjour ! Je suis votre assistant bancaire. Comment puis-je vous aider ?'
  }];
  sending = false;

  sendMessage(): void {
    const query = this.messageControl.value.trim();
    if (!query || this.sending) {
      return;
    }

    this.messages.push({ author: 'user', text: query });
    this.messageControl.reset('');
    this.sending = true;

    this.api.chat(query, this.conversationId).subscribe({
      next: (answer) => {
        this.messages.push({ author: 'assistant', text: answer });
        this.sending = false;
      },
      error: () => {
        this.messages.push({
          author: 'assistant',
          text: 'Je ne parviens pas à joindre le service de chat. Vérifiez que le chatbot et la passerelle sont démarrés.'
        });
        this.sending = false;
      }
    });
  }

  private getConversationId(): string {
    const key = 'ebank-chat-conversation-id';
    const existingId = sessionStorage.getItem(key);
    if (existingId) {
      return existingId;
    }

    const conversationId = globalThis.crypto.randomUUID();
    sessionStorage.setItem(key, conversationId);
    return conversationId;
  }
}
