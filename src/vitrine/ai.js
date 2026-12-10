// Ligação com a IA.
//
// Etapa 1: devolve null. Sem IA, a Vitrine usa os modelos prontos
// (ideias, roteiros e legendas de exemplo) que já vieram do protótipo.
//
// Etapa 3: aqui entra a chamada para o nosso servidor, que fala com a
// API da Anthropic. A chave nunca fica no navegador.
// O formato esperado pelo resto do app:
//   ai(prompt, opts)      -> Promise<{ text: string }>
//   ai.json(prompt, opts) -> Promise<objeto ou array já lido do JSON>
//   ai.limits()           -> Promise<{ images: boolean }>
export function getAI() {
  return null;
}
