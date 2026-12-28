-- SÓ BANCO LOCAL. Dados mínimos para testar a API.
-- Com AUTH_DEV_MODE=true qualquer matrícula entra com AUTH_DEV_PASSWORD;
-- o que muda é o papel: 1001 é ADMIN, 1002 (ou qualquer outra) é USER.
-- Para virar ADMIN com a sua matrícula, copie a linha do AppUserRole.

INSERT INTO [core].[Country] ([Code], [Name], [Slug]) VALUES ('BR', 'Brasil', 'brasil');

INSERT INTO [core].[Plant] ([CountryId], [Code], [Name], [Slug])
VALUES (1, 'TST', 'Planta Teste', 'planta-teste');

INSERT INTO [core].[WorkCenter] ([PlantId], [Name], [Slug])
VALUES (1, 'Linha 1', 'linha-1'), (1, 'Linha 2', 'linha-2');

INSERT INTO [core].[User] ([EmployeeNumber], [Name], [Email])
VALUES ('1001', 'Admin Teste', NULL), ('1002', 'Usuario Teste', NULL),
  ('2001', N'Carlos Mendes', NULL); -- pessoa fictícia

INSERT INTO [portal].[App] ([app_id], [is_active]) VALUES ('checklist', 1);

INSERT INTO [portal].[AppUserRole] ([app_id], [identity_key], [role_name], [is_active])
VALUES ('checklist', '1001', 'ADMIN', 1);

INSERT INTO [portal].[AppPlant] ([AppId], [PlantId], [Active]) VALUES ('checklist', 1, 1);

INSERT INTO [portal].[AppWorkCenter] ([AppId], [PlantId], [WorkCenterId], [Active])
VALUES ('checklist', 1, 1, 1), ('checklist', 1, 2, 1);

-- Setores do CheckList (inseridos à mão também no banco da empresa)
INSERT INTO [checklist].[Sector] ([PlantId], [Nome])
VALUES (1, 'Segurança'), (1, 'Qualidade'), (1, 'Logística');
GO
