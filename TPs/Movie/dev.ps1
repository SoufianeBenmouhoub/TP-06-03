# Lancer l'API avec les variables DB (PostgreSQL doit tourner)
$env:DB_HOST = "localhost"
$env:DB_PORT = "5434"
$env:DB_USER = "postgres"
$env:DB_PASSWORD = "postgres"
$env:DB_NAME = "db"
npm run dev
