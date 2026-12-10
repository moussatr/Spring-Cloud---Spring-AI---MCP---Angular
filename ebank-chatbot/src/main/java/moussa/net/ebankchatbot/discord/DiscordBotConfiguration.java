package moussa.net.ebankchatbot.discord;

import net.dv8tion.jda.api.JDA;
import net.dv8tion.jda.api.JDABuilder;
import net.dv8tion.jda.api.requests.GatewayIntent;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.Assert;

@Configuration
@ConditionalOnProperty(prefix = "discord", name = "enabled", havingValue = "true")
public class DiscordBotConfiguration {

    @Bean(destroyMethod = "shutdown")
    JDA discordJda(@Value("${discord.token:}") String token, DiscordBot discordBot) throws InterruptedException {
        Assert.hasText(token, "Set DISCORD_BOT_TOKEN when DISCORD_ENABLED=true");
        return JDABuilder.createDefault(
                        token,
                        GatewayIntent.GUILD_MESSAGES,
                        GatewayIntent.DIRECT_MESSAGES,
                        GatewayIntent.MESSAGE_CONTENT)
                .addEventListeners(discordBot)
                .build()
                .awaitReady();
    }
}
