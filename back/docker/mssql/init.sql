-- Cria o banco e o usuario de desenvolvimento local (espelha o ambiente de trabalho).
-- Executado pelo servico mssql-init do docker-compose.yml. Pode rodar varias vezes.

IF DB_ID(N'ODIXCampoLargo') IS NULL
    CREATE DATABASE ODIXCampoLargo;
GO

IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = N'campolargoDev')
    CREATE LOGIN campolargoDev WITH PASSWORD = N'$(DB_PASSWORD)', CHECK_POLICY = ON;
GO

USE ODIXCampoLargo;
GO

IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'campolargoDev')
    CREATE USER campolargoDev FOR LOGIN campolargoDev;
GO

ALTER ROLE db_owner ADD MEMBER campolargoDev;
GO
