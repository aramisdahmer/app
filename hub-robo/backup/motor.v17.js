// Motor do roteiro do Hub Aramis (Code node do n8n, modo "Run Once for All Items")
// Entrada: nó "Ler mensagem" (mensagem normalizada) e nó "Buscar lead" (0 ou 1 linha de hub_leads)
// Saída: 1 item com o lead atualizado, as mensagens a enviar e as ações do turno.

const CONFIG = {
  site: '',       // endereço público do site; vazio = o link não aparece (o site entra depois das 10 primeiras vendas)
  cidadesAtendidas: ['Porto Alegre', 'Canoas', 'Cachoeirinha', 'Gravataí'],
  diasBeneficio: 90,
  // simulação de financiamento (estimativa): referência Caixa SFH, TR + 11,49% a.a., 420 meses, cota de 80%, parcela de até 30% da renda
  // simulação de financiamento, no modelo do simulador habitacional da Caixa (SBPE/SFH, SAC/TR)
  // juros: efetivos 11,49% a.a. = nominais 10,92% a.a. (taxa do mês = nominal ÷ 12). Encargos mensais: taxa de administração + seguros MIP e DFI.
  // MIP (morte e invalidez, % do saldo ao mês, por idade) e DFI (danos físicos, % do valor do imóvel ao mês): estimativas a calibrar com o simulador da Caixa.
  sim: { nominalAA: 10.92, efetivoAA: 11.49, prazoMax: 420, idadeMax: 80.5, cota: 0.8, comprometimento: 0.30, taxaAdm: 25,
    mip: [[30, 0.00010], [40, 0.00014], [50, 0.00026], [60, 0.00060], [99, 0.00130]], dfi: 0.000069,
    // Minha Casa Minha Vida 2026 (urbano): teto de renda e taxa de referência por faixa (o maior valor da faixa; varia por região)
    mcmv: [[3200, 'Faixa 1', 5.25, 275000], [5000, 'Faixa 2', 7.00, 275000], [9600, 'Faixa 3', 8.16, null], [13000, 'Faixa 4', 10.00, 600000]] },
  linkLivro: '',        // link do 1º capítulo (página); vazio = usa o PDF abaixo
  pdfCapitulo: 'https://qrphvtgnjmzyvwezbypx.supabase.co/storage/v1/object/public/publico/engenharia-patrimonial-capitulo-1.pdf',      // link público do PDF do 1º capítulo (enviado como documento no WhatsApp)
  telefonesTeste: ['555181112981', '5551981112981', '5551993629843', '555193629843'], // quem pode usar o comando TESTE
  duracaoReuniao: 60,            // minutos bloqueados por opção de horário
  antecedenciaMin: 120,          // a 1ª opção começa pelo menos 2 h depois de agora
  eventosQueNaoBloqueiam: ['prospec'], // ex.: a quarta de prospecção aceita visitas e reuniões
  janelaContato: ['08:00', '20:30'],   // horário em que o Aramis retorna ao cliente
  // disponibilidade semanal para visitas e reuniões (0 = domingo). Ajustar quando o Aramis enviar a dele.
  disponibilidade: { 0: [['08:00', '12:00']], 1: [['08:00', '21:00']], 2: [['08:00', '21:00']], 3: [['08:00', '21:00']], 4: [['08:00', '21:00']], 5: [['08:00', '21:00']], 6: [['08:00', '18:00']] },
  linkCompraLivro: 'https://pay.kiwify.com.br/Zpvg9QM',  // livro completo (Kiwify)
  linkJornada: '',      // link de cadastro da Jornada do Saber; vazio = o Aramis envia
  // valor pedido de cada imóvel anunciado, pelo id do anúncio (source_id). Sem ele, o robô lê o "R$" do título ou do texto do anúncio.
  precosAnuncio: {},
  horasRetorno: 24,   // cliente em conversa com o Aramis que volta depois disso recebe a recapitulação
  // bairros oferecidos em cada cidade (revisar)
  bairros: {
    'Porto Alegre': ['Centro Histórico', 'Moinhos de Vento', 'Bela Vista', 'Petrópolis', 'Mont\'Serrat', 'Auxiliadora', 'Rio Branco', 'Bom Fim', 'Independência', 'Floresta', 'São João', 'Higienópolis', 'Passo d\'Areia', 'Jardim Lindóia', 'Jardim Europa', 'Chácara das Pedras', 'Três Figueiras', 'Boa Vista', 'Jardim Botânico', 'Partenon', 'Santana', 'Menino Deus', 'Azenha', 'Cidade Baixa', 'Praia de Belas', 'Santa Cecília', 'Glória', 'Teresópolis', 'Cavalhada', 'Tristeza', 'Vila Assunção', 'Ipanema', 'Camaquã', 'Cristal', 'Nonoai', 'Hípica', 'Belém Novo', 'Sarandi', 'Rubem Berta', 'Jardim Itu', 'Cristo Redentor', 'Vila Ipiranga', 'Navegantes', 'Humaitá', 'Protásio Alves', 'Agronomia', 'Restinga', 'Lomba do Pinheiro'],
    'Canoas': ['Centro', 'Marechal Rondon', 'Nossa Senhora das Graças', 'Igara', 'Niterói', 'São José', 'Estância Velha', 'Mathias Velho', 'Harmonia', 'Fátima', 'Guajuviras', 'Mato Grande', 'Olaria', 'Rio Branco', 'São Luís', 'Brigadeira', 'Industrial'],
    'Cachoeirinha': ['Centro', 'Vila Imbuí', 'Parque da Matriz', 'Granja Esperança', 'Vista Alegre', 'Parque Brasília', 'Vila Eunice', 'Jardim do Bosque', 'Parque Espírito Santo', 'Jardim Betânia', 'Veranópolis', 'Cohab', 'Morada do Bosque', 'Monte Carlo', 'Central Park', 'Vale do Sol', 'Fátima', 'Princesa Isabel', 'Distrito Industrial'],
    'Gravataí': ['Centro', 'Parque dos Anjos', 'Morada do Vale', 'São Geraldo', 'Salgado Filho', 'Dom Feliciano', 'Moradas do Sobrado', 'Passo das Pedras', 'Bom Princípio', 'Santa Fé', 'Jansen', 'Neópolis', 'Parque Florido', 'Barnabé', 'Alphaville', 'Ipiranga', 'Vera Cruz', 'Cohab C', 'Itacolomi', 'Renascença'],
    'Florianópolis': ['Centro', 'Agronômica', 'Trindade', 'Itacorubi', 'Córrego Grande', 'Santa Mônica', 'João Paulo', 'Coqueiros', 'Estreito', 'Capoeiras', 'Jurerê', 'Canasvieiras', 'Ingleses', 'Santo Antônio de Lisboa', 'Lagoa da Conceição', 'Campeche', 'Rio Tavares', 'Ribeirão da Ilha'],
    'Balneário Camboriú': ['Centro', 'Barra Sul', 'Pioneiros', 'Nações', 'Praia dos Amores', 'Praia Brava', 'Ariribá', 'Vila Real', 'Municípios', 'Estados', 'Barra', 'Nova Esperança'],
    'Itapema': ['Meia Praia', 'Centro', 'Morretes', 'Canto da Praia', 'Ilhota', 'Tabuleiro', 'Casa Branca'],
    'Itajaí': ['Centro', 'Fazenda', 'Praia Brava', 'Vila Operária', 'São João', 'Dom Bosco', 'Ressacada', 'Cabeçudas'],
    'São José (SC)': ['Kobrasol', 'Campinas', 'Barreiros', 'Centro', 'Forquilhinhas', 'Pedra Branca'],
    'Joinville': ['Centro', 'América', 'Atiradores', 'Glória', 'Anita Garibaldi', 'Bucarein', 'Saguaçu', 'Costa e Silva', 'Santo Antônio', 'Boa Vista'],
    'Blumenau': ['Centro', 'Victor Konder', 'Vila Nova', 'Ponta Aguda', 'Velha', 'Garcia', 'Itoupava Seca', 'Jardim Blumenau'],
  },
};
const CIDADES = [['Porto Alegre', 'Porto Alegre'], ['Canoas', 'Canoas'], ['Cachoeirinha', 'Cachoeirinha'], ['Gravataí', 'Gravataí'], ['Santa Catarina', 'Santa Catarina', 'Florianópolis, Balneário Camboriú e outras'], ['Outra cidade do RS', 'Outra cidade do RS'], ['Outro estado', 'Outro estado']];
const CIDADES_SC = [['Florianópolis', 'Florianópolis'], ['Balneário Camboriú', 'Balneário Camboriú'], ['Itapema', 'Itapema'], ['Itajaí', 'Itajaí'], ['São José (SC)', 'São José'], ['Joinville', 'Joinville'], ['Blumenau', 'Blumenau'], ['Outra cidade de SC', 'Outra cidade de SC']];
const linkOk = u => !!u && /^https?:\/\//.test(u) && !/SEU-SITE/.test(u);
const MARCAS = ['Fiat', 'Volkswagen', 'Chevrolet', 'Toyota', 'Ford', 'Hyundai', 'Honda', 'Jeep', 'Renault', 'Nissan', 'Peugeot', 'Citroën', 'BYD', 'GWM', 'Caoa Chery', 'Mitsubishi', 'Kia', 'BMW', 'Mercedes-Benz', 'Audi', 'Volvo', 'Land Rover', 'Porsche', 'Tesla', 'Ferrari', 'Lamborghini', 'Bugatti', 'Outra marca'];
const EXTRAS = ['Sacada com churrasqueira', 'Pátio ou quintal', 'Suíte', 'Piscina e lazer', 'Portaria 24 h', 'Elevador', 'Aceita pet', 'Perto de escola', 'Perto do trabalho', 'Mobiliado', 'Área gourmet', 'Home office', 'Energia solar', 'Vista livre'];
const FAIXA_VALOR = [['ate250', 'Até R$ 250 mil'], ['250a400', 'R$ 250 a 400 mil'], ['400a600', 'R$ 400 a 600 mil'], ['600a1mi', 'R$ 600 mil a 1 mi'], ['1mi+', 'Acima de R$ 1 mi']];
const FAIXA_LIGACAO = [['07-09', 'Manhã, 7h às 9h'], ['09-12', 'Manhã, 9h ao meio-dia'], ['12-15', 'Tarde, 12h às 15h'], ['15-18', 'Tarde, 15h às 18h'], ['18-20', 'Noite, 18h às 20h'], ['20-22', 'Noite, 20h às 22h']];

// Todas as frentes: [nome, explicação breve, título na lista (até 24 caracteres)]
const FRENTES_INFO = {
  imoveis: ['Imóveis', 'comprar, vender, alugar e trocar, com a conta feita antes.', 'Imóveis'],
  f_alavancagem: ['Alavancagem patrimonial com imóveis', 'comprar abaixo do valor de mercado com financiamento, morar e revender para subir de patamar, com a conta feita antes.', 'Alavancagem com imóvel'],
  f_empresas: ['Compra e venda de empresas', 'avaliação, busca de comprador e negociação com sigilo.', 'Empresa: comprar/vender'],
  f_credito_analise: ['Crédito', 'análise de crédito, financiamento, home equity e antecipação do FGTS.', 'Crédito'],
  f_patrimonio: ['Investimentos, holding e herança', 'assessoria de investimentos, holding e sucessão familiar.', 'Investimento e herança'],
  f_fundos: ['Fundos exclusivos', 'fundo próprio para patrimônio acima de R$ 5 milhões.', 'Fundos exclusivos'],
  f_exterior: ['Investimentos no exterior', 'conta em dólar, ações e ETFs americanos, com corretora parceira.', 'Investir no exterior'],
  f_educacao: ['Turma de investimentos', '8 semanas para aprender a investir sozinho, com a metodologia do Aramis.', 'Aprender a investir'],
  f_consorcio: ['Consórcio', 'carta nova para imóvel ou carro, compra e venda de carta contemplada.', 'Consórcio'],
  f_vida: ['Seguro de vida', 'cobertura em vida (câncer e outras doenças graves, acidentes, afastamento) e para a família, fora do inventário.', 'Seguro de vida'],
  f_protecao: ['Seguro auto, residencial e previdência', 'seguro do carro e da casa, e previdência privada.', 'Seguro auto, casa, prev.'],
  f_carros: ['Compra e venda de carros', 'comprar, vender ou trocar o seu carro, com avaliação e financiamento.', 'Carros: comprar/vender'],
  f_construtora: ['Construtoras', 'crédito, estruturação e venda de empreendimentos.', 'Sou construtora'],
  f_ia: ['Inteligência artificial para empresas', 'atendimento automático, marketing e processos com IA.', 'IA para empresas'],
  f_saude: ['Plano de saúde para empresas', 'comparação de operadoras, rede, preço e portabilidade.', 'Plano de saúde empresa'],
  f_moveis: ['Móveis planejados', 'projeto com parceira: comece a pagar em 120 dias e ganhe um benefício exclusivo acima de R$ 35.000.', 'Móveis planejados'],
  f_conserto: ['Conserto de eletrodomésticos', 'máquina de lavar, televisor, micro-ondas e outros aparelhos.', 'Conserto de aparelhos'],
  f_eventos: ['Eventos', 'segurança e comida para 15 anos, casamentos e empresas: pizza, sushi, hambúrguer ou churrasco.', 'Eventos e festas'],
  f_jiujitsu: ['Aula particular de jiu-jitsu', 'aulas individuais para adultos e crianças, no seu ritmo: defesa pessoal, condicionamento e técnica.', 'Aula de jiu-jitsu'],
  f_filhos: ['Jornada do Saber', 'um jeito único de ensinar os seus filhos: violão, teclado, idiomas, matemática, leitura e muito mais.', 'Jornada do Saber'],
  f_castro: ['Transmissão de jogos', 'transmissão e narração ao vivo de jogos e campeonatos.', 'Transmissão de jogos'],
};
const FRENTES = Object.fromEntries(Object.entries(FRENTES_INFO).map(([k, v]) => [k, v[0]]));
const SLOTS = { manha: ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30'], tarde: ['13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'], noite: ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'] };
const linhaFrente = k => '*' + FRENTES_INFO[k][0] + '*: ' + FRENTES_INFO[k][1];
const minuscula = k => ['f_filhos'].includes(k) ? FRENTES[k] : FRENTES[k].charAt(0).toLowerCase() + FRENTES[k].slice(1);
const frentesParaIncluir = () => Object.keys(FRENTES_INFO).filter(k => k !== lead.frente && !(lead.ficha.frentes_extra || []).includes(k) && !(k === 'imoveis' && ['comprar', 'vender_comprar', 'vender', 'alugar_prop', 'alugar_morar'].includes(lead.objetivo)));
const temImovelAnuncio = () => lead.origem === 'anuncio' && lead.ficha._frente_anuncio === 'imoveis' && lead.anuncio && lead.ficha.anuncio_imovel !== 'outro';
// valor anunciado do imóvel do anúncio (em reais) e formatação em R$
function precoAnuncio() {
  const a = lead.anuncio; if (!a) return null;
  if (a.source_id && CONFIG.precosAnuncio[a.source_id]) return CONFIG.precosAnuncio[a.source_id];
  const m = [a.headline, a.body].filter(Boolean).join(' ').match(/R\$\s*([\d.,]+)\s*(mil|mi\b|milh[õo]es|milh[ãa]o)?/i);
  if (!m) return null;
  let n = m[1].replace(/\./g, '').replace(',', '.'); n = parseFloat(n); if (!n) return null;
  const u = (m[2] || '').toLowerCase();
  if (u === 'mil') n *= 1e3; else if (u) n *= 1e6;
  return n >= 10000 ? Math.round(n) : null;
}
const reais = v => 'R$ ' + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const valorOferta = pct => { const p = precoAnuncio(); return p ? Math.round(p * (1 - pct / 100) / 1000) * 1000 : null; };
// a lista do WhatsApp aceita 10 linhas: quando passa, saem primeiro fundos exclusivos, depois Castro In Foco e Jornada do Saber (salvo as que o cliente já conversou)
// listas com mais de 10 opções são paginadas em perguntar() (9 por página + "Ver mais")
const ate10 = (keys) => keys.slice();
const opcaoFrente = k => [k, FRENTES_INFO[k][2], FRENTES_INFO[k][1]];
// Qual frente o anúncio anuncia. Jeito mais seguro: pôr no link do anúncio ?frente=empresas (ou imoveis, investir, seguro, construtora, ia, saude, filhos, jogos, credito).
// Sem o código, o robô lê o título e o texto do anúncio. A ordem importa: do mais específico para o mais geral.
const CODIGO_FRENTE = { jiujitsu: 'f_jiujitsu', alavancagem: 'f_alavancagem', vida: 'f_vida', carros: 'f_carros', conserto: 'f_conserto', eventos: 'f_eventos', imoveis: 'imoveis', empresas: 'f_empresas', credito: 'f_credito_analise', investir: 'f_patrimonio', fundos: 'f_fundos', seguro: 'f_protecao', construtora: 'f_construtora', ia: 'f_ia', saude: 'f_saude', filhos: 'f_filhos', jogos: 'f_castro', consorcio: 'f_consorcio', exterior: 'f_exterior', turma: 'f_educacao', moveis: 'f_moveis' };
const PALAVRAS_FRENTE = [
  ['f_alavancagem', ['alavancagem', 'escada patrimonial']],
  ['f_jiujitsu', ['jiu-jitsu', 'jiu jitsu', 'jiujitsu', 'artes marciais']],
  ['f_eventos', ['evento', 'buffet', 'casamento', '15 anos', 'quinze anos', 'festa', 'seguranca para']],
  ['f_conserto', ['conserto', 'assistencia tecnica', 'maquina de lavar', 'lava e seca', 'micro-ondas', 'microondas', 'televisor', 'eletrodomestic']],
  ['f_carros', ['compra e venda de carro', 'seminovo', 'troca de carro', 'vender seu carro', 'vender o seu carro', 'comprar carro', 'carros']],
  ['f_vida', ['seguro de vida']],
  ['f_moveis', ['planejad', 'italinea', 'la casa', 'marcenaria', 'moveis sob medida']],
  ['f_educacao', ['turma', 'aprender a investir', 'curso', 'educacao financeira', 'metodologia']],
  ['f_ia', ['inteligencia artificial', 'verticia', 'automacao', 'chatbot']],
  ['f_saude', ['plano de saude']],
  ['f_castro', ['transmiss', 'narra', 'campeonato', 'castro in foco']],
  ['f_filhos', ['jornada do saber', 'aprendizagem', 'crianca', 'infantil']],
  ['f_construtora', ['construtora', 'incorporadora', 'loteamento']],
  ['f_fundos', ['fundo exclusivo', 'fundos exclusivos']],
  ['f_consorcio', ['consorcio', 'carta contemplada', 'carta de credito']],
  ['f_exterior', ['exterior', 'avenue', 'dolar', 'eua', 'estados unidos']],
  ['f_empresas', ['empresa', 'valuation', 'negocio a venda', 'm&a']],
  ['f_protecao', ['seguro', 'protecao', 'previdencia', 'sucessao', 'carro', 'veiculo', 'residencial']],
  ['f_patrimonio', ['invest', 'renda fixa', 'heranca', 'holding', 'dividend']],
  ['imoveis', ['imovel', 'imoveis', 'apartamento', 'casa', 'dorm', 'terreno', 'planta', 'condominio', 'aluguel', 'm2', 'm²']],
  ['f_credito_analise', ['credito', 'home equity', 'fgts', 'saque aniversario', 'saque-aniversario']],
];
function frenteDoAnuncio(ref) {
  if (!ref) return null;
  const txt = [ref.headline, ref.body, ref.source_url].filter(Boolean).join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const cod = txt.match(/frente=([a-z]+)/);
  if (cod && CODIGO_FRENTE[cod[1]]) return CODIGO_FRENTE[cod[1]];
  for (const [f, palavras] of PALAVRAS_FRENTE) if (palavras.some(p => txt.includes(p))) return f;
  return 'imoveis';
}

const msg = (typeof $ !== 'undefined') ? $('Ler mensagem').first().json : globalThis.__MSG;
const linhas = (typeof $ !== 'undefined') ? $('Buscar lead').all().map(i => i.json).filter(r => r && r.telefone) : globalThis.__LEAD;
const existente = linhas.length ? linhas[0] : null;

const agora = new Date();

// ---------- agenda do Aramis (nó "Ler agenda" no n8n; no simulador, globalThis.__AGENDA) ----------
const eventosAgenda = (() => {
  if (typeof $ !== 'undefined') { try { return $('Ler agenda').all().map(i => i.json); } catch (e) { return []; } }
  return globalThis.__AGENDA || [];
})();
const OCUPADO = eventosAgenda
  .filter(e => e && e.start && e.status !== 'cancelled' && e.transparency !== 'transparent')
  .filter(e => !CONFIG.eventosQueNaoBloqueiam.some(p => (e.summary || '').toLowerCase().includes(p)))
  .map(e => [new Date(e.start.dateTime || (e.start.date + 'T00:00:00-03:00')).getTime(), new Date(e.end.dateTime || (e.end.date + 'T23:59:59-03:00')).getTime()]);
const quando = (dia, hora) => new Date(dia + 'T' + hora + ':00-03:00').getTime();
const escolhidos = () => Object.values(lead.ficha.ag || {}).flat().map(o => quando(o.dia, o.hora));
function livre(dia, hora) {
  const ini = quando(dia, hora), fim = ini + CONFIG.duracaoReuniao * 60000;
  if (ini < agora.getTime() + CONFIG.antecedenciaMin * 60000) return false;
  const dow = new Date(dia + 'T12:00:00-03:00').getUTCDay();
  const fimHHMM = new Date(fim - 3 * 3600000).toISOString().slice(11, 16);
  if (!(CONFIG.disponibilidade[dow] || []).some(([a, b]) => hora >= a && fimHHMM <= b)) return false;
  if (OCUPADO.some(([a, b]) => ini < b && fim > a)) return false;
  return !escolhidos().some(t => ini < t + CONFIG.duracaoReuniao * 60000 && fim > t);
}
// dois horários livres por turno: o primeiro e outro pelo menos 1 h 30 depois (ou o seguinte)
function doisHorarios(dia, turno) {
  const l = SLOTS[turno].filter(h => livre(dia, h));
  if (l.length <= 2) return l;
  const t0 = quando(dia, l[0]);
  return [l[0], l.find(h => quando(dia, h) - t0 >= 90 * 60000) || l[1]];
}
const CTX = {
  visita: () => lead.ficha.atendimento === 'video' ? 'Videochamada sobre o imóvel' : 'Visita ao imóvel',
  fotos: () => 'Fotos e avaliação do seu imóvel',
  clareza: () => 'Reunião de clareza online',
  reuniao: () => ({ ligacao: 'Ligação do Aramis', whatsapp: 'Conversa com o Aramis pelo WhatsApp', video: 'Videochamada com o Aramis', reuniao: 'Reunião com o Aramis' }[lead.ficha.k_canal] || 'Reunião com o Aramis'),
};
const NOMES_DIA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
function diaISO(offset) { const d = new Date(agora.getTime() - 3 * 3600000); d.setUTCDate(d.getUTCDate() + offset); return d.toISOString().slice(0, 10); }
function rotuloDia(iso) {
  const d = new Date(iso + 'T12:00:00-03:00');
  const r = NOMES_DIA[d.getUTCDay()] + ' ' + iso.slice(8, 10) + '/' + iso.slice(5, 7);
  return iso === diaISO(0) ? 'hoje, ' + r : iso === diaISO(1) ? 'amanhã, ' + r : r;
}
const TURNOS = [['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite']];
// sugestões prontas de dia e horário: o primeiro horário livre de cada turno, a partir do dia em que o cliente está olhando
function sugestoes() {
  const out = []; const ini = lead.ficha._ag_off || 0; let ultimo = ini;
  for (let i = ini; i <= ini + 14 && out.length < 9; i++) {
    const dia = diaISO(i);
    for (const [t, nomeT] of TURNOS) {
      const h = doisHorarios(dia, t)[0];
      if (h && out.length < 9) { out.push(['s_' + dia + '_' + h, NOMES_DIA[new Date(dia + 'T12:00:00-03:00').getUTCDay()] + ' ' + dia.slice(8, 10) + '/' + dia.slice(5, 7) + ' · ' + h, (i === 0 ? 'hoje · ' : i === 1 ? 'amanhã · ' : '') + nomeT.toLowerCase()]); ultimo = i; }
    }
  }
  if (out.length) out.push(['mais', 'Ver outros dias', 'mostrar horários a partir de ' + rotuloDia(diaISO(ultimo + 1))]);
  lead.ficha._ag_prox = ultimo + 1;
  return out;
}
// dias com pelo menos um horário livre, a partir do dia em que o cliente está olhando
function diasLivres() {
  const out = []; const ini = lead.ficha._ag_off || 0; let ultimo = ini;
  for (let i = ini; i <= ini + 21 && out.length < 9; i++) {
    const dia = diaISO(i);
    const turnos = TURNOS.filter(([t]) => SLOTS[t].some(h => livre(dia, h)));
    if (turnos.length) { out.push(['d_' + dia, rotuloDia(dia), 'livre: ' + turnos.map(t => t[1].toLowerCase()).join(', ')]); ultimo = i; }
  }
  if (out.length) out.push(['mais', 'Ver outros dias', 'a partir de ' + rotuloDia(diaISO(ultimo + 1))]);
  lead.ficha._ag_prox = ultimo + 1;
  return out;
}
// horários livres do dia escolhido (até 9, espalhados pelo dia) e a opção de trocar o dia
function horariosDoDia() {
  const dia = lead.ficha._ag_dia; if (!dia) return [];
  const todos = [];
  for (const [t, nomeT] of TURNOS) SLOTS[t].filter(h => livre(dia, h)).forEach(h => todos.push([h, nomeT]));
  const cheias = todos.filter(([h]) => h.endsWith(':00'));
  let esc = cheias.length >= 4 ? cheias : todos;
  if (esc.length > 9) { const base = esc; const idx = [...new Set(Array.from({ length: 9 }, (_, i) => Math.round(i * (base.length - 1) / 8)))]; esc = idx.map(i => base[i]); }
  if (false) { const idx = [...new Set(Array.from({ length: 9 }, (_, i) => Math.round(i * (todos.length - 1) / 8)))]; esc = idx.map(i => todos[i]); }
  return esc.map(([h, nomeT]) => ['h_' + h, h, nomeT.toLowerCase()]).concat([['outro_dia', 'Escolher outro dia']]);
}
// previsão de contato: o primeiro intervalo livre de 30 min na agenda, a partir de 20 min
function previsaoContato() {
  const fx = lead.ficha.lig_faixa ? lead.ficha.lig_faixa.split('-').map(h => h.padStart(2, '0') + ':00') : null;
  for (let i = 0; i <= 8; i++) {
    const dia = diaISO(i);
    let t = quando(dia, fx ? fx[0] : CONFIG.janelaContato[0]);
    const fimDia = quando(dia, fx ? fx[1] : CONFIG.janelaContato[1]) - (fx ? 30 * 60000 : 0);
    for (; t <= fimDia; t += 30 * 60000) {
      if (t < agora.getTime() + 20 * 60000) continue;
      const f = t + 30 * 60000;
      if (OCUPADO.some(([a, b]) => t < b && f > a)) continue;
      if (escolhidos().some(x => t < x + CONFIG.duracaoReuniao * 60000 && f > x)) continue;
      const hh = new Date(t - 3 * 3600000).toISOString().slice(11, 16);
      return { iso: new Date(t).toISOString(), texto: rotuloDia(dia) + ', por volta das ' + hh };
    }
  }
  return null;
}
// cliente que veio pelo site: os botões do site abrem o WhatsApp com "Olá! Vim pelo site e quero falar sobre <frente>."
const veioSite = !msg.referral && /vim pelo site/i.test(msg.texto || '');
const lead = existente ? JSON.parse(JSON.stringify(existente)) : {
  telefone: msg.telefone, nome: msg.nomePerfil || null, email: null,
  origem: msg.referral ? 'anuncio' : veioSite ? 'site' : 'direto', anuncio: msg.referral || null,
  frente: veioSite ? frenteDoAnuncio({ headline: msg.texto.replace(/vim pelo site/i, '') }) : frenteDoAnuncio(msg.referral), objetivo: null, etapa: 'inicio', fila: [], ficha: { _frente_anuncio: frenteDoAnuncio(msg.referral) },
  nota: null, classe: null, prioridade: 'P0', status: 'em_fluxo', aba: 'Fila de hoje',
  fase_followup: 1, tentativa: 0,
};
lead.ficha = lead.ficha || {};
lead.fila = lead.fila || [];
const ultimaAntes = existente && existente.ultima_msg_cliente ? new Date(existente.ultima_msg_cliente).getTime() : null;
lead.ultima_msg_cliente = agora.toISOString();

