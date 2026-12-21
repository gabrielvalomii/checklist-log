-- SÓ BANCO LOCAL. Cópia mínima das tabelas [core] e [portal] do banco da
-- empresa, com as colunas que a API usa (ver src/db/core-schema.ts e
-- src/db/portal-schema.ts). No banco da empresa elas já existem e não são nossas.

CREATE SCHEMA [core];
GO
CREATE SCHEMA [portal];
GO

CREATE TABLE [core].[Country] (
  [Id] int IDENTITY(1, 1) CONSTRAINT [PK_Country] PRIMARY KEY,
  [Code] nvarchar(2) NOT NULL,
  [Name] nvarchar(100) NOT NULL,
  [Slug] nvarchar(100) NOT NULL,
  [Active] bit NOT NULL CONSTRAINT [DF_Country_Active] DEFAULT (1),
  [CreatedAt] datetime2 NOT NULL CONSTRAINT [DF_Country_CreatedAt] DEFAULT (SYSUTCDATETIME())
);

CREATE TABLE [core].[Plant] (
  [Id] int IDENTITY(1, 1) CONSTRAINT [PK_Plant] PRIMARY KEY,
  [CountryId] int NOT NULL CONSTRAINT [FK_Plant_Country] REFERENCES [core].[Country]([Id]),
  [Code] nvarchar(20) NOT NULL,
  [Name] nvarchar(100) NOT NULL,
  [Slug] nvarchar(50) NOT NULL,
  [Active] bit NOT NULL CONSTRAINT [DF_Plant_Active] DEFAULT (1),
  [CreatedAt] datetime2 NOT NULL CONSTRAINT [DF_Plant_CreatedAt] DEFAULT (SYSUTCDATETIME())
);

CREATE TABLE [core].[User] (
  [EmployeeNumber] nvarchar(6) NOT NULL CONSTRAINT [PK_User] PRIMARY KEY,
  [Name] nvarchar(150) NOT NULL,
  [Email] nvarchar(256) NULL,
  [Active] bit NOT NULL CONSTRAINT [DF_User_Active] DEFAULT (1),
  [CreatedAt] datetime2 NOT NULL CONSTRAINT [DF_User_CreatedAt] DEFAULT (SYSUTCDATETIME()),
  [UpdatedAt] datetime2 NULL,
  -- só dígitos, de 1 a 6 caracteres
  CONSTRAINT [CK_User_EmployeeNumber] CHECK (
    LEN([EmployeeNumber]) BETWEEN 1 AND 6 AND [EmployeeNumber] NOT LIKE '%[^0-9]%'
  )
);
CREATE UNIQUE INDEX [UX_User_Email] ON [core].[User]([Email]) WHERE [Email] IS NOT NULL;

CREATE TABLE [core].[WorkCenter] (
  [Id] int IDENTITY(1, 1) CONSTRAINT [PK_WorkCenter] PRIMARY KEY,
  [PlantId] int NOT NULL CONSTRAINT [FK_WorkCenter_Plant] REFERENCES [core].[Plant]([Id]),
  [Name] nvarchar(100) NOT NULL,
  [Slug] nvarchar(50) NOT NULL,
  [Active] bit NOT NULL CONSTRAINT [DF_WorkCenter_Active] DEFAULT (1),
  [CreatedAt] datetime2 NOT NULL CONSTRAINT [DF_WorkCenter_CreatedAt] DEFAULT (SYSUTCDATETIME())
);

CREATE TABLE [portal].[App] (
  [app_id] nvarchar(50) NOT NULL CONSTRAINT [PK_App] PRIMARY KEY,
  [is_active] bit NOT NULL CONSTRAINT [DF_App_is_active] DEFAULT (1)
);

-- Quem é ADMIN (ou outro papel) em cada app. identity_key = matrícula.
CREATE TABLE [portal].[AppUserRole] (
  [id] int IDENTITY(1, 1) CONSTRAINT [PK_AppUserRole] PRIMARY KEY,
  [app_id] nvarchar(50) NOT NULL CONSTRAINT [FK_AppUserRole_App] REFERENCES [portal].[App]([app_id]),
  [identity_key] nvarchar(200) NOT NULL,
  [role_name] nvarchar(100) NOT NULL,
  [is_active] bit NOT NULL CONSTRAINT [DF_AppUserRole_is_active] DEFAULT (1),
  CONSTRAINT [UX_AppUserRole] UNIQUE ([app_id], [identity_key], [role_name])
);

CREATE TABLE [portal].[AppPlant] (
  [AppId] nvarchar(50) NOT NULL CONSTRAINT [FK_AppPlant_App] REFERENCES [portal].[App]([app_id]),
  [PlantId] int NOT NULL CONSTRAINT [FK_AppPlant_Plant] REFERENCES [core].[Plant]([Id]),
  [Active] bit NOT NULL CONSTRAINT [DF_AppPlant_Active] DEFAULT (1),
  CONSTRAINT [PK_AppPlant] PRIMARY KEY ([AppId], [PlantId])
);

CREATE TABLE [portal].[AppWorkCenter] (
  [AppId] nvarchar(50) NOT NULL,
  [PlantId] int NOT NULL,
  [WorkCenterId] int NOT NULL CONSTRAINT [FK_AppWorkCenter_WorkCenter] REFERENCES [core].[WorkCenter]([Id]),
  [Active] bit NOT NULL CONSTRAINT [DF_AppWorkCenter_Active] DEFAULT (1),
  CONSTRAINT [PK_AppWorkCenter] PRIMARY KEY ([AppId], [WorkCenterId]),
  -- só aceita work center de uma planta já ligada ao app
  CONSTRAINT [FK_AppWorkCenter_AppPlant] FOREIGN KEY ([AppId], [PlantId])
    REFERENCES [portal].[AppPlant]([AppId], [PlantId])
);
GO
