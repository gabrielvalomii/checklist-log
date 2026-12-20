DROP INDEX [UX_versao_publicada] ON [checklist_versao];--> statement-breakpoint
DROP INDEX [UX_versao_rascunho] ON [checklist_versao];--> statement-breakpoint
CREATE UNIQUE INDEX [UX_versao_ativa] ON [checklist_versao] ([checklist_id]) WHERE [status] = 'ATIVA';