const enviar = [];
const eventos = [{ direcao: 'entrada', tipo: msg.tipo, conteudo: { texto: msg.texto, id: msg.respostaId, referral: msg.referral || null } }];
let alerta = null;
let agenda = [];
let acao = null; // 'iniciar_cadencia' | 'pausar_cadencia' | 'encerrar' | 'pausar_6m'

// ---------- construtores de mensagem (limites do WhatsApp: 3 botões de até 20 caracteres; lista de até 10 linhas de até 24) ----------
const corta = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
function texto(body) { enviar.push({ type: 'text', text: { body, preview_url: false } }); }
function botoes(body, opcoes, topo) {
  enviar.push({
    type: 'interactive',
    interactive: {
      type: 'button',
      header: topo ? { type: 'text', text: corta(topo, 60) } : undefined,
      body: { text: body },
      action: { buttons: opcoes.slice(0, 3).map(o => ({ type: 'reply', reply: { id: o[0], title: corta(o[1], 20) } })) },
    },
  });
}
function lista(body, rotulo, opcoes, topo) {
  enviar.push({
    type: 'interactive',
    interactive: {
      type: 'list',
      header: topo ? { type: 'text', text: corta(topo, 60) } : undefined,
      body: { text: body },
      action: { button: corta(rotulo, 20), sections: [{ title: 'Opções', rows: opcoes.slice(0, 10).map(o => ({ id: o[0], title: corta(o[1], 24), description: o[2] ? corta(o[2], 72) : undefined })) }] },
    },
  });
}

function pedirLocalizacao(body) {
  enviar.push({ type: 'interactive', interactive: { type: 'location_request_message', body: { text: body }, action: { name: 'send_location' } } });
}

