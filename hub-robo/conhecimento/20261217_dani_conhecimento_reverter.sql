-- Reverte 20261217_dani_conhecimento.sql: remove apenas a função e a tabela de conhecimento da Dani.
-- Não toca em leads, eventos, CRM, cadência nem configuração do robô.
-- Antes de rodar em produção, a função whatsapp-robo e o fluxo n8n devem estar sem a chamada à busca (ver README).
drop function if exists public.dani_buscar_conhecimento(text, int, text[], real);
drop table if exists public.dani_conhecimento;
