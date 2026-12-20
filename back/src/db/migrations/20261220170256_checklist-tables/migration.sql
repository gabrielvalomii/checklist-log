CREATE TABLE [checklist] (
	[id] int IDENTITY(1, 1),
	[codigo] varchar(30) NOT NULL,
	[nome] nvarchar(150) NOT NULL,
	[setor_id] int NOT NULL,
	CONSTRAINT [checklist_pkey] PRIMARY KEY([id]),
	CONSTRAINT [UQ_checklist_codigo] UNIQUE([codigo])
);
--> statement-breakpoint
CREATE TABLE [execucao] (
	[id] int IDENTITY(1, 1),
	[usuario_id] int NOT NULL,
	[checklist_id] int NOT NULL,
	[versao_id] int NOT NULL,
	[setor_id] int NOT NULL,
	[data_execucao] datetime2 NOT NULL CONSTRAINT [execucao_data_execucao_default] DEFAULT (SYSUTCDATETIME()),
	CONSTRAINT [execucao_pkey] PRIMARY KEY([id])
);
--> statement-breakpoint
CREATE TABLE [pergunta] (
	[id] int IDENTITY(1, 1),
	[versao_id] int NOT NULL,
	[ordem] int NOT NULL,
	[descricao] nvarchar(500) NOT NULL,
	[tipo_resposta] varchar(20) NOT NULL,
	[obrigatoria] bit NOT NULL CONSTRAINT [pergunta_obrigatoria_default] DEFAULT (1),
	CONSTRAINT [pergunta_pkey] PRIMARY KEY([id]),
	CONSTRAINT [UQ_pergunta_versao_ordem] UNIQUE([versao_id],[ordem])
);
--> statement-breakpoint
CREATE TABLE [resposta] (
	[id] int IDENTITY(1, 1),
	[execucao_id] int NOT NULL,
	[pergunta_id] int NOT NULL,
	[valor] nvarchar(500) NOT NULL,
	[observacao] nvarchar(1000),
	CONSTRAINT [resposta_pkey] PRIMARY KEY([id]),
	CONSTRAINT [UQ_resposta_execucao_pergunta] UNIQUE([execucao_id],[pergunta_id])
);
--> statement-breakpoint
CREATE TABLE [setor] (
	[id] int IDENTITY(1, 1),
	[nome] nvarchar(100) NOT NULL,
	[plant_id] int NOT NULL,
	CONSTRAINT [setor_pkey] PRIMARY KEY([id]),
	CONSTRAINT [UQ_setor_plant_nome] UNIQUE([plant_id],[nome])
);
--> statement-breakpoint
CREATE TABLE [usuario] (
	[id] int IDENTITY(1, 1),
	[nome] nvarchar(150) NOT NULL,
	[matricula] varchar(20) NOT NULL,
	[senha_hash] varchar(200) NOT NULL,
	[perfil] varchar(10) NOT NULL,
	[setor_id] int NOT NULL,
	CONSTRAINT [usuario_pkey] PRIMARY KEY([id]),
	CONSTRAINT [UQ_usuario_matricula] UNIQUE([matricula])
);
--> statement-breakpoint
CREATE TABLE [checklist_versao] (
	[id] int IDENTITY(1, 1),
	[checklist_id] int NOT NULL,
	[numero_versao] int NOT NULL,
	[status] varchar(20) NOT NULL,
	[criado_em] datetime2 NOT NULL CONSTRAINT [checklist_versao_criado_em_default] DEFAULT (SYSUTCDATETIME()),
	CONSTRAINT [checklist_versao_pkey] PRIMARY KEY([id]),
	CONSTRAINT [UQ_versao_checklist_numero] UNIQUE([checklist_id],[numero_versao])
);
--> statement-breakpoint
ALTER TABLE [checklist] ADD CONSTRAINT [checklist_setor_id_setor_id_fk] FOREIGN KEY ([setor_id]) REFERENCES [setor]([id]);--> statement-breakpoint
ALTER TABLE [execucao] ADD CONSTRAINT [execucao_usuario_id_usuario_id_fk] FOREIGN KEY ([usuario_id]) REFERENCES [usuario]([id]);--> statement-breakpoint
ALTER TABLE [execucao] ADD CONSTRAINT [execucao_checklist_id_checklist_id_fk] FOREIGN KEY ([checklist_id]) REFERENCES [checklist]([id]);--> statement-breakpoint
ALTER TABLE [execucao] ADD CONSTRAINT [execucao_versao_id_checklist_versao_id_fk] FOREIGN KEY ([versao_id]) REFERENCES [checklist_versao]([id]);--> statement-breakpoint
ALTER TABLE [execucao] ADD CONSTRAINT [execucao_setor_id_setor_id_fk] FOREIGN KEY ([setor_id]) REFERENCES [setor]([id]);--> statement-breakpoint
ALTER TABLE [pergunta] ADD CONSTRAINT [pergunta_versao_id_checklist_versao_id_fk] FOREIGN KEY ([versao_id]) REFERENCES [checklist_versao]([id]);--> statement-breakpoint
ALTER TABLE [resposta] ADD CONSTRAINT [resposta_execucao_id_execucao_id_fk] FOREIGN KEY ([execucao_id]) REFERENCES [execucao]([id]);--> statement-breakpoint
ALTER TABLE [resposta] ADD CONSTRAINT [resposta_pergunta_id_pergunta_id_fk] FOREIGN KEY ([pergunta_id]) REFERENCES [pergunta]([id]);--> statement-breakpoint
ALTER TABLE [setor] ADD CONSTRAINT [setor_plant_id_plant_id_fk] FOREIGN KEY ([plant_id]) REFERENCES [plant]([id]);--> statement-breakpoint
ALTER TABLE [usuario] ADD CONSTRAINT [usuario_setor_id_setor_id_fk] FOREIGN KEY ([setor_id]) REFERENCES [setor]([id]);--> statement-breakpoint
ALTER TABLE [checklist_versao] ADD CONSTRAINT [checklist_versao_checklist_id_checklist_id_fk] FOREIGN KEY ([checklist_id]) REFERENCES [checklist]([id]);--> statement-breakpoint
CREATE UNIQUE INDEX [UX_versao_publicada] ON [checklist_versao] ([checklist_id]) WHERE [status] = 'PUBLICADA';--> statement-breakpoint
CREATE UNIQUE INDEX [UX_versao_rascunho] ON [checklist_versao] ([checklist_id]) WHERE [status] = 'RASCUNHO';