# Interface Angular eBank

Interface de démonstration pour gérer les clients et les comptes bancaires et dialoguer avec l’assistant IA.

## Démarrage

Prérequis : Node.js 20 LTS et npm. Démarrez les services backend et `gateway-service` à la racine du dépôt, puis lancez :

```bash
npm install
npm start
```

Ouvrez <http://localhost:4200>. L’application utilise la passerelle sur `http://localhost:9999` :

- `/accounts` : consulter et créer des comptes (un client existant est requis)
- `/customers` : consulter et créer des clients
- `/chat` : échanger avec le chatbot (Ollama et `ebank-chatbot` doivent aussi être démarrés)

## Vérification

```bash
npm run build
npm test -- --watch=false
```