// ---------- catálogo de perguntas ----------
// tipo: 'b' botões, 'l' lista, 't' texto livre. etapa: 1..5 (barra de progresso)
const ETAPAS = ['Seu objetivo', 'O imóvel', 'Sua família', 'Pagamento e crédito', 'Agenda'];
const LEMBRETE = {
  2: () => lead.ficha.modo_imovel && !lead.ficha._parte || lead.ficha._parte === 'Parte 2 de 2' ? 'Com isso o Aramis já prepara a avaliação do seu imóvel.' : 'Com isso o Aramis já separa só os imóveis que fazem sentido para você.',
  3: 'Essas respostas mostram ao Aramis o que precisa caber no orçamento da sua família.',
  4: 'Essa é a parte que mais economiza o seu tempo: você chega na visita sabendo quanto pode pagar. Faltam 2 etapas para o seu benefício.',
  5: 'Última etapa. Depois dela, o benefício.',
};
const NICHOS_IA = {
  saude: ['Saúde e estética', 'clínicas, consultórios, odonto e beleza', 'a IA agenda 24 horas pelo WhatsApp e pelo Instagram, confirma consultas, encaixa a lista de espera e chama o paciente para o retorno', ['Agendamento 24 horas', 'Confirmação e encaixe', 'Retorno de pacientes']],
  juridico: ['Advocacia e contábil', 'escritórios de advocacia e contabilidade', 'a IA faz a triagem de casos, coleta documentos de clientes e responde andamento e dúvidas recorrentes com base no sistema do escritório', ['Triagem de casos', 'Coleta de documentos', 'Dúvidas e andamento']],
  imobiliario: ['Imóveis e construção', 'imobiliárias, corretores e construtoras', 'a IA responde o lead em segundos, qualifica perfil e renda, agenda visitas e cuida do pós-venda e da assistência técnica', ['Atender leads na hora', 'Agendar visitas', 'Pós-venda e chamados']],
  varejo: ['Comércio e e-commerce', 'lojas físicas e virtuais', 'a IA consulta estoque e fecha o pedido no WhatsApp e no Instagram, recupera carrinho abandonado e resolve trocas e rastreio', ['Vender 24 horas', 'Recuperar carrinho', 'Trocas e rastreio']],
  alimentacao: ['Alimentação', 'restaurantes, bares e delivery', 'a IA anota pedidos pelo WhatsApp e pelo telefone, faz reservas e roda campanhas para os dias de menos movimento', ['Pedidos com IA', 'Reservas e fila', 'Campanhas para a base']],
  industria: ['Indústria e logística', 'indústria, distribuição, transporte e agro', 'agentes de IA ligados ao ERP programam a produção, respondem representantes sobre preço e prazo e montam cotações e relatórios', ['Programar a produção', 'Pedidos e cotações', 'Relatórios automáticos']],
  educacao: ['Educação e academias', 'escolas, cursos, faculdades e academias', 'a IA atende interessados e conduz a matrícula, responde alunos e pais 24 horas e aciona a equipe quando um aluno está para desistir', ['Captação e matrícula', 'Secretaria 24 horas', 'Evitar evasão']],
  servicos: ['Serviços locais', 'oficinas, energia solar, turismo e profissionais liberais', 'a IA manda orçamento, agenda e confirma atendimentos e faz o follow-up de cada proposta em aberto', ['Orçamento automático', 'Agenda e confirmação', 'Follow-up de propostas']],
  financas: ['Finanças e seguros', 'corretoras, seguros, crédito e consórcio', 'a IA qualifica cada contato antes do especialista, coleta documentos para análise e conduz renovações de apólices e contratos', ['Qualificar leads', 'Coletar documentos', 'Renovações']],
  outro: ['Outro nicho', 'qualquer outro ramo', 'no diagnóstico mapeamos o seu processo e mostramos onde a IA dá retorno mais rápido: atendimento, vendas ou automação de rotinas', ['Atendimento 24 horas', 'Vendas e follow-up', 'Automatizar processos']],
};
// ---------- simulação de financiamento ----------
function lerValor(s) {
  if (s == null) return null;
  let t = String(s).toLowerCase().replace(/r\$|\s/g, '');
  let mult = 1;
  if (/mil$|k$/.test(t)) { mult = 1000; t = t.replace(/mil$|k$/, ''); }
  if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); else t = t.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.');
  const n = parseFloat(t);
  return isNaN(n) ? null : Math.round(n * mult);
}
function lerIdade(s) {
  const m = String(s || '').match(/(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*(\d{2,4})/);
  if (!m) return null;
  let a = +m[3]; if (a < 100) a += a > 30 ? 1900 : 2000;
  const nasc = new Date(Date.UTC(a, +m[2] - 1, +m[1]));
  if (isNaN(nasc) || +m[2] > 12 || +m[1] > 31) return null;
  const idade = (agora - nasc) / (365.25 * 86400000);
  return idade >= 18 && idade <= 90 ? idade : null;
}
const mil = v => reais(Math.floor(v / 1000) * 1000);
const dezena = v => reais(Math.round(v / 10) * 10);
function mipTaxa(idade) { return CONFIG.sim.mip.find(([ate]) => idade <= ate)[1]; }
// financiamento máximo para uma parcela inicial (SAC com encargos) de até 30% da renda
function calcCenario(taxaNomAA, valorImovel) {
  const f = lead.ficha, c = CONFIG.sim;
  const idade = f._sim_idade, renda = f._sim_renda;
  const im = taxaNomAA / 100 / 12;
  const n = Math.min(c.prazoMax, Math.floor((c.idadeMax - idade) * 12));
  if (n < 60) return { erro: 'prazo' };
  const mip = mipTaxa(idade), lim = c.comprometimento * renda;
  const fPorRenda = v => Math.max(0, (lim - c.taxaAdm - c.dfi * v) / (1 / n + im + mip));
  let valor = valorImovel, fin;
  if (valor) fin = Math.min(c.cota * valor, fPorRenda(valor));
  else { valor = 0; for (let k = 0; k < 8; k++) { fin = fPorRenda(valor || 1); valor = fin / c.cota; } }
  const enc = fin * mip + c.dfi * valor + c.taxaAdm;
  const sac1 = fin / n + fin * im + enc;
  const sacN = fin / n * (1 + im) + c.dfi * valor + c.taxaAdm;
  const price = fin * im / (1 - Math.pow(1 + im, -n)) + enc;
  return { n, fin, valor, sac1, sacN, price, taxaNomAA, cotaUsada: valor ? fin / valor : 0 };
}
function simular() {
  const f = lead.ficha, c = CONFIG.sim;
  const usaFgts = f.s2_fgts3 !== 'nao' && f.s2_outro !== 'sim';
  const entrada = f._sim_entrada || 0, fgts = usaFgts ? (f._sim_fgts || 0) : 0, recursos = entrada + fgts;
  const valorDesejado = f._sim_valor || precoAnuncio() || null;
  const sbpe = calcCenario(c.nominalAA, valorDesejado);
  if (sbpe.erro) return sbpe;
  const r = { idade: Math.floor(f._sim_idade), renda: f._sim_renda, entrada, fgts, recursos, usaFgts, valorDesejado, sbpe };
  // entrada necessária e o que falta
  if (valorDesejado) { r.entradaNec = valorDesejado - sbpe.fin; r.falta = Math.max(0, r.entradaNec - recursos); r.imovel = recursos >= r.entradaNec ? valorDesejado : null; }
  else { r.entradaNec = sbpe.valor - sbpe.fin; r.falta = Math.max(0, r.entradaNec - recursos); }
  // imóvel máximo com os recursos que a pessoa tem hoje
  const maxPorCredito = sbpe.fin + recursos, maxPorCota = recursos / (1 - c.cota);
  r.imovelMax = valorDesejado ? Math.min(Math.max(maxPorCredito, 0), Math.max(maxPorCota, 0)) : Math.min(maxPorCredito, maxPorCota);
  // Minha Casa Minha Vida: renda dentro do teto, sem outro imóvel na cidade e sem subsídio anterior
  const fx = c.mcmv.find(([teto]) => r.renda <= teto);
  if (fx && f.s2_outro !== 'sim' && f.s2_subsidio !== 'sim') {
    const cen = calcCenario(fx[2], valorDesejado && (!fx[3] || valorDesejado <= fx[3]) ? valorDesejado : null);
    if (!cen.erro && !(valorDesejado && fx[3] && valorDesejado > fx[3])) r.mcmv = { faixa: fx[1], taxa: fx[2], teto: fx[3], cen };
    else if (valorDesejado && fx[3] && valorDesejado > fx[3]) r.mcmvForaTeto = { faixa: fx[1], teto: fx[3] };
  }
  // compatibilidade com a ficha e a pauta
  Object.assign(r, { fMax: sbpe.fin, imovel: valorDesejado || r.imovelMax, sac1: sbpe.sac1, n: sbpe.n });
  return r;
}
const pct = v => String(v.toFixed(2)).replace('.', ',') + '%';
function textoSimulacao(r) {
  const c = CONFIG.sim, f = lead.ficha;
  if (r.erro === 'prazo') return 'Pela idade informada, o prazo de financiamento fica muito curto para uma simulação automática. O Aramis faz essa conta com você, incluindo a opção de compor renda com outra pessoa.';
  const s = r.sbpe, anos = Math.floor(s.n / 12);
  const l = ['📊 *Sua simulação* (estimativa, não é aprovação de crédito)', ''];
  if (r.valorDesejado) {
    l.push('Valor do imóvel: ' + reais(r.valorDesejado), 'Financiamento: *' + reais(s.fin) + '* (' + Math.round(s.cotaUsada * 100) + '% do imóvel; cota máxima de 80%)', 'Entrada necessária: *' + reais(r.entradaNec) + '*');
  } else {
    l.push('Financiamento de até *' + mil(s.fin) + '*');
    if (!r.recursos) l.push('Imóvel de até ' + mil(s.valor) + ', com entrada de ' + mil(s.valor - s.fin));
  }
  l.push('Prazo: ' + s.n + ' meses (' + anos + ' anos) · SAC/TR', 'Juros: ' + pct(c.efetivoAA) + ' ao ano efetivos (' + pct(c.nominalAA) + ' nominais)',
    '1ª parcela: *' + dezena(s.sac1) + '*, caindo até cerca de ' + dezena(s.sacN) + ' na última', 'Na tabela Price: cerca de ' + dezena(s.price) + ' fixas', '');
  const usou = r.entrada ? reais(r.entrada) + ' de entrada' + (r.fgts ? ' + ' + reais(r.fgts) + ' de FGTS' : '') : r.fgts ? reais(r.fgts) + ' de FGTS' : null;
  if (!r.usaFgts) l.push('O FGTS não entra nesta conta: ' + (f.s2_outro === 'sim' ? 'quem tem outro imóvel na mesma cidade não pode usá-lo na compra.' : 'são exigidos pelo menos 3 anos de trabalho com FGTS.'));
  if (r.recursos === 0) l.push('Hoje você não tem entrada informada, e o banco exige cerca de ' + mil(r.entradaNec) + '.');
  else if (r.falta > 0) l.push('Com ' + usou + ', faltam cerca de *' + mil(r.falta) + '* de entrada' + (r.valorDesejado ? ' para esse imóvel. Com o que você tem hoje, o imóvel fica em até ' + mil(r.imovelMax) + '.' : ' para usar todo o crédito. Com o que você tem hoje, o imóvel fica em até ' + mil(r.imovelMax) + '.'));
  else l.push('Com ' + usou + ', a entrada está coberta' + (r.valorDesejado ? '.' : ': imóvel de até *' + mil(r.imovelMax) + '*.'));
  if (r.mcmv) {
    const m = r.mcmv.cen;
    l.push('', '🏠 *Você pode se enquadrar no Minha Casa Minha Vida* (' + r.mcmv.faixa + ', juros a partir de cerca de ' + pct(r.mcmv.taxa) + ' ao ano)' + (r.mcmv.teto ? ', para imóveis de até ' + reais(r.mcmv.teto) : '') + ':',
      (r.valorDesejado ? 'financiamento de ' + reais(m.fin) : 'financiamento de até ' + mil(m.fin)) + ', 1ª parcela de cerca de ' + dezena(m.sac1) + '. Na Faixa 1 e na Faixa 2 pode haver subsídio, que reduz a entrada.');
  } else if (r.mcmvForaTeto) l.push('', 'Pela renda você estaria na ' + r.mcmvForaTeto.faixa + ' do Minha Casa Minha Vida, mas o imóvel passa do teto de ' + reais(r.mcmvForaTeto.teto) + '.');
  l.push('', 'Como foi feita: o mesmo modelo do simulador da Caixa (SBPE/SFH, SAC/TR), parcela de até 30% da renda bruta, já com seguros e taxa de administração estimados. O valor final depende da análise de crédito do banco (CPF, renda comprovada e dívidas) e, no Minha Casa Minha Vida, do enquadramento feito pela Caixa.');
  return l.join('\n');
}
// ---------- abertura e follow-up por frente: o que o cliente ganha ao responder ----------
const ABERTURA = {
  f_credito_analise: ['Crédito bom é o que cabe na sua renda e custa menos no total. O Aramis compara as linhas (financiamento, crédito com garantia de imóvel, consórcio e capital de giro) pelo custo efetivo total, antes de você assinar qualquer coisa.', 'a linha de crédito que faz sentido para o seu caso e quanto ela custa de verdade', 'chave'],
  f_fgts: ['A antecipação do saque-aniversário libera hoje parcelas futuras do seu FGTS. Não entra parcela no seu orçamento: o pagamento sai do próprio saldo, uma vez por ano.', 'a conta de quanto pode antecipar e quanto isso custa, antes de contratar', 'chave'],
  f_consorcio: ['No consórcio não há juros: você paga a carta em parcelas e usa o crédito quando é contemplado, por sorteio ou por lance. Para quem tem pressa, existe a carta já contemplada.', 'o valor de carta e a parcela que cabem no seu bolso, ou a avaliação da sua carta contemplada', 'chave'],
  f_patrimonio: ['Investimento certo é o que respeita o seu prazo e a volatilidade que você aceita. O Aramis começa pelo seu objetivo e pelo seu perfil, não pelo produto.', 'o seu perfil de investidor na hora e a pauta da conversa com o Aramis, com a estrutura indicada para o seu patrimônio', 'decisao'],
  f_fundos: ['O fundo exclusivo reúne o patrimônio da família num veículo próprio, com gestão profissional, governança e eficiência na sucessão. É indicado a partir de R$ 5 milhões.', 'a resposta se o seu patrimônio já justifica um fundo exclusivo e, se ainda não, qual estrutura faz mais sentido agora', 'decisao'],
  f_exterior: ['Investir fora do Brasil tira parte do patrimônio da volatilidade do real e da economia daqui. Com a corretora parceira, você tem conta em dólar, ações, ETFs e renda em dólar.', 'a indicação de quanto faz sentido levar para fora e por qual caminho, de acordo com o seu perfil', 'decisao'],
  f_protecao: ['Seguro bom é o que paga quando você precisa e não pesa no mês. O Aramis compara coberturas e preço, inclusive do seguro que você já tem.', 'o comparativo de cobertura e preço para o seu caso', 'decisao'],
  f_saude: ['O plano de saúde por CNPJ, inclusive para MEI e família, costuma custar menos que o individual. O Aramis compara operadoras, rede de hospitais, reajuste e carência.', 'o comparativo das operadoras para o número de vidas da sua empresa', 'decisao'],
  f_construtora: ['Crédito para a obra, venda das unidades e estrutura para captar investidores: o Aramis cuida das três frentes que decidem se um empreendimento dá retorno.', 'o caminho de crédito e de venda indicado para o estágio do seu empreendimento', 'decisao'],
  f_ia: ['A inteligência artificial atende os seus clientes 24 horas, qualifica os contatos e faz o follow-up que a equipe não consegue fazer. A solução é desenhada para o seu nicho.', 'o mapa de onde a IA dá retorno primeiro na sua empresa e como fica a solução para o seu ramo', 'decisao'],
  f_empresas: ['Vender ou comprar uma empresa exige preço justo e sigilo. O nome da empresa só é revelado a compradores com capacidade comprovada e depois de um acordo de confidencialidade.', 'a faixa de valor e os próximos passos da negociação, com sigilo', 'decisao'],
  f_educacao: ['A turma tem 8 semanas, com aulas ao vivo, para você aprender a investir sozinho com a metodologia do Aramis. O investimento é de R$ 1.000, à vista ou parcelado no cartão.', 'a indicação se a turma é para o seu nível e as datas da próxima', 'decisao'],
  f_filhos: ['A Jornada do Saber é um jeito único de ensinar os seus filhos: violão, teclado, idiomas, matemática, leitura, xadrez e muito mais, no ritmo de cada criança e com você junto.', 'o caminho indicado para a idade e o interesse de cada criança', null],
  f_vida: ['O seguro de vida protege você em vida e protege quem fica.\n\n*Em vida, enquanto você está aqui:*\n• *Doenças graves:* diagnóstico de câncer, infarto, AVC e outras doenças cobertas paga um valor de uma vez, para o tratamento ou para manter a renda.\n• *Acidentes:* invalidez total ou parcial por acidente, fraturas e cirurgias.\n• *Afastamento do trabalho:* diária por incapacidade temporária (DIT) para quem é autônomo ou profissional liberal e não pode parar.\n• *Internação:* diária por dia de hospital.\n\n*Para quem fica:* é o ponto de partida da família. O valor chega em poucos dias e dá tempo para reorganizar a rotina, manter as contas em dia e decidir com calma, sem vender bens às pressas.\n\n*O que é o inventário:* é o processo, na Justiça ou em cartório, que transfere os bens de quem faleceu para os herdeiros. Enquanto ele não termina, imóveis, carros e investimentos ficam travados, e a família precisa pagar o imposto sobre a herança (ITCMD), custas e advogado. Pode levar meses ou, na Justiça, anos. O seguro de vida não entra no inventário: o valor vai direto para quem você escolheu e pode pagar esses custos.\n\nAs coberturas e os valores variam por seguradora e são montados para o seu caso. O Aramis compara as opções, inclusive o seguro que você já tem.', 'o comparativo de coberturas e preço para você e a sua família', 'decisao'],
  f_alavancagem: ['*Alavancagem patrimonial com financiamento imobiliário*\n\nTrês movimentos:\n1. *Comprar abaixo do valor de mercado*, com financiamento.\n2. *Morar no imóvel*: a parcela ocupa o lugar do aluguel e amortiza uma dívida sua, não o patrimônio de outra pessoa.\n3. *Vender pelo valor de mercado*, quitar o saldo do banco e usar a diferença como entrada do próximo imóvel.\n\nO que decide se funciona é a conta, feita antes da compra: desconto real sobre o valor de mercado, ITBI e cartório, custo do financiamento, prazo de venda e imposto sobre o ganho.', 'a conta do primeiro ciclo: quanto o banco te empresta, o desconto mínimo que faz a operação fechar e o imóvel indicado', 'chave'],
  f_carros: ['Comprar ou vender carro sem perder dinheiro exige preço justo e segurança no pagamento. O Aramis avalia o carro, busca as opções e cuida do financiamento ou do consórcio.\n\nE se você for comprar: na última mensagem você conhece o benefício que só quem compra o carro com o Aramis recebe.', 'a avaliação e o caminho para a sua compra, venda ou troca', 'decisao'],
  f_conserto: ['Conserto de máquina de lavar, lava e seca, televisor, micro-ondas e outros eletrodomésticos, com técnico parceiro de confiança e orçamento antes de qualquer serviço.', 'o orçamento e o melhor horário para o técnico', null],
  f_jiujitsu: ['Aula particular de jiu-jitsu, individual e no seu ritmo, para adultos e crianças: defesa pessoal, condicionamento físico, técnica e disciplina, em casa ou na academia.', 'a proposta de aulas para o seu objetivo, com dias e horários', null],
  f_eventos: ['Para 15 anos, casamentos e eventos de empresa: equipe de segurança e comida para os convidados, com pizza, sushi, hambúrguer ou churrasco. Tudo com parceiros de confiança e orçamento sob medida.', 'o orçamento para o seu evento', null],
  f_moveis: ['Com a parceira de móveis planejados, você projeta os móveis planejados do seu imóvel e começa a pagar só em 120 dias. Na venda futura, você fecha agora e a entrega fica para quando o imóvel estiver pronto. Projetos acima de R$ 35.000 ganham um benefício exclusivo, que o Aramis apresenta na conversa.', 'o caminho do seu projeto: ambientes, prazo de entrega e condição de pagamento', 'chave'],
  f_castro: ['A equipe parceira transmite e narra ao vivo jogos e campeonatos, com imagem e narração profissional.', 'a proposta de transmissão para o seu jogo ou campeonato', null],
};
const SLOGAN = { chave: 'Primeiro a conta, depois a chave.', decisao: 'Primeiro a conta, depois a decisão.' };
const textoAnuncio = () => [lead.anuncio && lead.anuncio.headline, lead.anuncio && lead.anuncio.body, lead.anuncio && lead.anuncio.source_url, msg.texto].filter(Boolean).join(' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function chaveAbertura(k) { return k === 'f_credito_analise' && /fgts|saque.aniversario/.test(textoAnuncio()) ? 'f_fgts' : k; }
function nPerguntas(k) {
  const fl = { f_patrimonio: 'patrimonio', f_fundos: 'patrimonio', f_empresas: 'empresas', f_castro: 'castro' }[k];
  if (fl) return FILA[fl].length + 1;
  if (k === 'f_alavancagem') return FILA.comprar.length;
  const base = k === 'f_fgts' ? 3 : (FILA[k] || []).length;
  return base + 4 + (['f_filhos'].includes(k) ? 0 : 3);
}
function textoFrente(k) {
  const ck = chaveAbertura(k), a = ABERTURA[ck]; if (!a) return null;
  const n = nPerguntas(ck), min = Math.max(2, Math.round(n * 12 / 60));
  return a[0] + '\n\nPor que vale responder: são cerca de ' + n + ' perguntas rápidas, tocando nas opções (uns ' + min + ' minutos). Cada resposta substitui uma ligação e o Aramis já chega sabendo do seu assunto. No fim, você recebe ' + a[1] + '.' + (a[2] ? '\n\n' + SLOGAN[a[2]] : '');
}
// mensagem 1 do follow-up de cada frente (modelo para aprovação na Meta: {{1}} = primeiro nome)
function fuTexto(k, nome) {
  const n1 = nome || '{{1}}';
  if (k === 'imoveis') return 'Oi, ' + n1 + '. Tudo bem?\n\nAqui é a Dani, assistente do Aramis Stalyn Serpa Dahmer, Private Banker da Safra Invest.\n\nVocê se interessou pelo nosso anúncio de imóveis, e o Aramis tentou falar com você por telefone nos últimos dias. Como a rotina nem sempre permite atender, deixo aqui o caminho mais rápido.\n\nAntes de qualquer visita, o Aramis faz a conta com você: quanto você pode financiar, se o FGTS entra na entrada e se o seu imóvel atual pode fazer parte do pagamento.\n\nVocê escolhe por onde começar:';
  const ck = chaveAbertura(k), a = ABERTURA[ck]; if (!a) return null;
  const assunto = ck === 'f_fgts' ? 'antecipação do FGTS' : minuscula(k).replace(/ \(.*\)$/, '');
  return 'Oi, ' + n1 + '. Tudo bem?\n\nAqui é a Dani, assistente do Aramis Stalyn Serpa Dahmer, Private Banker da Safra Invest. Você demonstrou interesse em ' + assunto + ', e o Aramis tentou falar com você nos últimos dias. Como a rotina nem sempre permite atender, deixo aqui o caminho mais rápido.\n\n' + a[0] + '\n\nSão cerca de ' + nPerguntas(ck) + ' perguntas, tocando nas opções. No fim, você recebe ' + a[1] + '.';
}
function fuBotoes(k) {
  if (k === 'imoveis') return [['fu_visita', 'Visitar o imóvel antes'], ['fu_sim', 'Simular financiamento'], ['fu_credito', 'Análise de crédito'], ['fu_troca', 'Tenho imóvel na troca']];
  return [['fu_f:' + k, 'Começar agora'], ['fu_a:' + k, 'Falar com o Aramis'], ['fu_agora_nao', 'Agora não']];
}
globalThis.__FU = { texto: fuTexto, botoes: fuBotoes };
const contextoImovel = () => lead.frente === 'imoveis' || lead.ficha._frente_anuncio === 'imoveis' || ['Comprar', 'Vender ou alugar'].includes(lead.ficha.k_assunto);
const nichoIA = () => NICHOS_IA[lead.ficha.ia_empresa] || NICHOS_IA.outro;

const Q = {
  objetivo_anuncio: { e: 1, t: 'l', p: () => 'Você chegou pelo anúncio' + (lead.anuncio && lead.anuncio.headline ? ' "' + lead.anuncio.headline + '"' : '') + '. O que você quer fazer?', r: 'Escolher', o: [['comprar', 'Comprar'], ['vender_comprar', 'Vender o meu e comprar'], ['alugar_morar', 'Alugar para morar'], ['outros', 'Outro objetivo'], ['falar', 'Falar com o Aramis']] },
  objetivo: { e: 1, t: 'l', p: 'Para eu te ajudar do jeito certo: o que você quer fazer?', r: 'Escolher', o: [['comprar', 'Comprar um imóvel'], ['alavancagem', 'Alavancagem com imóvel', 'sair do aluguel e subir de imóvel com financiamento'], ['vender_comprar', 'Vender o meu e comprar'], ['vender', 'Vender meu imóvel'], ['alugar_prop', 'Alugar meu imóvel'], ['alugar_morar', 'Alugar para morar'], ['empresas', 'Empresa: comprar/vender'], ['outros', 'Outros objetivos', 'seguros, crédito, carros, eventos e mais'], ['falar', 'Falar com o Aramis']] },
  objetivo_frente: { e: 0, t: 'l', p: () => (lead.origem === 'site' ? 'Você veio pelo site para falar de ' : 'Você chegou pelo anúncio de ') + minuscula(lead.frente) + '. Quer seguir com esse assunto ou com outro?', r: 'Escolher', o: () => [['frente_anuncio', lead.origem === 'site' ? 'Sobre esse assunto' : 'Sobre o anúncio', FRENTES[lead.frente]], ['comprar', 'Comprar um imóvel'], ['vender', 'Vender meu imóvel'], ['alugar_morar', 'Alugar para morar'], ['empresas', 'Empresa: comprar/vender'], ['outros', 'Outras frentes'], ['falar', 'Falar com o Aramis']].filter(o => !(o[0] === 'empresas' && lead.frente === 'f_empresas')) },
  outros: { e: 1, t: 'l', p: 'Qual destes é o seu objetivo?', r: 'Ver opções', o: () => ate10(Object.keys(FRENTES_INFO).filter(k => k !== 'imoveis'), [lead.frente]).map(opcaoFrente) },
  mais_frentes: { e: 0, t: 'b', p: () => (lead.ficha.frentes_extra || []).length
      ? 'Anotado. Quer incluir mais alguma frente?'
      : 'Antes de terminar: como eu te mostrei no começo, o Aramis também cuida de outras frentes. Quer incluir alguma na conversa com ele?',
    o: [['ver', 'Ver as frentes'], ['nao', 'Não, obrigado']] },
  mais_frentes_lista: { e: 0, t: 't', p: () => 'Quais assuntos você quer incluir na conversa com o Aramis? Pode escolher vários de uma vez: responda com os números, separados por vírgula. Por exemplo: 1, 3\n\n' + frentesParaIncluir().map((k, i) => (i + 1) + '. *' + FRENTES[k] + '*' + (FRENTES_INFO[k] ? ': ' + FRENTES_INFO[k][1] : '')).join('\n'), b: [['nenhuma', 'Nenhuma']] },
  anuncio_imovel: { e: 2, t: 'b', p: 'É este imóvel do anúncio, quer ver parecidos, ou prefere outro imóvel? Se for outro, me conta o que procura e o Aramis separa até 10 opções de casas ou apartamentos para você.', o: [['este', 'Este imóvel'], ['parecidos', 'Este e parecidos'], ['outro', 'Quero ver outro']] },
  local: { e: 2, t: 'l', p: 'Onde você quer o imóvel?', r: 'Escolher cidade', o: CIDADES },
  local_sc: { e: 2, t: 'l', p: 'Em qual cidade de Santa Catarina?', r: 'Escolher cidade', o: CIDADES_SC },
  local_txt: { e: 2, t: 't', p: () => lead.ficha.local === 'Outro estado' ? 'Qual cidade e estado? Por exemplo: Curitiba, PR' : 'Qual cidade?' },
  bairro_txt: { e: 2, t: 't', p: () => 'Escreva o bairro' + (lead.ficha.local && CONFIG.bairros[lead.ficha.local] ? ' de ' + lead.ficha.local : '') + ' que você quer. Se forem vários, separe por vírgula.' },
  bairros: { e: 2, t: 't', p: () => { const l = CONFIG.bairros[lead.ficha.local] || []; return l.length ? 'Quais bairros de ' + lead.ficha.local + ' você prefere? Pode escolher todos de uma vez: responda com os números, separados por vírgula. Por exemplo: 2, 5, 9\n\nSe o bairro não estiver na lista, escreva o nome.\n\n' + listaNumerada(l) : 'Quais bairros de ' + (lead.ficha.local_outro || lead.ficha.local) + ' você prefere? Escreva todos de uma vez, separados por vírgula.'; }, b: [['tanto_faz', 'Tanto faz']] },
  bairros_mais: { e: 2, t: 'b', p: () => 'Anotado: ' + lead.ficha._bairros.join(', ') + '. Quer incluir outra região?', o: [['sim', 'Incluir outra'], ['nao', 'É só isso']] },
  tipo: { e: 2, t: 't', p: () => 'Qual tipo de imóvel? Pode escolher vários de uma vez: responda com os números, separados por vírgula. Por exemplo: 1, 3\n\n' + listaNumerada(TIPOS_IMOVEL), b: [['tanto_faz', 'Tanto faz']] },
  dorms: { e: 2, t: 'b', p: 'Quantos dormitórios?', o: [['1', '1 dormitório'], ['2', '2 dormitórios'], ['3+', '3 ou mais']] },
  vagas: { e: 2, t: 'b', p: 'Quantas vagas de garagem?', o: [['0', 'Sem vaga'], ['1', '1 vaga'], ['2+', '2 ou mais']] },
  extras: { e: 2, t: 't', p: () => 'O que o imóvel precisa ter? Pode escolher vários de uma vez: responda com os números, separados por vírgula. Por exemplo: 1, 3, 5\n\n' + EXTRAS.map((x, i) => (i + 1) + '. ' + x).join('\n'), b: [['nada', 'Nada específico']] },
  faixa: { e: 2, t: 'l', p: 'Qual faixa de valor?', r: 'Escolher', o: FAIXA_VALOR },
  pronto: { e: 2, t: 'b', p: 'Você busca…', o: [['Pronto', 'Pronto para morar'], ['Na planta', 'Na planta'], ['Comparar', 'Comparar os dois']] },
  uso: { e: 2, t: 'b', p: 'O imóvel é para quê?\n\n*Alavancar patrimônio*: comprar abaixo do valor de mercado com financiamento, morar com a parcela no lugar do aluguel e vender pelo valor de mercado para dar entrada no próximo.', o: [['Morar', 'Morar'], ['Investir', 'Investir'], ['Alavancagem', 'Alavancar patrimônio']] },
  prazo: { e: 2, t: 'b', p: 'Em quanto tempo pretende comprar?', o: [['3m', 'Até 3 meses'], ['3a12m', 'De 3 a 12 meses'], ['pesquisando', 'Estou pesquisando']] },
  procura: { e: 2, t: 'b', p: 'Há quanto tempo você está procurando?', o: [['agora', 'Comecei agora'], ['ate6m', 'Até 6 meses'], ['6m+', 'Mais de 6 meses']] },
  moradia: { e: 3, t: 'b', p: 'Hoje você mora…', o: [['aluguel', 'De aluguel'], ['proprio', 'Em imóvel próprio'], ['familia', 'Com a família']] },
  aluguel_valor: { e: 3, t: 'l', p: 'Quanto paga de aluguel por mês, mais ou menos?', r: 'Escolher', o: [['ate1000', 'Até R$ 1.000'], ['1000a1500', 'R$ 1.000 a 1.500'], ['1500a2500', 'R$ 1.500 a 2.500'], ['2500+', 'Acima de R$ 2.500']] },
  usar_imovel: { e: 4, t: 'b', p: 'Você gostaria de usar o seu imóvel como parte do pagamento?', o: [['sim', 'Sim'], ['nao', 'Não'], ['depende', 'Depende do negócio']] },
  estado_civil: { e: 3, t: 'b', p: 'Qual o seu estado civil?', o: [['Solteiro(a)', 'Solteiro(a)'], ['Casado(a)', 'Casado(a) ou união'], ['Divorciado(a) ou viúvo(a)', 'Divorciado/viúvo']] },
  conjuge_renda: { e: 3, t: 'b', p: 'A renda dele(a) entra na compra?', o: [['sim', 'Sim'], ['nao', 'Não']] },
  pagamento: { e: 4, t: 'l', p: 'Como pretende pagar?', r: 'Escolher', o: () => [['Financiamento', 'Financiamento'], ['Financiamento + FGTS', 'Financiamento + FGTS'], ['À vista', 'À vista'], ['Consórcio', 'Carta de consórcio'], ['À vista com consórcio', 'À vista com consórcio'], ['Imóvel no pagamento', 'Meu imóvel no pagamento']].concat(temImovelAnuncio() ? [['Proposta', 'Quero fazer uma proposta', 'no imóvel do anúncio']] : []) },
  proposta_valor: { e: 4, t: 'l', p: () => 'Proposta à vista para o imóvel do anúncio' + (lead.anuncio && lead.anuncio.headline ? ' "' + lead.anuncio.headline + '"' : '') + (precoAnuncio() ? ', anunciado por ' + reais(precoAnuncio()) : '') + '. Quanto você paga à vista?', r: 'Escolher valor', o: () => [0, 3, 5, 10, 15].map(pc => valorOferta(pc)
      ? [String(pc), reais(valorOferta(pc)), pc ? pc + '% abaixo do anunciado' : 'o valor anunciado']
      : [String(pc), pc ? pc + '% abaixo do anunciado' : 'O valor anunciado']) },
  proposta_aberta: { e: 4, t: 't', p: () => 'Proposta para o imóvel do anúncio' + (lead.anuncio && lead.anuncio.headline ? ' "' + lead.anuncio.headline + '"' : '') + (precoAnuncio() ? ', anunciado por ' + reais(precoAnuncio()) : '') + '.\n\nEscreva aqui, do seu jeito, quanto você oferece e como quer pagar. Por exemplo: "R$ 420 mil, com R$ 80 mil de entrada e o resto financiado" ou "dou o meu carro e financio o restante". Pode mandar áudio também.', b: [['depois', 'Explico na ligação']] },
  proposta_chance: { e: 4, t: 'l', p: () => (lead.ficha.proposta_aberta ? 'Chegando nessa proposta' : 'Chegando nesse valor') + ', neste imóvel, qual a chance de você fechar a compra?', r: 'Escolher', o: [['1', '1 · Baixa', 'ainda estou só olhando'], ['2', '2 · Baixa a média'], ['3', '3 · Média', 'depende de outras condições'], ['4', '4 · Alta', 'falta pouco para decidir'], ['5', '5 · Fecho', 'nesse valor eu compro']] },
  consorcio_valor: { e: 4, t: 'l', p: 'Qual o valor da carta de consórcio?', r: 'Escolher', o: [['Até R$ 200 mil', 'Até R$ 200 mil'], ['R$ 200 a 400 mil', 'R$ 200 a 400 mil'], ['R$ 400 a 700 mil', 'R$ 400 a 700 mil'], ['Acima de R$ 700 mil', 'Acima de R$ 700 mil']] },
  consorcio_status: { e: 4, t: 'b', p: 'A carta já foi contemplada?', o: [['Contemplada', 'Já contemplada'], ['Não contemplada', 'Ainda não'], ['Vou adquirir', 'Vou adquirir']] },
  avista_proposta: { e: 4, t: 'b', p: 'Pagamento à vista abre espaço para negociar. Quer fazer uma proposta agora, ou prefere visitar o imóvel antes?', o: [['proposta', 'Fazer proposta'], ['visitar', 'Visitar antes']] },
  ordem: { e: 4, t: 'b', p: 'Você prefere visitar o imóvel antes da análise de crédito, ou fazer a análise primeiro e visitar já sabendo quanto pode pagar?', o: [['visita_antes', 'Visitar antes'], ['analise_antes', 'Análise primeiro']] },
  credito: { e: 4, t: 'b', p: 'Você já tem crédito aprovado?', o: [['financiamento', 'Sim, financiamento'], ['consorcio', 'Sim, consórcio'], ['nao', 'Ainda não']] },
  simulacao: { e: 4, t: 'b', p: 'Quer uma prévia de quanto consegue financiar?', o: [['sim', 'Quero a simulação'], ['nao', 'Agora não']] },
  fu_escolha: { e: 0, t: 'l', p: 'Como você prefere seguir?', r: 'Escolher', o: [['fu_visita', 'Visitar o imóvel antes', 'escolher dia e horário'], ['fu_sim', 'Simular financiamento', 'só renda bruta e data de nascimento'], ['fu_credito', 'Análise de crédito', 'com documentos; vale 6 meses'], ['fu_troca', 'Tenho imóvel na troca', 'usar o seu imóvel no pagamento'], ['fu_aramis', 'Falar com o Aramis']] },
  fu_sim_oferta: { e: 0, t: 'b', p: 'Quer adiantar a simulação do financiamento? Leva 1 minuto e você chega na visita sabendo quanto pode pagar.', o: [['sim', 'Quero simular'], ['nao', 'Depois']] },
  s2_valor: { e: () => lead.ficha._fu ? 0 : 4, l: 'Valor do imóvel', t: 't', p: 'Para a simulação: qual o valor do imóvel que você quer comprar? Por exemplo: 300000', b: [['nao_sei', 'Ainda não sei']] },
  s2_nasc: { e: () => lead.ficha._fu ? 0 : 4, l: 'Data de nascimento', t: 't', p: 'Qual a data de nascimento de quem vai financiar? Se for mais de um comprador, a do mais velho. Por exemplo: 15/03/1988' },
  s2_fgts3: { e: () => lead.ficha._fu ? 0 : 4, l: '3 anos de FGTS', t: 'b', p: 'Somando todos os empregos, você tem pelo menos 3 anos de trabalho com depósito de FGTS?', o: [['sim', 'Sim, 3 anos ou mais'], ['nao', 'Menos de 3 anos']] },
  s2_compradores: { e: () => lead.ficha._fu ? 0 : 4, l: 'Mais de um comprador', t: 'b', p: 'Tem mais de um comprador ou dependente na proposta?', o: [['sim', 'Sim, tenho'], ['nao', 'Não, só eu']] },
  s2_subsidio: { e: () => lead.ficha._fu ? 0 : 4, l: 'Subsídio anterior', t: 'b', p: 'Você já recebeu algum subsídio do governo (FGTS ou União) para moradia a partir de maio de 2005?', o: [['nao', 'Não'], ['sim', 'Sim'], ['nao_sei', 'Não sei']] },
  s2_outro: { e: () => lead.ficha._fu ? 0 : 4, l: 'Outro imóvel na cidade', t: 'b', p: 'Você tem outro imóvel na mesma cidade?', o: [['nao', 'Não tenho'], ['sim', 'Sim, tenho']] },
  s2_renda: { e: () => lead.ficha._fu ? 0 : 4, l: 'Renda bruta', t: 't', p: () => 'Qual a renda bruta mensal' + (lead.ficha.s2_compradores === 'sim' ? ' somada de quem vai comprar' : '') + '? Só o número, por exemplo: 8500' },
  s2_entrada: { e: () => lead.ficha._fu ? 0 : 4, l: 'Entrada em dinheiro', t: 't', p: 'Quanto você tem para a entrada, em dinheiro? Por exemplo: 40000', b: [['0', 'Não tenho entrada']] },
  s2_fgts: { e: () => lead.ficha._fu ? 0 : 4, l: 'Saldo de FGTS', t: 't', p: 'E o saldo de FGTS que pode usar na compra? Por exemplo: 25000', b: [['0', 'Não tenho FGTS'], ['nao_sei', 'Não sei o saldo']] },
  s2_clareza: { e: 0, t: 'b', p: 'Sem a entrada, o caminho é montar um plano: FGTS, consórcio, parcelamento direto com a construtora ou outro bem no negócio. É exatamente isso que o Aramis faz na reunião de clareza, online e sem custo. Quer marcar?', o: [['sim', 'Marcar a reunião'], ['nao', 'Agora não']] },
  s2_depois: { e: 0, t: 'b', p: 'Qual o próximo passo?', o: () => { const f = lead.ficha, vis = ((f.ag || {}).visita || []).length; return [f._sim && f._sim.falta > 0 ? ['clareza', 'Reunião de clareza'] : null, vis ? null : ['visita', 'Visitar imóveis'], ['credito', 'Análise de crédito'], ['aramis', 'Falar com o Aramis'], vis ? ['fim', 'Por enquanto é só'] : null].filter(Boolean).slice(0, 3); } },
  sim_idade: { e: 4, t: 'l', p: 'Para a simulação: qual a idade de quem vai financiar (o mais velho, se for casal)?', r: 'Escolher', o: [['Até 30 anos', 'Até 30 anos'], ['31 a 40 anos', '31 a 40 anos'], ['41 a 50 anos', '41 a 50 anos'], ['51 a 60 anos', '51 a 60 anos'], ['Acima de 60', 'Acima de 60 anos']] },
  sim_renda: { e: 4, t: 'l', p: 'Renda bruta mensal (sua ou do casal):', r: 'Escolher', o: [['Até R$ 5 mil', 'Até R$ 5 mil'], ['R$ 5 a 8 mil', 'R$ 5 a 8 mil'], ['R$ 8 a 12 mil', 'R$ 8 a 12 mil'], ['R$ 12 a 20 mil', 'R$ 12 a 20 mil'], ['Acima de R$ 20 mil', 'Acima de R$ 20 mil']] },
  sim_entrada: { e: 4, t: 'l', p: 'Quanto você tem de entrada, contando o FGTS?', r: 'Escolher', o: [['Até R$ 30 mil', 'Até R$ 30 mil'], ['R$ 30 a 60 mil', 'R$ 30 a 60 mil'], ['R$ 60 a 120 mil', 'R$ 60 a 120 mil'], ['Acima de R$ 120 mil', 'Acima de R$ 120 mil']] },
  vida5: { e: 4, t: 'l', p: 'Além do imóvel, o que está no seu radar para os próximos 5 anos?', r: 'Escolher', o: [['Filhos e escola', 'Filhos e escola'], ['Próprio negócio', 'Ter o próprio negócio'], ['Mudar de cidade', 'Mudar de cidade'], ['Aposentadoria', 'Aposentadoria'], ['Nada por enquanto', 'Nada disso por enquanto']] },
  protecao: { e: 4, t: 'b', p: 'Se a renda da casa parasse por 6 meses, a parcela continuaria em dia?', o: [['sim', 'Sim, tenho reserva'], ['talvez', 'Talvez'], ['nao', 'Não']] },
  moradores: { e: 3, t: 'b', p: 'Quantas pessoas vão morar no imóvel?', o: [['2', '1 a 2'], ['4', '3 a 4'], ['5', '5 ou mais']] },
  atendimento: { e: 5, t: 'b', p: 'Como prefere seguir?', o: [['visita', 'Visita ao imóvel'], ['video', 'Videochamada']] },
  docs: { e: 5, t: 'b', p: () => lead.ficha.visita_apos_analise ? 'Para a análise de crédito, envie por foto: RG ou CNH, comprovante de residência, comprovante de estado civil, 3 últimos contracheques ou o IR e, se for usar o FGTS, o nº do PIS e o extrato. A análise vale 6 meses.' : 'Uma dica que adianta tudo: deixe separados RG ou CNH, comprovante de residência, comprovante de estado civil, 3 últimos contracheques ou o IR e, se for usar o FGTS, o nº do PIS e o extrato. A análise de crédito vale 6 meses.\n\nSe quiser, envie agora por foto. Fazer a análise antes não é obrigatório.', o: [['enviar', 'Enviar agora'], ['depois', 'Levo depois']] },
  proposta_previa: { e: 5, t: 'b', p: 'Se você já viu um imóvel que te interessou, quer deixar uma proposta prévia? Ela não te obriga a nada e permite abrir a negociação antes da visita.', o: [['sim', 'Deixar proposta'], ['nao', 'Primeiro conhecer']] },
  clareza: { e: 5, t: 'b', p: 'Quer só a visita, ou a visita mais uma reunião de clareza online? São 40 minutos por vídeo, sem custo, para olhar a compra junto com as outras decisões da sua vida. Você sai com a sua Linha do Tempo Patrimonial em uma página.', o: [['nao', 'Só a visita'], ['sim', 'Visita + clareza']] },
  ag_dia: { e: () => ['visita', 'fotos', 'clareza'].includes(lead.ficha._ctx) ? 5 : 0, t: 'l', p: () => '*' + CTX[lead.ficha._ctx]() + '*\nQual dia fica melhor para você? Só aparecem dias com horário livre na agenda do Aramis.', r: 'Escolher o dia', o: diasLivres },
  ag_hora: { e: () => ['visita', 'fotos', 'clareza'].includes(lead.ficha._ctx) ? 5 : 0, t: 'l', p: () => '*' + CTX[lead.ficha._ctx]() + '* · ' + rotuloDia(lead.ficha._ag_dia) + '\nQual o melhor horário?', r: 'Escolher horário', o: horariosDoDia },
  email_opcao: { e: 5, t: 'b', p: 'A confirmação chega por WhatsApp e ligação. Quer receber também o convite por e-mail?', o: [['sim', 'Quero por e-mail'], ['nao', 'Só WhatsApp/ligação']] },
  email: { e: 5, t: 't', p: 'Qual é o seu e-mail?' },
  comemoracao: { e: 5, t: 'l', p: () => 'Prometi no começo, e aqui está: o que só quem compra com o Aramis recebe.\n\nQuando a compra do seu imóvel for concluída, a comemoração é por conta dele, para quem vai morar e mais 10 convidados. Qual vai ser?\n\nO seu benefício está garantido para compras concluídas até ' + dataLimite() + '.', r: 'Escolher', o: [['Pizza', 'Pizza'], ['Churrasco', 'Churrasco'], ['Sushi', 'Sushi'], ['Outra', 'Outra: você escolhe']] },
  livro: { e: 5, t: 'b', p: 'Conhece o livro do Aramis, Engenharia Patrimonial? Ele mostra como construir patrimônio sem sacrificar o presente. Você pode comprar o livro ou ler o primeiro capítulo grátis.', o: [['comprar', 'Quero comprar'], ['capitulo', '1º capítulo grátis'], ['nao', 'Agora não']] },
  // venda / locação do imóvel do cliente
  v_prazo: { e: 2, t: 'b', p: () => 'Em quanto tempo você quer que a ' + (lead.ficha.modo_imovel === 'alugar' ? 'locação' : 'venda') + ' aconteça?', o: [['3m', 'Até 3 meses'], ['3a6m', 'De 3 a 6 meses'], ['6m+', 'Mais de 6 meses']] },
  v_endereco: { e: 2, t: 'loc', p: 'Onde fica o imóvel? Toque em "Enviar localização" e escolha o ponto no mapa.' },
  v_tipo: { e: 2, l: 'Tipo do imóvel', t: 'l', p: 'Qual o tipo do seu imóvel?', r: 'Escolher', o: [['Apartamento', 'Apartamento'], ['Casa', 'Casa'], ['Casa em condomínio', 'Casa em condomínio'], ['Cobertura', 'Cobertura'], ['Sala comercial', 'Sala comercial'], ['Terreno', 'Terreno']] },
  v_area: { e: 2, l: 'Área', t: 'l', p: 'Qual a área privativa, mais ou menos?', r: 'Escolher', o: [['Até 50 m²', 'Até 50 m²'], ['50 a 80 m²', '50 a 80 m²'], ['80 a 120 m²', '80 a 120 m²'], ['120 a 200 m²', '120 a 200 m²'], ['Acima de 200 m²', 'Acima de 200 m²']] },
  v_quartos: { e: 2, l: 'Dormitórios', t: 'b', p: 'Quantos dormitórios?', o: [['1', '1 dormitório'], ['2', '2 dormitórios'], ['3+', '3 ou mais']] },
  v_vagas: { e: 2, l: 'Vagas', t: 'b', p: 'Quantas vagas de garagem?', o: [['0', 'Sem vaga'], ['1', '1 vaga'], ['2+', '2 ou mais']] },
  v_situacao: { e: 2, l: 'Situação', t: 'l', p: 'Qual a situação do imóvel hoje?', r: 'Escolher', o: [['Quitado e desocupado', 'Quitado e desocupado'], ['Quitado e ocupado', 'Quitado e ocupado'], ['Financiado', 'Ainda financiado'], ['Em inventário', 'Em inventário'], ['Alugado', 'Alugado para alguém']] },
  v_tem: { e: 2, l: 'Destaque', t: 'l', p: 'Qual o maior destaque do seu imóvel?', r: 'Escolher', o: [['Sacada com churrasqueira', 'Sacada com churrasqueira'], ['Pátio ou quintal', 'Pátio ou quintal'], ['Suíte', 'Suíte'], ['Móveis planejados', 'Móveis planejados'], ['Piscina e lazer', 'Piscina e lazer'], ['Reformado', 'Reformado'], ['Localização', 'Localização'], ['Nada em especial', 'Nada em especial']] },
  v_fotos: { e: 2, t: 'b', p: 'Se tiver fotos do imóvel à mão, pode mandar agora. Senão, elas são feitas na visita de avaliação.', o: [['enviar', 'Vou enviar fotos'], ['depois', 'Fotos na visita']] },
  v_outra: { e: 2, l: 'Em outra imobiliária', t: 'b', p: 'O imóvel já está anunciado em alguma imobiliária?', o: [['nao', 'Não'], ['sim', 'Sim']] },
  v_valor: { e: 4, l: 'Valor pretendido', t: 'l', p: () => 'Por quanto você quer ' + (lead.ficha.modo_imovel === 'alugar' ? 'alugar (por mês)' : 'vender') + '?', r: 'Escolher', o: () => lead.ficha.modo_imovel === 'alugar' ? [['Até R$ 1.500', 'Até R$ 1.500'], ['R$ 1.500 a 2.500', 'R$ 1.500 a 2.500'], ['R$ 2.500 a 4.000', 'R$ 2.500 a 4.000'], ['Acima de R$ 4.000', 'Acima de R$ 4.000'], ['Quero avaliação', 'Quero a avaliação']] : FAIXA_VALOR.map(([a, b]) => [b, b]).concat([['Quero avaliação', 'Quero a avaliação']]) },
  v_exclusividade: { e: 4, t: 'b', p: 'Você pode escolher como quer vender.\n\nCom exclusividade, o Aramis investe no seu imóvel. Uma parceira de inteligência artificial monta o plano de marketing: fotos e vídeo profissionais, anúncios pagos para compradores da sua região, atendimento 24 horas que filtra quem tem crédito antes de visitar e um relatório toda semana com visualizações, contatos e visitas. O prazo é de 90 dias.\n\nSem exclusividade, o imóvel entra nos portais, sem anúncio pago nem relatório.', o: [['com', 'Com exclusividade'], ['sem', 'Sem exclusividade'], ['entender', 'Entender melhor']] },
  v_autorizacao: { e: 4, t: 'b', p: () => 'Para agilizar, o Aramis já deixa pronta a autorização de ' + (lead.ficha.modo_imovel === 'alugar' ? 'locação' : 'venda') + '. Ela serve para que, assim que fizermos as fotos e a avaliação, o seu imóvel entre no ar no mesmo dia. O valor e as condições você confirma com ele na visita.', o: [['sim', 'Pode preparar'], ['nao', 'Ver na visita']] },
  v_vitrine: { e: 4, t: 'b', p: 'Quer entrar na Vitrine de Proprietários do Aramis? É um canal onde só ele publica: compradores procurando imóvel e oportunidades de troca. Ninguém vê o seu número.', o: [['sim', 'Quero entrar'], ['nao', 'Agora não']] },

  // alugar para morar
  a_maximo: { e: 4, t: 'l', p: 'Até quanto quer pagar de aluguel por mês?', r: 'Escolher', o: [['ate1500', 'Até R$ 1.500'], ['1500a2500', 'R$ 1.500 a 2.500'], ['2500a4000', 'R$ 2.500 a 4.000'], ['4000+', 'Acima de R$ 4.000']] },
  a_quando: { e: 2, t: 'b', p: 'Quando quer se mudar?', o: [['30d', 'Em até 30 dias'], ['3m', 'Em até 3 meses'], ['pesquisando', 'Estou pesquisando']] },
  // falar direto e ramos curtos
  k_assunto: { e: 0, t: 'b', p: 'Sobre o que você quer falar?', o: [['Comprar', 'Comprar'], ['Vender ou alugar', 'Vender ou alugar'], ['Outro assunto', 'Outro assunto']] },
  k_cidade: { e: 0, l: 'Cidade', t: 'l', p: 'Em qual cidade você está?', r: 'Escolher', o: CIDADES },
  k_canal: { e: 0, t: 'b', p: 'Como você prefere falar com o Aramis?', o: () => contextoImovel() ? [['visita', 'Na visita ao imóvel'], ['reuniao', 'Agendar reunião'], ['ligacao', 'Agendar ligação']] : [['reuniao', 'Agendar reunião'], ['ligacao', 'Agendar ligação'], ['whatsapp', 'Pelo WhatsApp']] },
  lig_faixa: { e: 0, t: 'l', p: () => 'Qual o melhor horário para ' + (lead.ficha.k_canal === 'whatsapp' ? 'o Aramis te chamar no WhatsApp' : 'o Aramis te ligar') + '?', r: 'Escolher horário', o: FAIXA_LIGACAO },
  // Castro In Foco
  c_tipo: { e: 0, l: 'Precisa de', t: 'b', p: 'A equipe parceira transmite e narra ao vivo jogos e campeonatos, com imagem e narração profissional. O que você precisa?', o: [['jogo', 'Transmitir um jogo'], ['campeonato', 'Campeonato inteiro'], ['patrocinio', 'Patrocinar']] },
  c_quando: { e: 0, l: 'Quando', t: 'b', p: 'Para quando?', o: [['Este mês', 'Este mês'], ['Próximo mês', 'Próximo mês'], ['Data a definir', 'Data a definir']] },
  c_modalidade: { e: 0, l: 'Modalidade', t: 'l', p: 'Qual a modalidade?', r: 'Escolher', o: [['Futebol 7', 'Futebol 7'], ['Futebol de campo', 'Futebol de campo'], ['Futsal', 'Futsal'], ['Vôlei', 'Vôlei'], ['Outro esporte', 'Outro esporte']] },
  // investimentos e fundos exclusivos
  p_patrimonio: { e: 0, l: 'Patrimônio financeiro', t: 'l', p: 'Para indicar a estrutura certa: quanto você tem hoje em patrimônio financeiro?', r: 'Escolher', o: [['ate1mi', 'Até R$ 1 mi'], ['1a5mi', 'R$ 1 a 5 mi'], ['5a20mi', 'R$ 5 a 20 mi'], ['20mi+', 'Acima de R$ 20 mi']] },
  // diagnóstico das outras frentes (l = rótulo na ficha e na pauta)
  cr_tipo: { e: 0, l: 'Tipo de crédito', t: 'l', p: 'Que tipo de crédito você procura?', r: 'Escolher', o: [['Financiamento imobiliário', 'Financiamento de imóvel'], ['Crédito com garantia de imóvel', 'Garantia de imóvel', 'home equity: juros menores usando um imóvel quitado'], ['Consórcio', 'Consórcio'], ['Capital de giro para empresa', 'Capital de giro'], ['Antecipação do FGTS', 'Antecipação do FGTS', 'adiantar o saque-aniversário'], ['Análise de crédito', 'Só a análise de crédito', 'saber quanto você consegue antes de decidir']] },
  fg_adesao: { e: 0, l: 'Saque-aniversário', t: 'l', p: 'Na antecipação do FGTS, você recebe hoje parcelas futuras do saque-aniversário, e o banco desconta direto do seu FGTS, sem parcela no seu salário. Regras atuais: até 31/03/2027 dá para antecipar até 5 parcelas anuais (de R$ 100 a R$ 500 cada); a partir de 01/04/2027, até 3. É preciso ter aderido ao saque-aniversário há pelo menos 90 dias, e só se faz uma antecipação por ano. Atenção: quem está no saque-aniversário e é demitido não saca o saldo total, e voltar para o saque-rescisão leva 25 meses. Você já está no saque-aniversário?', r: 'Escolher', o: [['ha90', 'Sim, há mais de 90 dias'], ['menos90', 'Sim, há menos de 90 dias'], ['nao', 'Ainda não'], ['naosei', 'Não sei']] },
  fg_saldo: { e: 0, l: 'Saldo do FGTS', t: 'l', p: 'Qual o saldo aproximado do seu FGTS hoje?', r: 'Escolher', o: [['Até R$ 2 mil', 'Até R$ 2 mil'], ['R$ 2 a 5 mil', 'R$ 2 a 5 mil'], ['R$ 5 a 20 mil', 'R$ 5 a 20 mil'], ['Acima de R$ 20 mil', 'Acima de R$ 20 mil'], ['Não sei', 'Não sei']] },
  cr_valor: { e: 0, l: 'Valor', t: 'l', p: 'De quanto você precisa, mais ou menos?', r: 'Escolher', o: [['Até R$ 100 mil', 'Até R$ 100 mil'], ['R$ 100 a 300 mil', 'R$ 100 a 300 mil'], ['R$ 300 mil a 1 mi', 'R$ 300 mil a 1 mi'], ['Acima de R$ 1 mi', 'Acima de R$ 1 mi']] },
  cr_renda: { e: 0, l: 'Renda mensal', t: 'l', p: 'Qual a renda bruta mensal (sua, do casal ou da empresa)?', r: 'Escolher', o: [['Até R$ 5 mil', 'Até R$ 5 mil'], ['R$ 5 a 10 mil', 'R$ 5 a 10 mil'], ['R$ 10 a 30 mil', 'R$ 10 a 30 mil'], ['Acima de R$ 30 mil', 'Acima de R$ 30 mil']] },
  cr_para: { e: 0, l: 'Para quê', t: 'l', p: 'Para que é o crédito?', r: 'Escolher', o: [['Comprar imóvel', 'Comprar um imóvel'], ['Quitar dívidas caras', 'Trocar dívidas caras'], ['Reforma ou construção', 'Reforma ou construção'], ['Investir na empresa', 'Investir na empresa'], ['Outro objetivo', 'Outro objetivo']] },
  s_tipo: { e: 0, l: 'Seguro', t: 'l', p: 'Qual proteção você procura?', r: 'Escolher', o: [['Seguro de vida', 'Seguro de vida', 'em vida (doenças graves, acidentes) e para a família'], ['Seguro do carro', 'Seguro do carro'], ['Seguro residencial', 'Seguro residencial'], ['Previdência', 'Previdência privada', 'aposentadoria e sucessão sem inventário'], ['Mais de um', 'Mais de um destes']] },
  s_detalhe: { e: 0, l: 'Detalhe', t: 'l', r: 'Escolher', p: () => ({ 'Seguro do carro': 'Qual o valor do carro, mais ou menos?', 'Seguro residencial': 'Qual o valor do imóvel a proteger?', 'Seguro de vida': 'Qual a sua idade?', 'Previdência': 'Quanto gostaria de guardar por mês?' }[lead.ficha.s_tipo] || 'Qual a sua idade?'),
    o: () => ({ 'Seguro do carro': [['Até R$ 50 mil', 'Até R$ 50 mil'], ['R$ 50 a 100 mil', 'R$ 50 a 100 mil'], ['R$ 100 a 200 mil', 'R$ 100 a 200 mil'], ['Acima de R$ 200 mil', 'Acima de R$ 200 mil']], 'Seguro residencial': FAIXA_VALOR.map(([a, b]) => [b, b]), 'Previdência': [['Até R$ 500', 'Até R$ 500'], ['R$ 500 a 1.500', 'R$ 500 a 1.500'], ['R$ 1.500 a 5.000', 'R$ 1.500 a 5.000'], ['Acima de R$ 5.000', 'Acima de R$ 5.000']] }[lead.ficha.s_tipo] || [['Até 30 anos', 'Até 30 anos'], ['31 a 45 anos', '31 a 45 anos'], ['46 a 60 anos', '46 a 60 anos'], ['Acima de 60', 'Acima de 60 anos']]) },
  s_coberturas: { e: 0, l: 'Coberturas de interesse', t: 'l', p: 'O que é mais importante para você no seguro de vida?', r: 'Escolher', o: [['Tudo', 'Proteção completa', 'em vida e para a família'], ['Doenças graves', 'Doenças graves', 'câncer, infarto, AVC e outras'], ['Acidentes', 'Acidentes', 'invalidez, fraturas e cirurgias'], ['Afastamento', 'Afastamento do trabalho', 'diária por incapacidade temporária'], ['Família e inventário', 'Família e inventário', 'renda para quem fica e custos da herança'], ['Ainda não sei', 'Ainda não sei']] },
  s_dependentes: { e: 0, l: 'Dependentes', t: 'b', p: 'Quantas pessoas dependem da sua renda?', o: [['Nenhuma', 'Nenhuma'], ['1 a 2', '1 a 2'], ['3 ou mais', '3 ou mais']] },
  s_atual: { e: 0, l: 'Seguro atual', t: 'b', p: 'Você já tem esse seguro hoje?', o: [['Não tenho', 'Não tenho'], ['Tenho, quero comparar', 'Tenho, comparar'], ['Vence em breve', 'Vence em breve']] },
  co_porte: { e: 0, l: 'Porte', t: 'l', p: 'Qual o porte da construtora ou do empreendimento?', r: 'Escolher', o: [['Obra única', 'Obra única ou casas'], ['Até 50 unidades', 'Até 50 unidades'], ['50 a 200 unidades', '50 a 200 unidades'], ['Mais de 200 unidades', 'Mais de 200 unidades']] },
  co_precisa: { e: 0, l: 'Necessidade', t: 'l', p: 'Do que a construtora precisa agora?', r: 'Escolher', o: [['Crédito para a obra', 'Crédito para a obra', 'plano empresário, SFH ou crédito estruturado'], ['Vender as unidades', 'Vender as unidades', 'corretores, anúncios e atendimento com IA'], ['Estruturar SPE ou fundo', 'Estruturar SPE ou fundo', 'captar investidores para o empreendimento'], ['Tudo isso', 'Tudo isso']] },
  co_estagio: { e: 0, l: 'Estágio', t: 'b', p: 'Em que estágio está o empreendimento?', o: [['Terreno ou projeto', 'Terreno ou projeto'], ['Em obra', 'Em obra'], ['Pronto', 'Pronto']] },
  co_vgv: { e: 0, l: 'VGV', t: 'l', p: 'Qual o VGV aproximado?', r: 'Escolher', o: [['Até R$ 10 mi', 'Até R$ 10 mi'], ['R$ 10 a 50 mi', 'R$ 10 a 50 mi'], ['R$ 50 a 150 mi', 'R$ 50 a 150 mi'], ['Acima de R$ 150 mi', 'Acima de R$ 150 mi']] },
  ia_empresa: { e: 0, l: 'Nicho', t: 'l', p: 'Com uma parceira especializada, o Aramis coloca inteligência artificial para trabalhar em empresas de qualquer nicho: atende, qualifica, faz o follow-up e automatiza processos, com mensalidade. A solução é desenhada para o seu ramo. Qual é o nicho da sua empresa?', r: 'Escolher nicho', o: Object.entries(NICHOS_IA).map(([k, v]) => [k, v[0], v[1]]) },
  ia_solucao: { e: 0, l: 'Quer a IA para', t: 'l', p: () => 'Em ' + nichoIA()[1] + ', ' + nichoIA()[2] + '. Por onde você quer começar?', r: 'Escolher', o: () => nichoIA()[3].map(x => [x, x]).concat([['Outra necessidade', 'Outra necessidade'], ['Ver na reunião', 'Ver opções na reunião']]) },
  ia_porte: { e: 0, l: 'Equipe', t: 'b', p: 'Quantas pessoas trabalham na empresa?', o: [['Até 10', 'Até 10'], ['11 a 50', '11 a 50'], ['Mais de 50', 'Mais de 50']] },
  ia_hoje: { e: 0, l: 'Processo hoje', t: 'l', p: 'Como esse processo funciona hoje?', r: 'Escolher', o: [['Atendimento manual', 'Atendimento manual', 'WhatsApp e redes respondidos à mão'], ['Leads sem sequência', 'Leads sem sequência', 'os contatos chegam e ninguém dá sequência'], ['Planilhas e retrabalho', 'Planilhas e retrabalho'], ['Sistema sem uso', 'Sistema que ninguém usa', 'existe sistema, mas ninguém alimenta'], ['Equipe sobrecarregada', 'Equipe sobrecarregada', 'muita tarefa repetida'], ['Não sei descrever', 'Não sei descrever']] },
  ia_futuro: { e: 0, l: 'Como quer que fique', t: 'l', p: 'E como você gostaria que ficasse?', r: 'Escolher', o: [['Atendimento 24 h com IA', 'Atendimento 24 h com IA'], ['Leads qualificados todo dia', 'Leads qualificados'], ['Follow-up automático', 'Follow-up automático', 'retomar quem parou de responder'], ['Processos integrados', 'Processos automáticos', 'integrados ao sistema da empresa'], ['Relatórios prontos', 'Relatórios prontos'], ['Ver opções na reunião', 'Ver opções na reunião']] },
  ia_volume: { e: 0, l: 'Contatos por mês', t: 'b', p: 'Quantos contatos de clientes vocês recebem por mês?', o: [['Até 100', 'Até 100'], ['100 a 1.000', '100 a 1.000'], ['Mais de 1.000', 'Mais de 1.000']] },
  sa_vidas: { e: 0, l: 'Vidas', t: 'l', p: 'Para quantas pessoas é o plano?', r: 'Escolher', o: [['Só a minha família', 'Só a minha família', 'plano por CNPJ ou MEI'], ['2 a 29 vidas', '2 a 29 vidas'], ['30 a 99 vidas', '30 a 99 vidas'], ['100 vidas ou mais', '100 vidas ou mais']] },
  sa_atual: { e: 0, l: 'Plano atual', t: 'b', p: 'Vocês já têm plano de saúde?', o: [['Não temos', 'Não temos'], ['Temos, quero comparar', 'Temos, comparar'], ['Temos, quero trocar', 'Temos, quero trocar']] },
  sa_motivo: { e: 0, l: 'Motivo', t: 'b', p: 'O que mais pesa hoje?', o: [['Preço e reajuste', 'Preço e reajuste'], ['Rede e hospitais', 'Rede e hospitais'], ['Primeiro plano', 'Primeiro plano']] },
  fi_quantos: { e: 0, l: 'Crianças', t: 'b', p: 'A Jornada do Saber é um jeito único de ensinar os seus filhos: violão, teclado, idiomas, matemática, leitura e muito mais. Quantas crianças vão participar?', o: [['1', '1 criança'], ['2', '2 crianças'], ['3+', '3 ou mais']] },
  fi_aprender: { e: 0, l: 'Quer ensinar', t: 'l', p: 'O que você mais quer ensinar aos seus filhos?', r: 'Escolher', o: [['Violão', 'Violão'], ['Teclado', 'Teclado'], ['Idiomas', 'Idiomas', 'inglês e outros'], ['Matemática', 'Matemática'], ['Leitura e escrita', 'Leitura e escrita'], ['Xadrez', 'Xadrez'], ['Tudo um pouco', 'Tudo um pouco']] },
  fi_acao: { e: 0, l: 'Quer', t: 'b', p: 'Como prefere seguir?', o: [['Cadastrar agora', 'Quero começar'], ['Conhecer antes', 'Conhecer antes'], ['Tirar dúvidas', 'Tirar dúvidas']] },
  fi_idades: { e: 0, l: 'Idade das crianças', t: 'l', p: 'Qual a idade das crianças?', r: 'Escolher', o: [['0 a 3 anos', '0 a 3 anos'], ['4 a 7 anos', '4 a 7 anos'], ['8 a 12 anos', '8 a 12 anos'], ['13 anos ou mais', '13 anos ou mais'], ['Idades variadas', 'Idades variadas']] },
  // compra e venda de carros
  car_lado: { e: 0, l: 'Carro', t: 'l', p: 'Sobre carros, o que você quer fazer?', r: 'Escolher', o: [['Comprar', 'Comprar um carro'], ['Trocar', 'Comprar e vender o meu', 'vender o seu e comprar outro'], ['Vender', 'Vender o meu carro'], ['Alugar', 'Alugar o meu carro', 'colocar o seu carro para alugar']] },
  car_anuncio: { e: 0, l: 'Carro do anúncio', t: 'b', p: () => 'Você veio pelo anúncio' + (lead.anuncio && lead.anuncio.headline ? ' *' + lead.anuncio.headline + '*' : ' do carro à venda') + '.\n\nÉ esse carro que você procura? Toque em "Ver outras marcas" para conhecer as marcas com que o Aramis trabalha e, se quiser, incluir outra.', o: [['este', 'É esse carro'], ['os_dois', 'Esse e outras marcas'], ['marcas', 'Ver outras marcas']] },
  car_marcas: { e: 0, l: 'Marcas de interesse', t: 't', p: () => 'Estas são as marcas com que o Aramis trabalha. Quais te interessam? Pode escolher várias de uma vez: responda com os números, separados por vírgula. Por exemplo: 1, 4, 13\n\n' + listaNumerada(MARCAS.filter(m => m !== 'Outra marca')) + '\n\nSe for outra marca, escreva o nome.', b: [['qualquer', 'Qualquer marca']] },
  car_marcas_mais: { e: 0, t: 'b', p: () => 'Anotado: ' + lead.ficha._marcas.join(', ') + '. Quer incluir outra marca?', o: [['sim', 'Incluir outra'], ['nao', 'É só isso']] },
  car_modelo: { e: 0, l: 'Modelo que procura', t: 't', p: 'Tem algum modelo e ano em mente? Escreva do seu jeito. Por exemplo: Corolla 2020 ou SUV até 2022.', b: [['depois', 'Ainda não sei']] },
  car_meu: { e: 0, l: 'Carro do cliente', t: 't', p: () => (lead.ficha.car_lado === 'Trocar' ? 'Agora o seu carro, que entra na troca. Me passe a marca, o modelo' : 'Qual é o seu carro? Me passe a marca, o modelo') + ', ano e quilometragem. Por exemplo: Onix 2019, 60 mil km. Pode mandar fotos também.', b: [['depois', 'Explico na conversa']] },
  __x: { p: ', ano e quilometragem. Por exemplo: Onix 2019, 60 mil km. Pode mandar fotos também.', b: [['depois', 'Explico na conversa']] },
  car_aluguel: { e: 0, l: 'Aluguel pretendido', t: 'l', p: 'Quanto você quer receber por mês com o aluguel?', r: 'Escolher', o: [['Até R$ 1.500', 'Até R$ 1.500 por mês'], ['R$ 1.500 a 3.000', 'R$ 1.500 a 3.000'], ['R$ 3.000 a 5.000', 'R$ 3.000 a 5.000'], ['Acima de R$ 5.000', 'Acima de R$ 5.000'], ['Quero avaliação', 'Quero uma avaliação']] },
  car_uso_aluguel: { e: 0, l: 'Alugar para', t: 'b', p: 'Para quem você prefere alugar?', o: [['Motorista de aplicativo', 'Motorista de app'], ['Particular', 'Uso particular'], ['Tanto faz', 'Tanto faz']] },
  car_valor: { e: 0, l: 'Faixa de valor', t: 'l', p: () => lead.ficha.car_lado === 'Vender' ? 'Por quanto você quer vender o seu carro, mais ou menos?' : 'Quanto quer investir no carro novo?', r: 'Escolher', o: [['Até R$ 50 mil', 'Até R$ 50 mil'], ['R$ 50 a 100 mil', 'R$ 50 a 100 mil'], ['R$ 100 a 200 mil', 'R$ 100 a 200 mil'], ['Acima de R$ 200 mil', 'Acima de R$ 200 mil'], ['Quero avaliação', 'Quero uma avaliação']] },
  car_pagamento: { e: 0, l: 'Pagamento', t: 'l', p: 'Como pretende pagar?', r: 'Escolher', o: [['À vista', 'À vista'], ['Financiamento', 'Financiamento'], ['Consórcio', 'Consórcio'], ['Carro na troca', 'Meu carro na troca'], ['Ainda não sei', 'Ainda não sei']] },
  car_prazo: { e: 0, l: 'Prazo', t: 'b', p: 'Para quando?', o: [['Até 30 dias', 'Até 30 dias'], ['Até 3 meses', 'Até 3 meses'], ['Sem pressa', 'Sem pressa']] },
  // conserto de eletrodomésticos
  cz_aparelho: { e: 0, l: 'Aparelho', t: 'l', p: 'Qual aparelho precisa de conserto?', r: 'Escolher', o: [['Máquina de lavar', 'Máquina de lavar'], ['Lava e seca', 'Lava e seca'], ['Televisor', 'Televisor'], ['Micro-ondas', 'Micro-ondas'], ['Geladeira', 'Geladeira'], ['Fogão ou forno', 'Fogão ou forno'], ['Outro aparelho', 'Outro aparelho']] },
  cz_problema: { e: 0, l: 'Problema', t: 't', p: 'O que está acontecendo com ele? Marca e modelo ajudam o técnico. Pode mandar foto ou áudio.', b: [['depois', 'Explico na conversa']] },
  cz_onde: { e: 0, l: 'Atendimento', t: 'b', p: 'Como prefere o atendimento?', o: [['Na minha casa', 'Na minha casa'], ['Levo o aparelho', 'Levo o aparelho'], ['Tanto faz', 'Tanto faz']] },
  cz_urgencia: { e: 0, l: 'Urgência', t: 'b', p: 'Qual a urgência?', o: [['Hoje ou amanhã', 'Hoje ou amanhã'], ['Nesta semana', 'Nesta semana'], ['Sem pressa', 'Sem pressa']] },
  // aula particular de jiu-jitsu
  jj_para: { e: 0, l: 'Aulas para', t: 'b', p: 'As aulas são para quem?', o: [['Para mim', 'Para mim'], ['Para meu filho(a)', 'Para meu filho(a)'], ['Família', 'Para a família']] },
  jj_nivel: { e: 0, l: 'Experiência', t: 'b', p: 'Qual a experiência no jiu-jitsu?', o: [['Nunca treinou', 'Nunca treinou'], ['Já treinou', 'Já treinou'], ['Graduado', 'Já é graduado']] },
  jj_objetivo: { e: 0, l: 'Objetivo', t: 'l', p: 'Qual o principal objetivo?', r: 'Escolher', o: [['Defesa pessoal', 'Defesa pessoal'], ['Condicionamento', 'Saúde e condicionamento'], ['Técnica e graduação', 'Técnica e graduação'], ['Competição', 'Competição'], ['Disciplina e foco', 'Disciplina e foco', 'muito procurado para crianças']] },
  jj_local: { e: 0, l: 'Local', t: 'b', p: 'Onde prefere treinar?', o: [['Em casa', 'Em casa'], ['Na academia', 'Na academia'], ['Tanto faz', 'Tanto faz']] },
  jj_frequencia: { e: 0, l: 'Frequência', t: 'b', p: 'Quantas aulas por semana?', o: [['1 por semana', '1 por semana'], ['2 por semana', '2 por semana'], ['3 ou mais', '3 ou mais']] },
  // eventos
  ev_tipo: { e: 0, l: 'Evento', t: 'l', p: 'Que tipo de evento?', r: 'Escolher', o: [['Casamento', 'Casamento'], ['15 anos', '15 anos'], ['Aniversário', 'Aniversário'], ['Evento de empresa', 'Evento de empresa'], ['Formatura', 'Formatura'], ['Outro evento', 'Outro evento']] },
  ev_precisa: { e: 0, l: 'Precisa de', t: 'b', p: 'Do que você precisa?', o: [['Comida', 'Comida'], ['Segurança', 'Segurança'], ['Comida e segurança', 'Os dois']] },
  ev_comida: { e: 0, l: 'Cardápio', t: 'l', p: 'Qual cardápio?', r: 'Escolher', o: [['Pizza', 'Pizza'], ['Sushi', 'Sushi'], ['Hambúrguer', 'Hambúrguer'], ['Churrasco', 'Churrasco'], ['Mais de um', 'Mais de um'], ['Ainda não sei', 'Ainda não sei']] },
  ev_pessoas: { e: 0, l: 'Convidados', t: 'l', p: 'Quantos convidados, mais ou menos?', r: 'Escolher', o: [['Até 50', 'Até 50'], ['50 a 100', '50 a 100'], ['100 a 200', '100 a 200'], ['Mais de 200', 'Mais de 200']] },
  ev_data: { e: 0, l: 'Data', t: 'b', p: 'Para quando é o evento?', o: [['Até 3 meses', 'Em até 3 meses'], ['3 a 6 meses', 'De 3 a 6 meses'], ['Mais de 6 meses', 'Mais de 6 meses']] },
  // consórcio
  cs_objetivo: { e: 0, l: 'Consórcio', t: 'l', p: 'No consórcio você não paga juros: paga a carta em parcelas e recebe o crédito quando é contemplado, por sorteio ou por lance. O que você procura?', r: 'Escolher', o: [['Carta nova para imóvel', 'Carta para imóvel', 'carta nova, para comprar, construir ou reformar'], ['Carta nova para carro', 'Carta para carro', 'carta nova, para carro, moto ou caminhão'], ['Comprar carta contemplada', 'Comprar contemplada', 'crédito liberado, sem esperar sorteio ou lance'], ['Vender carta contemplada', 'Vender minha contemplada', 'receber pelo que já pagou, com ágio']] },
  cs_credito: { e: 0, l: 'Valor da carta', t: 'l', p: () => ({ 'Vender carta contemplada': 'Qual o valor do crédito da sua carta?', 'Comprar carta contemplada': 'De quanto crédito você precisa?' }[lead.ficha.cs_objetivo] || 'De quanto crédito você precisa?'), r: 'Escolher', o: () => (lead.ficha.cs_objetivo === 'Carta nova para carro' || lead.ficha.cs_bem === 'Veículo')
      ? [['Até R$ 60 mil', 'Até R$ 60 mil'], ['R$ 60 a 120 mil', 'R$ 60 a 120 mil'], ['R$ 120 a 250 mil', 'R$ 120 a 250 mil'], ['Acima de R$ 250 mil', 'Acima de R$ 250 mil']]
      : [['Até R$ 200 mil', 'Até R$ 200 mil'], ['R$ 200 a 400 mil', 'R$ 200 a 400 mil'], ['R$ 400 a 700 mil', 'R$ 400 a 700 mil'], ['Acima de R$ 700 mil', 'Acima de R$ 700 mil']] },
  cs_bem: { e: 0, l: 'Tipo de carta', t: 'b', p: () => lead.ficha.cs_objetivo === 'Vender carta contemplada' ? 'A sua carta é de imóvel ou de veículo?' : 'A carta contemplada é para imóvel ou veículo?', o: [['Imóvel', 'Imóvel'], ['Veículo', 'Veículo']] },
  cs_parcela: { e: 0, l: 'Parcela que cabe', t: 'l', p: 'Quanto cabe por mês na parcela?', r: 'Escolher', o: [['Até R$ 1.000', 'Até R$ 1.000'], ['R$ 1.000 a 2.500', 'R$ 1.000 a 2.500'], ['R$ 2.500 a 5.000', 'R$ 2.500 a 5.000'], ['Acima de R$ 5.000', 'Acima de R$ 5.000']] },
  cs_quando: { e: 0, l: 'Quando quer usar o crédito', t: 'b', p: 'Quando você quer usar o crédito?', o: [['Em até 6 meses', 'Em até 6 meses'], ['Em até 1 ano', 'Em até 1 ano'], ['Sem pressa', 'Sem pressa']] },
  cs_lance: { e: 0, l: 'Recurso para lance', t: 'b', p: () => 'Para ser contemplado mais rápido, dá para ofertar um lance. Você tem recurso para isso' + (lead.ficha.cs_objetivo === 'Carta nova para imóvel' ? ' (o FGTS também pode entrar)' : '') + '?', o: [['Sim', 'Sim, tenho'], ['Parte', 'Uma parte'], ['Não', 'Não tenho']] },
  cs_pago: { e: 0, l: 'Quanto já pagou', t: 'b', p: 'Quanto da carta você já pagou, mais ou menos?', o: [['Até 30%', 'Até 30%'], ['30% a 60%', '30% a 60%'], ['Mais de 60%', 'Mais de 60%']] },
  cs_adm: { e: 0, l: 'Administradora', t: 'l', p: 'Qual a administradora do consórcio?', r: 'Escolher', o: [['Caixa', 'Caixa'], ['Porto', 'Porto'], ['Itaú', 'Itaú'], ['Bradesco', 'Bradesco'], ['Santander', 'Santander'], ['Embracon', 'Embracon'], ['Rodobens', 'Rodobens'], ['Outra', 'Outra administradora']] },
  cs_entrada: { e: 0, l: 'Para o ágio', t: 'l', p: 'Na carta contemplada você paga ao vendedor um valor de entrada (o ágio) e assume as parcelas que faltam. Quanto você tem para essa entrada?', r: 'Escolher', o: [['Até R$ 30 mil', 'Até R$ 30 mil'], ['R$ 30 a 80 mil', 'R$ 30 a 80 mil'], ['R$ 80 a 150 mil', 'R$ 80 a 150 mil'], ['Acima de R$ 150 mil', 'Acima de R$ 150 mil']] },
  cs_prazo: { e: 0, l: 'Prazo', t: 'b', p: () => lead.ficha.cs_objetivo === 'Vender carta contemplada' ? 'Em quanto tempo você quer vender?' : 'Em quanto tempo você quer o crédito?', o: [['Até 30 dias', 'Até 30 dias'], ['Até 3 meses', 'Até 3 meses'], ['Sem pressa', 'Sem pressa']] },
  // investimentos no exterior (parceira Avenue)
  // ---------- perfil de investidor (preliminar; a API oficial é da instituição) ----------
  su_objetivo: { e: 0, t: 'l', p: 'Agora 5 perguntas rápidas para entender o seu perfil de investidor. Qual é o seu principal objetivo com os investimentos?', r: 'Escolher', o: [['1', 'Preservar o que tenho', 'segurança antes de rentabilidade'], ['2', 'Crescer com equilíbrio', 'ganhar da inflação sem grandes oscilações'], ['3', 'Crescer o máximo', 'aceito oscilar para ganhar mais no longo prazo']] },
  su_prazo: { e: 0, t: 'b', p: 'Por quanto tempo você pode deixar o dinheiro investido sem precisar dele?', o: [['1', 'Menos de 1 ano'], ['2', '1 a 5 anos'], ['3', 'Mais de 5 anos']] },
  su_queda: { e: 0, t: 'l', p: 'Se a sua carteira caísse 15% em um mês, o que você faria?', r: 'Escolher', o: [['1', 'Resgataria tudo', 'não quero ver o valor cair'], ['2', 'Esperaria recuperar', 'mantenho e acompanho'], ['3', 'Aplicaria mais', 'aproveito o preço mais baixo']] },
  su_experiencia: { e: 0, t: 'l', p: 'Com quais investimentos você já tem experiência?', r: 'Escolher', o: [['1', 'Poupança e CDB', 'ou ainda não invisto'], ['2', 'Tesouro, fundos e FIIs'], ['3', 'Ações, opções e cripto']] },
  su_liquidez: { e: 0, t: 'l', p: 'Quanto do seu patrimônio pode ficar investido no longo prazo, sem você precisar resgatar?', r: 'Escolher', o: [['1', 'Até 25%'], ['2', 'De 25% a 50%'], ['3', 'Mais de 50%']] },
  // ---------- perfil comportamental (como o cliente prefere decidir e ser atendido) ----------
  pc_decisao: { e: 0, t: 'l', p: 'Para o Aramis conduzir a conversa do seu jeito, 4 perguntas rápidas. Numa decisão importante, você costuma:', r: 'Escolher', o: [['D', 'Decidir rápido', 'e seguir em frente'], ['I', 'Ouvir pessoas', 'e confiar na intuição'], ['S', 'Pensar com calma', 'e ouvir quem eu confio'], ['C', 'Analisar os números', 'e os detalhes antes']] },
  pc_reuniao: { e: 0, t: 'l', p: 'Numa reunião, você prefere:', r: 'Escolher', o: [['D', 'Direto ao ponto', 'as opções e a decisão'], ['I', 'Conversa leve', 'com exemplos e histórias'], ['S', 'Passo a passo', 'sem pressa e sem pressão'], ['C', 'Dados e comparativos', 'com números e documentos']] },
  pc_incomoda: { e: 0, t: 'l', p: 'O que mais te incomoda num atendimento?', r: 'Escolher', o: [['D', 'Perder tempo'], ['I', 'Atendimento frio', 'sem proximidade'], ['S', 'Pressão e mudanças', 'decisões no atropelo'], ['C', 'Informação incompleta', 'ou números que não fecham']] },
  pc_material: { e: 0, t: 'l', p: 'Como você prefere receber a proposta?', r: 'Escolher', o: [['D', 'Resumo de uma página', 'com a recomendação'], ['I', 'Áudio ou vídeo', 'explicando'], ['S', 'Explicação com calma', 'e tempo para pensar'], ['C', 'Relatório completo', 'planilha e detalhes']] },
  ex_objetivo: { e: 0, l: 'Objetivo no exterior', t: 'l', p: 'Investir no exterior tira parte do patrimônio da volatilidade do Brasil. O que você quer fazer?', r: 'Escolher', o: [['Dolarizar parte do patrimônio', 'Dolarizar o patrimônio', 'menos volatilidade do Brasil'], ['Ações e ETFs americanos', 'Ações e ETFs dos EUA'], ['Renda em dólar', 'Renda em dólar', 'dividendos, REITs e títulos americanos'], ['Proteção e sucessão fora', 'Proteção e sucessão', 'estrutura no exterior para a família']] },
  ex_valor: { e: 0, l: 'Valor para o exterior', t: 'l', p: 'Quanto você pensa em levar para o exterior?', r: 'Escolher', o: [['Até R$ 100 mil', 'Até R$ 100 mil'], ['R$ 100 a 500 mil', 'R$ 100 a 500 mil'], ['R$ 500 mil a 2 mi', 'R$ 500 mil a 2 mi'], ['Acima de R$ 2 mi', 'Acima de R$ 2 mi']] },
  ex_conta: { e: 0, l: 'Conta no exterior', t: 'b', p: 'Você já tem conta de investimentos fora do Brasil?', o: [['Não tenho', 'Não tenho'], ['Tenho em outra', 'Tenho em outra'], ['Tenho, quero comparar', 'Tenho, quero comparar']] },
  // móveis planejados (parceira LA CASA | Italínea)
  mv_ambientes: { e: 0, l: 'Ambientes', t: 'l', p: 'Com a parceira de móveis planejados, você começa a pagar só em 120 dias. Quais ambientes você quer planejar?', r: 'Escolher', o: [['Cozinha', 'Cozinha'], ['Dormitórios', 'Dormitórios'], ['Sala e home', 'Sala e home'], ['Banheiros', 'Banheiros'], ['Área gourmet', 'Área gourmet'], ['Escritório', 'Escritório'], ['Imóvel inteiro', 'Imóvel inteiro']] },
  mv_imovel: { e: 0, l: 'Imóvel', t: 'b', p: 'O imóvel onde os móveis vão ficar está…', o: [['Pronto', 'Pronto'], ['Na planta ou em obra', 'Na planta ou em obra'], ['Em reforma', 'Em reforma']] },
  mv_quando: { e: 0, l: 'Quando quer os móveis', t: 'b', p: 'Para quando você quer os móveis montados?', o: [['Até 3 meses', 'Até 3 meses'], ['De 3 a 12 meses', 'De 3 a 12 meses'], ['Mais de 1 ano', 'Mais de 1 ano']] },
  mv_valor: { e: 0, l: 'Investimento previsto', t: 'l', p: 'Quanto você pensa em investir no projeto?', r: 'Escolher', o: [['Até R$ 20 mil', 'Até R$ 20 mil'], ['R$ 20 a 35 mil', 'R$ 20 a 35 mil'], ['R$ 35 a 60 mil', 'R$ 35 a 60 mil'], ['Acima de R$ 60 mil', 'Acima de R$ 60 mil'], ['Ainda não sei', 'Ainda não sei']] },
  mv_planta: { e: 0, l: 'Planta e medidas', t: 'b', p: 'Você já tem a planta ou as medidas dos ambientes?', o: [['Tenho', 'Tenho'], ['Ainda não', 'Ainda não']] },
  // turma de investimentos
  ed_nivel: { e: 0, l: 'Nível', t: 'b', p: 'A turma tem 8 semanas, com aulas ao vivo, e ensina você a investir sozinho com a metodologia do Aramis. O investimento é de R$ 1.000, à vista ou parcelado no cartão. Como você está hoje?', o: [['Nunca investi', 'Nunca investi'], ['Só renda fixa', 'Só renda fixa'], ['Já invisto em bolsa', 'Já invisto na bolsa']] },
  ed_interesse: { e: 0, l: 'Quer aprender', t: 'l', p: 'O que você mais quer aprender?', r: 'Escolher', o: [['Economia e indicadores', 'Economia e indicadores'], ['Renda fixa e duration', 'Renda fixa e duration'], ['Análise fundamentalista', 'Análise fundamentalista'], ['Análise técnica', 'Análise técnica'], ['Day trade e swing trade', 'Day e swing trade'], ['Opções e termo', 'Opções e termo'], ['FIIs e fundos', 'FIIs e fundos'], ['Cripto e exterior', 'Cripto e exterior'], ['Holding, seguro e sucessão', 'Holding e sucessão'], ['Tudo, do zero', 'Tudo, do zero']] },
  ed_formato: { e: 0, l: 'Quer', t: 'b', p: 'Como prefere seguir?', o: [['Vaga na próxima turma', 'Quero uma vaga'], ['Saber as datas', 'Ver datas e valor'], ['Tirar dúvidas', 'Tirar dúvidas']] },
  retorno_escolha: { e: 0, t: 'b', p: () => recapitulacao() + '\n\nComo prefere seguir agora?', o: [['dani', 'Falar com a Dani'], ['aramis', 'Falar com o Aramis']] },
  retorno_assunto: { e: 0, t: 'l', p: 'Sobre qual assunto você quer falar? Pode ser um dos que já conversamos ou um novo.', r: 'Ver assuntos', o: () => {
    const ja = assuntosFalados();
    return ate10(Object.keys(FRENTES_INFO).sort((a, b) => ja.includes(b) - ja.includes(a)), ja).map(k => [k, FRENTES_INFO[k][2], ja.includes(k) ? '✓ já conversamos sobre isso' : FRENTES_INFO[k][1]]);
  } },
  retomar_imovel: { e: 0, t: 'b', p: () => 'Anotado tudo sobre ' + minuscula(lead.frente) + '. E o imóvel do anúncio que te trouxe aqui: quer seguir com ele também?', o: [['sim', 'Sim, o imóvel'], ['nao', 'Não, só isso']] },
  // compra e venda de empresas
  e_lado: { e: 0, l: 'Quer', t: 'b', p: 'Sobre empresas, você quer…', o: [['vender', 'Vender uma empresa'], ['comprar', 'Comprar uma empresa'], ['avaliar', 'Saber quanto vale']] },
  e_setor: { e: 0, l: 'Ramo', t: 'l', p: () => lead.ficha.e_lado === 'comprar' ? 'Que tipo de empresa você procura?' : 'Qual o ramo da empresa?', r: 'Escolher', o: [['Comércio', 'Comércio e varejo'], ['Serviços', 'Serviços'], ['Alimentação', 'Restaurante/alimentação'], ['Saúde', 'Saúde e estética'], ['Indústria', 'Indústria'], ['Tecnologia', 'Tecnologia'], ['Construção', 'Construção'], ['Outro', 'Outro ramo']] },
  e_valor: { e: 0, l: 'Valor', t: 'l', p: () => lead.ficha.e_lado === 'comprar' ? 'Quanto pretende investir na compra?' : 'Faturamento anual aproximado da empresa:', r: 'Escolher', o: () => lead.ficha.e_lado === 'comprar'
    ? [['ate500mil', 'Até R$ 500 mil'], ['500mila2mi', 'R$ 500 mil a 2 mi'], ['2a10mi', 'R$ 2 a 10 mi'], ['10mi+', 'Acima de R$ 10 mi']]
    : [['ate1mi', 'Até R$ 1 mi'], ['1a5mi', 'R$ 1 a 5 mi'], ['5a20mi', 'R$ 5 a 20 mi'], ['20mi+', 'Acima de R$ 20 mi'], ['nao_informar', 'Prefiro não dizer']] },
  e_prazo: { e: 0, l: 'Prazo', t: 'b', p: 'Em quanto tempo quer concluir?', o: [['6m', 'Até 6 meses'], ['6a12m', 'De 6 a 12 meses'], ['sem_pressa', 'Sem pressa']] },
  // encerramento
  x_motivo: { e: 0, t: 'l', p: 'Antes de encerrar, me ajuda a entender: o que pesou mais para você parar agora?', r: 'Escolher', o: [['parcela', 'O valor da parcela'], ['entrada', 'A entrada'], ['imovel', 'Não achei o imóvel'], ['momento', 'O momento da vida'], ['outro', 'Outro motivo'], ['encerrar_mesmo', 'Só quero encerrar']] },
  x_reflexao: { e: 0, t: 'b', p: () => ({
    parcela: 'Se a parcela ficasse perto do que você paga hoje de aluguel, você ainda pararia?',
    entrada: 'Daqui a um ano, você se vê ainda procurando ou já com a chave na mão, se o FGTS ou um parcelamento resolvesse a entrada?',
    imovel: 'Se o Aramis te mandasse só imóveis que batem com o que você descreveu, você daria mais uma olhada?',
    momento: 'Quando você se imagina morando no seu imóvel: daqui a 6 meses ou daqui a 2 anos?',
    outro: 'O que precisaria mudar para você voltar a procurar? Pode responder depois de escolher abaixo.',
  }[lead.ficha.x_motivo] || 'O que precisaria mudar para você voltar a procurar?'), o: [['retomar', 'Quero retomar'], ['pausar', 'Pausar por 6 meses'], ['encerrar_mesmo', 'Encerrar mesmo']] },
};

function dataLimite() {
  const d = new Date(agora); d.setDate(d.getDate() + CONFIG.diasBeneficio);
  return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
}


// ---------- filas de perguntas por objetivo ----------
const FILA = {
  comprar_anuncio: ['anuncio_imovel', 'uso', 'prazo', 'procura', 'moradia', 'estado_civil', 'moradores', 'pagamento', 'credito', 'simulacao', 'vida5', 'protecao', 'ordem', 'atendimento', 'docs', 'proposta_previa', 'clareza', 'ag@visita', 'ag@clareza'],
  comprar: ['local', 'local_sc', 'local_txt', 'bairros', 'tipo', 'dorms', 'vagas', 'faixa', 'extras', 'pronto', 'uso', 'prazo', 'procura', 'moradia', 'estado_civil', 'moradores', 'pagamento', 'credito', 'simulacao', 'vida5', 'protecao', 'ordem', 'atendimento', 'docs', 'clareza', 'ag@visita', 'ag@clareza'],
  venda: ['v_prazo', 'v_endereco', 'v_tipo', 'v_area', 'v_quartos', 'v_vagas', 'v_situacao', 'v_tem', 'v_fotos', 'v_outra', 'v_valor', 'v_exclusividade', 'v_autorizacao', 'v_vitrine', 'ag@fotos'],
  locacao_prop: ['v_prazo', 'v_endereco', 'v_tipo', 'v_area', 'v_quartos', 'v_vagas', 'v_situacao', 'v_tem', 'v_fotos', 'v_outra', 'v_valor', 'v_autorizacao', 'ag@fotos'],
  alugar_morar: ['local', 'local_sc', 'local_txt', 'bairros', 'tipo', 'dorms', 'vagas', 'extras', 'a_quando', 'moradores', 'a_maximo', 'ag@visita'],
  falar: ['k_assunto', 'k_cidade', 'k_canal', 'ag@reuniao'],
  outros: ['k_cidade', 'mais_frentes', 'k_canal', 'ag@reuniao'],
  // investigação de cada frente, antes do nome, da cidade e da agenda
  f_credito_analise: ['cr_tipo', 'fg_adesao', 'fg_saldo', 'cr_valor', 'cr_renda', 'cr_para'],
  f_protecao: ['s_tipo', 's_detalhe', 's_atual'],
  f_construtora: ['co_porte', 'co_precisa', 'co_estagio', 'co_vgv'],
  f_ia: ['ia_empresa', 'ia_solucao', 'ia_porte', 'ia_hoje', 'ia_futuro', 'ia_volume'],
  f_saude: ['sa_vidas', 'sa_atual', 'sa_motivo'],
  f_consorcio: ['cs_objetivo'],
  f_exterior: ['ex_objetivo', 'ex_valor', 'ex_conta', 'su_objetivo', 'su_prazo', 'su_queda', 'su_experiencia', 'su_liquidez'],
  f_educacao: ['ed_nivel', 'ed_interesse', 'ed_formato'],
  f_moveis: ['mv_ambientes', 'mv_imovel', 'mv_quando', 'mv_valor', 'mv_planta'],
  f_filhos: ['fi_quantos', 'fi_idades', 'fi_aprender', 'fi_acao'],
  f_vida: ['s_detalhe', 's_coberturas', 's_dependentes', 's_atual'],
  f_carros: ['car_lado', 'car_anuncio', 'car_marcas', 'car_modelo', 'car_meu', 'car_aluguel', 'car_uso_aluguel', 'car_valor', 'car_pagamento', 'car_prazo'],
  f_conserto: ['cz_aparelho', 'cz_problema', 'cz_onde', 'cz_urgencia'],
  f_jiujitsu: ['jj_para', 'jj_nivel', 'jj_objetivo', 'jj_local', 'jj_frequencia'],
  f_eventos: ['ev_tipo', 'ev_precisa', 'ev_comida', 'ev_pessoas', 'ev_data'],
  castro: ['c_tipo', 'c_quando', 'c_modalidade', 'k_cidade', 'mais_frentes', 'k_canal', 'ag@reuniao'],
  patrimonio: ['p_patrimonio', 'su_objetivo', 'su_prazo', 'su_queda', 'su_experiencia', 'su_liquidez', 'mais_frentes', 'k_canal', 'ag@reuniao'],
  empresas: ['e_lado', 'e_setor', 'e_valor', 'e_prazo', 'mais_frentes', 'k_canal', 'ag@reuniao'],
  final_compra: ['email_opcao', 'mais_frentes', 'comemoracao', 'livro'],
  final_simples: ['email_opcao', 'mais_frentes', 'livro'],
};

const PERGUNTAS_PERFIL = ['pc_decisao', 'pc_reuniao', 'pc_incomoda', 'pc_material'];
for (const k of Object.keys(FILA)) {
  if (k.startsWith('f_') || k.startsWith('final_')) continue;
  const pos = FILA[k].findIndex(q => ['k_canal', 'atendimento', 'ag@visita', 'ag@fotos', 'ag@reuniao'].includes(q));
  if (pos >= 0) FILA[k].splice(pos, 0, ...PERGUNTAS_PERFIL);
}
const SU_FAIXA = n => n <= 8 ? 'Conservador' : n <= 12 ? 'Moderado' : 'Arrojado';
function perfilInvestidor() {
  const f = lead.ficha, ks = ['su_objetivo', 'su_prazo', 'su_queda', 'su_experiencia', 'su_liquidez'];
  if (ks.some(k => f[k] == null)) return null;
  const n = ks.reduce((t, k) => t + (+f[k] || 0), 0);
  return { perfil: SU_FAIXA(n), pontos: n };
}
const DISC = { D: ['Dominante', 'direto e objetivo: opções claras e decisão rápida, sem rodeios'], I: ['Influente', 'próximo e entusiasmado: conversa leve, exemplos e histórias de clientes'], S: ['Estável', 'calmo e seguro: passo a passo, garantias e tempo para pensar, sem pressão'], C: ['Analítico', 'técnico: números, comparativos e documentação completa'] };
function perfilComportamental() {
  const f = lead.ficha, v = PERGUNTAS_PERFIL.map(k => f[k]).filter(Boolean);
  if (!v.length) return null;
  const cont = {}; v.forEach(x => cont[x] = (cont[x] || 0) + 1);
  const ord = Object.keys(cont).sort((a, b) => cont[b] - cont[a] || v.indexOf(a) - v.indexOf(b));
  const p = ord[0], s2 = ord[1] && cont[ord[1]] >= 1 && cont[ord[1]] < cont[p] + 1 && ord[1] !== p ? ord[1] : null;
  return { perfil: DISC[p][0], secundario: s2 ? DISC[s2][0] : null, como_conduzir: DISC[p][1], respostas: cont };
}

const TEXTO_ALAVANCAGEM = '*Alavancagem patrimonial com financiamento imobiliário*\n\nTrês movimentos:\n1. *Comprar abaixo do valor de mercado*, com financiamento. Exemplo: imóvel avaliado em R$ 280 mil, comprado por R$ 224 mil.\n2. *Morar no imóvel*: a parcela ocupa o lugar do aluguel e amortiza uma dívida sua, não o patrimônio de outra pessoa.\n3. *Vender pelo valor de mercado* quando fizer sentido, quitar o saldo do banco e usar a diferença como entrada do próximo imóvel.\n\nCada ciclo aumenta o seu patrimônio líquido e sobe o padrão do imóvel seguinte.\n\nO que decide se funciona é a conta, feita antes da compra: desconto real sobre o valor de mercado, ITBI e cartório, custo do financiamento, prazo de venda e imposto sobre o ganho. É essa conta que o Aramis faz com você no diagnóstico.\n\n_Exemplo ilustrativo. Crédito sujeito a análise do banco; o resultado depende dos preços de compra e de venda._';
const TEXTO_BENEFICIO_CARRO = 'Prometi no começo, e aqui está o benefício de quem compra o carro com o Aramis: *3 lavagens com 50% de desconto* na lavagem de carros parceira.\n\nO benefício é seu assim que a compra do carro for concluída. O Aramis te passa os detalhes para agendar a primeira lavagem.';
const TEXTO_BENEFICIO_DIRETO = 'E se o seu assunto for comprar um imóvel: na última mensagem você conhece o que só quem compra com o Aramis recebe, um benefício que vale apenas para quem conclui o diagnóstico e fecha a compra em até 90 dias.';
const TEXTO_BENEFICIO = 'E na última mensagem você conhece o que só quem compra um imóvel com o Aramis recebe: um benefício que vale apenas para quem conclui o diagnóstico e fecha a compra em até 90 dias. São 5 etapas, cerca de 4 minutos.';

// Responsável de cada frente no time do Aramis (aparece no alerta, no CRM e na pauta interna)
const RESPONSAVEL = { imoveis: 'Felipe', f_credito_analise: 'Gustavo e Rebeca', f_clareza: 'Aramis', f_protecao: 'Juliane', f_patrimonio: 'Vanius, com Antony e Diullyan', f_fundos: 'Thiago', f_construtora: 'Felipe e Gustavo', f_ia: 'Adelson, com Tixa, Rodrigo e Filipe', f_filhos: 'Marketing (Jornada do Saber)', f_saude: 'Amanda', f_castro: 'Mendes e Rogers', f_empresas: 'Paulo e Gustavo', f_consorcio: 'Gustavo e Rebeca', f_exterior: 'Vanius e Paulo (parceira Avenue)', f_educacao: 'Aramis (turma)', f_moveis: 'Aramis (parceira LA CASA | Italínea)' , f_vida: 'Juliane', f_alavancagem: 'Felipe e Gustavo', f_carros: 'Aramis', f_conserto: 'CAAL Assistência Técnica', f_eventos: 'Aramis (parceiros de segurança e comida)' , f_jiujitsu: 'Aramis (professor parceiro de jiu-jitsu)' };

// ---------- leitura da resposta ----------
function opcoesDe(id) { const q = Q[id]; if (!q || !q.o) return []; return typeof q.o === 'function' ? q.o() : q.o; }
function rotulo(id, valor) { const op = opcoesDe(id).find(o => o[0] === valor); return op ? op[1] : valor; }
// escolha múltipla: aceita números da lista (1, 3, 5), nomes da lista e, se livre=true, nomes fora da lista
function escolhaMultipla(valor, itens, livre) {
  const t = String(valor || ''), tl = t.toLowerCase(), esc = [];
  (tl.match(/\d+/g) || []).forEach(n => { const x = itens[+n - 1]; if (x && !esc.includes(x)) esc.push(x); });
  // nomes mais longos primeiro, e o trecho reconhecido sai do texto ("casa em condomínio" não conta também como "casa")
  let resto = tl;
  [...itens].sort((a, b) => b.length - a.length).forEach(x => {
    const re = new RegExp('(^|[^a-zà-ÿ])' + x.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-zà-ÿ])');
    if (x.length > 2 && re.test(resto)) { if (!esc.includes(x)) esc.push(x); resto = resto.replace(re, '$1 $2'); }
  });
  if (livre) t.split(/,|;|\n|\be\b/).map(x => x.trim()).filter(x => x && !/^\d+$/.test(x) && !itens.some(i => i.toLowerCase() === x.toLowerCase())).forEach(x => {
    // nome parcial ("Moinhos") vira o item da lista ("Moinhos de Vento")
    const xl = x.toLowerCase(), par = x.length >= 4 ? itens.filter(i => i.toLowerCase().startsWith(xl)) : [];
    const v = par.length === 1 ? par[0] : x;
    if (!esc.some(e => e.toLowerCase() === v.toLowerCase())) esc.push(v);
  });
  return esc;
}
const TIPOS_IMOVEL = ['Apartamento', 'Casa', 'Casa em condomínio', 'Cobertura', 'Sala comercial', 'Terreno'];
const listaNumerada = itens => itens.map((x, i) => (i + 1) + '. ' + x).join('\n');
function textoPergunta(id) { const q = Q[id]; return typeof q.p === 'function' ? q.p() : q.p; }

function respostaValida(id) {
  const q = Q[id];
  if (!q) return null;
  if (q.t === 'loc') {
    if (msg.tipo === 'location') return msg.texto || 'localização recebida';
    if (msg.respostaId === 'depois') return 'informar na ligação';
    return (msg.texto || '').trim() || null;
  }
  if (q.t === 't') {
    if (msg.respostaId && q.b && q.b.some(o => o[0] === msg.respostaId)) return q.b.find(o => o[0] === msg.respostaId)[1];
    if (msg.tipo === 'image') return '[foto recebida]';
    if (msg.tipo === 'audio') return '[áudio recebido: ouvir no WhatsApp]';
    return (msg.texto || '').trim() || null;
  }
  const ops = opcoesDe(id);
  if (msg.respostaId && ops.some(o => o[0] === msg.respostaId)) return msg.respostaId;
  // aceita o texto digitado igual a uma opção
  const t = (msg.texto || '').trim().toLowerCase();
  const achou = ops.find(o => o[1].toLowerCase() === t || o[0].toLowerCase() === t);
  return achou ? achou[0] : null;
}

function perguntar(id) {
  const q = Q[id];
  const etapa = (typeof q.e === 'function' ? q.e() : q.e) || 0;
  const parte = lead.ficha._parte ? lead.ficha._parte + ' · ' : '';
  const topo = etapa ? parte + 'Etapa ' + etapa + ' de 5 · ' + ETAPAS[etapa - 1] : null;
  const corpo = textoPergunta(id);
  if (q.t === 'loc') { pedirLocalizacao((topo ? topo + '\n\n' : '') + corpo); botoes('Se preferir, o endereço fica para a ligação com o Aramis.', [['depois', 'Informo na ligação']]); }
  else if (q.t === 't' && q.b) {
    const full = (topo ? topo + '\n\n' : '') + corpo;
    // corpo de botões tem limite de 1024 caracteres: listas longas vão em texto, e os botões logo abaixo
    if (full.length > 1000) { texto(full); botoes('Responda acima com os números ou toque abaixo:', q.b); }
    else botoes(full, q.b);
  }
  else if (q.t === 't') texto((topo ? topo + '\n\n' : '') + corpo);
  else if (q.t === 'b') botoes(corpo, opcoesDe(id), topo);
  else {
    // o WhatsApp mostra até 10 linhas: listas maiores vão em páginas de 9 + "Ver mais opções"
    const ops = opcoesDe(id), pg = (lead.ficha._pg || {})[id] || 0, porPag = 9, total = Math.ceil(ops.length / porPag);
    if (ops.length <= 10) lista(corpo, q.r || 'Escolher', ops, topo);
    else {
      const ini = (pg % total) * porPag, pagina = ops.slice(ini, ini + porPag);
      const prox = (pg % total) + 1 < total;
      lista(corpo + '\n\n(Página ' + ((pg % total) + 1) + ' de ' + total + ')', q.r || 'Escolher', pagina.concat([prox ? ['__mais', 'Ver mais opções ➜', 'página ' + ((pg % total) + 2) + ' de ' + total] : ['__mais', '↩ Voltar ao início', 'página 1 de ' + total]]), topo);
    }
  }
  lead.etapa = id;
  lead.ficha._ultima_etapa_num = etapa;
}

function proximo() {
  while (lead.fila.length) {
    const id = lead.fila.shift();
    if (pular(id)) continue;
    // perfil comportamental: entra em qualquer caminho, logo antes do canal de contato ou do agendamento
    if (['k_canal', 'atendimento', 'ag@visita', 'ag@fotos', 'ag@reuniao'].includes(id) && PERGUNTAS_PERFIL.some(q => lead.ficha[q] == null)) {
      lead.fila.unshift(...PERGUNTAS_PERFIL.filter(q => lead.ficha[q] == null), id);
      continue;
    }
    if (id.startsWith('ag@')) {
      const f = lead.ficha; f._ctx = id.slice(3); f.ag = f.ag || {}; f.ag[f._ctx] = []; f._ag_off = 0;
      if (diasLivres().length < 2) { texto('A agenda do Aramis está cheia nos próximos dias. Ele mesmo te chama para combinar o melhor horário.'); continue; }
      f._ag_off = 0; f._ag_dia = null;
      lead.fila.unshift('ag_dia'); continue;
    }
    const etapaNova = (typeof Q[id].e === 'function' ? Q[id].e() : Q[id].e) || 0;
    if (etapaNova >= 2 && etapaNova > (lead.ficha._ultima_etapa_num || 0) && LEMBRETE[etapaNova] && lead.ficha._lembrete !== etapaNova) {
      lead.ficha._lembrete = etapaNova;
      texto(typeof LEMBRETE[etapaNova] === 'function' ? LEMBRETE[etapaNova]() : LEMBRETE[etapaNova]);
    }
    perguntar(id);
    return true;
  }
  return false;
}

// regras de pulo e de ramificação
function pular(id) {
  const f = lead.ficha;
  if ((id.startsWith('pc_') || id.startsWith('su_')) && f[id] != null) return true;
  if (id.startsWith('fg_') && f.cr_tipo !== 'Antecipação do FGTS') return true;
  if (['cr_valor', 'cr_renda'].includes(id) && f.cr_tipo === 'Antecipação do FGTS') return true;
  if (id === 'simulacao' && f.credito && f.credito !== 'nao') return true;
  if (['credito', 'simulacao', 'ordem'].includes(id) && f._avista) return true;
  if (id === 'ordem' && f.credito && f.credito !== 'nao') return true;
  if (id === 'proposta_previa' && (f.avista_proposta || f.pagamento === 'Proposta' || !temImovelAnuncio())) return true;
  if (['atendimento', 'ag@visita'].includes(id) && f.visita_apos_analise) return true;
  if (id === 'ag@clareza' && f.clareza !== 'sim') return true;
  if (id === 'clareza' && f.clareza != null) return true;
  if (id.startsWith('ag@') && ((f.ag || {})[id.slice(3)] || []).length) return true;
  if (id === 'fu_sim_oferta' && f._sim) return true;
  if (id === 's2_valor' && precoAnuncio() && lead.ficha.anuncio_imovel !== 'outro') return true;
  if (id === 's2_fgts' && (f.s2_fgts3 === 'nao' || f.s2_outro === 'sim')) return true;
  if (id === 's2_compradores' && ['Casado(a)'].includes(f.estado_civil)) { f.s2_compradores = f.conjuge_renda === 'sim' ? 'sim' : 'nao'; return true; }
  if (id === 'faixa' && f._sim && !f._sim.erro) return true;
  if (id === 'local_sc' && f.local !== 'Santa Catarina') return true;
  if (id === 'local_txt' && (!['Outra cidade do RS', 'Outro estado', 'Outra cidade de SC'].includes(f.local) || f.local_outro)) return true;
  if (id === 'uso' && f.uso) return true;
  if (id === 'ev_comida' && f.ev_precisa === 'Segurança') return true;
  const compraCarro = ['Comprar', 'Trocar'].includes(f.car_lado);
  if (id === 'car_pagamento' && !compraCarro) return true;
  if (id === 'car_anuncio' && (!compraCarro || !(lead.origem === 'anuncio' && f._frente_anuncio === 'f_carros'))) return true;
  if (id === 'car_marcas' && (!compraCarro || f.car_anuncio === 'este' || (f._marcas || []).length)) return true;
  if (id === 'car_modelo' && (!compraCarro || f.car_anuncio === 'este')) return true;
  if (id === 'car_meu' && f.car_lado === 'Comprar') return true;
  if (['car_aluguel', 'car_uso_aluguel'].includes(id) && f.car_lado !== 'Alugar') return true;
  if (id === 'car_valor' && (f.car_lado === 'Alugar' || f.car_anuncio === 'este')) return true;
  if (id === 's_dependentes' && f.s_tipo !== 'Seguro de vida') return true;
  if (id === 's_coberturas' && f.s_tipo !== 'Seguro de vida') return true;
  if (id === 'ag@reuniao' && f.k_canal === 'visita') return true;
  if (id === 'k_cidade' && lead.frente === 'f_filhos') return true;
  if (id === 'docs' && (f._avista || (f.credito && f.credito !== 'nao'))) return true;
  if (id === 'dorms' && (f._tipos || [f.tipo]).every(x => ['Sala comercial', 'Terreno'].includes(x))) return true;
  if (id === 'moradores' && f.uso === 'Investir') return true;
  return false;
}

function aposResposta(id, valor) {
  const f = lead.ficha;
  const inserir = arr => { lead.fila = arr.concat(lead.fila); };
  switch (id) {
    case 'objetivo':
    case 'objetivo_anuncio':
      return iniciarObjetivo(valor);
    case 'objetivo_frente':
      if (valor === 'frente_anuncio') return iniciarFrente(lead.frente);
      return iniciarObjetivo(valor);
    case 'outros':
      return iniciarFrente(valor);
    case 'retomar_imovel':
      f._voltou_imovel = true;
      if (valor === 'sim') {
        f.frentes_extra = [...new Set((f.frentes_extra || []).concat(lead.frente))];
        lead.frente = 'imoveis'; lead.objetivo = 'comprar';
        texto('Perfeito. Agora o imóvel do anúncio.');
        lead.fila = FILA.comprar_anuncio.slice();
      } else lead.fila = ['mais_frentes', 'k_canal', 'ag@reuniao'];
      return;
    case 'retorno_escolha':
      if (valor === 'aramis') {
        lead.status = 'humano'; lead.fila = []; acao = 'pausar_cadencia';
        const pc = prometerContato();
        texto('Combinado. Já avisei o Aramis que você quer falar com ele.' + (pc ? ' Previsão de contato: *' + pc.texto + '*.' : '') + ' Ele te responde por aqui.');
        alerta = montarAlerta('Cliente voltou e quer falar com você');
        return 'fim';
      }
      inserir(['retorno_assunto']);
      return;
    case 'retorno_assunto': {
      // guarda o atendimento anterior e começa o diagnóstico do assunto escolhido
      const data = rotuloDia(diaISO(0)).replace(/^(hoje|amanhã), /, '');
      const hist = (f._historico || []).slice();
      const guardar = (k, resumo) => { if (k && FRENTES_INFO[k] && !hist.some(h => h.frente === k)) hist.push({ frente: k, nome: FRENTES[k], data, resumo }); };
      guardar(lead.frente, rotuloFicha());
      (f.frentes_extra || []).forEach(k => guardar(k, 'Incluído no fim do atendimento de ' + (FRENTES[lead.frente] || 'outro assunto') + '.'));
      lead.ficha = { _historico: hist, _retorno: true };
      lead.objetivo = null; lead.etapa = 'retorno_assunto';
      texto('Perfeito, vamos falar de ' + minuscula(valor) + '.');
      if (valor === 'imoveis') { lead.frente = 'imoveis'; lead.fila = ['objetivo']; }
      else iniciarFrente(valor);
      return;
    }
    case 'mais_frentes':
      if (valor === 'ver' && frentesParaIncluir().length) inserir(['mais_frentes_lista']);
      return;
    case 'mais_frentes_lista': {
      if (/nenhum/i.test(valor)) return;
      const ks = frentesParaIncluir(), nomes = ks.map(k => FRENTES[k]);
      const esc = escolhaMultipla(valor, nomes, false).map(n => ks[nomes.indexOf(n)]);
      if (!esc.length) { texto('Não consegui ler. Responda com os números da lista, separados por vírgula.'); inserir(['mais_frentes_lista']); return; }
      f.frentes_extra = [...new Set((f.frentes_extra || []).concat(esc))];
      texto('Anotado: ' + esc.map(k => minuscula(k)).join(', ') + '. Esses assuntos entram na pauta da sua conversa com o Aramis.');
      return;
    }
    case 'avista_proposta':
      if (valor === 'proposta' && temImovelAnuncio()) inserir(['proposta_valor', 'proposta_chance']);
      return;
    case 'su_liquidez': {
      const pi = perfilInvestidor();
      if (pi) texto('Pelo que você respondeu, o seu perfil preliminar de investidor é *' + pi.perfil + '*. A análise oficial de perfil (suitability) é feita na instituição, antes de qualquer recomendação.');
      return;
    }
    case 'proposta_valor':
      if (valorOferta(+valor)) f.proposta_reais = valorOferta(+valor);
      return;
    case 'proposta_chance':
      texto('Anotado. O Aramis leva a sua proposta ao proprietário e te dá o retorno.');
      return;
    case 'k_canal':
      if (valor === 'visita') inserir(['ag@visita']);
      return;
    case 'email_opcao':
      if (valor === 'sim') inserir(['email']);
      return;
    case 'consorcio_valor': inserir(['consorcio_status']); return;
    case 'cs_objetivo':
      if (valor.startsWith('Carta nova')) inserir(['cs_credito', 'cs_parcela', 'cs_quando', 'cs_lance']);
      else if (valor === 'Vender carta contemplada') { texto('Na venda, quem compra paga a você um valor pelo que você já pagou (o ágio) e assume as parcelas que faltam. A transferência é feita com a aprovação da administradora.'); inserir(['cs_bem', 'cs_credito', 'cs_pago', 'cs_adm', 'cs_prazo']); }
      else inserir(['cs_bem', 'cs_credito', 'cs_entrada', 'cs_prazo']);
      return;
    case 'extras': {
      // aceita números (1, 3, 5), nomes ou o botão "Nada específico"
      const t = String(valor).toLowerCase();
      let esc = [];
      if (/nada/.test(t)) esc = ['Nada específico'];
      else {
        (t.match(/\d+/g) || []).forEach(n => { const x = EXTRAS[+n - 1]; if (x && !esc.includes(x)) esc.push(x); });
        EXTRAS.forEach(x => { if (t.includes(x.toLowerCase()) && !esc.includes(x)) esc.push(x); });
      }
      if (!esc.length) { texto('Não consegui ler. Responda só com os números da lista, separados por vírgula. Por exemplo: 1, 3, 5'); inserir(['extras']); return; }
      f._extras = esc; f.extras = esc.join(', ');
      if (esc[0] !== 'Nada específico') texto('Anotado: ' + f.extras.toLowerCase() + '.');
      return;
    }
    case 'local':
      f._bairros = []; f.bairros = null; f.local_outro = null;
      return;
    case 'car_marcas': {
      if (/qualquer|tanto faz|todas/i.test(valor)) { f._marcas = ['Qualquer marca']; f.car_marcas = 'Qualquer marca'; return; }
      const esc = escolhaMultipla(valor, MARCAS.filter(m => m !== 'Outra marca'), true);
      if (!esc.length) { texto('Não consegui ler. Responda com os números da lista, separados por vírgula, ou escreva o nome da marca.'); inserir(['car_marcas']); return; }
      f._marcas = esc; f.car_marcas = esc.join(', ');
      texto('Anotado: ' + f.car_marcas + '.');
      return;
    }
    case 'local_sc':
      f.local = valor; f._uf = 'SC';
      return;
    case 'local_txt':
      f.local_outro = valor + (f.local === 'Outra cidade de SC' && !/\bsc\b/i.test(valor) ? ', SC' : f.local === 'Outra cidade do RS' && !/\brs\b/i.test(valor) ? ', RS' : '');
      return;
    case 'uso':
      if (valor === 'Alavancagem') texto(TEXTO_ALAVANCAGEM);
      return;
    case 'bairro_txt': {
      const novos = String(valor).split(/,|;| e /).map(x => x.trim()).filter(Boolean);
      f._bairros = [...new Set((f._bairros || []).concat(novos))]; f.bairros = f._bairros.join(', ');
      if (f._bairros.length < 6) inserir(['bairros_mais']);
      return;
    }
    case 'tipo': {
      if (/tanto faz|qualquer/i.test(valor)) { f._tipos = ['Casa', 'Apartamento']; f.tipo = 'Casa ou apartamento'; return; }
      const esc = escolhaMultipla(valor, TIPOS_IMOVEL, false);
      if (!esc.length) { texto('Não consegui ler. Responda com os números da lista, separados por vírgula.'); inserir(['tipo']); return; }
      f._tipos = esc; f.tipo = esc.join(', ');
      texto('Anotado: ' + f.tipo.toLowerCase() + '.');
      return;
    }
    case 'bairros': {
      if (/tanto faz|qualquer|todos/i.test(valor)) { f._bairros = ['Tanto faz']; f.bairros = 'Tanto faz'; return; }
      const esc = escolhaMultipla(valor, CONFIG.bairros[f.local] || [], true);
      if (!esc.length) { texto('Não consegui ler. Responda com os números da lista, separados por vírgula, ou escreva os nomes dos bairros.'); inserir(['bairros']); return; }
      f._bairros = esc; f.bairros = esc.join(', ');
      texto('Anotado: ' + f.bairros + '.');
      return;
    }
    case 'bairros_mais':
      if (valor === 'sim') inserir(['bairros']);
      return;
    case 'fi_acao':
      if (valor === 'Cadastrar agora') {
        texto(linkOk(CONFIG.linkJornada) ? 'Aqui está o acesso da Jornada do Saber: ' + CONFIG.linkJornada + '\n\nDepois do cadastro, é só entrar e começar.' : 'Ótimo! O Aramis te envia o acesso da Jornada do Saber por aqui e explica como começar com cada criança.');
        lead.fila = ['mais_frentes'];
      }
      return;
    case 's_tipo': if (valor === 'Seguro de vida') inserir(['s_coberturas', 's_dependentes']); return;
    case 'ordem':
      if (valor === 'analise_antes') { f.visita_apos_analise = true; texto('Combinado. Assim que a análise sair, o Aramis te chama para marcar a visita.'); }
      return;
    case 'ag_dia':
      if (valor === 'mais') { f._ag_off = f._ag_prox || ((f._ag_off || 0) + 7); inserir(['ag_dia']); return; }
      f._ag_dia = valor.slice(2); inserir(['ag_hora']);
      return;
    case 'ag_hora': {
      if (valor === 'outro_dia') { f._ag_dia = null; inserir(['ag_dia']); return; }
      const o = { dia: f._ag_dia, hora: valor.slice(2) };
      f.ag[f._ctx] = [o]; f._ag_off = 0;
      const nome = CTX[f._ctx]();
      texto('Agendado: *' + nome.charAt(0).toLowerCase() + nome.slice(1) + '*, ' + rotuloDia(o.dia) + ', às ' + o.hora + '.\n\n' +
        (f._ctx === 'visita' ? 'O Aramis organiza a visita com o proprietário do imóvel e confirma com você por WhatsApp e ligação.'
          : f.k_canal === 'ligacao' && f._ctx === 'reuniao' ? 'O Aramis te liga nesse horário, neste mesmo número.'
          : 'O Aramis confirma com você por WhatsApp e ligação.'));
      return;
    }
    case 'p_patrimonio':
      if (lead.frente === 'f_fundos' && ['ate1mi', '1a5mi'].includes(valor)) texto('O fundo exclusivo é indicado a partir de R$ 5 milhões. Para o seu patrimônio, o Aramis te mostra a estrutura que faz mais sentido.');
      if (['5a20mi', '20mi+'].includes(valor)) f.perfil_fundo = true;
      return;
    case 'e_lado':
      if (valor === 'vender') texto('Tudo em sigilo: o nome da empresa só é revelado a compradores com capacidade comprovada e depois de um acordo de confidencialidade.');
      return;
    case 'anuncio_imovel':
      if (valor === 'parecidos') inserir(['local', 'local_sc', 'local_txt', 'bairros', 'tipo', 'dorms', 'vagas', 'faixa', 'extras']);
      if (valor === 'outro') texto('Combinado. Me diz o que você procura e o Aramis separa até 10 opções de casas ou apartamentos.');
      if (valor === 'outro') inserir(['local', 'local_sc', 'local_txt', 'bairros', 'tipo', 'dorms', 'vagas', 'faixa', 'extras', 'pronto']);
      return;
    case 'moradia':
      if (valor === 'aluguel') inserir(['aluguel_valor']);
      if (valor === 'proprio' && lead.objetivo === 'comprar') inserir(['usar_imovel']);
      return;
    case 'usar_imovel':
      if (valor === 'sim') { lead.objetivo = 'vender_comprar'; f.pagamento_imovel = true; lead.fila = lead.fila.concat([]); f._adicionar_venda = true; }
      return;
    case 'estado_civil':
      if (valor === 'Casado(a)') inserir(['conjuge_renda']);
      return;
    case 'pagamento':
      if (valor === 'Proposta') inserir(['proposta_aberta', 'proposta_chance']);
      if (valor === 'À vista' || valor === 'À vista com consórcio') { f._avista = true; if (temImovelAnuncio()) inserir(['avista_proposta']); }
      if (valor === 'Consórcio' || valor === 'À vista com consórcio') inserir(['consorcio_valor']);
      return;
    case 'simulacao':
      if (valor === 'sim') inserir(['s2_valor', 's2_nasc', 's2_renda', 's2_fgts3', 's2_outro', 's2_subsidio', 's2_compradores', 's2_entrada', 's2_fgts']);
      return;
    case 'fu_escolha': return iniciarFollowup(valor);
    case 'mv_imovel': case 'mv_quando':
      if (!f._mv_futura && (valor === 'Na planta ou em obra' || valor === 'Mais de 1 ano')) { f._mv_futura = true; texto('Para o seu caso existe a venda futura: você fecha o projeto agora e a entrega fica para quando o imóvel estiver pronto.'); }
      return;
    case 'mv_valor':
      if (['R$ 35 a 60 mil', 'Acima de R$ 60 mil'].includes(valor)) texto('Nessa faixa, o seu projeto tem direito a um benefício exclusivo, que o Aramis apresenta na conversa, e você começa a pagar em 120 dias.');
      else if (valor === 'R$ 20 a 35 mil') texto('Um detalhe: a partir de R$ 35.000, o projeto ganha um benefício exclusivo, que o Aramis apresenta na conversa. E em qualquer valor você começa a pagar em 120 dias.');
      else texto('Em qualquer valor você começa a pagar em 120 dias. A partir de R$ 35.000, o projeto ainda ganha um benefício exclusivo.');
      return;
    case 'fu_sim_oferta':
      if (valor === 'sim') inserir(['s2_valor', 's2_nasc', 's2_renda', 's2_fgts3', 's2_outro', 's2_subsidio', 's2_compradores', 's2_entrada', 's2_fgts']);
      return;
    case 's2_valor': {
      if (msg.respostaId === 'nao_sei') { f._sim_valor = null; return; }
      const v = lerValor(valor);
      if (!v || v < 30000) { lead.fila.unshift('s2_valor'); texto('Não consegui ler o valor. Escreva só o número, por exemplo 300000, ou toque em "Ainda não sei".'); }
      else f._sim_valor = v;
      return;
    }
    case 's2_nasc': {
      const id_ = lerIdade(valor);
      if (id_ == null) { lead.fila.unshift('s2_nasc'); texto('Não consegui ler a data. Escreva no formato dia/mês/ano, por exemplo 15/03/1988.'); }
      else f._sim_idade = id_;
      return;
    }
    case 's2_renda': {
      const v = lerValor(valor);
      if (!v || v < 500) { lead.fila.unshift('s2_renda'); texto('Não consegui ler a renda. Escreva só o número, por exemplo 8500.'); }
      else f._sim_renda = v;
      return;
    }
    case 's2_entrada': case 's2_fgts': {
      const bid = msg.respostaId; const v = (bid === '0' || bid === 'nao_sei') ? 0 : lerValor(valor);
      if (bid === 'nao_sei') f._fgts_nao_sei = true;
      if (v == null) { lead.fila.unshift(id); texto('Não consegui ler o valor. Escreva só o número, por exemplo 25000, ou toque no botão.'); return; }
      f[id === 's2_entrada' ? '_sim_entrada' : '_sim_fgts'] = v;
      if (id === 's2_fgts' || f.s2_fgts3 === 'nao' || f.s2_outro === 'sim') {
        const r = simular(); f._sim = r;
        texto(textoSimulacao(r));
        if (!r.erro && r.recursos === 0) inserir(['s2_clareza']);
        else if (f._fu) inserir(['s2_depois']);
      }
      return;
    }
    case 's2_clareza':
      f.clareza = valor;
      if (valor === 'sim') inserir(['ag@clareza']);
      else texto('Combinado. Quando quiser, é só escrever CLAREZA aqui que eu marco com o Aramis.');
      return;
    case 's2_depois':
      if (valor === 'visita') inserir(['local', 'local_sc', 'local_txt', 'bairros', 'tipo', 'dorms', 'ag@visita'].filter(q => q.startsWith('ag@') || f[q] == null));
      if (valor === 'credito') { f.visita_apos_analise = true; inserir(['estado_civil', 'docs']); }
      if (valor === 'clareza') { f.clareza = 'sim'; inserir(['ag@clareza']); }
      if (valor === 'aramis') inserir(['k_canal', 'ag@reuniao']);
      return;
    case 'protecao':
      if (valor !== 'sim') { f.etiqueta_seguro = true; texto('Isso tem solução e custa pouco perto do imóvel. Na visita o Aramis te mostra como a parcela fica protegida, e já cota o seguro residencial do imóvel novo.'); }
      return;
    case 'docs':
      if (valor === 'enviar') texto('Pode mandar as fotos aqui mesmo, aos poucos. O RG e o comprovante de renda já adiantam muito.');
      return;
    case 'proposta_previa':
      if (valor === 'sim') inserir(['proposta_aberta', 'proposta_chance']);
      return;
    case 'livro':
      if (valor === 'comprar') texto(linkOk(CONFIG.linkCompraLivro) ? 'Aqui está o link do livro completo, Engenharia Patrimonial: ' + CONFIG.linkCompraLivro : 'Anotado! O Aramis te envia o link do livro completo por aqui.');
      if (valor === 'capitulo') {
        if (linkOk(CONFIG.pdfCapitulo)) enviar.push({ type: 'document', document: { link: CONFIG.pdfCapitulo, filename: 'Engenharia Patrimonial - Capitulo 1.pdf', caption: 'Aqui está o primeiro capítulo do livro Engenharia Patrimonial, grátis. Boa leitura!' + (linkOk(CONFIG.linkCompraLivro) ? '\n\nO livro completo: ' + CONFIG.linkCompraLivro : '') } });
        else if (linkOk(CONFIG.linkLivro)) texto('Aqui está o primeiro capítulo, grátis: ' + CONFIG.linkLivro);
        else texto('Anotado! O Aramis te envia o primeiro capítulo por aqui.');
      }
      return;
    case 'v_exclusividade':
      if (valor === 'entender') f.explicar_exclusividade = true;
      return;
    case 'email':
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) { lead.email = valor; } else { lead.fila.unshift('email'); texto('Esse e-mail parece incompleto. Pode conferir? Se preferir, escreva PULAR.'); }
      if (/^pular$/i.test(valor.trim())) { lead.fila.shift(); }
      return;
    case 'x_motivo':
      if (valor === 'encerrar_mesmo') return encerrar();
      inserir(['x_reflexao']);
      return;
    case 'x_reflexao':
      if (valor === 'retomar') { lead.status = 'humano'; acao = 'pausar_cadencia'; texto('Que bom. O Aramis vai falar com você o mais rápido possível.'); alerta = montarAlerta('Cliente desistiu de encerrar e quer retomar'); lead.fila = []; return 'fim'; }
      if (valor === 'pausar') { lead.status = 'pausado'; lead.aba = 'Pausados'; acao = 'pausar_6m'; const d = new Date(agora); d.setMonth(d.getMonth() + 6); lead.pausado_ate = d.toISOString().slice(0, 10); texto('Combinado. O atendimento fica pausado e o Aramis volta a falar com você em 6 meses. Se quiser antes, é só escrever aqui.'); lead.fila = []; return 'fim'; }
      return encerrar();
  }
}

