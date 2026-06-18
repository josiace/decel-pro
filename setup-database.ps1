# Script PowerShell pour configurer automatiquement la base de données DECEL Pro
# Usage: .\setup-database.ps1

Write-Host "🚀 Configuration de DECEL Pro - Base de données" -ForegroundColor Cyan
Write-Host ""

# Vérifier si Docker est installé
$dockerInstalled = Get-Command docker -ErrorAction SilentlyContinue

if ($dockerInstalled) {
    Write-Host "✅ Docker détecté" -ForegroundColor Green
    Write-Host ""
    Write-Host "Lancement de PostgreSQL avec Docker..." -ForegroundColor Yellow

    # Démarrer Docker Compose
    docker-compose up -d

    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ PostgreSQL est démarré!" -ForegroundColor Green
        Write-Host ""
        Write-Host "📝 Mise à jour du fichier .env..." -ForegroundColor Yellow

        # Mettre à jour le fichier .env
        if (Test-Path ".env") {
            $envContent = Get-Content ".env" -Raw
            $envContent = $envContent -replace 'DATABASE_URL="postgresql://username:password@localhost:5432/decel_pro"', 'DATABASE_URL="postgresql://postgres:decel123@localhost:5432/decel_pro"'
            Set-Content ".env" -Value $envContent
            Write-Host "✅ Fichier .env mis à jour" -ForegroundColor Green
        } else {
            Write-Host "❌ Fichier .env introuvable" -ForegroundColor Red
            exit 1
        }

        Write-Host ""
        Write-Host "⏳ Attente du démarrage complet de PostgreSQL..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5

        Write-Host ""
        Write-Host "🔨 Génération du client Prisma..." -ForegroundColor Yellow
        npx prisma generate

        Write-Host ""
        Write-Host "📊 Application du schéma de base de données..." -ForegroundColor Yellow
        npx prisma db push

        Write-Host ""
        Write-Host "🌱 Peuplement de la base de données..." -ForegroundColor Yellow
        npm run seed

        Write-Host ""
        Write-Host "✅ Configuration terminée!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Vous pouvez maintenant démarrer l'application avec:" -ForegroundColor Cyan
        Write-Host "  npm run dev" -ForegroundColor White
        Write-Host ""
        Write-Host "Comptes de test créés:" -ForegroundColor Cyan
        Write-Host "  Admin: admin@decelpro.com / admin123" -ForegroundColor White
        Write-Host "  Étudiant: alice@example.com / password123" -ForegroundColor White

    } else {
        Write-Host "❌ Erreur lors du démarrage de Docker" -ForegroundColor Red
        exit 1
    }

} else {
    Write-Host "❌ Docker n'est pas installé" -ForegroundColor Red
    Write-Host ""
    Write-Host "Options:" -ForegroundColor Yellow
    Write-Host "1. Installer Docker Desktop: https://www.docker.com/products/docker-desktop" -ForegroundColor White
    Write-Host "2. Installer PostgreSQL manuellement: https://www.postgresql.org/download/windows/" -ForegroundColor White
    Write-Host ""
    Write-Host "Après l'installation, consultez SETUP_INSTRUCTIONS.md pour les étapes suivantes." -ForegroundColor White
    exit 1
}
