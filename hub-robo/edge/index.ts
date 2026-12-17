// whatsapp-robo v19 (preparada, não publicada): v18 + consulta à base de conhecimento da Dani.
// whatsapp-robo v18 (17/12/2026): texto livre → Dani (IA); botões, simulação e horário → roteiro (motor.js); apresentação e documentação automáticas.
// Versão anterior: hub-robo/backup/index.v17.ts
// Robô do WhatsApp do Hub Aramis, sem n8n: webhook da WhatsApp Cloud API → motor.js → Supabase → resposta
import { createClient } from "npm:@supabase/supabase-js@2";
// o roteiro (motor.js) fica no GitHub; a função baixa e guarda por 5 minutos
const MOTOR_URL = (ramo: string) => "https://raw.githubusercontent.com/aramisdahmer/app/" + ramo + "/hub-robo/motor.js";
// ?teste=1&motor=teste lê o roteiro do branch hub-robo-teste (só em teste); o atendimento real usa sempre o hub-robo
const motores: Record<string, { fn: any; em: number }> = {};
async function carregarMotor(forcar = false, ramo = "hub-robo") {
  const m = motores[ramo];
  if (m && !forcar && Date.now() - m.em < 300000) return m.fn;
  const r = await fetch(MOTOR_URL(ramo), { headers: { "Cache-Control": "no-cache" } });
  if (!r.ok) { if (m) return m.fn; throw new Error("motor indisponível: " + r.status); }
  motores[ramo] = { fn: new Function(await r.text()), em: Date.now() };
  return motores[ramo].fn;
}
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const VERIFY = Deno.env.get("WA_VERIFY_TOKEN") ?? "";
const TOKEN = Deno.env.get("WA_TOKEN") ?? "";
const APP_SECRET = Deno.env.get("WA_APP_SECRET") ?? "";
const GRAPH = "https://graph.facebook.com/v21.0";
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o, null, 2), { status, headers: { "Content-Type": "application/json" } });
async function assinaturaValida(req: Request, corpo: string) {
  const sig = req.headers.get("x-hub-signature-256") ?? "";
  if (!APP_SECRET || !sig.startsWith("sha256=")) return false;
  const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(APP_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", chave, new TextEncoder().encode(corpo)));
  const hex = [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
  return hex === sig.slice(7);
}
// mesma normalização do nó "Ler mensagem" do n8n
function lerMensagem(body: any) {
  const valor = body?.entry?.[0]?.changes?.[0]?.value ?? {};
  const m = (valor.messages ?? [])[0];
  if (!m) return null;
  const inter = m.interactive ?? {};
  const resposta = inter.button_reply ?? inter.list_reply ?? null;
  const ref = m.referral ?? null;
  return {
    telefone: m.from,
    phoneNumberId: valor.metadata?.phone_number_id ?? null,
    nomePerfil: valor.contacts?.[0]?.profile?.name ?? null,
    tipo: m.type,
    texto: m.text?.body ?? resposta?.title ?? m.button?.text ?? m.image?.caption ?? m.document?.caption ?? "",
    midiaMime: m.image?.mime_type ?? m.document?.mime_type ?? m.audio?.mime_type ?? null,
    midiaNome: m.document?.filename ?? null,
    respostaId: resposta?.id ?? m.button?.payload ?? null,
    midiaId: m.image?.id ?? m.document?.id ?? m.audio?.id ?? null,
    referral: ref ? { headline: ref.headline ?? null, body: ref.body ?? null, source_id: ref.source_id ?? null, source_url: ref.source_url ?? null, ctwa_clid: ref.ctwa_clid ?? null } : null,
    mensagemId: m.id,
    followup: !!body?.__followup,
  };
}
const COLUNAS = ["telefone", "nome", "email", "origem", "anuncio", "frente", "objetivo", "etapa", "fila", "ficha", "nota", "classe", "prioridade", "status", "aba", "motivo_encerramento", "pausado_ate", "ultima_msg_cliente", "tipo_imovel", "faixa_valor", "regioes", "horario", "previsao_contato", "busca_urban", "pauta"];
const RESEND = Deno.env.get("RESEND_API_KEY") ?? "";
const BR = (d: Date) => new Date(d.getTime() - 3 * 3600000);
const ymd = (d: Date) => BR(d).toISOString().slice(0, 10);
const hm = (d: Date) => BR(d).toISOString().slice(11, 16);
const umaLinha = (t: unknown, n = 900) => String(t ?? "").replace(/[\n\t]+/g, " · ").replace(/ {4,}/g, " ").slice(0, n);
async function cfg() {
  const { data } = await sb.from("hub_config").select("chave,valor");
  const c: Record<string, any> = {};
  for (const r of data ?? []) c[r.chave] = r.valor;
  return c;
}
async function setCfg(chave: string, valor: unknown) { await sb.from("hub_config").upsert({ chave, valor }, { onConflict: "chave" }); }
async function waEnviar(phoneId: string, corpo: Record<string, unknown>) {
  const r = await fetch(`${GRAPH}/${phoneId}/messages`, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  return { status: r.status, corpo: await r.json().catch(() => null) };
}
// aviso ao Aramis: WhatsApp (texto completo com a janela aberta, senão o modelo aprovado) + e-mail com a ficha completa
// e-mail serpaimoveis2030 só para imóveis (área urban); as outras áreas ficam no CRM e no WhatsApp até ter e-mail próprio
async function avisar(c: Record<string, any>, texto: string, telCliente: string, leadId: string | null, area = "urban") {
  const linhas = texto.split("\n");
  const titulo = linhas[0].replace(/^[^\p{L}\p{N}]+/u, "").trim();
  const cliente = linhas[1] ?? telCliente;
  const passo = (texto.match(/▶ PRÓXIMO PASSO: (.*)/) ?? [])[1] ?? linhas.find((l) => /wa\.me|tel:/.test(l)) ?? "ver a ficha";
  const res: Record<string, unknown> = {};
  const phoneId = c.wa_phone_number_id, destino = c.alerta_whatsapp;
  if (TOKEN && phoneId && destino) {
    const janela = c.alerta_janela && Date.now() - new Date(c.alerta_janela).getTime() < 23 * 3600000;
    if (janela) {
      const partes = texto.match(/[\s\S]{1,3900}/g) ?? [texto];
      const lista = [];
      for (const p of partes) lista.push(await waEnviar(phoneId, { messaging_product: "whatsapp", to: destino, type: "text", text: { body: p, preview_url: false } }));
      res.whatsapp = lista;
    } else {
      res.whatsapp = await waEnviar(phoneId, { messaging_product: "whatsapp", to: destino, type: "template", template: { name: c.alerta_template || "aviso_lead", language: { code: "pt_BR" }, components: [{ type: "body", parameters: [umaLinha(titulo, 200), umaLinha(cliente, 200), umaLinha(passo, 600)].map((t) => ({ type: "text", text: t || "-" })) }] } });
    }
  } else res.whatsapp = "aguardando número do robô";
  if (area !== "urban") res.email = "não enviado: área " + area + " (e-mail só para imóveis)";
  else if (RESEND && c.alerta_email) {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: "Hub Aramis <onboarding@resend.dev>", to: [c.alerta_email], subject: titulo + " · " + cliente, text: texto }) });
    res.email = { status: r.status };
  } else res.email = "aguardando e-mail e chave";
  await sb.from("hub_eventos").insert({ lead_id: leadId, telefone: telCliente, direcao: "sistema", tipo: "aviso", conteudo: { texto, resultado: res } });
  return res;
}
// ---------- CRM: o robô grava na caixa de entrada; o CRM puxa sozinho ----------
const AREA_FRENTE: Record<string, string> = { imoveis: "urban", f_construtora: "urban", f_moveis: "urban", f_credito_analise: "urban", f_consorcio: "urban", f_fgts: "urban", f_patrimonio: "safra", f_fundos: "safra", f_exterior: "safra", f_protecao: "safra", f_saude: "safra", f_empresas: "safra", f_clareza: "safra", f_castro: "castro", f_ia: "verticia", f_educacao: "cursos", f_filhos: "cursos", f_alavancagem: "urban", f_vida: "safra" };
const SERV_FRENTE: Record<string, string> = { f_moveis: "moveis_planejados", f_patrimonio: "inv_safra", f_exterior: "inv_exterior", f_fundos: "fundo_exclusivo", f_protecao: "seguro_vida", f_saude: "saude_emp", f_ia: "ia_empresa", f_empresas: "mna", f_vida: "seguro_vida" };
const SERV_OBJ: Record<string, string[]> = { comprar: ["imovel_compra"], vender_comprar: ["imovel_venda", "imovel_compra"], vender: ["imovel_venda"], alugar_prop: ["imovel_locacao"], alugar_morar: ["imovel_locacao"], patrimonio: ["inv_safra"] };
function atvDeToque(t: any) {
  const d = new Date(t.agendado_para);
  return { tipo: t.canal === "ligacao" ? "Ligação" : "WhatsApp", data: ymd(d), hora: hm(d), passo: "ROBO", roboId: t.id ?? t.toque_id, detalhes: t.canal === "ligacao" ? `Robô · fase ${t.fase} · você liga para o cliente` : `Robô · fase ${t.fase} · mensagem ${t.tentativa} de 3 (o robô envia sozinho; com a janela fechada, chega o link de 1 clique)`, texto: t.texto ?? "" };
}
async function paraCRM(c: Record<string, any>, item: Record<string, unknown>) {
  const user = c.crm_user_id;
  if (!user) return "sem crm_user_id";
  const { error } = await sb.from("crm_entrada").insert({ user_id: user, item });
  return error ? error.message : "ok";
}
function areaDoLead(L: any) {
  const f = L?.ficha ?? {};
  const frente = f._frente_anuncio && f._frente_anuncio !== "imoveis" ? f._frente_anuncio : L?.frente;
  const assuntoImovel = ["Comprar", "Vender ou alugar"].includes(f.k_assunto);
  return ["comprar", "vender_comprar", "vender", "alugar_prop", "alugar_morar"].includes(L?.objetivo) || assuntoImovel ? "urban" : AREA_FRENTE[frente] ?? (L?.objetivo === "castro" ? "castro" : "safra");
}
function itemLead(codigo: string, L: any, alerta: string, toques: any[], agenda: any[]) {
  const f = L.ficha ?? {};
  const frente = f._frente_anuncio && f._frente_anuncio !== "imoveis" ? f._frente_anuncio : L.frente;
  const area = L.__crm?.aba || areaDoLead(L);
  const servicos = new Set(SERV_OBJ[L.objetivo] ?? []);
  for (const k of [frente, ...(f.frentes_extra ?? [])]) if (SERV_FRENTE[k]) servicos.add(SERV_FRENTE[k]);
  if (f.k_assunto === "Comprar") servicos.add("imovel_compra");
  if (f.k_assunto === "Vender ou alugar") servicos.add("imovel_venda");
  const temAgenda = agenda.some((a) => !/^RETORNO/.test(a.titulo));
  const atividades = agenda.map((a) => { const d = new Date(a.inicio); return { tipo: "Reunião", data: ymd(d), hora: hm(d), passo: "ROBO_AG", detalhes: a.titulo + "\n\n" + (a.descricao ?? "") }; }).concat(toques.map(atvDeToque));
  const interesse = [L.tipo_imovel, L.faixa_valor, L.regioes].filter(Boolean).join(" · ") || (alerta.match(/Frente: (.*)/) ?? [])[1] || (f.k_assunto ? "Quer falar sobre: " + f.k_assunto : "") || "Ver ficha do robô";
  return {
    tipo: "crm-lead", id: "robo-" + codigo + "-" + Date.now(), area, nome: L.nome || "Sem nome", telefone: "+" + L.telefone, email: L.email || "",
    tipoUrban: ["vender", "alugar_prop"].includes(L.objetivo) || f.k_assunto === "Vender ou alugar" ? "Proprietário" : "Comprador",
    origem: "Robô WhatsApp · " + (L.origem === "anuncio" ? "anúncio" + (L.anuncio?.headline ? " " + L.anuncio.headline : "") : L.origem === "followup" ? "follow-up" : L.origem || "direto") + " · " + codigo,
    interesse, obs: L.pauta || "", etapa: L.status === "humano" ? "conversa" : temAgenda ? "reuniao" : "cadencia", cadencia: "ativa", servicos: [...servicos], atividades, nota: alerta,
    etiquetas: L.__crm?.etiquetas ?? [], frenteEntrada: L.__crm?.frenteEntrada ?? null,
  };
}
// ---------- Agenda Google (sem n8n) ----------
const G_ID = Deno.env.get("GOOGLE_CLIENT_ID") ?? "";
const G_SECRET = Deno.env.get("GOOGLE_CLIENT_SECRET") ?? "";
const G_REDIRECT = "https://qrphvtgnjmzyvwezbypx.supabase.co/functions/v1/whatsapp-robo";
const pagina = (t: string, status = 200) => new Response("Hub Aramis\n\n" + t, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
async function googleToken(c: Record<string, any>) {
  if (!c.google_refresh_token || !G_ID) return null;
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ refresh_token: c.google_refresh_token, client_id: G_ID, client_secret: G_SECRET, grant_type: "refresh_token" }) });
  const t = await r.json();
  return t.access_token ?? null;
}
// horários ocupados dos próximos 21 dias (todas as agendas marcadas como "ocupado") → hub_agenda_ocupada
async function sincronizarAgenda(c: Record<string, any>) {
  const tk = await googleToken(c);
  if (!tk) return { erro: "agenda Google não conectada" };
  const ini = new Date(), fim = new Date(Date.now() + 21 * 86400000);
  const r = await fetch("https://www.googleapis.com/calendar/v3/freeBusy", { method: "POST", headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" }, body: JSON.stringify({ timeMin: ini.toISOString(), timeMax: fim.toISOString(), timeZone: "America/Sao_Paulo", items: [{ id: "primary" }] }) });
  const j = await r.json();
  if (!r.ok) return { erro: j.error?.message ?? String(r.status) };
  const ocup = (j.calendars?.primary?.busy ?? []).map((b: any) => ({ inicio: b.start, fim: b.end, fonte: "google" }));
  await sb.from("hub_agenda_ocupada").delete().eq("fonte", "google");
  if (ocup.length) await sb.from("hub_agenda_ocupada").insert(ocup);
  return { ocupados: ocup.length };
}
// ---------- Dani com IA: todos os números (hub_config.ia_todos = "1") ou só os de ia_teste_telefones ----------
// a resposta vem do fluxo "Dani · IA" no n8n do servidor Hostinger (Prompt-mestre v2)
const CAMPOS_LEAD = "id,codigo,nome,email,frente,objetivo,etapa,status,aba,origem,anuncio,ficha,tipo_imovel,faixa_valor,regioes,pauta";
async function responderComIA(c: Record<string, any>, msg: any, teste: boolean) {
  const texto = String(msg.texto ?? "").replace(/^\s*ia\b[:\s,.-]*/i, "").trim() || "oi";
  // ficha no CRM: na primeira mensagem de um número novo, o lead nasce aqui
  let { data: ld } = await sb.from("hub_leads").select(CAMPOS_LEAD).eq("telefone", msg.telefone).maybeSingle();
  let novo = false;
  if (!ld && !teste) {
    const ins = await sb.from("hub_leads").insert({ telefone: msg.telefone, nome: msg.nomePerfil || null, origem: msg.referral ? "anuncio" : "direto", anuncio: msg.referral, etapa: "conversa", ultima_msg_cliente: new Date().toISOString() }).select(CAMPOS_LEAD).single();
    ld = ins.data; novo = !!ld;
  } else if (ld && !teste) {
    await sb.from("hub_leads").update({ ultima_msg_cliente: new Date().toISOString() }).eq("id", ld.id);
  }
  // TESTE (ou nova entrada por anúncio) zera a memória: só entram mensagens depois do início da conversa atual
  let qAnt = sb.from("hub_eventos").select("conteudo").eq("telefone", msg.telefone).eq("tipo", "ia");
  const inicioConversa = (ld as any)?.ficha?._inicio;
  if (inicioConversa) qAnt = qAnt.gt("created_at", inicioConversa);
  const { data: ant } = await qAnt.order("created_at", { ascending: false }).limit(8);
  const historico: any[] = [];
  for (const e of (ant ?? []).reverse()) {
    const k = e.conteudo ?? {};
    if (k.cliente) historico.push({ de: "cliente", texto: k.cliente });
    for (const b of k.baloes ?? []) historico.push({ de: "dani", texto: b });
  }
  const L: any = ld ?? {};
  const leadIA = { nome: L.nome || msg.nomePerfil || "", frente: L.frente ?? null, objetivo: L.objetivo ?? null, etapa: L.etapa ?? null, tipo_imovel: L.tipo_imovel ?? null, faixa_valor: L.faixa_valor ?? null, regioes: L.regioes ?? null, veio_de_anuncio: msg.referral?.headline ?? L.anuncio?.headline ?? null };
  // v19: trechos pertinentes da base de conhecimento (orientação de comunicação e referência de estudo), com fonte e limites.
  // Liga/desliga em hub_config.conhecimento_ativo ("1" liga). Falha na busca nunca impede a resposta.
  let conhecimento: any[] = [];
  if (String(c.conhecimento_ativo ?? "") === "1") {
    const ultimaDani = [...historico].reverse().find((h) => h.de === "dani")?.texto ?? "";
    const { data: kb } = await sb.rpc("dani_buscar_conhecimento", { p_texto: texto + " " + ultimaDani.slice(0, 300), p_limite: 3 }).then((x) => x, () => ({ data: null }));
    conhecimento = (kb ?? []).map((k: any) => ({ titulo: k.titulo, tipo: k.tipo, area: k.area, trecho: String(k.conteudo).slice(0, 1800), limites: k.limites, fontes: (k.referencias ?? []).slice(0, 3).map((f: any) => f.url), data: k.data_referencia }));
  }
  let r: any = null;
  try {
    const resp = await fetch(c.dani_ia_url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: c.dani_ia_token, texto, historico, lead: leadIA, conhecimento }) });
    r = await resp.json();
  } catch (e) { r = { erro: String(e) }; }
  const okIA = Array.isArray(r?.baloes) && r.baloes.length;
  const baloes = okIA ? r.baloes : ["Oi! Recebi sua mensagem e já avisei o Aramis, ele te responde em seguida 🙂"];
  let passar = !okIA || !!r?.passar_para_aramis;
  const motivo = okIA ? r?.motivo_aviso ?? "" : "Dani IA indisponível (" + (r?.erro ?? "sem resposta") + "): responder o cliente";
  const roteiro = okIA && ROTEIROS_IA.includes(r?.roteiro) ? r.roteiro : null;
  await sb.from("hub_eventos").insert({ lead_id: L.id ?? null, telefone: msg.telefone, direcao: "saida", tipo: "ia", conteudo: { cliente: texto, baloes, passar_para_aramis: passar, motivo, roteiro, conhecimento: conhecimento.map((k) => k.titulo) } });
  const env = [];
  if (!teste && TOKEN && msg.phoneNumberId) for (const b of baloes) env.push(await waEnviar(msg.phoneNumberId, { messaging_product: "whatsapp", to: msg.telefone, type: "text", text: { body: b, preview_url: false } }));
  // apresentação do Aramis: uma vez por cliente, no fim do primeiro contato (sinal da IA em motivo_aviso)
  let apresentacao: any = null;
  if (passar && /apresenta[çc][ãa]o do aramis/i.test(motivo)) {
    apresentacao = await enviarApresentacao(c, msg.telefone, msg.phoneNumberId, L.id ?? null, teste);
    if (apresentacao?.enviada && /^\s*enviar apresenta[çc][ãa]o do aramis\.?\s*$/i.test(motivo)) passar = false;
  }
  // passo estruturado combinado pela IA (simulação ou horário): o roteiro assume só esse trecho
  let roteiroRes: any = null;
  if (roteiro && (teste || L.id)) roteiroRes = await processarMotor(c, { ...msg, tipo: "interactive", texto: "", respostaId: "ia_roteiro:" + roteiro, referral: null }, teste, false, true);
  if (!teste && L.id) {
    const nome = L.nome || msg.nomePerfil || "Sem nome";
    if (novo) await paraCRM(c, itemLead(L.codigo, { ...L, telefone: msg.telefone }, "Novo contato atendido pela Dani (IA)\nPrimeira mensagem: " + texto, [], []));
    if (passar) await avisar(c, "🔔 A Dani pede você\n" + nome + " · +" + msg.telefone + "\n\n▶ PRÓXIMO PASSO: " + (motivo || "falar com o cliente") + "\nWhatsApp: https://wa.me/" + msg.telefone + "\n\nÚltima mensagem do cliente: " + texto, msg.telefone, L.id, areaDoLead(L));
  }
  return json(teste ? { ia: r, baloes, roteiro: roteiroRes, apresentacao } : { ok: true, ia: true, enviados: env.length, novo, roteiro: !!roteiroRes, apresentacao });
}