function encerrar() {
  lead.status = 'encerrado'; lead.aba = 'Encerrados'; lead.motivo_encerramento = lead.ficha.x_motivo || 'sem motivo informado';
  acao = 'encerrar'; lead.fila = [];
  texto('Atendimento encerrado. Obrigado pelo seu tempo. Se um dia quiser retomar, é só escrever aqui.');
  return 'fim';
}

function iniciarFollowup(v) {
  const f = lead.ficha; f._fu = true; f.fu_escolha = v;
  lead.frente = 'imoveis'; lead.objetivo = 'comprar';
  if (v === 'fu_visita') lead.fila = ['local', 'local_sc', 'local_txt', 'bairros', 'tipo', 'dorms', 'faixa', 'ag@visita', 'fu_sim_oferta'];
  else if (v === 'fu_sim') lead.fila = ['s2_valor', 's2_nasc', 's2_renda', 's2_fgts3', 's2_outro', 's2_subsidio', 's2_compradores', 's2_entrada', 's2_fgts'];
  else if (v === 'fu_credito') { f.visita_apos_analise = true; lead.fila = ['estado_civil', 'docs']; }
  else if (v === 'fu_troca') { iniciarObjetivo('vender_comprar'); lead.fila = lead.fila.filter(q => !['comemoracao', 'livro'].includes(q)); }
  else { iniciarObjetivo('falar'); }
}

