package moussa.net.ebankchatbot.discord;

import moussa.net.ebankchatbot.agents.EbankAIAgent;
import net.dv8tion.jda.api.entities.channel.ChannelType;
import net.dv8tion.jda.api.events.message.MessageReceivedEvent;
import net.dv8tion.jda.api.hooks.ListenerAdapter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "discord", name = "enabled", havingValue = "true")
public class DiscordBot extends ListenerAdapter {
    private static final Logger log = LoggerFactory.getLogger(DiscordBot.class);
    private static final int MAX_MESSAGE_LENGTH = 1900;

    private final EbankAIAgent ebankAIAgent;

    public DiscordBot(EbankAIAgent ebankAIAgent) {
        this.ebankAIAgent = ebankAIAgent;
    }

    @Override
    public void onMessageReceived(MessageReceivedEvent event) {
        if (event.getAuthor().isBot() || event.getMessage().isWebhookMessage()) {
            return;
        }

        String botId = event.getJDA().getSelfUser().getId();
        String mention = "<@" + botId + ">";
        String nicknameMention = "<@!" + botId + ">";
        String query = event.getMessage().getContentRaw();
        boolean isDirectMessage = event.getChannelType() == ChannelType.PRIVATE;
        boolean mentioned = query.contains(mention) || query.contains(nicknameMention);
        if (!isDirectMessage && !mentioned) {
            return;
        }

        query = query.replace(mention, "").replace(nicknameMention, "").trim();
        if (query.isBlank()) {
            return;
        }

        String conversationId = "discord:" + event.getChannel().getId() + ":" + event.getAuthor().getId();
        String response;
        try {
            response = ebankAIAgent.chat(query, conversationId);
            if (response == null || response.isBlank()) {
                response = "Je n'ai pas pu générer de réponse.";
            }
        } catch (RuntimeException exception) {
            log.error("Discord chat failed for user {}", event.getAuthor().getId(), exception);
            response = "Désolé, une erreur est survenue. Réessaie dans un instant.";
        }

        sendResponse(event, response);
    }

    private void sendResponse(MessageReceivedEvent event, String response) {
        for (int start = 0; start < response.length();) {
            int end = Math.min(start + MAX_MESSAGE_LENGTH, response.length());
            if (end < response.length() && Character.isHighSurrogate(response.charAt(end - 1))) {
                end--;
            }
            String part = response.substring(start, end);
            event.getChannel().sendMessage(part).queue(
                    ignored -> {
                    },
                    exception -> log.error("Failed to send Discord response to channel {}",
                            event.getChannel().getId(), exception));
            start = end;
        }
    }
}
