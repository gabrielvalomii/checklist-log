# Checklist da fábrica — modelagem do banco (decisões)

## Contexto
App para TL e TM preencherem checklists semanais na fábrica. Perfis:
- **USER**: aba Checklists (lista os checklists do seu setor → preenche → salva) e aba Histórico (as próprias execuções; detalhe com botão de relatório).
- **ADM**: as mesmas telas + aba Criar checklist; no Histórico vê as execuções do setor inteiro.

## Tabelas

```
plant
  id PK, nome

setor
  id PK, nome, plant_id FK → plant

usuario
  id PK, nome, matricula UNIQUE, senha_hash, perfil (ADM/USER), setor_id FK → setor
  -- sem plant_id: a planta vem por setor.plant_id

checklist
  id PK, nome, subtitulo, setor_id FK → setor   -- (ou tabela checklist_setor se for multi-setor)

checklist_versao
  id PK, checklist_id FK, nome, numero_versao, status (RASCUNHO/PUBLICADA/ARQUIVADA)

pergunta
  id PK, versao_id FK, ordem, descricao, tipo_resposta, obrigatoria
  -- sem check_id: vem pela versão

execucao
  id PK, usuario_id FK, check_id FK (atalho de filtro), versao_id FK, setor_id FK, data_execucao

resposta
  id PK, execucao_id FK, pergunta_id FK, valor, observacao
  UNIQUE (execucao_id, pergunta_id)
```

## Relacionamentos (1 → N)
- plant → setor
- setor → usuario, checklist, execucao
- checklist → checklist_versao, execucao
- checklist_versao → pergunta, execucao
- usuario → execucao
- execucao → resposta
- pergunta → resposta

## Regras
- **Versionamento**: versão publicada nunca é editada. Alterar = nova versão (copia perguntas), publica, arquiva a anterior. Só uma PUBLICADA por checklist. Execuções antigas continuam apontando para a versão que usaram.
- **Salvar execução**: uma requisição só, numa transação (insert em execucao + bulk insert das respostas; tudo ou nada).
- **O front manda só** `versao_id` + lista de `{pergunta_id, valor, observacao}`. O backend preenche `usuario_id` (token), `check_id` e `setor_id` (a partir da versão), `data_execucao` (servidor).
- **Validações no back**: versão está PUBLICADA e é do setor do usuário; toda pergunta obrigatória respondida; cada pergunta_id pertence àquela versão.
- Filtro por planta: `usuario JOIN setor WHERE setor.plant_id = X`.

## Consultas das telas
- Histórico USER: `execucao WHERE usuario_id = :eu`
- Histórico ADM: `execucao WHERE setor_id = :meu_setor`
- Detalhe/relatório: `resposta JOIN pergunta WHERE execucao_id = :id ORDER BY ordem`

## Payload de exemplo (salvar execução)

```json
POST /api/execucoes/
Authorization: Bearer <token>

{
  "versao_id": 3,
  "respostas": [
    { "pergunta_id": 1, "valor": "OK" },
    { "pergunta_id": 2, "valor": "NOK", "observacao": "Extintor vencido" }
  ]
}
```

## Em aberto
- Tipos de resposta (OK/NOK/N.A., texto, número?) e se NOK exige observação/foto.
- Controle de quem não preencheu na semana (frequência no checklist?).
- Checklist pode valer para mais de um setor?
- TL e TM têm permissões diferentes?
