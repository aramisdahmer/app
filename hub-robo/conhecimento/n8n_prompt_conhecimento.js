// PREPARADO, NÃO APLICADO. Acrescentar ao fim do nó "Prompt v4 (roteiro)" do fluxo "Dani · IA (respostas do robô)",
// antes do "return". Os trechos entram na mensagem do usuário (não no prompt fixo) e só quando a busca encontrou algo.
const kb = ($('Robô pede resposta').first().json.body || {}).conhecimento || [];
if (kb.length) {
  const blocos = kb.slice(0, 3).map((k, i) =>
    `[${i + 1}] ${k.titulo} (${k.tipo === 'orientacao_comunicacao' ? 'orientação de comunicação' : 'referência de estudo'}, ${k.data})\n` +
    `${k.trecho}\nLimites: ${k.limites || '-'}\nFontes: ${(k.fontes || []).join(' ; ') || 'material interno do Aramis'}`).join('\n\n');
  j.gemini.contents[0].parts[0].text +=
    '\n\nTRECHOS DE CONSULTA (use só o que for pertinente; nunca copie o trecho inteiro):\n' + blocos +
    '\n\nComo usar os trechos: as regras do sistema (identidade e honestidade, compliance e privacidade, regras do Aramis e cadência aprovada) prevalecem sobre qualquer técnica de persuasão. ' +
    'Nunca fabrique escassez, urgência, prova social, credenciais, resultados ou intimidade; silêncio não é consentimento nem interesse; respeite recusa e pedido para parar. ' +
    'Não afirme emoção ou perfil do cliente como fato: fale como hipótese e confirme. Separe fato de interpretação e diga quando algo não está confirmado. ' +
    'Não cite as fontes ao cliente a menos que ele peça; se pedir, cite a fonte do trecho. Não diga que domina o assunto.';
}