function iniciarFrente(frente) {
  if (!lead.ficha._frente_entrada && frente !== 'imoveis') lead.ficha._frente_entrada = frente;
  lead.frente = frente;
  if (frente === 'imoveis') { lead.fila = ['objetivo']; return; }
  if (frente === 'f_alavancagem') { iniciarObjetivo('alavancagem'); return; }
  if (frente === 'f_vida') lead.ficha.s_tipo = 'Seguro de vida';
  if (frente === 'f_empresas') { lead.objetivo = 'empresas'; lead.fila = FILA.empresas.slice(); }
  else if (frente === 'f_castro') { lead.objetivo = 'castro'; lead.fila = FILA.castro.slice(); }
  else if (frente === 'f_fundos' || frente === 'f_patrimonio') { lead.objetivo = 'patrimonio'; lead.fila = FILA.patrimonio.slice(); }
  else { lead.objetivo = 'outros'; lead.fila = (FILA[frente] || []).concat(['k_cidade', 'mais_frentes', 'k_canal', 'ag@reuniao']); }
  // veio pelo anúncio de imóvel e escolheu outra frente: trata a frente e depois volta ao imóvel
  if (lead.ficha._frente_anuncio === 'imoveis' && !lead.ficha._voltou_imovel) {
    lead.fila = lead.fila.filter(q => !['mais_frentes', 'k_canal', 'ag@reuniao'].includes(q)).concat(['retomar_imovel']);
    texto('Combinado, começamos por ' + minuscula(frente) + '. No fim eu volto ao imóvel do anúncio.');
  }
}

