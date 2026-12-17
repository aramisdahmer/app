# Base de conhecimento da Dani (preparada em 17/12/2026, ainda não aplicada)

## Como era

A Dani (IA do robô 51 2510-0139) usa um prompt fixo no n8n ("Dani · IA") e uma lista de aprendizados. O projeto Supabase
`funil-imoveis-canoas` não tem tabela de conhecimento, pgvector nem função de busca.

## O que esta pasta adiciona

| Arquivo | Papel |
|---|---|
| `fontes/manual_persuasao_e_follow_up.md` | Manual de persuasão ética e follow-up (orientação de comunicação) |
| `fontes/plano-aprendizagem-multidisciplinar.md` | Caderno multidisciplinar (referência de estudo; vai crescer) |
| `20261217_dani_conhecimento.sql` | Migração: tabela `dani_conhecimento` + função `dani_buscar_conhecimento` |
| `20261217_dani_conhecimento_reverter.sql` | Reversão: apaga só a tabela e a função novas |
| `gerar_carga.py` | Divide as fontes em trechos com área, data, fontes e limites; gera `carga.sql` e `trechos.json` |
| `carga.sql` | Carga idempotente (211 trechos): só altera o que mudou; trecho retirado fica `ativo = false` |
| `n8n_prompt_conhecimento.js` | Trecho para o nó "Prompt v4 (roteiro)" do n8n |
| `../edge/index.ts` (v19) | A função busca até 3 trechos e envia ao n8n; liga em `hub_config.conhecimento_ativo = "1"` |

**Busca:** texto completo em português (sem acento e sem cumprimentos), com palavras-chave por trecho e relevância mínima.
Sem embeddings: o projeto não tem pgvector nem modelo de embedding configurado.

**Hierarquia:** identidade e honestidade, compliance e privacidade, regras do Aramis e cadência aprovada prevalecem
sobre qualquer técnica de persuasão. Isso está no trecho `limites/persuasao-etica` (prioridade 1) e na instrução do n8n.

## Para atualizar o caderno depois

1. Substituir o arquivo em `fontes/`.
2. Rodar `python3 gerar_carga.py`.
3. Rodar `carga.sql` no Supabase. Pode rodar de novo sem duplicar nada.

## Aplicação em produção (só com aprovação do Aramis)

1. Migração `20261217_dani_conhecimento.sql` (cria 1 tabela e 1 função; não toca em tabelas existentes).
2. `carga.sql` (211 linhas novas em `dani_conhecimento`).
3. Conferir por leitura de volta: `select count(*), count(*) filter (where ativo) from dani_conhecimento;`.
4. Publicar a função `whatsapp-robo` v19 (com `conhecimento_ativo` ainda vazio, nada muda no atendimento).
5. Acrescentar o trecho do n8n e publicar o fluxo.
6. Ligar `hub_config.conhecimento_ativo = "1"` só para os números de teste, testar e depois para todos.

**Reverter:** `conhecimento_ativo = ""` desliga na hora. Para remover de vez: voltar o fluxo n8n à versão anterior,
publicar a função v18 (`backup/` + `edge/index.ts` sem o bloco v19) e rodar `20261217_dani_conhecimento_reverter.sql`.

## Validação feita (local, PGlite / Postgres 17 com dicionário português)

- Migração aplicada sem erro; 211 trechos carregados.
- 2ª carga: 0 linhas alteradas (idempotente). Trecho alterado é corrigido; trecho retirado da fonte fica inativo.
- Papéis `anon` e `authenticated` sem acesso à tabela e à função; `service_role` com acesso.
- Reversão remove tabela e função.
- Buscas de exemplo (mensagens fictícias): follow-up sem resposta, objeção de parcela, pedido de urgência falsa,
  juros e inflação, enchente e clima retornam os trechos certos; "oi, bom dia" não retorna nada.

Não foi testado: gravação no Supabase de produção, chamada real da função v19 e resposta do Gemini com os trechos.
