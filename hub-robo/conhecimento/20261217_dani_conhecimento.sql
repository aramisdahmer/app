-- Base de conhecimento consultável da Dani (17/12/2026)
-- Guarda trechos de material de estudo e de orientação de comunicação, com fonte, data e limites,
-- para a Dani consultar só o que for pertinente à mensagem do cliente (sem inflar o prompt fixo).
-- Busca: texto completo em português (sem embeddings: o projeto não tem pgvector nem modelo de embedding configurado).
-- Reversão: ver 20261217_dani_conhecimento_reverter.sql (apaga só o que esta migração criou).

create table if not exists public.dani_conhecimento (
  id              bigint generated always as identity primary key,
  slug            text not null unique,                 -- identificador estável do trecho (arquivo + seção)
  fonte_arquivo   text not null,                        -- nome do arquivo de origem no repositório (hub-robo/conhecimento/fontes)
  fonte_versao    text not null,                        -- sha256 (12 primeiros) do arquivo carregado
  data_referencia date not null,                        -- data do material
  tipo            text not null check (tipo in ('orientacao_comunicacao', 'referencia_estudo')),
  area            text not null,                        -- ex.: persuasao_follow_up, psicologia, economia, historia...
  titulo          text not null,
  secao           text,                                 -- caderno / capítulo de origem
  conteudo        text not null,
  palavras_chave  text,                                 -- termos que clientes usam para o assunto (pesam como o título)
  referencias     jsonb not null default '[]'::jsonb,   -- [{ "titulo": ..., "url": ... }]
  limites         text,                                 -- limites e incertezas declarados pelo próprio material
  prioridade      smallint not null default 5,          -- 1 = limite inegociável; 5 = referência comum
  ativo           boolean not null default true,        -- trechos retirados da fonte ficam inativos, nunca apagados
  hash_conteudo   text not null,                        -- carga idempotente: só atualiza quando o texto muda
  atualizado_em   timestamptz not null default now(),
  -- busca sem acento e com radicais em português (título pesa mais que o corpo)
  busca tsvector generated always as (
    setweight(to_tsvector('portuguese'::regconfig,  translate(lower(titulo || ' ' || area || ' ' || coalesce(palavras_chave, '')), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc')), 'A') ||
    setweight(to_tsvector('portuguese'::regconfig, translate(lower(conteudo), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc')), 'B')
  ) stored
);

create index if not exists dani_conhecimento_busca_idx on public.dani_conhecimento using gin (busca);
create index if not exists dani_conhecimento_area_idx on public.dani_conhecimento (area) where ativo;

-- acesso só pelo servidor (service_role); clientes e páginas públicas não leem a tabela
alter table public.dani_conhecimento enable row level security;
revoke all on public.dani_conhecimento from anon, authenticated;

-- busca dos trechos pertinentes: termos da mensagem combinados com OU, ordenados por relevância e prioridade
create or replace function public.dani_buscar_conhecimento(p_texto text, p_limite int default 3, p_tipos text[] default null, p_min real default 1.0)
returns table (slug text, titulo text, area text, tipo text, conteudo text, referencias jsonb, limites text, data_referencia date, relevancia real)
language plpgsql stable security invoker set search_path = ''
as $$
declare
  t text;
  q tsquery;
begin
  -- sem acento, sem cumprimentos e palavras de conversa que não indicam assunto
  t := translate(lower(left(coalesce(p_texto, ''), 2000)), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc');
  t := regexp_replace(t, '\m(oi|ola|opa|bom|boa|dia|tarde|noite|tudo|bem|obrigad[oa]|valeu|ok|okay|sim|nao|claro|certo|beleza|show|fechou|blz|vc|voce|pra|pro|ta|aqui|ai|la|ja|entao|gente|aramis|dani)\M', ' ', 'g');
  q := nullif(replace(plainto_tsquery('portuguese'::regconfig, t)::text, ' & ', ' | '), '')::tsquery;
  if q is null then return; end if;
  return query
    select x.* from (
      select k.slug, k.titulo, k.area, k.tipo, k.conteudo, k.referencias, k.limites, k.data_referencia,
             (ts_rank_cd(k.busca, q) * (1 + (5 - k.prioridade) * 0.15))::real as relevancia
        from public.dani_conhecimento k
       where k.ativo and k.busca @@ q and (p_tipos is null or k.tipo = any (p_tipos))
    ) x
     where x.relevancia >= coalesce(p_min, 1.0)
     order by x.relevancia desc
     limit least(greatest(coalesce(p_limite, 3), 1), 8);
end $$;

revoke all on function public.dani_buscar_conhecimento(text, int, text[], real) from public, anon, authenticated;
grant execute on function public.dani_buscar_conhecimento(text, int, text[], real) to service_role;