// ---------- v18: roteiro chamado pela IA, apresentação, documentação e áudio ----------
const ROTEIROS_IA = ["simulacao", "agenda_visita", "agenda_reuniao"];
// perguntas do roteiro em que o cliente digita (números e datas): o texto vai para o roteiro, não para a IA
const ETAPAS_DIGITADAS = new Set(["s2_valor", "s2_nasc", "s2_renda", "s2_entrada", "s2_fgts"]);
const enviarTexto = (phoneId: string, to: string, body: string) => waEnviar(phoneId, { messaging_product: "whatsapp", to, type: "text", text: { body, preview_url: false } });
// hub_config: apresentacao_tipo = documento | imagem | link; apresentacao_url = endereço público do arquivo ou do site
async function enviarApresentacao(c: Record<string, any>, tel: string, phoneId: string | null, leadId: string | null, teste: boolean) {
  const { data: ja } = await sb.from("hub_eventos").select("id").eq("telefone", tel).eq("tipo", "apresentacao").limit(1);
  if ((ja ?? []).length) return { enviada: false, motivo: "já enviada antes" };
  const urlA = String(c.apresentacao_url ?? "").trim(), tipo = String(c.apresentacao_tipo ?? "documento").trim();
  if (!/^https:\/\//.test(urlA)) return { enviada: false, motivo: "apresentacao_url não configurada" };
  const corpo = tipo === "link" ? { type: "text", text: { body: "Aqui está a apresentação do Aramis: " + urlA, preview_url: true } }
    : tipo === "imagem" ? { type: "image", image: { link: urlA } }
    : { type: "document", document: { link: urlA, filename: String(c.apresentacao_nome ?? "Aramis Dahmer - apresentação.pdf") } };
  let res: any = { status: "teste" };
  if (!teste) {
    if (!TOKEN || !phoneId) return { enviada: false, motivo: "robô sem token ou sem número" };
    res = await waEnviar(phoneId, { messaging_product: "whatsapp", to: tel, ...corpo });
    if (res.status >= 300) return { enviada: false, motivo: res.corpo?.error?.message ?? String(res.status) };
    await sb.from("hub_eventos").insert({ lead_id: leadId, telefone: tel, direcao: "saida", tipo: "apresentacao", conteudo: { tipo, url: urlA } });
  }
  return { enviada: true, tipo };
}
// documentos do cliente (foto ou PDF): guarda no bucket privado, agradece uma vez e deixa na fila para o Rafael e a Vanessa
const BUCKET_DOCS = "documentos-clientes";
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
async function baixarMidia(midiaId: string) {
  const m = await fetch(`${GRAPH}/${midiaId}`, { headers: { Authorization: `Bearer ${TOKEN}` } }).then((r) => r.json()).catch(() => null);
  if (!m?.url) return null;
  const r = await fetch(m.url, { headers: { Authorization: `Bearer ${TOKEN}` } });
  if (!r.ok) return null;
  return { bytes: new Uint8Array(await r.arrayBuffer()), mime: m.mime_type as string };
}
async function receberDocumento(c: Record<string, any>, msg: any, teste: boolean) {
  const { data: ld } = await sb.from("hub_leads").select(CAMPOS_LEAD).eq("telefone", msg.telefone).maybeSingle();
  const L: any = ld ?? {};
  if (teste) return { documento: "teste", resposta: "Recebi, obrigada! Já segue para a análise. Se tiver mais algum, pode enviar por aqui." };
  if (msg.mensagemId) {
    const { data: ja } = await sb.from("hub_eventos").select("id").eq("telefone", msg.telefone).eq("tipo", "documento").eq("conteudo->>mensagemId", msg.mensagemId).limit(1);
    if ((ja ?? []).length) return { ok: true, repetida: true };
  }
  let caminho: string | null = null, erro: string | null = null;
  const md = msg.midiaId && TOKEN ? await baixarMidia(msg.midiaId) : null;
  if (md) {
    const ext = EXT[md.mime] ?? (String(msg.midiaNome ?? "").split(".").pop() || "bin");
    caminho = msg.telefone + "/" + new Date().toISOString().replace(/[:.]/g, "-") + "-" + String(msg.mensagemId ?? "").slice(-8) + "." + ext;
    const up = await sb.storage.from(BUCKET_DOCS).upload(caminho, md.bytes, { contentType: md.mime, upsert: false });
    if (up.error) { erro = up.error.message; caminho = null; }
  } else erro = "não consegui baixar o arquivo da Meta";
  // agradece uma vez por remessa (fotos que chegam juntas recebem uma resposta só)
  const desde = new Date(Date.now() - 3 * 60000).toISOString();
  const { data: recentes } = await sb.from("hub_eventos").select("id").eq("telefone", msg.telefone).eq("tipo", "documento").gte("created_at", desde).limit(1);
  await sb.from("hub_eventos").insert({ lead_id: L.id ?? null, telefone: msg.telefone, direcao: "entrada", tipo: "documento", conteudo: { mensagemId: msg.mensagemId ?? null, caminho, mime: msg.midiaMime, nome: msg.midiaNome, legenda: msg.texto || null, erro, encaminhado: false } });
  if (!(recentes ?? []).length && TOKEN && msg.phoneNumberId) {
    const b = "Recebi, obrigada! Já segue para a análise. Se tiver mais algum, pode enviar por aqui.";
    await enviarTexto(msg.phoneNumberId, msg.telefone, b);
    await sb.from("hub_eventos").insert({ lead_id: L.id ?? null, telefone: msg.telefone, direcao: "saida", tipo: "ia", conteudo: { cliente: "[enviou documento]", baloes: [b], via: "documentos" } });
  }
  return { ok: true, documento: !!caminho, erro };
}
async function receberAudio(c: Record<string, any>, msg: any, teste: boolean) {
  const b = "Por aqui eu consigo ler só mensagem escrita 🙂 Você pode escrever o que disse no áudio?";
  if (teste) return { resposta: b };
  const { data: ld } = await sb.from("hub_leads").select(CAMPOS_LEAD).eq("telefone", msg.telefone).maybeSingle();
  if (TOKEN && msg.phoneNumberId) await enviarTexto(msg.phoneNumberId, msg.telefone, b);
  await sb.from("hub_eventos").insert({ lead_id: ld?.id ?? null, telefone: msg.telefone, direcao: "saida", tipo: "ia", conteudo: { cliente: "[áudio]", baloes: [b], via: "audio" } });
  if (ld?.id) await avisar(c, "🎤 Cliente mandou áudio\n" + (ld.nome || "Sem nome") + " · +" + msg.telefone + "\n\n▶ PRÓXIMO PASSO: ouvir o áudio no WhatsApp do robô\nWhatsApp: https://wa.me/" + msg.telefone, msg.telefone, ld.id, areaDoLead(ld));
  return { ok: true, audio: true };
}
const LISTA_DOCS = ["RG ou CNH", "comprovante de residência", "comprovante de estado civil", "e-mail", "3 últimos contracheques ou IR", "PIS e extrato do FGTS (se for usar)", "data de admissão"];
const NA_PLANTA = /open\s*major|linq|porto\s*verde|na planta|lan[çc]amento/i;
// roda com a cadência (a cada 15 min): junta os arquivos de cada cliente e encaminha ao Rafael e à Vanessa (na planta: só ao Rafael)
async function encaminharDocumentos(c: Record<string, any>) {
  const ate = new Date(Date.now() - 3 * 60000).toISOString();
  const { data: pend } = await sb.from("hub_eventos").select("id,telefone,lead_id,conteudo,created_at").eq("tipo", "documento").eq("conteudo->>encaminhado", "false").lte("created_at", ate).order("created_at");
  const porTel = new Map<string, any[]>();
  for (const e of pend ?? []) porTel.set(e.telefone, [...(porTel.get(e.telefone) ?? []), e]);
  const rel = [];
  for (const [tel, docs] of porTel) {
    const { data: L } = await sb.from("hub_leads").select(CAMPOS_LEAD).eq("telefone", tel).maybeSingle();
    const { data: todos } = await sb.from("hub_eventos").select("conteudo,created_at").eq("telefone", tel).eq("tipo", "documento").order("created_at");
    const { data: conversa } = await sb.from("hub_eventos").select("conteudo").eq("telefone", tel).eq("tipo", "ia").order("created_at", { ascending: false }).limit(20);
    const origem = [L?.anuncio?.headline, L?.tipo_imovel, L?.regioes].filter(Boolean).join(" · ") || "sem anúncio registrado";
    const planta = NA_PLANTA.test([origem, JSON.stringify(L?.ficha ?? {}), JSON.stringify(conversa ?? [])].join(" "));
    const links: string[] = [];
    for (const d of todos ?? []) {
      const k = d.conteudo ?? {};
      if (!k.caminho) continue;
      const { data: su } = await sb.storage.from(BUCKET_DOCS).createSignedUrl(k.caminho, 7 * 86400);
      links.push("• " + (k.nome || k.legenda || (String(k.mime).includes("pdf") ? "PDF" : "foto")) + " (" + ymd(new Date(d.created_at)).split("-").reverse().join("/") + "): " + (su?.signedUrl ?? "link indisponível"));
    }
    const nome = L?.nome || "Cliente sem nome";
    const texto = "📎 Documentação para análise de crédito" + (planta ? " · empreendimento na planta" : "") + "\n" + nome + " · +" + tel + "\nOrigem: " + origem +
      "\n\nJá chegou (" + links.length + " arquivo" + (links.length === 1 ? "" : "s") + ", links válidos por 7 dias):\n" + links.join("\n") +
      "\n\nLista pedida ao cliente (conferir o que falta): " + LISTA_DOCS.join(", ") + ".\nWhatsApp do cliente: https://wa.me/" + tel;
    const destinos = [c.docs_destino_rafael, planta ? null : c.docs_destino_vanessa].map((x) => String(x ?? "").replace(/\D/g, "")).filter(Boolean);
    const envio: any[] = [];
    for (const d of destinos) {
      if (!TOKEN || !c.wa_phone_number_id) break;
      // com o modelo aprovado (hub_config.docs_template), chega a qualquer hora; sem ele, só se o destino escreveu ao robô nas últimas 24 h
      const corpoMsg = c.docs_template
        ? { messaging_product: "whatsapp", to: d, type: "template", template: { name: c.docs_template, language: { code: "pt_BR" }, components: [{ type: "body", parameters: [umaLinha(nome, 100), "+" + tel, umaLinha(origem + (planta ? " (na planta)" : ""), 200), umaLinha(links.length + " arquivo(s): " + links.map((l) => l.split(": ").pop()).join(" "), 900)].map((t) => ({ type: "text", text: t || "-" })) }] } }
        : { messaging_product: "whatsapp", to: d, type: "text", text: { body: texto.slice(0, 4000), preview_url: false } };
      envio.push({ destino: d, ...(await waEnviar(c.wa_phone_number_id, corpoMsg)) });
    }
    const ok = envio.length > 0 && envio.every((x) => x.status < 300);
    // cópia ao Aramis sempre; se não chegou aos destinos, o aviso diz para encaminhar
    await avisar(c, (ok ? "📎 Documentação encaminhada" : "📎 Documentação para encaminhar") + "\n" + nome + " · +" + tel + "\n\n▶ PRÓXIMO PASSO: " + (ok ? "acompanhar a análise com " + (planta ? "o Rafael Aquino" : "o Rafael Aquino e a Vanessa") : "encaminhar ao " + (planta ? "Rafael Aquino (na planta)" : "Rafael Aquino e à Vanessa") + " (sem o modelo aprovado, o WhatsApp do robô não alcança os dois)") + "\n\n" + texto, tel, L?.id ?? null, "urban");
    for (const d of docs) await sb.from("hub_eventos").update({ conteudo: { ...d.conteudo, encaminhado: true, envio: envio.map((x) => ({ destino: x.destino, status: x.status })) } }).eq("id", d.id);
    rel.push({ telefone: tel, arquivos: links.length, planta, envio: envio.map((x) => x.status) });
  }
  return rel;
}

// ---------- Dani (OpenBot) responde sem pressa: hub_config.dani_async_telefones ("*" = todos) ----------
// o robô grava a mensagem, avisa a Dani por webhook assinado e devolve 200 na hora; a Dani responde depois por ?acao=dani_enviar
const DANI_SECRET = Deno.env.get("DANI_WEBHOOK_SECRET") ?? "";
function daniAsyncAtivo(c: Record<string, any>, tel: string) {
  const lista = String(c.dani_async_telefones ?? "").split(/[,;\s]+/).filter(Boolean);
  return !!(DANI_SECRET && c.dani_webhook_url && (lista.includes("*") || lista.includes(tel)));
}
async function hmacHex(chave: string, texto: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(chave), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(texto)));
  return [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function historicoIA(tel: string, n: number) {
  const { data } = await sb.from("hub_eventos").select("conteudo,created_at").eq("telefone", tel).eq("tipo", "ia").order("created_at", { ascending: false }).limit(n);
  const h: any[] = [];
  for (const e of (data ?? []).reverse()) {
    const k = e.conteudo ?? {};
    if (k.cliente) h.push({ de: "cliente", texto: k.cliente, em: e.created_at });
    for (const b of k.baloes ?? []) h.push({ de: "dani", texto: b, em: e.created_at });
  }
  return h;
}
async function ultimaEntradaDani(tel: string) {
  const { data } = await sb.from("hub_eventos").select("conteudo,created_at").eq("telefone", tel).eq("tipo", "ia").eq("direcao", "entrada").order("created_at", { ascending: false }).limit(1);
  return data?.[0] ?? null;
}
async function encaminharDani(c: Record<string, any>, msg: any) {
  const texto = String(msg.texto ?? "").trim();
  if (!texto) return false;
  // reenvio da Meta: a mensagem já foi entregue à Dani
  if (msg.mensagemId) {
    const { data: ja } = await sb.from("hub_eventos").select("id").eq("telefone", msg.telefone).eq("tipo", "ia").eq("conteudo->>mensagemId", msg.mensagemId).limit(1);
    if ((ja ?? []).length) return true;
  }
  let { data: ld } = await sb.from("hub_leads").select(CAMPOS_LEAD).eq("telefone", msg.telefone).maybeSingle();
  let novo = false;
  if (!ld) {
    const ins = await sb.from("hub_leads").insert({ telefone: msg.telefone, nome: msg.nomePerfil || null, origem: msg.referral ? "anuncio" : "direto", anuncio: msg.referral, etapa: "conversa", ultima_msg_cliente: new Date().toISOString() }).select(CAMPOS_LEAD).single();
    ld = ins.data; novo = !!ld;
  } else {
    await sb.from("hub_leads").update({ ultima_msg_cliente: new Date().toISOString() }).eq("id", ld.id);
  }
  const L: any = ld ?? {};
  if (novo) await paraCRM(c, itemLead(L.codigo, { ...L, telefone: msg.telefone }, "Novo contato atendido pela Dani (IA)\nPrimeira mensagem: " + texto, [], []));
  const historico = await historicoIA(msg.telefone, 16);
  const lead = { nome: L.nome || msg.nomePerfil || "", frente: L.frente ?? null, objetivo: L.objetivo ?? null, etapa: L.etapa ?? null, tipo_imovel: L.tipo_imovel ?? null, faixa_valor: L.faixa_valor ?? null, regioes: L.regioes ?? null, pauta: L.pauta ?? null, veio_de_anuncio: msg.referral?.headline ?? L.anuncio?.headline ?? null };
  const corpo = JSON.stringify({ type: "robo_mensagem", occurredAt: new Date().toISOString(), data: { telefone: msg.telefone, mensagemId: msg.mensagemId ?? null, texto, nome: lead.nome, lead, historico } });
  const ts = String(Math.floor(Date.now() / 1000));
  const id = "wa-" + String(msg.mensagemId ?? crypto.randomUUID()).replace(/[^A-Za-z0-9._:-]/g, "").slice(0, 200);
  const sig = await hmacHex(DANI_SECRET, ts + "." + id + "." + corpo);
  let ok = false, status = "";
  try {
    const r = await fetch(c.dani_webhook_url, { method: "POST", headers: { "Content-Type": "application/json", "x-openbot-timestamp": ts, "x-openbot-delivery-id": id, "x-openbot-signature": "sha256=" + sig }, body: corpo, signal: AbortSignal.timeout(8000) });
    status = String(r.status); ok = r.status === 202 || r.status === 200;
  } catch (e) { status = String(e); }
  if (!ok) {
    await sb.from("hub_eventos").insert({ lead_id: L.id ?? null, telefone: msg.telefone, direcao: "sistema", tipo: "dani_falha", conteudo: { status, mensagemId: msg.mensagemId ?? null } });
    return false;
  }
  await sb.from("hub_eventos").insert({ lead_id: L.id ?? null, telefone: msg.telefone, direcao: "entrada", tipo: "ia", conteudo: { cliente: texto, baloes: [], pendente: true, mensagemId: msg.mensagemId ?? null, via: "dani" } });
  return true;
}
async function daniEnviar(c: Record<string, any>, tel: string, p: any) {
  const baloes = (Array.isArray(p.baloes) ? p.baloes : []).map((b: unknown) => String(b ?? "").trim()).filter(Boolean).slice(0, 4);
  if (!baloes.length || baloes.some((b: string) => b.length > 1500)) return { erro: "balões inválidos" };
  const u = await ultimaEntradaDani(tel);
  if (!u || Date.now() - new Date(u.created_at).getTime() > 23 * 3600000) return { erro: "sem mensagem do cliente nas últimas 23 h" };
  const ultimo = u.conteudo?.mensagemId ?? null;
  if (p.mensagemId && ultimo !== p.mensagemId) return { pulado: "chegou mensagem mais nova", ultimo_mensagemId: ultimo };
  if (ultimo) {
    const { data: ja } = await sb.from("hub_eventos").select("id").eq("telefone", tel).eq("tipo", "ia").eq("conteudo->>respondeu", ultimo).limit(1);
    if ((ja ?? []).length) return { pulado: "já respondida" };
  }
  const phoneId = c.wa_phone_number_id;
  if (!TOKEN || !phoneId) return { erro: "robô sem token ou sem número" };
  const env = [];
  for (const b of baloes) env.push(await waEnviar(phoneId, { messaging_product: "whatsapp", to: tel, type: "text", text: { body: b, preview_url: false } }));
  const passar = !!p.passar_para_aramis;
  const motivo = String(p.motivo ?? "").slice(0, 300);
  const { data: ld } = await sb.from("hub_leads").select(CAMPOS_LEAD).eq("telefone", tel).maybeSingle();
  await sb.from("hub_eventos").insert({ lead_id: ld?.id ?? null, telefone: tel, direcao: "saida", tipo: "ia", conteudo: { baloes, passar_para_aramis: passar, motivo, respondeu: ultimo, via: "dani", envio: env.map((r) => r.status) } });
  if (passar && ld?.id) await avisar(c, "🔔 A Dani pede você\n" + (ld.nome || "Sem nome") + " · +" + tel + "\n\n▶ PRÓXIMO PASSO: " + (motivo || "falar com o cliente") + "\nWhatsApp: https://wa.me/" + tel + "\n\nÚltima mensagem do cliente: " + (u.conteudo?.cliente ?? ""), tel, ld.id, areaDoLead(ld));
  return { ok: env.every((r) => r.status < 300), enviados: env.map((r) => r.status), erros: env.filter((r) => r.status >= 300).map((r) => r.corpo?.error?.message ?? r.status) };
}
Deno.serve(async (req) => {
  const url = new URL(req.url);
  // agenda Google: login, retorno do Google e sincronização dos horários ocupados
  const acaoG = url.searchParams.get("acao");
  if (acaoG === "google_login" || acaoG === "agenda_sync") {
    const c0 = await cfg();
    if (!c0.robo_teste_chave || url.searchParams.get("chave") !== c0.robo_teste_chave) return json({ erro: "não autorizado" }, 401);
    if (acaoG === "agenda_sync") return json(await sincronizarAgenda(c0));
    if (!G_ID) return new Response("Falta o segredo GOOGLE_CLIENT_ID no Supabase.", { status: 500 });
    const estado = crypto.randomUUID();
    await setCfg("google_state", estado);
    const q = new URLSearchParams({ client_id: G_ID, redirect_uri: G_REDIRECT, response_type: "code", access_type: "offline", prompt: "consent", state: estado, scope: "https://www.googleapis.com/auth/calendar.freebusy https://www.googleapis.com/auth/calendar.events" });
    return Response.redirect("https://accounts.google.com/o/oauth2/v2/auth?" + q.toString(), 302);
  }
  if (req.method === "GET" && url.searchParams.get("code") && url.searchParams.get("state")) {
    const c0 = await cfg();
    if (url.searchParams.get("state") !== c0.google_state) return pagina("Link expirado. Abra o link de conexão de novo.", 400);
    const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code: url.searchParams.get("code")!, client_id: G_ID, client_secret: G_SECRET, redirect_uri: G_REDIRECT, grant_type: "authorization_code" }) });
    const t = await r.json();
    if (!t.refresh_token) return pagina("O Google não devolveu a autorização (" + (t.error_description || t.error || r.status) + "). Tente de novo.", 400);
    await setCfg("google_refresh_token", t.refresh_token);
    await setCfg("google_state", "");
    const s = await sincronizarAgenda(await cfg());
    return pagina("Agenda Google conectada ao robô. " + (s.erro ? "Erro na primeira leitura: " + s.erro : s.ocupados + " horários ocupados lidos para os próximos 21 dias.") + " Pode fechar esta página.");
  }
  // verificação do webhook pela Meta
  if (req.method === "GET") {
    if (url.searchParams.get("hub.mode") === "subscribe" && VERIFY && url.searchParams.get("hub.verify_token") === VERIFY) return new Response(url.searchParams.get("hub.challenge") ?? "");
    return new Response("forbidden", { status: 403 });
  }
  const corpo = await req.text();
  const acaoD = url.searchParams.get("acao");
  if (acaoD === "dani_contexto" || acaoD === "dani_enviar") {
    const c0 = await cfg();
    if (!c0.dani_envio_chave || url.searchParams.get("chave") !== c0.dani_envio_chave) return json({ erro: "não autorizado" }, 401);
    let p: any = {};
    try { p = JSON.parse(corpo || "{}"); } catch { return json({ erro: "corpo inválido" }, 400); }
    const tel = String(p.telefone ?? "").replace(/\D/g, "");
    if (!tel) return json({ erro: "falta telefone" }, 400);
    if (acaoD === "dani_contexto") {
      const { data: ld } = await sb.from("hub_leads").select(CAMPOS_LEAD).eq("telefone", tel).maybeSingle();
      const u = await ultimaEntradaDani(tel);
      return json({ lead: ld ?? null, historico: await historicoIA(tel, 30), ultimo_mensagemId: u?.conteudo?.mensagemId ?? null, ultima_em: u?.created_at ?? null });
    }
    return json(await daniEnviar(c0, tel, p));
  }
  if (url.searchParams.get("acao") === "cadencia") {
    const c0 = await cfg();
    if (!c0.robo_teste_chave || url.searchParams.get("chave") !== c0.robo_teste_chave) return json({ erro: "não autorizado" }, 401);
    return json(await rodarCadencia(c0));
  }
  if (url.searchParams.get("acao") === "documentos") {
    const c0 = await cfg();
    if (!c0.robo_teste_chave || url.searchParams.get("chave") !== c0.robo_teste_chave) return json({ erro: "não autorizado" }, 401);
    return json(await encaminharDocumentos(c0));
  }
  if (url.searchParams.get("acao") === "agenda") {
    const c0 = await cfg();
    if (!c0.robo_teste_chave || url.searchParams.get("chave") !== c0.robo_teste_chave) return json({ erro: "não autorizado" }, 401);
    return json(await agendaDoDia(c0));
  }
  const teste = url.searchParams.get("teste") === "1";
  if (teste) {
    const { data } = await sb.from("hub_config").select("valor").eq("chave", "robo_teste_chave").maybeSingle();
    if (!data || url.searchParams.get("chave") !== data.valor) return json({ erro: "chave de teste inválida" }, 401);
  } else if (!(await assinaturaValida(req, corpo))) {
    return json({ erro: "assinatura inválida" }, 401);
  }
  const ramo = teste && url.searchParams.get("motor") === "teste" ? "hub-robo-teste" : "hub-robo";
  const c = await cfg();
  const msg: any = lerMensagem(JSON.parse(corpo || "{}"));
  if (msg) msg.__ramo = ramo;
  if (!msg) return json({ ok: true, aviso: "sem mensagem (status de entrega)" });
  if (msg.phoneNumberId && msg.phoneNumberId !== c.wa_phone_number_id) { await setCfg("wa_phone_number_id", msg.phoneNumberId); c.wa_phone_number_id = msg.phoneNumberId; }
  // mensagem do próprio Aramis para o número do robô: abre 24 h de avisos completos por texto
  if (c.alerta_whatsapp && msg.telefone === c.alerta_whatsapp) {
    await setCfg("alerta_janela", new Date().toISOString());
    c.alerta_janela = new Date().toISOString();
    if (/^\s*avisos?\s*$/i.test(msg.texto)) {
      if (TOKEN && msg.phoneNumberId) await waEnviar(msg.phoneNumberId, { messaging_product: "whatsapp", to: msg.telefone, type: "text", text: { body: "Avisos completos liberados por 24 h. Mande AVISOS de novo amanhã para manter." } });
      return json({ ok: true, aviso: "janela de avisos aberta" });
    }
  }
  // Dani com IA: com ia_todos = "1", toda mensagem de texto de qualquer número; senão, só os números de ia_teste_telefones
  const iaTel = String(c.ia_teste_telefones ?? "").split(/[,;\s]+/).filter(Boolean);
  const iaTodos = String(c.ia_todos ?? "") === "1";
  // Dani (OpenBot) sem pressa, só para os números de dani_async_telefones; se o aviso falhar, segue o caminho antigo
  if (!teste && msg.tipo === "text" && daniAsyncAtivo(c, msg.telefone)) {
    if (await encaminharDani(c, msg)) return json({ ok: true, dani: true });
  }
  // ---------- roteamento (v18) ----------
  // Dani com IA: com ia_todos = "1", qualquer número; senão, só os de ia_teste_telefones.
  // Texto livre → IA. Botão de um passo pedido pela IA, ou texto digitado numa pergunta numérica desse passo → roteiro.
  // Imagem ou PDF → documentação. Áudio → pede texto e avisa o Aramis.
  const iaAtiva = !!c.dani_ia_url && (iaTodos || iaTel.includes(msg.telefone));
  if (iaAtiva) {
    const { data: atual } = await sb.from("hub_leads").select("status,etapa,ficha").eq("telefone", msg.telefone).maybeSingle();
    const emRoteiro = atual?.status === "em_fluxo" && !!atual?.ficha?._ia;
    const testeLegado = atual?.status === "em_fluxo" && !!atual?.ficha?._teste && !atual?.ficha?._ia;
    const comandoTeste = /^\s*teste(\s|$)/i.test(msg.texto ?? "");
    if (comandoTeste || testeLegado) return json(await processarMotor(c, msg, teste, url.searchParams.get("recarregar") === "1"));
    if (msg.tipo === "image" || msg.tipo === "document") return json(await receberDocumento(c, msg, teste));
    if (msg.tipo === "audio") return json(await receberAudio(c, msg, teste));
    if (msg.tipo === "text") {
      if (emRoteiro && ETAPAS_DIGITADAS.has(atual!.etapa)) return json(await processarMotor(c, msg, teste, false, true));
      return await responderComIA(c, msg, teste);
    }
    if (msg.tipo === "interactive" || msg.tipo === "button") {
      if (emRoteiro) return json(await processarMotor(c, msg, teste, false, true));
      return await responderComIA(c, msg, teste);
    }
  }
  const r0 = await processarMotor(c, msg, teste, url.searchParams.get("recarregar") === "1");
  return json(r0, r0?.__status ?? 200);
});
// ---------- roteiro (motor.js): botões, simulação, horários, cadência e CRM ----------
async function processarMotor(c: Record<string, any>, msg: any, teste: boolean, recarregar = false, iaModo = false): Promise<any> {
  const { data: linhas } = await sb.from("hub_leads").select("*").eq("telefone", msg.telefone);
  const { data: ocup } = await sb.from("hub_agenda_ocupada").select("inicio,fim").gte("fim", new Date().toISOString());
  const agenda = (ocup ?? []).map((o) => ({ summary: "Ocupado", start: { dateTime: o.inicio }, end: { dateTime: o.fim } }));
  // o motor é síncrono: lê e grava estes globais sem nenhuma espera no meio
  const g = globalThis as any;
  const rodarMotor = await carregarMotor(recarregar, msg.__ramo ?? "hub-robo");
  g.__MSG = msg; g.__LEAD = linhas ?? []; g.__AGENDA = agenda;
  rodarMotor();
  const out = g.__OUT;
  const registro: Record<string, unknown> = {};
  for (const k of COLUNAS) if (out.lead[k] !== undefined) registro[k] = out.lead[k];
  const { data: salvo, error: erroLead } = await sb.from("hub_leads").upsert(registro, { onConflict: "telefone" }).select("id,codigo").single();
  if (erroLead) return { __status: 500, erro: "falha ao gravar o lead", detalhe: erroLead.message };
  await sb.from("hub_eventos").insert(out.eventos.map((e: any) => ({ lead_id: salvo.id, telefone: msg.telefone, direcao: e.direcao, tipo: e.tipo, conteudo: e.conteudo })));
  if (out.alerta) await sb.from("hub_eventos").insert({ lead_id: salvo.id, telefone: msg.telefone, direcao: "sistema", tipo: "alerta", conteudo: { texto: out.alerta } });
  if ((out.interesses ?? []).length) await sb.from("hub_interesses").insert(out.interesses.map((i: any) => ({ telefone: i.telefone, nome_cliente: i.nome_cliente, frente: i.frente, frente_nome: i.frente_nome, responsavel: i.responsavel, origem: i.origem, principal: i.principal, resumo: i.resumo, atualizado_em: i.atualizado_em })));
  // cadência de follow-up (regra no banco: 3 WhatsApp + ligação; 15 dias, 15 dias, mensal x3, trimestral)
  let toques: any[] = [];
  const crm: unknown[] = [];
  if (out.acao === "iniciar_cadencia") toques = (await sb.rpc("hub_iniciar_cadencia", { p_telefone: msg.telefone })).data ?? [];
  else if (["pausar_cadencia", "encerrar", "pausar_6m"].includes(out.acao)) {
    await sb.rpc("hub_mudar_cadencia", { p_telefone: msg.telefone, p_acao: out.acao === "pausar_6m" ? "pausar_6m" : out.acao });
    crm.push(await paraCRM(c, { tipo: "crm-atv", id: "robo-cancela-" + salvo.codigo + "-" + Date.now(), telefone: "+" + msg.telefone, cancelarRobo: true, motivo: out.acao === "pausar_cadencia" ? "Cliente respondeu: cadência do robô pausada" : out.acao === "encerrar" ? "Cliente pediu para encerrar" : "Cliente pediu pausa de 6 meses" }));
    if (out.acao === "pausar_6m") {
      const { data: novos } = await sb.from("hub_toques").select("*").eq("lead_id", salvo.id).eq("status", "pendente");
      if ((novos ?? []).length) crm.push(await paraCRM(c, { tipo: "crm-atvs", id: "robo-atvs-" + salvo.codigo + "-" + Date.now(), telefone: "+" + msg.telefone, atividades: novos!.map(atvDeToque) }));
    }
  }
  let aviso = null;
  if (out.alerta) {
    crm.push(await paraCRM(c, itemLead(salvo.codigo, { ...out.lead, telefone: msg.telefone, __crm: out.crm }, out.alerta, toques, out.agenda ?? [])));
    aviso = await avisar(c, out.alerta, msg.telefone, salvo.id, areaDoLead(out.lead));
  }
  const enviados = [];
  if (!teste && TOKEN) {
    for (const m of out.enviar) {
      const r = await fetch(`${GRAPH}/${msg.phoneNumberId}/messages`, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(m) });
      enviados.push({ status: r.status, corpo: await r.json().catch(() => null) });
    }
  }
  // visitas e reuniões marcadas viram eventos na agenda Google, com convite ao Aramis e ao cliente
  let eventos = null;
  if (!teste && (out.agenda ?? []).length) eventos = await criarEventosGoogle(c, out.agenda, salvo.id, msg.telefone, msg.phoneNumberId);
  // conversa com a Dani (IA): o que o roteiro mandou entra no histórico da IA, para ela continuar de onde o roteiro parou
  if (iaModo) {
    const baloes = out.enviar.map((m: any) => m.type === "text" ? m.text?.body : m.type === "interactive" ? [m.interactive?.body?.text, ...(m.interactive?.action?.buttons ?? []).map((b: any) => "[" + b.reply?.title + "]")].filter(Boolean).join(" ") : null).filter(Boolean);
    if (baloes.length || msg.texto) await sb.from("hub_eventos").insert({ lead_id: salvo.id, telefone: msg.telefone, direcao: "saida", tipo: "ia", conteudo: { cliente: String(msg.respostaId ?? "").startsWith("ia_roteiro:") ? "" : msg.texto, baloes, via: "roteiro" } });
  }
  return teste ? { codigo: salvo.codigo, etapa: out.lead.etapa, status: out.lead.status, enviar: out.enviar, alerta: out.alerta, agenda: out.agenda, acao: out.acao, toques: toques.length, crm, aviso } : { ok: true, enviados: enviados.length, eventos };
}
// cria os eventos na agenda Google conectada ao robô (convidados: hub_config.agenda_convidados + e-mail do cliente)
async function criarEventosGoogle(c: Record<string, any>, itens: any[], leadId: string | null, tel: string, phoneId?: string) {
  const tk = await googleToken(c);
  if (!tk) return "agenda Google não conectada";
  const fixos = String(c.agenda_convidados ?? "aramis.stalyn@gmail.com").split(/[,;\s]+/).filter((e) => /@/.test(e));
  const res = [];
  for (const a of itens) {
    const convidados = [...new Set(fixos.concat(a.email && /@/.test(a.email) ? [a.email] : []))].map((email) => ({ email }));
    const corpo: any = { summary: a.titulo, description: (a.descricao ?? "") + "\n\nWhatsApp: https://wa.me/" + tel, start: { dateTime: a.inicio, timeZone: "America/Sao_Paulo" }, end: { dateTime: a.fim, timeZone: "America/Sao_Paulo" }, attendees: convidados, reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 60 }, { method: "popup", minutes: 15 }] } };
    // reunião online: o Google cria o link do Meet junto com o evento
    if (a.meet) corpo.conferenceData = { createRequest: { requestId: crypto.randomUUID(), conferenceSolutionKey: { type: "hangoutsMeet" } } };
    const r = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events?sendUpdates=all&conferenceDataVersion=1", { method: "POST", headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    const j = await r.json().catch(() => null);
    const meet = j?.hangoutLink ?? j?.conferenceData?.entryPoints?.find((e: any) => e.entryPointType === "video")?.uri ?? null;
    res.push({ status: r.status, id: j?.id ?? null, link: j?.htmlLink ?? null, meet, erro: j?.error?.message ?? null });
    if (r.ok && a.lembretes) {
      const ini = new Date(a.inicio), n1 = String(a.nome || "").split(" ")[0];
      const oi = n1 ? "Oi, " + n1 + "! " : "Oi! ";
      const local = meet ? "\n\nLink da videochamada (Google Meet): " + meet : "";
      // link do Meet já para o cliente, logo depois de escolher o horário
      if (meet && TOKEN && phoneId) await waEnviar(phoneId, { messaging_product: "whatsapp", to: tel, type: "text", text: { body: "Aqui está o link da sua conversa com o Aramis, " + a.dia + ", às " + a.hora + ":\n" + meet + "\n\nVocê também recebe o convite no e-mail, se informou, e um lembrete um dia antes.", preview_url: false } });
      // lembretes no CRM, com a mensagem pronta: 1 dia antes e 1 hora antes
      const d1 = new Date(ini.getTime() - 24 * 3600000), h1 = new Date(ini.getTime() - 3600000);
      const atividades = [
        { tipo: "WhatsApp", data: ymd(d1), hora: hm(d1), passo: "LEMBRETE", detalhes: "Lembrete da reunião · 1 dia antes · " + a.contexto, texto: oi + "Passando para lembrar: amanhã, " + a.dia + ", às " + a.hora + ", " + String(a.contexto).toLowerCase() + "." + local + "\n\nSe precisar remarcar, é só responder aqui." },
        { tipo: "WhatsApp", data: ymd(h1), hora: hm(h1), passo: "LEMBRETE", detalhes: "Lembrete da reunião · 1 hora antes · " + a.contexto, texto: oi + "Daqui a 1 hora, às " + a.hora + ": " + String(a.contexto).toLowerCase() + "." + local + "\n\nAté já!" },
      ];
      await paraCRM(c, { tipo: "crm-atvs", id: "robo-lembretes-" + (j?.id ?? Date.now()), telefone: "+" + tel, atividades });
    }
  }
  await sb.from("hub_eventos").insert({ lead_id: leadId, telefone: tel, direcao: "sistema", tipo: "agenda_google", conteudo: { resultado: res } });
  return res;
}
// roda a cada 15 min (seg a sex, 9h às 19h): manda os follow-ups vencidos
async function rodarCadencia(c: Record<string, any>) {
  const { data: vencidos, error } = await sb.rpc("hub_toques_vencidos");
  if (error) return { erro: error.message };
  const rel = [];
  for (const t of vencidos ?? []) {
    const cab = (t.codigo || "") + " · " + (t.nome || "Cliente sem nome") + " · +" + t.telefone + "\nFase " + t.fase + " · tentativa " + t.tentativa;
    let status = "fila", feito = false;
    if (t.canal === "whatsapp" && TOKEN && c.wa_phone_number_id && (t.janela_aberta || c.followup_template)) {
      const corpo = t.janela_aberta
        ? { messaging_product: "whatsapp", to: t.telefone, type: "text", text: { body: t.texto, preview_url: false } }
        : { messaging_product: "whatsapp", to: t.telefone, type: "template", template: { name: c.followup_template, language: { code: "pt_BR" }, components: [{ type: "body", parameters: [{ type: "text", text: String(t.nome || "").split(" ")[0] || "tudo bem" }] }] } };
      const r = await waEnviar(c.wa_phone_number_id, corpo);
      if (r.status < 300) { status = "enviado"; feito = true; }
      await sb.from("hub_eventos").insert({ lead_id: t.lead_id, telefone: t.telefone, direcao: "saida", tipo: "followup", conteudo: { toque: t.toque_id, resposta: r } });
    }
    if (!feito) {
      const texto = t.canal === "ligacao"
        ? "📞 LIGAR AGORA (follow-up)\n" + cab + "\n\n▶ PRÓXIMO PASSO: ligar para +" + t.telefone + "\nLigar: tel:+" + t.telefone + "\nSe não atender, WhatsApp: https://wa.me/" + t.telefone
        : "💬 FOLLOW-UP PARA ENVIAR (1 clique)\n" + cab + "\n\n▶ PRÓXIMO PASSO: tocar no link e enviar pelo WhatsApp\nhttps://wa.me/" + t.telefone + "?text=" + encodeURIComponent(t.texto || "") + (t.email ? "\n\nE-mail do cliente: " + t.email : "");
      const { data: ld } = await sb.from("hub_leads").select("frente,objetivo,ficha").eq("id", t.lead_id).maybeSingle();
      await avisar(c, texto, t.telefone, t.lead_id, areaDoLead(ld));
    }
    const { data: prox } = await sb.rpc("hub_concluir_toque", { p_toque: t.toque_id, p_status: status });
    if (feito) await paraCRM(c, { tipo: "crm-atv", id: "robo-feito-" + t.toque_id, telefone: "+" + t.telefone, roboId: t.toque_id, status: "feita", resultado: "Enviado pelo robô" });
    if (t.canal === "ligacao") {
      const { data: novos } = await sb.from("hub_toques").select("*").eq("lead_id", t.lead_id).eq("status", "pendente");
      if ((novos ?? []).length) await paraCRM(c, { tipo: "crm-atvs", id: "robo-atvs-" + t.toque_id, telefone: "+" + t.telefone, atividades: novos!.map(atvDeToque) });
    }
    rel.push({ toque: t.toque_id, canal: t.canal, status, proxima: prox });
  }
  const documentos = await encaminharDocumentos(c);
  return { processados: rel.length, toques: rel, documentos };
}
// todo dia às 7h: a agenda de imóveis (área urban) do CRM no e-mail serpaimoveis2030
async function agendaDoDia(c: Record<string, any>) {
  const { data } = await sb.from("crm_estado").select("dados").eq("user_id", c.crm_user_id).maybeSingle();
  const D: any = data?.dados ?? {};
  const hoje = ymd(new Date());
  const cli = new Map((D.clientes ?? []).map((x: any) => [x.id, x]));
  const AREA: Record<string, string> = { safra: "Safra", strivo: "Strivo", urban: "Urban", castro: "Castro", verticia: "VerticIA", pgr: "PGR", cursos: "Cursos" };
  const L = (D.atividades ?? []).filter((a: any) => a.data === hoje && a.status === "pendente" && a.tipo !== "Anotação" && ((cli.get(a.clienteId) as any)?.area ?? "safra") === "urban").sort((a: any, b: any) => String(a.hora).localeCompare(String(b.hora)));
  const esc = (t: unknown) => String(t ?? "").replace(/[&<>]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" } as Record<string, string>)[m]);
  const linhas = L.map((a: any, i: number) => {
    const k: any = cli.get(a.clienteId) ?? {};
    const tel = String(k.telefone ?? "").replace(/\D/g, "");
    return `<tr style="background:${i % 2 ? "#f4f1e6" : "#fff"}"><td>${esc(a.hora)}</td><td>${esc(a.tipo)}</td><td><b>${esc(k.nome)}</b> <small>(${AREA[k.area] ?? esc(k.area)})</small>${k.interesse ? "<br><small>" + esc(k.interesse) + "</small>" : ""}</td><td>${esc(a.detalhes).replace(/\n/g, "<br>")}</td><td>${tel.length >= 12 ? `<a href="https://wa.me/${tel}">+${tel}</a>` : esc(k.telefone || "sem telefone")}</td></tr>`;
  }).join("");
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0b1f3a"><h2 style="margin:0 0 4px">Agenda de hoje · ${hoje.split("-").reverse().join("/")}</h2><p style="color:#555">${L.length} atividades de imóveis pendentes no CRM</p>` + (L.length ? `<table cellpadding="6" style="border-collapse:collapse;width:100%"><tr style="background:#0b1f3a;color:#c9a227"><th align="left">Hora</th><th align="left">Tipo</th><th align="left">Cliente</th><th align="left">O que fazer</th><th align="left">Contato</th></tr>${linhas}</table>` : "<p>Nenhuma atividade marcada para hoje.</p>") + "</div>";
  if (!RESEND || !c.alerta_email) return { atividades: L.length, email: "aguardando e-mail e chave" };
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: "Hub Aramis <onboarding@resend.dev>", to: [c.alerta_email], subject: `Agenda de hoje · ${hoje.split("-").reverse().join("/")} · ${L.length} atividades`, html }) });
  return { atividades: L.length, email: r.status };
}