function iniciarObjetivo(valor) {
  if (valor === 'empresas') return iniciarFrente('f_empresas');
  if (!lead.ficha._frente_entrada) lead.ficha._frente_entrada = valor === 'alavancagem' ? 'f_alavancagem' : ['comprar', 'vender_comprar', 'vender', 'alugar_prop', 'alugar_morar'].includes(valor) ? 'imoveis' : null;
  if (valor === 'alavancagem') { const jaExplicou = lead.frente === 'f_alavancagem' && lead.origem !== 'direto'; lead.ficha.uso = 'Alavancagem'; lead.ficha._alavancagem = true; if (!jaExplicou) texto(TEXTO_ALAVANCAGEM); valor = 'comprar'; }
  const anuncioDeImovel = lead.origem === 'anuncio' && (!lead.frente || lead.frente === 'imoveis');
  lead.objetivo = valor;
  const f = lead.ficha;
  if ((valor === 'comprar' || valor === 'vender_comprar') && !anuncioDeImovel && lead.origem !== 'direto') texto(TEXTO_BENEFICIO);
  if (valor === 'comprar') { lead.frente = 'imoveis'; lead.fila = (anuncioDeImovel ? FILA.comprar_anuncio : FILA.comprar).slice(); }
  else if (valor === 'vender_comprar') {
    lead.frente = 'imoveis'; f.modo_imovel = 'vender'; f._parte = 'Parte 1 de 2';
    texto('Ótimo, vamos em duas partes: primeiro o imóvel que você quer comprar, depois o que você vai vender. No fim, as duas visitas ficam marcadas juntas.');
    lead.fila = (anuncioDeImovel ? FILA.comprar_anuncio : FILA.comprar).slice();
    f._adicionar_venda = true;
  }
  else if (valor === 'vender') { lead.frente = 'imoveis'; f.modo_imovel = 'vender'; lead.fila = FILA.venda.slice(); }
  else if (valor === 'alugar_prop') { lead.frente = 'imoveis'; f.modo_imovel = 'alugar'; lead.fila = FILA.locacao_prop.slice(); }
  else if (valor === 'alugar_morar') { lead.frente = 'imoveis'; lead.fila = FILA.alugar_morar.slice(); }
  else if (valor === 'outros') { lead.fila = ['outros']; }
  else if (valor === 'falar') { lead.frente = 'direto'; lead.fila = FILA.falar.slice(); }
}

