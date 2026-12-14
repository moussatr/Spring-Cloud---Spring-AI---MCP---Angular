# Partie 2 — Microservices bancaires avec Spring Cloud, Spring AI et MCP

Cette démonstration explore l’intégration d’un chatbot bancaire intelligent dans une architecture microservices. Spring Cloud assure la découverte des services avec Eureka et le routage avec Spring Cloud Gateway. Spring AI utilise un modèle Ollama local et le protocole MCP pour permettre au chatbot d’interroger les services clients et comptes bancaires en langage naturel. Des connecteurs optionnels permettent aussi d’utiliser le chatbot depuis Discord et Telegram. L’application Angular permet de gérer les clients et les comptes, et d’échanger avec l’assistant bancaire.

## Architecture

| Service | Rôle | Port |
| --- | --- | ---: |
| `discovery-service` | Registre de services Eureka | `8761` |
| `customer-service` | Gestion des clients | `8056` |
| `ebank-service` | Gestion des comptes bancaires | `8057` |
| `gateway-service` | Passerelle API avec routes découvertes via Eureka | `9999` |
| `ebank-chatbot` | Chatbot Spring AI, client MCP et intégrations Discord/Telegram | `8058` |
| `angular-front` | Interface de gestion bancaire et chat | `4200` |

Chaque service dispose de son propre `pom.xml` et se lance indépendamment. `customer-service` et `ebank-service` exposent leurs outils MCP sur `/mcp`; le chatbot s’y connecte pour consulter et gérer les données bancaires. Les bases H2 sont en mémoire : leurs données sont réinitialisées au redémarrage. Au démarrage, `customer-service` insère des clients de démonstration et `ebank-service` crée des comptes de démonstration.

## Prérequis

- Java 21 ou supérieur
- Maven 3.9 ou supérieur
- [Ollama](https://ollama.com/) avec le modèle `llama3.2:3b`

## Lancement

Lancer chaque commande dans un terminal séparé, depuis la racine du dépôt. Démarrer Eureka et le service client avant le service bancaire :

```bash
cd discovery-service && mvn spring-boot:run
```

```bash
cd customer-service && mvn spring-boot:run
```

```bash
cd ebank-service && mvn spring-boot:run
```

```bash
cd gateway-service && mvn spring-boot:run
```

Le chatbot utilise Ollama en local. Dans un terminal séparé, démarre Ollama et télécharge le modèle :

```bash
ollama serve
ollama pull llama3.2:3b
```

Puis démarre le chatbot :

```bash
cd ebank-chatbot && mvn spring-boot:run
```

L’ordre recommandé est : Eureka, `customer-service`, `ebank-service`, `gateway-service`, puis `ebank-chatbot`. Ollama doit aussi être démarré avant d’envoyer une requête au chatbot.

Interface Eureka : <http://localhost:8761>

La passerelle crée ses routes à partir des services enregistrés dans Eureka. Par défaut, elles utilisent l’identifiant du service comme préfixe, par exemple `/CUSTOMER-SERVICE/customers` et `/EBANK-SERVICE/accounts`.

### Interface Angular

Lancer l’application après avoir démarré les services backend et la passerelle :

```bash
cd angular-front && npm install && npm start
```

Ouvrir <http://localhost:4200>. L’interface propose la consultation et la création de clients et de comptes, ainsi qu’un chat avec l’assistant bancaire. Le chat requiert également le démarrage du chatbot et d’Ollama. Pour compiler et tester l’application :

```bash
cd angular-front && npm run build
cd angular-front && npm test -- --watch=false
```

## Chatbot et outils MCP

Le chatbot utilise le modèle local `llama3.2:3b` et expose un endpoint HTTP :

```text
http://localhost:8058/chat?query=Bonjour&conversationId=demo
```

La même route est accessible via la passerelle :

```text
http://localhost:9999/EBANK-CHATBOT/chat?query=Bonjour&conversationId=demo
```

`conversationId` est obligatoire. Réutilise-le pour conserver le contexte d’une conversation ; utilise un identifiant différent par utilisateur ou session. Les outils MCP des services client et bancaire sont configurés sur `http://localhost:8056/mcp` et `http://localhost:8057/mcp`.

## Discord et Telegram

Les intégrations sont désactivées par défaut. Pour les activer, configure les variables d’environnement dans IntelliJ ou dans l’environnement qui lance le chatbot :

| Variable | Description |
| --- | --- |
| `DISCORD_ENABLED=true` | Active le bot Discord |
| `DISCORD_BOT_TOKEN` | Token du bot Discord |
| `TELEGRAM_BOT_ENABLED=true` | Active le bot Telegram |
| `TELEGRAM_BOT_TOKEN` | Token du bot Telegram |
| `TELEGRAM_BOT_USERNAME` | Nom d’utilisateur Telegram du bot |

Le bot Discord répond aux messages privés et aux messages qui le mentionnent. Active l’intention **Message Content Intent** dans le portail développeur Discord et accorde au bot les permissions nécessaires pour lire et envoyer des messages. Telegram traite les messages texte. Les tokens doivent rester dans des variables d’environnement, jamais dans le dépôt.

## API

Les services peuvent être appelés directement :

### Clients (`customer-service`, port 8056)

| Méthode | URL | Description |
| --- | --- | --- |
| `GET` | `/customers` | Lister les clients |
| `GET` | `/customers/{id}` | Consulter un client |
| `POST` | `/customers` | Créer un client |

Exemple :

```bash
curl -X POST http://localhost:8056/customers \
  -H 'Content-Type: application/json' \
  -d '{"name":"Awa Diallo","email":"awa@example.com"}'
```

### Comptes (`ebank-service`, port 8057)

| Méthode | URL | Description |
| --- | --- | --- |
| `GET` | `/accounts` | Lister les comptes |
| `GET` | `/accounts/{id}` | Consulter un compte et son client |
| `POST` | `/accounts` | Créer un compte |

Exemple :

```bash
curl -X POST http://localhost:8057/accounts \
  -H 'Content-Type: application/json' \
  -d '{"type":"CURRENT-ACCOUNT","balance":2500.0,"customerId":1}'
```

L’identifiant du compte et sa date de création sont générés par le service. Lors de la consultation d’un compte, le client associé est récupéré à partir de son `customerId`.

## H2 Console

Les consoles H2 sont activées pour les services client et bancaire :

- Client : <http://localhost:8056/h2-console>, URL JDBC `jdbc:h2:mem:customer-db`
- Banque : <http://localhost:8057/h2-console>, URL JDBC `jdbc:h2:mem:account-db`

L’utilisateur H2 par défaut est `SA`, sans mot de passe.

## Tests

Exécuter les tests depuis le dossier du service concerné :

```bash
cd ebank-service && mvn test
```

```bash
cd customer-service && mvn test
```
