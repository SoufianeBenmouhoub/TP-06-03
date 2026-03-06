# TP Movie — API Films & Séances

## Structure

```
TPs/Movie/
├── Domain/
│   ├── Movie.ts
│   └── Screening.ts
├── Infrastructure/
│   ├── DB.ts
│   ├── drizzle.ts          # Client Drizzle
│   ├── schema.ts            # Schéma Drizzle (movies, rooms, screenings)
│   ├── MovieRepository.ts
│   └── ScreeningRepository.ts
├── Server/
│   └── http.ts              # sendJson, sendError
├── config.ts                # Validation env (Zod)
├── router.ts
├── server.ts
├── schema.sql               # Schéma et données SQL
├── drizzle.config.ts        # Config Drizzle Kit
├── test-env.ts              # Test variables d'env + connexion DB
├── test-api.ts              # Test des routes API
└── README.md
```

## Lancer le TP

1. **PostgreSQL** : lancer les conteneurs (depuis la racine du dépôt ou là où se trouve `docker-compose`) :
   ```powershell
   docker compose up -d
   ```
   Puis charger le schéma et les données :
   ```powershell
   Get-Content TPs/Movie/schema.sql | docker exec -i db-postgres-movie psql -U postgres -d db
   ```
   (Adapter le nom du conteneur si besoin, ex. `db-postgres`.)

2. **Variables d'environnement** — au choix :

   **Option A (recommandée) :** un fichier `.env` existe déjà dans `TPs/Movie/` avec les valeurs par défaut. Tu n’as rien à taper : va à l’étape 3.

   **Option B (PowerShell) :** définir les variables puis lancer l’API :
   ```powershell
   $env:DB_HOST="localhost"
   $env:DB_PORT="5434"
   $env:DB_USER="postgres"
   $env:DB_PASSWORD="postgres"
   $env:DB_NAME="db"
   npm run dev
   ```
   (Une ligne par variable, sans point-virgule.)

3. **Lancer l’API** (depuis `TPs/Movie/`) :
   ```powershell
   npm install
   npm run dev
   ```
   L’API écoute sur **http://localhost:3002** (ou le port défini par `PORT`).

## Routes

| Méthode | Route | Description |
|--------|--------|-------------|
| GET | `/health` | Santé du serveur |
| GET | `/movies` | Liste des films |
| GET | `/movies/:id` | Détail d’un film |
| GET | `/movies/:id/screenings` ou `/movies/:id/seances` | Séances d’un film |
| POST | `/movies` | Créer un film (body JSON) |
| PUT | `/movies/:id` | Remplacer un film (body JSON) |
| PATCH | `/movies/:id` | Modifier partiellement un film (body JSON) |
| DELETE | `/movies/:id` | Supprimer un film |

## Tests

- **Variables d’env + connexion DB** (sans lancer l’API) :
  ```powershell
  $env:DB_HOST="localhost"; $env:DB_PORT="5434"; $env:DB_USER="postgres"; $env:DB_PASSWORD="postgres"; $env:DB_NAME="db"
  npm run test:env
  ```

- **Routes API** (l’API doit tourner avec `npm run dev`) :
  ```powershell
  npm run test:api
  ```

- **Exemples curl** :
  ```powershell
  curl -s http://localhost:3002/health
  curl -s http://localhost:3002/movies
  curl -s http://localhost:3002/movies/1
  curl -s http://localhost:3002/movies/1/screenings
  curl -s -X POST http://localhost:3002/movies -H "Content-Type: application/json" -d "{\"title\":\"Nouveau\",\"durationMinutes\":90}"
  ```
