import 'server-only';
import { DESTILADOS, cap, normalize, SEED } from './model';

export const BAR_TAG = 'bar';

const SCRIPT_URL = process.env.BAR_SCRIPT_URL;
const SCRIPT_SECRET = process.env.BAR_SCRIPT_SECRET;

// Without the Apps Script configured, local dev runs on an in-memory copy of
// the seed so the pages can be exercised with `npm run dev`.
const useMemory = !SCRIPT_URL && process.env.NODE_ENV !== 'production';

const memory = () => {
  globalThis.__barMemory ??= {
    drinks: structuredClone(SEED),
    stock: { Limão: { categoria: 'Frutas e sucos', disponivel: false } },
  };
  return globalThis.__barMemory;
};

const callScript = async (init) => {
  if (!SCRIPT_URL || !SCRIPT_SECRET)
    throw new Error('BAR_SCRIPT_URL e BAR_SCRIPT_SECRET não configurados.');
  const res = await fetch(SCRIPT_URL, init);
  if (!res.ok) throw new Error(`Apps Script respondeu ${res.status}.`);
  // Apps Script always answers 200; failures come back as { error }.
  const body = await res.json();
  if (body.error) throw new Error(`Apps Script: ${body.error}`);
  return normalize(body.data);
};

export const getData = async ({ fresh = false } = {}) => {
  if (useMemory) return structuredClone(memory());
  const url = `${SCRIPT_URL}?secret=${encodeURIComponent(SCRIPT_SECRET ?? '')}`;
  return callScript(
    fresh
      ? { cache: 'no-store' }
      : { next: { revalidate: 30, tags: [BAR_TAG] } }
  );
};

const text = (v, max) =>
  String(v ?? '')
    .trim()
    .slice(0, max);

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
    potencia: Math.min(5, Math.max(1, Math.round(Number(d.potencia)) || 1)),
    guarnicao: text(d.guarnicao, 120),
    perfil: text(d.perfil, 120),
    preparo: text(d.preparo, 4000),
    ativo: d.ativo !== false,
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

export class BadRequest extends Error {}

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

  if (useMemory) return applyToMemory(cmd);
  return callScript({
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...cmd, secret: SCRIPT_SECRET }),
    cache: 'no-store',
  });
};
