#!/usr/bin/env python3
"""Gera a carga idempotente da base de conhecimento da Dani (hub-robo/conhecimento/carga.sql).

Uso: python3 gerar_carga.py   (lê ./fontes e escreve ./carga.sql e ./trechos.json)

- Cada fonte vira trechos por seção (### ou ##), com título, área, data, referências e limites.
- slug estável = arquivo + caderno + seção; rodar de novo só atualiza trechos cujo texto mudou.
- Trechos que sumirem da fonte ficam ativo = false (nunca são apagados).
"""
import hashlib, json, re, pathlib

BASE = pathlib.Path(__file__).parent
FONTES = BASE / "fontes"
DATA = "2026-12-17"

LINK = re.compile(r"\[([^\]]+)\]\((https?://[^)\s]+)\)")

def sha(t): return hashlib.sha256(t.encode("utf-8")).hexdigest()
def slugify(t):
    t = t.lower()
    t = t.translate(str.maketrans("áàâãäéèêëíìîïóòôõöúùûüç", "aaaaaeeeeiiiiooooouuuuc"))
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:70]
def refs(texto):
    vistos, out = set(), []
    for tit, url in LINK.findall(texto):
        if url not in vistos:
            vistos.add(url); out.append({"titulo": tit, "url": url})
    return out

# área pelo assunto do título (caderno + seção); a primeira regra que casar vale
AREAS = [
    ("persuasao_follow_up", r"persuas|follow-up|gatilho"),
    ("geociencias", r"geoci|geolog|solo|pedolog|estratigraf|geleira|glaciolog|atmosfera|sism|terremoto|vulc|magma|costa|costeir|sediment|aqu[ií]fer|hidrogeolog|[aá]gua subterr|perigo|risco de desastre|sensoriamento|inunda|praia|\\blava\\b|erup|po[cç]o|horizonte|perfil|textura|eros|monitora|bombagem|recarga"),
    ("ciencias_naturais", r"gen[eé]tic|gene|heredit|heran[cç]a|evolu|imun|vacina|microb|microrganism|infec|antibi|fisiolog|homeostase|nervos|horm|circula|respira|rim|termodin|energia|entropia|qu[aâ]ntic|astrof|estrel|exoplanet|clima|aquecimento|atribui|proje[cç]|biolog|espectrosc|diagrama h|nucleoss|luz"),
    ("politica_instituicoes", r"democracia|federalismo|eleitora|votos|poderes|pol[ií]ticas? p[uú]blicas|representa[cç][aã]o|institui[cç][oõ]es pol|reforma eleitoral"),
    ("geopolitica_ri", r"onu|carta|soberania|omc|wto|fmi|cij|internaciona|dilema de seguran|interdepend|geopol"),
    ("economia", r"econom|oferta|demanda|infla|juros|pib|mercado|desigualdade|trabalho|oligop|monop|externalidade|elasticidade|ciclo econ|concorr|setor|excedente|pre[cç]os"),
    ("historia", r"hist[oó]ri|imp[eé]rio|reforma protestante|reforma:|meiji|mesopot|escraviz|atl[aâ]ntico|rota da seda|rotas comerciais|rota hist|han|gupta|maia|mexica|biz[aâ]n|aquem|otoman|sociedade antiga|comparar sem|fonte hist|transforma[cç][oõ]es"),
    ("computacao_seguranca", r"algoritm|estruturas? de dados|estrutura certa|criptograf|hash|seguran[cç]a|autentica|mfa|phishing|amea[cç]a|ia|aprendizado de m|computa|busca e ordena|c[oó]pias de seguran|p[oó]s-qu[aâ]ntica|avaliar uma solu|escolha"),
    ("linguagem_literatura", r"lingu|pragm[aá]tica|sem[aâ]ntica|shakespeare|liter[aá]ri|literatura|p[oó]s-colonial|interpreta[cç][aã]o liter|dialeto"),
    ("psicologia_cognicao", r"psicolog|cogni|aten[cç][aã]o|mem[oó]ria|vi[eé]s|heur[ií]stic|influ[eê]ncia social|h[aá]bito|condicionamento|consci[eê]ncia|julgamento|compra por impulso"),
]
# ajustes manuais onde o título engana a regra (revisados em 17/12/2026)
AJUSTES = {
    "Política e instituições": "politica_instituicoes",
    "IA: avaliar sistemas antes de confiar na saída": "computacao_seguranca",
    "Exercício de síntese": "ciencias_naturais",
    "Química, biologia e matéria orgânica": "geociencias",
    "Conexões e limites deste primeiro estudo": "estudo_geral",
    "Criptografia pós-quântica": "computacao_seguranca",
    "O que estudei e como medir avanço": "estudo_geral",
    "Primeira ficha: como estudar para reter": "estudo_geral",
    "Rota para elevar a qualidade das respostas": "estudo_geral",
    "Ciclo para cada subtema": "estudo_geral",
    "Critérios de prontidão por pergunta": "estudo_geral",
}
def area_de(titulo, caderno=""):
    if titulo in AJUSTES: return AJUSTES[titulo]
    # primeiro o título da seção; se não decidir, o título do caderno
    for t in (titulo.lower(), caderno.lower()):
        for nome, rx in AREAS:
            if re.search(rx, t): return nome
    return "estudo_geral"

