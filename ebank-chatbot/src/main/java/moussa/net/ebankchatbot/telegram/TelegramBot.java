package moussa.net.ebankchatbot.telegram;

import moussa.net.ebankchatbot.agents.EbankAIAgent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.util.Assert;
import org.telegram.telegrambots.bots.TelegramLongPollingBot;
import org.telegram.telegrambots.meta.api.objects.Update;
import org.telegram.telegrambots.meta.api.methods.send.SendMessage;
import org.telegram.telegrambots.meta.api.objects.Message;
import org.telegram.telegrambots.meta.api.objects.User;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;

@Component
@ConditionalOnProperty(prefix = "telegrambots", name = "enabled", havingValue = "true")
public class TelegramBot extends TelegramLongPollingBot {
    private static final Logger log = LoggerFactory.getLogger(TelegramBot.class);
    private static final int MAX_MESSAGE_LENGTH = 4000;

    private final EbankAIAgent ebankAIAgent;
    private final String telegramBotToken;
    private final String telegramBotUsername;

    public TelegramBot(
            EbankAIAgent ebankAIAgent,
            @Value("${telegram.token:}") String telegramBotToken,
            @Value("${telegram.username:}") String telegramBotUsername) {
        Assert.hasText(telegramBotToken, "Set TELEGRAM_BOT_TOKEN when TELEGRAM_BOT_ENABLED=true");
        Assert.hasText(telegramBotUsername, "Set TELEGRAM_BOT_USERNAME when TELEGRAM_BOT_ENABLED=true");
        this.ebankAIAgent = ebankAIAgent;
        this.telegramBotToken = telegramBotToken;
        this.telegramBotUsername = telegramBotUsername;
    }

    @Override
    public void onUpdateReceived(Update update) {
        if (update == null || !update.hasMessage()) {
            return;
        }

        Message message = update.getMessage();
        if (!message.hasText() || message.getText().isBlank()) {
            return;
        }

        User sender = message.getFrom();
        if (sender != null && Boolean.TRUE.equals(sender.getIsBot())) {
            return;
        }

        String userId = sender == null ? "unknown" : sender.getId().toString();
        String conversationId = "telegram:" + message.getChatId() + ":" + userId;
        String response;
        try {
            response = ebankAIAgent.chat(message.getText(), conversationId);
            if (response == null || response.isBlank()) {
                response = "Je n'ai pas pu générer de réponse.";
            }
        } catch (RuntimeException exception) {
            log.error("Telegram chat failed for user {}", userId, exception);
            response = "Désolé, une erreur est survenue. Réessaie dans un instant.";
        }

        sendResponse(message.getChatId().toString(), response);
    }

    @Override
    public String getBotUsername() {
        return telegramBotUsername;
    }

    @Override
    public String getBotToken() {
        return telegramBotToken;
    }

    private void sendResponse(String chatId, String response) {
        for (int start = 0; start < response.length();) {
            int end = Math.min(start + MAX_MESSAGE_LENGTH, response.length());
            if (end < response.length() && Character.isHighSurrogate(response.charAt(end - 1))) {
                end--;
            }
            try {
                execute(SendMessage.builder()
                        .chatId(chatId)
                        .text(response.substring(start, end))
                        .build());
            } catch (TelegramApiException exception) {
                log.error("Failed to send Telegram response to chat {}", chatId, exception);
                return;
            }
            start = end;
        }
    }
}
