# E-Bank Microservices

Application de démonstration de gestion de clients et de comptes bancaires, construite avec Java, Spring Boot et Spring Cloud. Les services communiquent via Eureka et le service bancaire récupère les informations client avec OpenFeign.

## Architecture

| Service | Rôle | Port |
| --- | --- | ---: |
| `discovery-service` | Registre de services Eureka | `8761` |
| `customer-service` | Gestion des clients | `8056` |
| `ebank-service` | Gestion des comptes bancaires | `8057` |
| `gateway-service` | Passerelle API avec routes découvertes via Eureka | `9999` |

Chaque service dispose de son propre `pom.xml` et se lance indépendamment. Les bases H2 sont en mémoire : leurs données sont réinitialisées au redémarrage. Au démarrage, `customer-service` insère des clients de démonstration et `ebank-service` tente de créer des comptes.

## Prérequis

- Java 21 ou supérieur
- Maven 3.9 ou supérieur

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

Interface Eureka : <http://localhost:8761>

La passerelle crée ses routes à partir des services enregistrés dans Eureka. Par défaut, elles utilisent l’identifiant du service comme préfixe, par exemple `/CUSTOMER-SERVICE/customers` et `/EBANK-SERVICE/accounts`.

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
