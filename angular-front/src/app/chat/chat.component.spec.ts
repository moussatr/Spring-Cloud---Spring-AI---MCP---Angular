import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ChatComponent } from './chat.component';

describe('ChatComponent', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.removeItem('ebank-chat-conversation-id');
    await TestBed.configureTestingModule({
      imports: [ChatComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('sends a message with a persistent conversation id and displays the answer', () => {
    const fixture = TestBed.createComponent(ChatComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.messageControl.setValue('Quel est mon solde ?');

    component.sendMessage();

    const request = httpTestingController.expectOne((req) =>
      req.method === 'GET'
      && req.url === 'http://localhost:9999/EBANK-CHATBOT/chat'
      && req.params.get('query') === 'Quel est mon solde ?'
      && !!req.params.get('conversationId')
    );
    const conversationId = request.request.params.get('conversationId');
    request.flush('Votre solde est de 250 €.');

    expect(component.messages.at(-1)?.text).toBe('Votre solde est de 250 €.');
    expect(sessionStorage.getItem('ebank-chat-conversation-id')).toBe(conversationId);
  });
});
