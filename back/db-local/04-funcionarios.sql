-- SÓ BANCO LOCAL. Simula a tabela de funcionários da empresa, num banco
-- separado (Funcionarios), lido pela API com a conexão FUNCIONARIOS_DB_*.
-- Nomes provisórios: trocar quando a estrutura real for conhecida
-- (junto com src/db/funcionarios-schema.ts).

CREATE TABLE [dbo].[Funcionario] (
  [EmployeeNumber] nvarchar(20) NOT NULL CONSTRAINT [PK_Funcionario] PRIMARY KEY,
  [NomeCompleto] nvarchar(150) NOT NULL,
  [Cargo] nvarchar(100) NULL
);

INSERT INTO [dbo].[Funcionario] ([EmployeeNumber], [NomeCompleto], [Cargo])
VALUES
  ('1001', N'Ana Paula Ribeiro', N'Engenheira de Segurança do Trabalho'),
  ('1002', N'Bruno Henrique Costa', N'Técnico de Segurança do Trabalho'),
  ('2001', N'Carlos Mendes da Silva', N'Operador de Empilhadeira');
GO