HIERARQUIA = ("Orientação de comunicação: identidade e honestidade da Dani, compliance e privacidade, regras específicas do Aramis "
              "e a cadência aprovada prevalecem sobre qualquer técnica de persuasão.")
LIMITE_MANUAL = ("Princípios de influência não garantem conversão nem definem cadência ótima para todos; as evidências variam por contexto, "
                 "método e canal. Não substitui as regras de compliance, privacidade e atendimento do Aramis.")

# termos do dia a dia do cliente que apontam para cada trecho (pesam como o título na busca)
CHAVES = [
    (r"follow-up|cad[eê]ncia|retom", "sumiu nao respondeu sem resposta silencio vacuo retomar voltar chamar de novo lembrete insistir cobrar resposta"),
    (r"obje[cç]", "caro alto alta parcela vou pensar depois agora nao duvida medo receio inseguro desconfiado"),
    (r"limites inegoci", "ultima unidade urgencia urgente pressao pressionar fechar logo hoje acaba promocao escassez convencer manipular gatilho mental gatilhos"),
    (r"gatilho|princ[ií]pios", "gatilho mental gatilhos escassez urgencia prova social autoridade reciprocidade depoimento"),
    (r"empatia|aproxima", "preocupado preocupacao ansioso medo inseguro sentimento emocao"),
    (r"perguntas que abrem", "qualificar pergunta perguntar entender o cliente"),
    (r"clima|atribui|chuva|aquecimento|balan[cç]o de energia", "enchente enchentes chuva temporal calor aquecimento global mudanca climatica"),
    (r"inunda", "enchente enchentes alagamento cheia rio"),
    (r"infla|juros|pre[cç]os", "inflacao juros selic carestia preco caro custo de vida"),
    (r"desigualdade", "pobreza renda riqueza"),
]
def chaves_de(titulo, secao=""):
    t = (titulo + " " + (secao or "")).lower()
    return " ".join(sorted({c for rx, c in CHAVES if re.search(rx, t)})) or None

def secoes(md):
    """Divide em blocos por título ## / ###, devolvendo (nivel, titulo, corpo, linha)."""
    blocos, atual = [], None
    for i, linha in enumerate(md.splitlines(), 1):
        m = re.match(r"^(#{2,3}) (.+)$", linha)
        if m:
            if atual: blocos.append(atual)
            atual = [len(m.group(1)), m.group(2).strip(), [], i]
        elif atual: atual[2].append(linha)
    if atual: blocos.append(atual)
    return [(n, t, "\n".join(c).strip(), i) for n, t, c, i in blocos]

trechos = []
def add(**k):
    k["palavras_chave"] = chaves_de(k["titulo"], k.get("secao"))
    k["hash_conteudo"] = sha((k["palavras_chave"] or "") + k["titulo"] + "\n" + k["conteudo"] + json.dumps(k["referencias"], ensure_ascii=False) + (k.get("limites") or ""))[:16]
    trechos.append(k)