// ---------- pontuação (filtro do lead) ----------
function pontuar() {
  const f = lead.ficha; let n = 0;
  n += { '3m': 35, '3a12m': 20, 'pesquisando': 5 }[f.prazo] || (f.v_prazo === '3m' || f.e_prazo === '6m' ? 35 : (f.v_prazo || f.e_prazo) ? 20 : 10);
  if (['financiamento', 'consorcio'].includes(f.credito) || ['À vista', 'À vista com consórcio'].includes(f.pagamento)) n += 30;
  else if (f.simulacao === 'sim' || f.docs === 'enviar') n += 20; else n += 5;
  n += 10; if (Object.values(f.ag || {}).some(l => l.length)) n += 10;
  const cidade = f.local || f.k_cidade;
  if (!cidade || lead.origem === 'anuncio' || CONFIG.cidadesAtendidas.includes(cidade)) n += 15;
  lead.nota = Math.min(100, n);
  lead.classe = n >= 70 ? 'A' : n >= 40 ? 'B' : 'C';
}

function rotuloFicha() {
  const f = lead.ficha; const l = [];
  const add = (k, v) => { if (v) l.push(k + ': ' + v); };
  add('Objetivo', { comprar: 'Comprar', vender_comprar: 'Vender e comprar', vender: 'Vender', alugar_prop: 'Alugar o imóvel dele', alugar_morar: 'Alugar para morar', outros: 'Outros', falar: 'Falar direto', empresas: 'Compra e venda de empresas', castro: 'Castro In Foco', patrimonio: 'Investimentos / fundos' }[lead.objetivo]);
  add('Origem', { anuncio: 'anúncio', site: 'site', direto: 'contato direto' }[lead.origem]);
  if (lead.frente && lead.frente.startsWith('f_')) add('Frente', rotulo('outros', lead.frente) + ' → ' + RESPONSAVEL[lead.frente]);
  if (lead.anuncio && lead.anuncio.headline) add('Anúncio', lead.anuncio.headline);
  add('Local', f.local_outro || f.local); add('Bairros', f.bairros); add('Tipo', f.tipo); add('Dormitórios', rotulo('dorms', f.dorms)); add('Vagas', rotulo('vagas', f.vagas)); add('Faixa', rotulo('faixa', f.faixa)); add('Características', f.extras);
  add('Uso', f.uso === 'Alavancagem' ? 'alavancagem patrimonial (comprar abaixo do mercado, morar e revender)' : f.uso);
  add('Prazo', rotulo('prazo', f.prazo)); add('Procura há', rotulo('procura', f.procura));
  add('Moradia', rotulo('moradia', f.moradia)); add('Aluguel atual', rotulo('aluguel_valor', f.aluguel_valor));
  add('Estado civil', f.estado_civil); add('Renda do cônjuge', f.conjuge_renda ? rotulo('conjuge_renda', f.conjuge_renda) : null);
  add('Pagamento', f.pagamento); add('Proposta', textoProposta()); add('Consórcio', f.consorcio_valor ? f.consorcio_valor + ' · ' + rotulo('consorcio_status', f.consorcio_status) : null);
  add('Crédito', rotulo('credito', f.credito)); add('Simulação', f._sim && !f._sim.erro ? 'financia até ' + mil(f._sim.fMax) + ' · imóvel até ' + mil(f._sim.imovel) + ' · SAC inicial ' + dezena(f._sim.sac1) + ' · renda ' + reais(f._sim.renda) + ', entrada ' + reais(f._sim.entrada) + ', FGTS ' + reais(f._sim.fgts) + (f._sim.falta > 0 ? ' · faltam ' + mil(f._sim.falta) + ' de entrada' : '') : f.sim_idade ? [f.sim_idade, 'renda ' + f.sim_renda, 'entrada ' + f.sim_entrada].join(' · ') : null);
  add('Seguro', f.etiqueta_seguro ? 'oportunidade (Juliane)' : null);
  add('Visita', f.visita_apos_analise ? 'depois da análise de crédito' : opcoesTexto('visita'));
  add('À vista', f.avista_proposta ? (f.avista_proposta === 'proposta' ? 'quer fazer proposta' : 'quer visitar antes de propor') : null);
  add('Reunião de clareza', f.clareza === 'sim' ? 'quer' : null);
  add('Localização do imóvel', f.v_endereco);
  add('Exclusividade', rotulo('v_exclusividade', f.v_exclusividade));
  add('Fotos/avaliação', opcoesTexto('fotos'));
  add('Vitrine', f.v_vitrine === 'sim' ? 'quer entrar' : null);
  add('Canal', rotulo('k_canal', f.k_canal)); add('Melhor horário', f.lig_faixa ? rotulo('lig_faixa', f.lig_faixa) : null); add('Reunião', opcoesTexto('reuniao')); add('Clareza online', opcoesTexto('clareza'));
  add('Perfil', f.perfil_fundo ? 'fundo exclusivo (acima de R$ 5 mi)' : null);
  { const pi = perfilInvestidor(); add('Perfil de investidor', pi ? pi.perfil + ' (' + pi.pontos + ' de 15 pontos, preliminar)' : null); }
  { const pc = perfilComportamental(); add('Perfil comportamental', pc ? pc.perfil + (pc.secundario ? ' com traços de ' + pc.secundario : '') + ' · conduzir de forma ' + pc.como_conduzir : null); }
  add('Livro', { comprar: 'quer comprar', capitulo: 'pediu o 1º capítulo' }[f.livro]);
  diagnostico().forEach(([k, v]) => add(k, v));
  add('Outras frentes', (f.frentes_extra || []).map(k => FRENTES[k] + ' → ' + RESPONSAVEL[k]).join('; '));
  add('Comemoração', f.comemoracao);
  add('Benefício prometido', f.beneficio);
  add('Atendimentos anteriores', (f._historico || []).map(h => h.nome + ' (' + h.data + ')').join('; '));
  return l.join('\n');
}

// respostas das perguntas de diagnóstico das outras frentes, com o rótulo de cada uma
function diagnostico() {
  return Object.keys(Q).filter(id => Q[id].l && !id.startsWith('v_') && lead.ficha[id] != null).sort((a, b) => (a === 'k_cidade') - (b === 'k_cidade')).map(id => [Q[id].l, rotulo(id, lead.ficha[id])]);
}

function textoProposta() {
  const f = lead.ficha;
  if (f.proposta_valor == null && f.proposta_aberta == null) return null;
  const base = f.proposta_aberta != null ? (f.proposta_aberta === 'Explico na ligação' ? 'proposta a explicar na ligação' : '"' + f.proposta_aberta + '"')
    : (f.proposta_reais ? reais(f.proposta_reais) + ' à vista (' + (f.proposta_valor === '0' ? 'valor anunciado' : f.proposta_valor + '% abaixo do anunciado de ' + reais(precoAnuncio())) + ')'
    : (f.proposta_valor === '0' ? 'o valor anunciado' : f.proposta_valor + '% abaixo do anunciado') + ' à vista');
  return base + (lead.anuncio && lead.anuncio.headline ? ' em "' + lead.anuncio.headline + '"' : '') + (f.proposta_chance ? ' · chance de fechar ' + f.proposta_chance + '/5' : '');
}

function opcoesTexto(ctx) {
  const l = (lead.ficha.ag || {})[ctx];
  return l && l.length ? l.map((o, i) => (i + 1) + ') ' + rotuloDia(o.dia) + ' ' + o.hora).join(' · ') : null;
}

// mensagem pronta, com emojis, para o grupo da Urban devolver até 10 opções
function buscaUrban() {
  const f = lead.ficha;
  if (!['comprar', 'vender_comprar', 'alugar_morar'].includes(lead.objetivo)) return null;
  if (f.anuncio_imovel === 'este' && !f.tipo) return null;
  const l = ['🔎 *Cliente procurando imóvel* · ' + (lead.codigo || 'novo')];
  l.push('🎯 ' + (lead.objetivo === 'alugar_morar' ? 'Alugar para morar' : 'Comprar' + (f.uso ? ' para ' + f.uso.toLowerCase() : '')));
  if (f.tipo) l.push('🏠 ' + f.tipo + (f.pronto ? ' · ' + f.pronto.toLowerCase() : ''));
  if (f.dorms || f.vagas) l.push([f.dorms ? '🛏️ ' + rotulo('dorms', f.dorms) : '', f.vagas ? '🚗 ' + rotulo('vagas', f.vagas) : ''].filter(Boolean).join(' · '));
  if (f.local || f.local_outro) l.push('📍 ' + (f.local_outro || f.local) + (f.bairros ? ' · ' + f.bairros : ''));
  if (f.faixa || f.a_maximo) l.push('💰 ' + (f.faixa ? rotulo('faixa', f.faixa) : 'Aluguel ' + rotulo('a_maximo', f.a_maximo)));
  if (f.pagamento) l.push('💳 ' + f.pagamento);
  if (f.extras && !/^nada/i.test(f.extras.trim())) l.push('⭐ ' + f.extras);
  if (f.prazo || f.a_quando) l.push('⏳ ' + (f.prazo ? rotulo('prazo', f.prazo) : rotulo('a_quando', f.a_quando)));
  if (f.anuncio_imovel === 'parecidos' && lead.anuncio && lead.anuncio.headline) l.push('📣 Parecidos com: ' + lead.anuncio.headline);
  l.push('🙏 Preciso de até 10 opções de casas ou apartamentos. Mandem link, valor e fotos.');
  return l.join('\n');
}

// pauta da reunião enviada ao cliente, com tudo o que ele respondeu
function pauta() {
  const f = lead.ficha; const p = [];
  const sec = (t, linhas) => { const v = linhas.filter(Boolean); if (v.length) p.push('*' + (p.length + 1) + '. ' + t + '*\n' + v.map(x => '• ' + x).join('\n')); };
  const obj = { comprar: 'Comprar um imóvel', vender_comprar: 'Vender o seu imóvel e comprar outro', vender: 'Vender o seu imóvel', alugar_prop: 'Alugar o seu imóvel', alugar_morar: 'Alugar um imóvel para morar', empresas: 'Compra e venda de empresas', castro: 'Transmissão com a Castro In Foco', patrimonio: lead.frente === 'f_fundos' ? 'Fundo exclusivo' : 'Investimentos, holding e herança', outros: lead.frente && FRENTES[lead.frente] ? FRENTES[lead.frente] : 'Conversa com o Aramis', falar: 'Conversa direta com o Aramis' }[lead.objetivo];
  sec('Seu objetivo', [obj, f.k_assunto ? 'Assunto: ' + f.k_assunto : null, f.uso ? 'Para ' + f.uso.toLowerCase() : null, f.prazo ? 'Prazo: ' + rotulo('prazo', f.prazo).toLowerCase() : null, f.procura ? 'Procurando há: ' + rotulo('procura', f.procura).toLowerCase() : null]);
  sec('O imóvel que você procura', [f.anuncio_imovel === 'este' && lead.anuncio ? 'O imóvel do anúncio: ' + lead.anuncio.headline : null, f.tipo ? f.tipo + (f.dorms ? ', ' + rotulo('dorms', f.dorms).toLowerCase() : '') + (f.vagas ? ', ' + rotulo('vagas', f.vagas).toLowerCase() : '') : null, (f.local || f.local_outro) ? (f.local_outro || f.local) + (f.bairros ? ' · ' + f.bairros : '') : null, f.faixa ? 'Faixa: ' + rotulo('faixa', f.faixa) : null, f.a_maximo ? 'Aluguel até: ' + rotulo('a_maximo', f.a_maximo) : null, f.extras && !/^nada/i.test(f.extras.trim()) ? 'Precisa ter: ' + f.extras.toLowerCase() : null, f.pronto ? f.pronto : null]);
  sec('O seu imóvel', [f.v_endereco ? 'Localização: ' + f.v_endereco : null].concat(['v_tipo', 'v_area', 'v_quartos', 'v_vagas', 'v_situacao', 'v_tem', 'v_valor'].filter(k => f[k] != null).map(k => Q[k].l + ': ' + rotulo(k, f[k]))).concat([f.v_exclusividade ? 'Venda: ' + rotulo('v_exclusividade', f.v_exclusividade).toLowerCase() : null]));
  sec('Sua família', [f.moradia ? 'Mora ' + rotulo('moradia', f.moradia).toLowerCase() + (f.aluguel_valor ? ' (' + rotulo('aluguel_valor', f.aluguel_valor) + ')' : '') : null, f.estado_civil ? f.estado_civil + (f.conjuge_renda === 'sim' ? ', renda do casal na compra' : '') : null, f.moradores ? rotulo('moradores', f.moradores) + ' pessoas no imóvel' : null]);
  sec('Pagamento e crédito', [f.pagamento, textoProposta() ? 'Proposta: ' + textoProposta() : null, f.consorcio_valor ? 'Consórcio: ' + f.consorcio_valor + ' · ' + rotulo('consorcio_status', f.consorcio_status).toLowerCase() : null, f.credito ? 'Crédito aprovado: ' + rotulo('credito', f.credito).toLowerCase() : null, f._sim && !f._sim.erro ? 'Simulação (estimativa): financiamento de até ' + mil(f._sim.fMax) + ', imóvel de até ' + mil(f._sim.imovel) + ', parcela SAC inicial de ' + dezena(f._sim.sac1) : f.sim_idade ? 'Simulação: ' + f.sim_idade.toLowerCase() + ', renda ' + (f.sim_renda || '').toLowerCase() + ', entrada ' + (f.sim_entrada || '').toLowerCase() : null, f.visita_apos_analise ? 'Análise de crédito antes da visita' : null, f.etiqueta_seguro ? 'Proteção da parcela e seguro residencial' : null]);
  if (!['comprar', 'vender_comprar', 'vender', 'alugar_prop', 'alugar_morar'].includes(lead.objetivo) || (f.frentes_extra || []).length) sec('O que você me contou', diagnostico().map(([k, v]) => k + ': ' + v).concat(f.perfil_fundo ? ['Perfil para fundo exclusivo'] : []));
  { const pi = perfilInvestidor(); sec('Seu perfil de investidor (preliminar)', pi ? [pi.perfil + ', pelas suas respostas', 'A análise oficial de perfil é feita na instituição antes de qualquer recomendação'] : []); }
  sec('Outros assuntos que você quer tratar', (f.frentes_extra || []).map(k => FRENTES[k]).concat(f.clareza === 'sim' ? ['Reunião de clareza: a compra junto com as outras decisões da sua vida'] : []));
  sec('Agenda', ['visita', 'fotos', 'clareza', 'reuniao'].filter(c => (f.ag || {})[c] && f.ag[c].length).map(c => CTX[c]() + ': ' + f.ag[c].map(o => rotuloDia(o.dia) + ' ' + o.hora).join(' ou ')).concat(f.lig_faixa ? [(f.k_canal === 'whatsapp' ? 'Conversa pelo WhatsApp' : 'Ligação do Aramis') + ': ' + rotulo('lig_faixa', f.lig_faixa).toLowerCase()] : []).concat((f.ag || {}).visita && f.ag.visita.length ? ['O Aramis organiza a visita com o proprietário e confirma com você por WhatsApp' + (lead.email ? ', ligação e e-mail' : ' e ligação')] : []));
  if (CONFIG.site) p.push('🌐 *Conheça todo o meu trabalho*\nFrentes, simulador de patrimônio, notícias e a turma de investimentos:\n' + CONFIG.site);
  return '📋 *Pauta da sua reunião com o Aramis*\n\n' + p.join('\n\n');
}

// o que o Aramis precisa para ir à visita, à reunião ou assumir a conversa
function proximoPasso() {
  const f = lead.ficha, ag = f.ag || {};
  const marc = ['visita', 'fotos', 'clareza', 'reuniao'].filter(c => (ag[c] || []).length).map(c => CTX[c]() + ': ' + ag[c].map(o => rotuloDia(o.dia) + ' às ' + o.hora).join(' ou '));
  if (lead.status === 'humano') return 'Assumir a conversa no WhatsApp: o robô parou de responder este cliente' + (marc.length ? ' · ' + marc.join(' · ') : '');
  if ((ag.visita || []).length) return marc.join(' · ') + ' · confirmar o horário com o proprietário e com o cliente';
  if (marc.length) return marc.join(' · ') + ' · confirmar com o cliente por WhatsApp e ligação';
  if (f.lig_faixa) return (f.k_canal === 'whatsapp' ? 'Chamar no WhatsApp' : 'Ligar') + ' ' + rotulo('lig_faixa', f.lig_faixa).toLowerCase();
  if (lead.classe === 'A') return 'Ligar em até 5 minutos';
  return f.previsao_texto ? 'Retorno prometido: ' + f.previsao_texto : 'Ligar hoje e marcar a reunião';
}
function comoAssumir() {
  const l = ['▶ PRÓXIMO PASSO: ' + proximoPasso()];
  const pc = perfilComportamental();
  if (pc) l.push('🧠 Perfil: ' + pc.perfil + (pc.secundario ? ' (com traços de ' + pc.secundario + ')' : '') + ' · como conduzir: ' + pc.como_conduzir);
  const pi = perfilInvestidor(); if (pi) l.push('📊 Perfil de investidor (preliminar): ' + pi.perfil);
  if (lead.frente && RESPONSAVEL[lead.frente]) l.push('👥 Apoio do time: ' + RESPONSAVEL[lead.frente]);
  if (msg.texto) l.push('💬 Última mensagem do cliente: "' + String(msg.texto).slice(0, 200) + '"');
  return l.join('\n');
}

