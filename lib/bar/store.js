import 'server-only';
import { DESTILADOS, cap, normalize, SEED, toPotencia } from './model';

export const BAR_TAG = 'bar';

// Read per call, not at module load, so editing .env.local in dev takes effect.
const env = () => ({
  url: process.env.BAR_SCRIPT_URL,
  secret: process.env.BAR_SCRIPT_SECRET,
});

// Without the Apps Script configured, local dev runs on an in-memory copy of
// the seed so the pages can be exercised with `npm run dev`.
const inMemory = () => !env().url && process.env.NODE_ENV !== 'production';

const memory = () => {
  globalThis.__barMemory ??= {
    drinks: structuredClone(SEED),
    stock: { Limão: { categoria: 'Frutas e sucos', disponivel: false } },
  };
  return globalThis.__barMemory;
};

const callScript = async (url, init) => {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`Apps Script respondeu ${res.status}.`);
  // Apps Script always answers 200; failures come back as { error }.
  const body = await res.json();
  if (body.error) throw new Error(`Apps Script: ${body.error}`);
  return normalize(body.data);
};

const scriptEnv = () => {
  const { url, secret } = env();
  if (!url || !secret)
    throw new Error('BAR_SCRIPT_URL e BAR_SCRIPT_SECRET não configurados.');
  return { url, secret };
};

export const getData = async ({ fresh = false } = {}) => {
  if (inMemory()) return structuredClone(memory());
  const { url, secret } = scriptEnv();
  return callScript(
    `${url}?secret=${encodeURIComponent(secret)}`,
    fresh
      ? { cache: 'no-store' }
      : { next: { revalidate: 30, tags: [BAR_TAG] } }
  );
};

const text = (v, max) =>
  String(v ?? '')
    .trim()
    .slice(0, max);

export class BadRequest extends Error {}

// The sheet answered, but not with what was asked: shown to the admin as is.
export class SheetMismatch extends Error {}

const imageUrl = (v) => {
  const s = text(v, 2000);
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
  } catch {}
  throw new BadRequest('O link da imagem precisa começar com https://.');
};

const cleanDrink = (d) => {
  const ingredientes = (Array.isArray(d?.ingredientes) ? d.ingredientes : [])
    .map((r) => {
      const ingrediente = text(r.ingrediente, 120);
      const item = text(r.item, 60);
      return {
        medida: text(r.medida, 40),
        ingrediente: ingrediente || item,
        item: cap(item || ingrediente),
        opcional: r.opcional === true,
      };
    })
    .filter((r) => r.ingrediente);
  const nome = text(d?.nome, 80);
  if (!nome || !ingredientes.length)
    throw new BadRequest('Preencha o nome e pelo menos um ingrediente.');
  return {
    id: /^[\w-]{1,40}$/.test(d.id ?? '') ? d.id : `d${Date.now()}`,
    nome,
    destilado: DESTILADOS.includes(d.destilado) ? d.destilado : 'Outro',
    copo: text(d.copo, 40),
    potencia: toPotencia(d.potencia),
    guarnicao: text(d.guarnicao, 120),
    perfil: text(d.perfil, 120),
    preparo: text(d.preparo, 4000),
    ativo: d.ativo !== false,
    imagem: imageUrl(d.imagem),
    ingredientes,
  };
};

const cleanStock = (items) =>
  (Array.isArray(items) ? items : [])
    .map((r) => ({
      item: text(r.item, 60),
      categoria: text(r.categoria, 60),
      disponivel: r.disponivel !== false,
    }))
    .filter((r) => r.item);

const applyToMemory = (cmd) => {
  const m = memory();
  if (cmd.action === 'saveDrink') {
    const i = m.drinks.findIndex((x) => x.id === cmd.drink.id);
    if (i >= 0) m.drinks[i] = cmd.drink;
    else m.drinks.push(cmd.drink);
  } else if (cmd.action === 'deleteDrink') {
    m.drinks = m.drinks.filter((x) => x.id !== cmd.id);
  } else if (cmd.action === 'setStock') {
    for (const { item, categoria, disponivel } of cmd.items)
      m.stock[item] = { categoria, disponivel };
  }
  return structuredClone(m);
};

export const mutate = async (body) => {
  let cmd;
  if (body?.action === 'saveDrink')
    cmd = { action: 'saveDrink', drink: cleanDrink(body.drink) };
  else if (body?.action === 'deleteDrink' && typeof body.id === 'string')
    cmd = { action: 'deleteDrink', id: body.id };
  else if (body?.action === 'setStock')
    cmd = { action: 'setStock', items: cleanStock(body.items) };
  else throw new BadRequest('Ação inválida.');

  if (inMemory()) return applyToMemory(cmd);
  const { url, secret } = scriptEnv();
  const data = await callScript(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...cmd, secret }),
    cache: 'no-store',
  });
  // An Apps Script deployed before the imagem column drops unknown fields
  // and still reports success.
  if (cmd.action === 'saveDrink' && cmd.drink.imagem) {
    const saved = data.drinks.find((d) => d.id === cmd.drink.id);
    if (saved && saved.imagem !== cmd.drink.imagem)
      throw new SheetMismatch(
        'O drink foi salvo, mas a planilha não gravou a imagem. Publique a versão nova do Apps Script (Implantar > Gerenciar implantações > Nova versão).'
      );
  }
  return data;
};
