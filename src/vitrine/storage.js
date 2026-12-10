// Onde os dados ficam guardados.
//
// Etapa 1: tudo fica no navegador (localStorage), igual ao protótipo.
// Etapa 2: estas mesmas funções passam a falar com o banco (Supabase).
// As telas só chamam as funções daqui, então não precisam mudar.

const INDEX_KEY = 'vitrine-index-v1';
const dataKey = (id) => 'vitrine-acc-' + id;

// Lista de negócios salvos neste aparelho e qual está aberto.
export function loadIndex() {
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    if (raw) {
      const o = JSON.parse(raw);
      if (o && o.accounts) return o;
    }
  } catch (e) {}
  return { current: null, accounts: [] };
}

export function saveIndex(index) {
  try {
    localStorage.setItem(INDEX_KEY, JSON.stringify(index));
  } catch (e) {}
}

// Todos os dados de um negócio (posts, finanças, jornada...).
export function readBusiness(id) {
  try {
    const raw = localStorage.getItem(dataKey(id));
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return null;
}

// Devolve false se não coube (o navegador tem limite de espaço).
export function writeBusiness(id, data) {
  try {
    localStorage.setItem(dataKey(id), JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

export function removeBusiness(id) {
  try {
    localStorage.removeItem(dataKey(id));
  } catch (e) {}
}