function montarAlerta(titulo) {
  pontuar();
  return '🔔 ' + titulo + '\n' + (lead.nome || 'Sem nome') + ' · ' + lead.telefone + ' · ' + (lead.codigo || 'novo') +
    '\nNota ' + lead.nota + ' (' + lead.classe + ') · ' + lead.prioridade +
    (lead.ficha.previsao_texto ? '\nPrometido ao cliente: retorno ' + lead.ficha.previsao_texto : '') + '\n\n' + rotuloFicha() +
    '\n\n' + comoAssumir() +
    '\n\nLigar: tel:+' + lead.telefone + '\nWhatsApp: https://wa.me/' + lead.telefone +
    (buscaUrban() ? '\n\n— copie e mande no grupo da Urban —\n' + buscaUrban() : '');
}

function prometerContato() {
  const marcado = Object.values(lead.ficha.ag || {}).flat()[0];
  const pc = marcado ? { iso: new Date(quando(marcado.dia, marcado.hora)).toISOString(), texto: rotuloDia(marcado.dia) + ', às ' + marcado.hora } : previsaoContato();
  if (pc) { lead.previsao_contato = pc.iso; lead.ficha.previsao_texto = pc.texto; }
  return pc;
}

function reservarAgenda() {
  const f = lead.ficha;
  for (const ctx of ['visita', 'fotos', 'clareza', 'reuniao']) {
    ((f.ag || {})[ctx] || []).forEach((o, i) => {
      const ini = new Date(quando(o.dia, o.hora)); const fim = new Date(ini.getTime() + CONFIG.duracaoReuniao * 60000);
      // a reunião fica no horário que o cliente escolheu; o robô cria o link do Meet (quando é online) e os lembretes no CRM
      const online = ctx === 'clareza' || f.k_canal === 'video' || f.atendimento === 'video';
      agenda.push({ titulo: 'AGENDADO · ' + CTX[ctx]() + ' · ' + (lead.nome || lead.telefone), inicio: ini.toISOString(), fim: fim.toISOString(), descricao: rotuloFicha(), email: lead.email || '',
        lembretes: true, contexto: CTX[ctx](), meet: online, nome: lead.nome || '', dia: rotuloDia(o.dia), hora: o.hora });
    });
  }
  if (lead.previsao_contato && !Object.values(f.ag || {}).some(l => l.length)) agenda.push({ titulo: 'RETORNO AO CLIENTE · ' + (lead.nome || lead.telefone) + ' · ' + (lead.codigo || ''), inicio: lead.previsao_contato, fim: new Date(new Date(lead.previsao_contato).getTime() + 30 * 60000).toISOString(), descricao: rotuloFicha(), email: '' });
}

function finalizar() {
  const f = lead.ficha;
  const pc = prometerContato();
  texto('Anotado, ' + (lead.nome ? lead.nome.split(' ')[0] : '') + '. Diagnóstico concluído.\n\n' +
    (pc && !Object.values(f.ag || {}).some(l => l.length) ? 'Previsão de contato do Aramis: *' + pc.texto + '*. ' : '') +
    ((f.ag || {}).visita && f.ag.visita.length ? 'Ele está organizando a visita com o proprietário do imóvel, no horário que você escolheu, e você será contatado por WhatsApp' + (lead.email ? ', ligação e e-mail' : ' e ligação') + ' para confirmar.' : Object.values(f.ag || {}).some(l => l.length) ? 'O horário que você escolheu já está reservado na agenda dele, e você será contatado por WhatsApp e ligação para confirmar.' : 'Ele confirma o próximo passo com você.') +
    '\n\nAbaixo está a pauta da reunião, com tudo o que você me contou.');
  texto(pauta());
  // primeira mensagem do follow-up: explica o processo
  texto('Assim funciona o atendimento do Aramis:\n1. Se vocês não se falarem, você recebe 3 mensagens aqui, em dias diferentes.\n2. Depois, o próprio Aramis tenta falar com você.\n3. Sem retorno, voltamos em 15 dias, depois em mais 15, depois uma vez por mês por 3 meses e, a partir daí, a cada 3 meses, sempre com novidades do que você procura.\n\nO atendimento só para quando você pedir: é só escrever ENCERRAR.\n\nPrimeiro a conta, depois a chave.');
  lead.status = 'concluido';
  lead.aba = 'Em cadência';
  acao = 'iniciar_cadencia';
  pontuar();
  alerta = montarAlerta(lead.classe === 'A' ? 'Lead quente (A): ligar em até 5 minutos' : 'Novo lead concluiu o diagnóstico (' + lead.classe + ')');
  reservarAgenda();
}

// ---------- retorno do cliente e interesses por frente ----------
// frentes de que o cliente já falou: a principal, as que incluiu no fim e as dos atendimentos anteriores
function assuntosFalados() {
  const f = lead.ficha;
  const principal = lead.frente === 'direto' ? null : lead.frente;
  return [...new Set([principal].concat(f.frentes_extra || [], (f._historico || []).map(h => h.frente)).filter(k => k && FRENTES_INFO[k]))];
}
const OBJ_CURTO = { comprar: 'comprar um imóvel', vender_comprar: 'vender o seu imóvel e comprar outro', vender: 'vender o seu imóvel', alugar_prop: 'alugar o seu imóvel', alugar_morar: 'alugar um imóvel para morar' };
function recapitulacao() {
  const f = lead.ficha; const l = [];
  if (lead.frente === 'imoveis' && OBJ_CURTO[lead.objetivo]) l.push('• Imóveis: ' + OBJ_CURTO[lead.objetivo] + (f.tipo ? ' (' + f.tipo.toLowerCase() + (f.local ? ', ' + f.local : '') + ')' : lead.anuncio && lead.anuncio.headline && f.anuncio_imovel === 'este' ? ' (' + lead.anuncio.headline + ')' : ''));
  else if (lead.frente && FRENTES_INFO[lead.frente]) l.push('• ' + FRENTES[lead.frente]);
  else if (lead.objetivo === 'falar') l.push('• Conversa direta com o Aramis' + (f.k_assunto ? ' sobre ' + f.k_assunto.toLowerCase() : ''));
  (f.frentes_extra || []).forEach(k => l.push('• ' + FRENTES[k]));
  (f._historico || []).forEach(h => { if (!l.some(x => x.includes(h.nome))) l.push('• ' + h.nome + ' (' + h.data + ')'); });
  if (f.clareza === 'sim') l.push('• Reunião de clareza online');
  const ag = ['visita', 'fotos', 'clareza', 'reuniao'].filter(c => (f.ag || {})[c] && f.ag[c].length).map(c => CTX[c]().toLowerCase());
  return 'Olá de novo' + (lead.nome ? ', ' + lead.nome.split(' ')[0] : '') + '! Aqui é a Dani. Recapitulando o que conversamos:\n\n' + (l.length ? l.join('\n') : '• O seu primeiro contato com o Aramis') +
    (ag.length ? '\n\nHorários que você escolheu: ' + ag.join(', ') + '.' : '');
}
function mostrarRetorno() {
  lead.status = 'em_fluxo'; lead.fila = []; acao = 'pausar_cadencia';
  perguntar('retorno_escolha');
}
// um registro por frente de interesse, para o CRM separar os assuntos do cliente
function interesses() {
  const f = lead.ficha; const out = [];
  const add = (frente, nome, principal, resumo) => { if (!out.some(o => o.frente === frente)) out.push({ telefone: lead.telefone, nome_cliente: lead.nome, frente, frente_nome: nome, responsavel: RESPONSAVEL[frente] || 'Aramis', origem: lead.origem, principal, resumo, atualizado_em: agora.toISOString() }); };
  if (lead.frente === 'imoveis') add('imoveis', 'Imóveis' + (OBJ_CURTO[lead.objetivo] ? ' · ' + OBJ_CURTO[lead.objetivo] : ''), true, rotuloFicha().slice(0, 1500));
  else if (lead.frente && FRENTES_INFO[lead.frente]) add(lead.frente, FRENTES[lead.frente], true, rotuloFicha().slice(0, 1500));
  else if (lead.objetivo === 'falar') add('direto', 'Falar com o Aramis' + (f.k_assunto ? ' · ' + f.k_assunto : ''), true, rotuloFicha().slice(0, 1500));
  const principal = out.length ? out[0].frente_nome : 'o atendimento';
  (f.frentes_extra || []).forEach(k => add(k, FRENTES[k], false, 'Incluído pelo cliente no fim do atendimento de ' + principal + '.'));
  if (f.clareza === 'sim') add('f_clareza', 'Reunião de clareza', false, 'Pediu a reunião de clareza online junto com ' + principal + '.' + (opcoesTexto('clareza') ? ' Horários: ' + opcoesTexto('clareza') : ''));
  return out;
}

// ---------- o turno ----------
const FU_OPCOES = ['fu_visita', 'fu_sim', 'fu_credito', 'fu_troca', 'fu_aramis'];
const textoMin = (msg.texto || '').trim().toLowerCase();

const ehTeste = CONFIG.telefonesTeste.includes(msg.telefone) && /^teste(\s|$)/.test(textoMin);
if (ehTeste) {
  // comando de teste (só para os números da equipe): "TESTE" lista os códigos; "TESTE carros" começa como se viesse do anúncio dessa frente
  const cod = textoMin.replace(/^teste\s*/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const k = cod === 'direto' ? 'direto' : CODIGO_FRENTE[cod];
  if (!k) {
    texto('Modo de teste. Escreva TESTE e o código da frente para começar como se o cliente viesse do anúncio dela:\n\n' + Object.entries(CODIGO_FRENTE).map(([c, f]) => '• TESTE ' + c + ' → ' + (FRENTES[f] || f)).join('\n') + '\n• TESTE direto → contato direto, sem anúncio\n\nO atendimento anterior deste número é apagado do roteiro (o CRM mantém o histórico).');
  } else {
    Object.assign(lead, { origem: k === 'direto' ? 'direto' : 'anuncio', anuncio: k === 'direto' ? null : { headline: 'TESTE · ' + FRENTES[k], body: null, source_id: null, source_url: 'https://teste/?frente=' + cod, ctwa_clid: null },
      frente: k === 'direto' ? null : k, objetivo: null, etapa: 'inicio', fila: [], ficha: { _frente_anuncio: k === 'direto' ? null : k, _teste: true }, status: 'em_fluxo', aba: 'Fila de hoje', nota: null, classe: null, prioridade: 'P0' });
  }
} else if (['encerrar', 'parar', 'sair', 'stop'].includes(textoMin) || msg.respostaId === 'encerrar') {
  if (lead.status !== 'encerrado') { lead.fila = []; lead.status = 'em_fluxo'; acao = 'pausar_cadencia'; perguntar('x_motivo'); }
} else if (msg.respostaId === 'fu_encerrar') {
  lead.status = 'encerrado'; lead.aba = 'Encerrados'; lead.motivo_encerramento = 'pediu para encerrar no follow-up'; acao = 'encerrar'; lead.fila = [];
  texto('Combinado, encerrei o seu atendimento e você não recebe mais mensagens. Se um dia quiser retomar, é só escrever aqui.');
} else if (msg.respostaId === 'fu_agora_nao') {
  texto('Sem problema. Fico à disposição: quando quiser, é só responder aqui.');
} else if ((msg.respostaId || '').startsWith('fu_') || (msg.followup && ['inicio', 'concluido', 'pausado', 'encerrado'].includes(lead.status === 'em_fluxo' ? lead.etapa : lead.status))) {
  // resposta ao follow-up dos leads da casa: vai direto ao que o cliente escolheu
  lead.status = 'em_fluxo'; lead.origem = lead.origem === 'direto' ? 'followup' : lead.origem; acao = 'pausar_cadencia';
  lead.ficha = Object.assign({ _historico: lead.ficha._historico || [] }, { _fu: true }); lead.fila = [];
  const nome1 = lead.nome ? lead.nome.split(' ')[0] : '';
  const fk = (msg.respostaId || '').match(/^fu_([fa]):(.+)$/);
  if (fk && FRENTES_INFO[fk[2]]) {
    texto('Perfeito' + (nome1 ? ', ' + nome1 : '') + '. Vamos lá.');
    if (fk[1] === 'f') { if (fk[2] === 'imoveis') { lead.ficha._fu = true; perguntar('fu_escolha'); } else { iniciarFrente(fk[2]); lead.ficha._fu = true; proximo(); } }
    else { lead.frente = fk[2]; lead.objetivo = 'falar'; lead.ficha._fu = true; lead.fila = ['k_cidade', 'k_canal', 'ag@reuniao']; proximo(); }
  } else if (FU_OPCOES.includes(msg.respostaId)) {
    texto('Perfeito' + (nome1 ? ', ' + nome1 : '') + '. Vamos lá.');
    iniciarFollowup(msg.respostaId); proximo();
  } else {
    texto('Oi' + (nome1 ? ', ' + nome1 : '') + '! Que bom ter sua resposta. Aqui é a Dani, assistente do Aramis.');
    perguntar('fu_escolha');
  }
} else if (msg.respostaId === 'retomar' || textoMin === 'quero retomar') {
  lead.status = 'humano'; acao = 'pausar_cadencia';
  texto('Que bom ter você de volta. O Aramis vai falar com você o mais rápido possível.');
  alerta = montarAlerta('Cliente respondeu ao follow-up e quer retomar');
} else if (lead.status === 'humano' && !(ultimaAntes && agora.getTime() - ultimaAntes >= CONFIG.horasRetorno * 3600000)) {
  // conversa em andamento com o Aramis: o robô não responde, só registra e avisa
  alerta = montarAlerta('Nova mensagem de cliente em atendimento humano: "' + (msg.texto || msg.tipo) + '"');
} else if (lead.status === 'humano') {
  // cliente voltou depois de um tempo: recapitula e deixa ele escolher entre a Dani e o Aramis
  mostrarRetorno();
} else if (lead.status === 'concluido' || lead.status === 'pausado' || lead.status === 'encerrado') {
  // cliente voltou a escrever depois do diagnóstico ou durante a cadência: pausa a automação e passa para o Aramis
  if (lead.status === 'encerrado') { lead.status = 'em_fluxo'; lead.etapa = 'inicio'; lead.ficha = {}; lead.fila = []; }
  else {
    mostrarRetorno();
  }
}

if (lead.status === 'em_fluxo' && !alerta && !enviar.length) {
  if (lead.etapa === 'inicio') {
    const deImovel = lead.origem === 'anuncio' && (!lead.frente || lead.frente === 'imoveis');
    const daFrente = (lead.origem === 'anuncio' && !deImovel) || (lead.origem === 'site' && lead.frente && lead.frente !== 'imoveis');
    // 1ª mensagem: o objetivo do Aramis (e, só para imóvel, a curiosidade do benefício)
    // saudação curta primeiro; o conteúdo vem na mensagem seguinte
    const pn = lead.nome ? lead.nome.trim().split(' ')[0] : '';
    texto('Olá' + (pn && /^[A-Za-zÀ-ÿ'-]{2,}$/.test(pn) ? ', ' + pn[0].toUpperCase() + pn.slice(1).toLowerCase() : '') + '! Tudo bem?\n\nAqui é a Dani, assistente do Aramis Stalyn Serpa Dahmer, Private Banker da Safra Invest' + '. Sou eu quem faz o seu diagnóstico.\n\nSalve o contato abaixo para reconhecer as próximas mensagens do Aramis.');
    // cartão de contato: quem salva passa a ver "Aramis Dahmer" no topo da conversa, em vez do número
    enviar.push({ type: 'contacts', contacts: [{ name: { formatted_name: 'Aramis Dahmer', first_name: 'Aramis', last_name: 'Dahmer' }, org: { company: 'Safra Invest', title: 'Private Banker' }, phones: [{ phone: '+55 51 2510-0139', wa_id: '555125100139', type: 'WORK' }] }] });
    if (daFrente && textoFrente(lead.frente)) texto(textoFrente(lead.frente));
    else texto(
      'O objetivo do Aramis é ajudar pessoas e empresas a construir e preservar patrimônio.\n\n' +
      (deImovel
        ? 'Muita gente compra um imóvel no calor do momento, contando que vai ter a mesma renda pelos próximos 30 anos. Aqui a conta vem antes, para a compra caber hoje e continuar cabendo amanhã.\n\nPor que vale responder tudo: cada resposta substitui uma ligação e evita uma visita perdida. Quem conclui o diagnóstico tem retorno pessoal do Aramis com prioridade.\n\n' + TEXTO_BENEFICIO
        : 'Muita gente toma decisões grandes no calor do momento, contando que a renda de hoje vai durar para sempre. Aqui a conta vem antes, para a decisão caber hoje e continuar cabendo amanhã.\n\nPor que vale responder: cada resposta substitui uma ligação, e o Aramis já chega sabendo do seu assunto.' +
          (lead.origem === 'direto' ? '\n\n' + TEXTO_BENEFICIO_DIRETO : '')) +
      '\n\n' + (deImovel ? 'Primeiro a conta, depois a chave.' : 'Primeiro a conta, depois a decisão.'));
    // 2ª mensagem: mostra que entendeu de onde o cliente veio e apresenta as outras frentes
    const atual = deImovel ? 'imoveis' : lead.frente;
    texto(deImovel || daFrente
      ? (lead.origem === 'site' ? 'Você veio pelo site para falar de ' + minuscula(atual) + ', e é por esse assunto' : 'Você chegou pelo anúncio de ' + (deImovel ? 'imóvel' : minuscula(atual)) + ', e é por ele') + ' que vamos começar.\n\nPara você conhecer, o Aramis também cuida destas frentes. Em cada uma ele faz o diagnóstico com você e, quando é o caso, indica o parceiro certo:\n\n' +
        Object.keys(FRENTES_INFO).filter(k => k !== atual).map(linhaFrente).join('\n\n') +
        '\n\nNo fim do atendimento ' + (deImovel ? 'do imóvel' : 'deste assunto') + ', as opções aparecem para você escolher se quiser conversar sobre alguma delas.'
      : 'Para você conhecer, estas são as frentes de que o Aramis cuida. Em cada uma ele faz o diagnóstico com você e, quando é o caso, indica o parceiro certo:\n\n' +
        Object.keys(FRENTES_INFO).map(linhaFrente).join('\n\n') +
        '\n\nVamos começar pela que te trouxe aqui. No fim, você pode incluir outras.');
    perguntar(daFrente ? 'objetivo_frente' : deImovel ? 'objetivo_anuncio' : 'objetivo');
  } else {
    const id = lead.etapa;
    const valor = msg.respostaId === '__mais' && Q[id] && Q[id].t === 'l' ? '__mais' : respostaValida(id);
    if (valor === '__mais') {
      lead.ficha._pg = lead.ficha._pg || {}; lead.ficha._pg[id] = ((lead.ficha._pg[id] || 0) + 1) % Math.ceil(opcoesDe(id).length / 9);
      perguntar(id);
    } else if (valor === null) {
      if (textoMin === 'aramis') { lead.objetivo = 'falar'; lead.frente = lead.frente || 'direto'; lead.fila = FILA.falar.slice(); proximo(); }
      else {
        texto(Q[id] && Q[id].t !== 't' ? 'Toque em uma das opções abaixo, por favor. Se preferir falar com o Aramis, escreva ARAMIS.' : 'Não consegui ler a resposta. Pode escrever de novo?');
        perguntar(id);
      }
    } else {
      lead.ficha[id] = valor;
      if (lead.ficha._pg && lead.ficha._pg[id] != null) delete lead.ficha._pg[id];
      eventos.push({ direcao: 'sistema', tipo: 'resposta', conteudo: { etapa: id, valor: rotulo(id, valor) } });
      const r = aposResposta(id, valor);
      if (r !== 'fim' && lead.status === 'em_fluxo') {
        if (!proximo()) {
          // acabou a fila atual
          const f = lead.ficha;
          if (f._adicionar_venda && !f._venda_feita) {
            f._venda_feita = true; f.modo_imovel = 'vender'; f._parte = 'Parte 2 de 2';
            texto('Agora o imóvel que você vai vender.');
            lead.fila = FILA.venda.slice(); proximo();
          } else if (f.fi_acao === 'Cadastrar agora' && lead.frente === 'f_filhos' && !(f.frentes_extra || []).length) {
            lead.status = 'concluido'; lead.aba = 'Jornada do Saber'; acao = null;
            texto('Obrigada, ' + (lead.nome ? lead.nome.split(' ')[0] : '') + '. Qualquer dúvida sobre a Jornada do Saber, é só escrever aqui.\n\nPrimeiro a conta, depois a chave.');
            alerta = montarAlerta(linkOk(CONFIG.linkJornada) ? 'Jornada do Saber: link de cadastro enviado ao cliente' : 'Jornada do Saber: enviar o acesso ao cliente');
          } else if (['falar', 'outros', 'empresas', 'castro', 'patrimonio'].includes(lead.objetivo) || f._fu) {
            lead.status = 'humano'; acao = null;
            if (lead.frente === 'f_carros' && ['Comprar', 'Trocar'].includes(f.car_lado)) { f.beneficio = '3 lavagens com 50% de desconto'; texto(TEXTO_BENEFICIO_CARRO); }
            const pc = prometerContato();
            texto('Pronto, ' + (lead.nome ? lead.nome.split(' ')[0] : '') + '. A partir de agora você fala direto com o Aramis.' +
              (pc && !Object.values(lead.ficha.ag || {}).some(l => l.length) ? ' Previsão de contato: *' + pc.texto + '*.' : '') +
              (Object.values(lead.ficha.ag || {}).some(l => l.length) ? ' O horário que você escolheu já está reservado na agenda dele.' : '') +
              (lead.objetivo === 'falar' ? ' E nessa conversa ele te conta o que só quem compra com ele recebe.' : '') +
              '\n\nAbaixo está a pauta da reunião, com tudo o que você me contou.');
            texto(pauta());
            alerta = montarAlerta(f._fu ? 'Lead da casa respondeu ao follow-up' + (f._sim && !f._sim.erro ? ' e fez a simulação' : '') : lead.objetivo === 'falar' ? 'Cliente quer falar direto com você' : 'Novo lead de outra frente');
            reservarAgenda();
          } else if (!f._final) {
            f._final = true; f._parte = null;
            lead.fila = (['comprar', 'vender_comprar'].includes(lead.objetivo) ? FILA.final_compra : FILA.final_simples).slice();
            proximo();
          } else {
            finalizar();
          }
        }
      }
    }
  }
}

// CRM: a aba é a frente pela qual o cliente entrou (anúncio, site ou a primeira escolha); as outras frentes viram etiquetas
const ABA_FRENTE = { imoveis: 'urban', f_alavancagem: 'alavancagem', f_empresas: 'empresas', f_credito_analise: 'credito', f_patrimonio: 'safra', f_fundos: 'safra', f_exterior: 'safra', f_educacao: 'cursos', f_consorcio: 'consorcio', f_vida: 'vida', f_protecao: 'seguros', f_carros: 'carros', f_construtora: 'construtora', f_ia: 'verticia', f_saude: 'saude', f_moveis: 'moveis', f_conserto: 'conserto', f_eventos: 'eventos', f_jiujitsu: 'jiujitsu', f_filhos: 'jornada', f_castro: 'castro' };
function dadosCRM() {
  const f = lead.ficha;
  const entrada = (['anuncio', 'site'].includes(lead.origem) && f._frente_anuncio) || f._frente_entrada || (lead.frente && FRENTES_INFO[lead.frente] ? lead.frente : null);
  const etiquetas = [...new Set([lead.frente].concat(f.frentes_extra || [], (f._historico || []).map(h => h.frente)))].filter(k => k && k !== entrada && FRENTES_INFO[k]).map(k => FRENTES[k]);
  if (f.clareza === 'sim') etiquetas.push('Reunião de clareza');
  return { aba: ABA_FRENTE[entrada] || null, frenteEntrada: entrada && FRENTES[entrada] ? FRENTES[entrada] : null, etiquetas };
}
const resultado = {
  lead: {
    telefone: lead.telefone, nome: lead.nome, email: lead.email, origem: lead.origem, anuncio: lead.anuncio,
    frente: lead.frente, objetivo: lead.objetivo, etapa: lead.etapa, fila: lead.fila, ficha: lead.ficha,
    nota: lead.nota, classe: lead.classe, prioridade: lead.prioridade, status: lead.status, aba: lead.aba,
    motivo_encerramento: lead.motivo_encerramento || null, pausado_ate: lead.pausado_ate || null,
    ultima_msg_cliente: lead.ultima_msg_cliente,
    tipo_imovel: lead.ficha.tipo ? lead.ficha.tipo + (lead.ficha.dorms ? ' · ' + rotulo('dorms', lead.ficha.dorms) : '') + (lead.ficha.vagas ? ' · ' + rotulo('vagas', lead.ficha.vagas) : '') : (lead.ficha.anuncio_imovel === 'este' && lead.anuncio && lead.anuncio.headline ? 'Do anúncio: ' + lead.anuncio.headline : null),
    faixa_valor: lead.ficha.faixa ? rotulo('faixa', lead.ficha.faixa) : lead.ficha.a_maximo ? 'Aluguel ' + rotulo('a_maximo', lead.ficha.a_maximo) : lead.ficha.v_valor ? 'Pede ' + lead.ficha.v_valor : null,
    regioes: [lead.ficha.local_outro || lead.ficha.local, lead.ficha.bairros].filter(Boolean).join(' · ') || null,
    horario: [lead.ficha.lig_faixa ? 'Ligar: ' + rotulo('lig_faixa', lead.ficha.lig_faixa) : null].concat(['visita', 'fotos', 'clareza', 'reuniao'].map(c => opcoesTexto(c) ? CTX[c]() + ': ' + opcoesTexto(c) : null)).filter(Boolean).join(' | ') || null,
    previsao_contato: lead.previsao_contato || null,
    busca_urban: buscaUrban(),
    perfil_investidor: perfilInvestidor(),
    perfil_comportamental: perfilComportamental(),
    pauta: ['concluido', 'humano'].includes(lead.status) ? pauta() : null,
  },
  enviar: enviar.map(m => Object.assign({ messaging_product: 'whatsapp', to: msg.telefone }, JSON.parse(JSON.stringify(m)))),
  eventos: eventos.concat(enviar.map(m => ({ direcao: 'saida', tipo: m.type, conteudo: m }))),
  alerta, agenda, acao,
  crm: dadosCRM(),
  interesses: alerta && ['concluido', 'humano'].includes(lead.status) ? interesses() : [],
  phoneNumberId: msg.phoneNumberId,
};

if (typeof $ !== 'undefined') return [{ json: resultado }];
globalThis.__OUT = resultado;
