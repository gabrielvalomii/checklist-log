CREATE SCHEMA [checklist];
GO
--> statement-breakpoint
CREATE TABLE [checklist].[Checklist] (
	[Id] int IDENTITY(1, 1),
	[Nome] nvarchar(100) NOT NULL,
	[Linha] nvarchar(100) NOT NULL,
	[SectorId] int NOT NULL,
	[TipoInspecao] nvarchar(20) NOT NULL,
	CONSTRAINT [Checklist_pkey] PRIMARY KEY([Id]),
	CONSTRAINT [CK_Checklist_TipoInspecao] CHECK ([Checklist].[TipoInspecao] IN ('SEMANAL', 'MENSAL', 'ANUAL', 'POS_IMPACTO'))
);
--> statement-breakpoint
CREATE TABLE [checklist].[Execucao] (
	[Id] int IDENTITY(1, 1),
	[ChecklistId] int NOT NULL,
	[Versao] int NOT NULL,
	[InspetorResponsavel] nvarchar(100) NOT NULL,
	[CargoCrea] nvarchar(100),
	[EmployeeNumber] nvarchar(6) NOT NULL,
	[DataExecucao] datetime2 NOT NULL CONSTRAINT [Execucao_DataExecucao_default] DEFAULT (SYSUTCDATETIME()),
	CONSTRAINT [Execucao_pkey] PRIMARY KEY([Id])
);
--> statement-breakpoint
CREATE TABLE [checklist].[Perguntas] (
	[Id] int IDENTITY(1, 1),
	[TituloId] int NOT NULL,
	[Pergunta] nvarchar(100) NOT NULL,
	[Descricao] nvarchar(300),
	CONSTRAINT [Perguntas_pkey] PRIMARY KEY([Id])
);
--> statement-breakpoint
CREATE TABLE [checklist].[Respostas] (
	[Id] int IDENTITY(1, 1),
	[ExecucaoId] int NOT NULL,
	[PerguntaId] int NOT NULL,
	[Resposta] nvarchar(20) NOT NULL,
	[Observacao] nvarchar(300),
	CONSTRAINT [Respostas_pkey] PRIMARY KEY([Id])
);
--> statement-breakpoint
CREATE TABLE [checklist].[Sector] (
	[Id] int IDENTITY(1, 1),
	[PlantId] int NOT NULL,
	[Nome] nvarchar(100) NOT NULL,
	CONSTRAINT [Sector_pkey] PRIMARY KEY([Id])
);
--> statement-breakpoint
CREATE TABLE [checklist].[Titulos] (
	[Id] int IDENTITY(1, 1),
	[ChecklistId] int NOT NULL,
	[Nome] nvarchar(150) NOT NULL,
	[Versao] int NOT NULL,
	CONSTRAINT [Titulos_pkey] PRIMARY KEY([Id])
);
--> statement-breakpoint
ALTER TABLE [checklist].[Checklist] ADD CONSTRAINT [Checklist_SectorId_Sector_Id_fk] FOREIGN KEY ([SectorId]) REFERENCES [checklist].[Sector]([Id]);--> statement-breakpoint
ALTER TABLE [checklist].[Execucao] ADD CONSTRAINT [Execucao_ChecklistId_Checklist_Id_fk] FOREIGN KEY ([ChecklistId]) REFERENCES [checklist].[Checklist]([Id]);--> statement-breakpoint
ALTER TABLE [checklist].[Perguntas] ADD CONSTRAINT [Perguntas_TituloId_Titulos_Id_fk] FOREIGN KEY ([TituloId]) REFERENCES [checklist].[Titulos]([Id]);--> statement-breakpoint
ALTER TABLE [checklist].[Respostas] ADD CONSTRAINT [Respostas_ExecucaoId_Execucao_Id_fk] FOREIGN KEY ([ExecucaoId]) REFERENCES [checklist].[Execucao]([Id]);--> statement-breakpoint
ALTER TABLE [checklist].[Respostas] ADD CONSTRAINT [Respostas_PerguntaId_Perguntas_Id_fk] FOREIGN KEY ([PerguntaId]) REFERENCES [checklist].[Perguntas]([Id]);--> statement-breakpoint
ALTER TABLE [checklist].[Sector] ADD CONSTRAINT [Sector_PlantId_Plant_Id_fk] FOREIGN KEY ([PlantId]) REFERENCES [core].[Plant]([Id]);--> statement-breakpoint
ALTER TABLE [checklist].[Titulos] ADD CONSTRAINT [Titulos_ChecklistId_Checklist_Id_fk] FOREIGN KEY ([ChecklistId]) REFERENCES [checklist].[Checklist]([Id]);