# ---------- 1) manual de persuasão ética e follow-up: orientação de comunicação ----------
arq = "manual_persuasao_e_follow_up.md"
md = (FONTES / arq).read_text(encoding="utf-8")
ver = sha(md)[:12]
refs_manual = refs(md.split("## 7. Fontes e limites")[1])
cap = None
for nivel, tit, corpo, _ in secoes(md):
    if nivel == 2: cap = tit
    if tit.startswith("7. Fontes"): continue
    # seção 3 tem subseções: o ## só vale se tiver corpo próprio relevante
    if not corpo or len(corpo) < 80: continue
    add(slug="manual-persuasao/" + slugify((cap + "-" + tit) if nivel == 3 else tit), fonte_arquivo=arq, fonte_versao=ver,
        data_referencia=DATA, tipo="orientacao_comunicacao", area="persuasao_follow_up",
        titulo=tit if nivel == 2 else cap.split(". ", 1)[-1] + ": " + tit, secao=cap,
        conteudo=corpo, referencias=refs(corpo) or refs_manual, limites=HIERARQUIA + " " + LIMITE_MANUAL,
        prioridade=3)

# ---------- 2) limites inegociáveis definidos pelo Aramis no briefing de 17/12/2026 ----------
LIMITES = """Limites da persuasão no atendimento da Dani (regra do Aramis, 17/12/2026):
- "Gatilho mental" é tendência contextual, não mecanismo garantido nem botão para induzir compra.
- Nunca fabricar escassez, urgência, prova social, credenciais, resultados ou intimidade.
- Nunca tratar silêncio, visualização ou demora como consentimento ou interesse.
- Respeitar recusa, pedido para parar, opt-out, frequência e horário autorizados.
- Follow-up só com contexto real, valor ou atualização concreta e um próximo passo fácil de recusar; sem novidade real, não inventar pretexto.
- Não inferir emoção, identidade ou perfil psicológico como fato: apresentar hipótese com cuidado e confirmar com a pessoa.
- Não usar técnica para contornar compliance financeiro, prometer retorno, crédito ou aprovação, nem pedir dados ou documentos antes do fluxo aprovado (só quando o cliente se sentir confortável em seguir para a análise de crédito)."""
add(slug="limites/persuasao-etica", fonte_arquivo="Prompt-Claude-Estudo-Supabase.md (briefing do Aramis)", fonte_versao=sha(LIMITES)[:12],
    data_referencia=DATA, tipo="orientacao_comunicacao", area="persuasao_follow_up",
    titulo="Limites inegociáveis da persuasão, follow-up, objeção e cliente sem resposta", secao="Regras do Aramis",
    conteudo=LIMITES, referencias=[], limites=HIERARQUIA, prioridade=1)

# ---------- 3) caderno multidisciplinar: referência de estudo, por seção ----------
arq = "plano-aprendizagem-multidisciplinar.md"
md = (FONTES / arq).read_text(encoding="utf-8")
ver = sha(md)[:12]
blocos = secoes(md)
# limites e fontes de cada caderno (seção "Fontes..." e parágrafo "**Progresso:**" / "**Status:**")
caderno, por_caderno = "Introdução", {}
for nivel, tit, corpo, _ in blocos:
    if nivel == 2: caderno = tit
    d = por_caderno.setdefault(caderno, {"refs": [], "limite": ""})
    if re.match(r"^Fontes", tit): d["refs"] += refs(corpo)
    m = re.search(r"\*\*(Progresso|Status|Resultado[^*]*|Limite[^*]*)[^*]*\*\*:?\s*(.+)", corpo)
    if m: d["limite"] = re.sub(r"\s+", " ", m.group(0).replace("**", "")).strip()[:600]
caderno = "Introdução"
IGNORAR = re.compile(r"^(Fontes|Vocabulário de fontes|Biblioteca de estudo|Fontes da biblioteca)", re.I)
for nivel, tit, corpo, _ in blocos:
    if nivel == 2:
        caderno = tit
    if IGNORAR.match(tit) or len(corpo) < 120: continue
    # cabeçalho de caderno com só uma frase de apresentação não vira trecho próprio
    if nivel == 2 and caderno.startswith("Caderno") and len(corpo) < 400: continue
    texto_sem_progresso = re.sub(r"\n?\*\*(Progresso|Status|Resultado[^*]*)[^\n]*", "", corpo).strip()
    if len(texto_sem_progresso) < 120: continue
    d = por_caderno.get(caderno, {"refs": [], "limite": ""})
    add(slug="caderno/" + slugify(caderno.split("—")[0]) + "/" + slugify(tit), fonte_arquivo=arq, fonte_versao=ver,
        data_referencia=DATA, tipo="referencia_estudo", area=area_de(tit, caderno),
        titulo=tit, secao=caderno, conteudo=texto_sem_progresso,
        referencias=refs(texto_sem_progresso) or d["refs"],
        limites=(d["limite"] or "Material introdutório; não substitui fonte especializada nem análise do caso concreto.")
                + " Não usar para diagnóstico, prescrição, recomendação de investimento ou promessa; separar fato de interpretação.",
        prioridade=5)

# slugs únicos
vistos = {}
for t in trechos:
    s = t["slug"]
    if s in vistos: vistos[s] += 1; t["slug"] = f"{s}-{vistos[s]}"
    else: vistos[s] = 1

(BASE / "trechos.json").write_text(json.dumps(trechos, ensure_ascii=False, indent=1), encoding="utf-8")

def lit(v):
    if v is None: return "null"
    return "$q$" + str(v).replace("$q$", "") + "$q$"
linhas = ["-- Carga idempotente gerada por gerar_carga.py. Pode rodar mais de uma vez: só altera trechos que mudaram.",
          "begin;"]
for t in trechos:
    linhas.append(
        "insert into public.dani_conhecimento (slug, fonte_arquivo, fonte_versao, data_referencia, tipo, area, titulo, secao, conteudo, palavras_chave, referencias, limites, prioridade, ativo, hash_conteudo) values ("
        + ", ".join([lit(t["slug"]), lit(t["fonte_arquivo"]), lit(t["fonte_versao"]), lit(t["data_referencia"]) + "::date", lit(t["tipo"]), lit(t["area"]),
                     lit(t["titulo"]), lit(t["secao"]), lit(t["conteudo"]), lit(t["palavras_chave"]), lit(json.dumps(t["referencias"], ensure_ascii=False)) + "::jsonb",
                     lit(t["limites"]), str(t["prioridade"]), "true", lit(t["hash_conteudo"])])
        + ") on conflict (slug) do update set fonte_arquivo = excluded.fonte_arquivo, fonte_versao = excluded.fonte_versao, data_referencia = excluded.data_referencia, tipo = excluded.tipo, area = excluded.area, titulo = excluded.titulo, secao = excluded.secao, conteudo = excluded.conteudo, palavras_chave = excluded.palavras_chave, referencias = excluded.referencias, limites = excluded.limites, prioridade = excluded.prioridade, ativo = true, hash_conteudo = excluded.hash_conteudo, atualizado_em = now()"
        + " where public.dani_conhecimento.hash_conteudo is distinct from excluded.hash_conteudo or not public.dani_conhecimento.ativo;")
slugs = ", ".join(lit(t["slug"]) for t in trechos)
arquivos = ", ".join(lit(a) for a in sorted({t["fonte_arquivo"] for t in trechos}))
linhas.append(f"update public.dani_conhecimento set ativo = false, atualizado_em = now() where ativo and fonte_arquivo in ({arquivos}) and slug not in ({slugs});")
linhas.append("commit;")
(BASE / "carga.sql").write_text("\n".join(linhas) + "\n", encoding="utf-8")

from collections import Counter
print(len(trechos), "trechos;", dict(Counter(t["area"] for t in trechos)))
print("maior trecho:", max(len(t["conteudo"]) for t in trechos), "caracteres")
