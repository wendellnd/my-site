'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CATEGORIAS,
  allItems,
  byName,
  catOf,
  hasItem,
  missing,
  norm,
  plural,
  potLabel,
} from '@/lib/bar/model';
import DrinkForm, { blankDrink } from './DrinkForm';
import Recipe from './Recipe';
import {
  BarHeader,
  SearchField,
  badge,
  btn,
  cx,
  display,
  emptyBox,
  input,
  navBtn,
} from './ui';

const api = async (init) => {
  const res = await fetch('/api/bar/admin', {
    ...init,
    headers: { 'Content-Type': 'application/json' },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.error ?? 'Algo deu errado. Tente de novo.');
    err.status = res.status;
    throw err;
  }
  return body.data;
};

const StockTab = ({ data, items, q, editCats, onToggleEditCats, setStock }) => {
  const { drinks, stock } = data;
  const nq = norm(q);
  const shown = items.filter(
    (it) => !nq || norm(`${it} ${catOf(stock, it)}`).includes(nq)
  );
  const groups = CATEGORIAS.map((c) => ({
    nome: c,
    items: shown.filter((it) => catOf(stock, it) === c),
  })).filter((g) => g.items.length);
  const blocked = drinks
    .filter((d) => d.ativo && missing(d, stock).length)
    .sort(byName);

  const entry = (item, patch) => ({
    item,
    categoria: catOf(stock, item),
    disponivel: hasItem(stock, item),
    ...patch,
  });

  return (
    <section className="flex flex-col gap-[1.125rem]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 max-w-[40rem] text-bar-fg-muted">
          Toque num ingrediente para marcar se você tem ou não. Os drinks que
          dependem de um ingrediente em falta vão para
          &ldquo;Indisponíveis&rdquo; no bar. Ingredientes opcionais não
          bloqueiam o drink.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={btn({ size: 'sm' })}
            onClick={() =>
              setStock(items.map((it) => entry(it, { disponivel: true })))
            }
          >
            Tenho todos
          </button>
          <button
            type="button"
            className={btn({ size: 'sm' })}
            onClick={() =>
              setStock(items.map((it) => entry(it, { disponivel: false })))
            }
          >
            Nenhum
          </button>
          <button
            type="button"
            className={btn({ size: 'sm', active: editCats })}
            aria-pressed={editCats}
            onClick={onToggleEditCats}
          >
            {editCats ? 'Concluir categorias' : 'Editar categorias'}
          </button>
        </div>
      </div>

      {groups.length === 0 && (
        <p className={emptyBox}>Nenhum ingrediente encontrado.</p>
      )}

      {groups.map((g) => {
        const nOn = g.items.filter((it) => hasItem(stock, it)).length;
        const allHave = nOn === g.items.length;
        return (
          <div key={g.nome} className="flex flex-col gap-2.5 pt-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-bar-line pb-2">
              <div className="flex items-baseline gap-2.5">
                <h3 className={cx(display, 'm-0 text-[1.3125rem]')}>
                  {g.nome}
                </h3>
                <span className="text-[0.8125rem] text-bar-fg-dim">
                  {nOn} de {g.items.length} em estoque
                </span>
              </div>
              <button
                type="button"
                className={cx(btn({ size: 'sm' }), 'min-h-8 text-[0.8125rem]')}
                onClick={() =>
                  setStock(
                    g.items.map((it) => entry(it, { disponivel: !allHave }))
                  )
                }
              >
                {allHave ? 'Marcar todos em falta' : 'Tenho todos'}
              </button>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(11.25rem,100%),1fr))] gap-2.5">
              {g.items.map((it) => {
                const on = hasItem(stock, it);
                const uses = drinks.filter((d) =>
                  d.ingredientes.some((i) => i.item === it)
                ).length;
                return (
                  <div key={it} className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setStock([entry(it, { disponivel: !on })])}
                      className={cx(
                        'flex min-h-14 flex-1 cursor-pointer flex-col justify-between gap-0.5 rounded-xl border px-3.5 py-2 text-left text-[0.9375rem] font-medium',
                        on
                          ? 'border-bar-ok-border bg-bar-ok-bg text-bar-ok-fg'
                          : 'border-dashed border-bar-danger bg-bar-off-bg text-bar-alert'
                      )}
                    >
                      <span>{it}</span>
                      <span className="text-xs font-normal opacity-90">
                        {on ? 'Tem' : 'Em falta'} ·{' '}
                        {plural(uses, 'drink', 'drinks')}
                      </span>
                    </button>
                    {editCats && (
                      <label className="block">
                        <span className="sr-only">Categoria de {it}</span>
                        <select
                          className={cx(
                            input,
                            'min-h-9 px-2 py-1.5 text-[0.8125rem]'
                          )}
                          value={catOf(stock, it)}
                          onChange={(e) =>
                            setStock([entry(it, { categoria: e.target.value })])
                          }
                        >
                          {CATEGORIAS.map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="flex flex-col gap-2 rounded-[0.875rem] border border-bar-line bg-bar-panel p-[1.125rem]">
        <span className="text-[0.9375rem] font-medium text-bar-fg">
          {blocked.length
            ? `${plural(blocked.length, 'drink fica indisponível', 'drinks ficam indisponíveis')} com esse estoque:`
            : 'Todos os drinks estão disponíveis.'}
        </span>
        {blocked.map((d) => (
          <span key={d.id} className="text-sm text-bar-fg-muted">
            {d.nome}{' '}
            <span className="text-bar-alert">
              · falta {missing(d, stock).join(', ')}
            </span>
          </span>
        ))}
      </div>
    </section>
  );
};

// Lower rank sorts first: available, then missing an ingredient, then hidden.
const statusRank = (d, stock) =>
  !d.ativo ? 2 : missing(d, stock).length ? 1 : 0;

const COLUMNS = [
  { key: 'nome', label: 'Drink', width: 'w-[22%]' },
  { key: 'destilado', label: 'Destilado', width: 'w-[12%]' },
  { key: 'copo', label: 'Copo', width: 'w-[12%]' },
  { key: 'potencia', label: 'Potência', width: 'w-[9%]' },
  { key: 'status', label: 'Status', width: 'w-[15%]' },
];

const compareBy = (key, stock) => {
  if (key === 'potencia') return (a, b) => a.potencia - b.potencia;
  if (key === 'status')
    return (a, b) => statusRank(a, stock) - statusRank(b, stock);
  return (a, b) => a[key].localeCompare(b[key], 'pt-BR');
};

const sortDrinks = (list, { key, dir }, stock) => {
  const cmp = compareBy(key, stock);
  return [...list].sort((a, b) => cmp(a, b) * dir || byName(a, b));
};

const DrinksTab = ({
  rows,
  stock,
  sort,
  onSort,
  pendingDel,
  busy,
  onView,
  onEdit,
  onDelete,
}) => (
  <>
    {rows.length === 0 && <p className={emptyBox}>Nenhum drink encontrado.</p>}
    {rows.length > 0 && (
      <div className="overflow-x-auto rounded-[0.875rem] border border-bar-border">
        <table className="w-full min-w-[56rem] border-separate border-spacing-0 text-sm [&_td]:border-b [&_td]:border-bar-line [&_td]:px-3.5 [&_td]:py-3 [&_th]:border-b [&_th]:border-bar-line [&_th]:px-3.5 [&_th]:py-3 [&_th]:text-left [&_tbody_tr:last-child>*]:border-b-0">
          <thead>
            <tr className="[&>th]:bg-bar-head [&>th]:text-xs [&>th]:font-medium [&>th]:tracking-[0.08em] [&>th]:text-bar-fg-dim [&>th]:uppercase">
              {COLUMNS.map((c) => {
                const on = sort.key === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    className={c.width}
                    aria-sort={
                      on
                        ? sort.dir === 1
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      onClick={() => onSort(c.key)}
                      className={cx(
                        'inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-xs font-medium tracking-[0.08em] uppercase hover:text-bar-fg',
                        on ? 'text-bar-fg' : 'text-bar-fg-dim'
                      )}
                    >
                      {c.label}
                      <span
                        aria-hidden="true"
                        className={on ? 'text-bar-accent' : 'opacity-40'}
                      >
                        {on ? (sort.dir === 1 ? '↑' : '↓') : '↕'}
                      </span>
                    </button>
                  </th>
                );
              })}
              <th scope="col" className="w-[30%]">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => {
              const miss = missing(d, stock);
              const armed = pendingDel === d.id;
              return (
                <tr key={d.id}>
                  <th scope="row" className="font-medium">
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        onClick={() => onView(d.id)}
                        className="min-h-7 cursor-pointer border-0 bg-transparent p-0 text-left text-[0.9375rem] font-medium text-bar-fg underline decoration-bar-border-hover underline-offset-[3px] hover:text-bar-accent-light hover:decoration-bar-accent"
                      >
                        {d.nome}
                      </button>
                      <span className="text-[0.8125rem] font-normal text-bar-fg-dim">
                        {d.perfil}
                      </span>
                    </div>
                  </th>
                  <td>{d.destilado}</td>
                  <td>{d.copo}</td>
                  <td>{potLabel(d.potencia)}</td>
                  <td>
                    <div className="flex flex-wrap gap-1.5">
                      {!d.ativo && <span className={badge(false)}>Oculto</span>}
                      <span className={badge(!miss.length)}>
                        {miss.length
                          ? `Falta ${miss.join(', ')}`
                          : 'Disponível'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        className={btn({ size: 'sm' })}
                        onClick={() => onView(d.id)}
                      >
                        Ver receita
                      </button>
                      <button
                        type="button"
                        className={btn({ size: 'sm' })}
                        onClick={() => onEdit(d)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        className={btn({
                          size: 'sm',
                          variant: armed ? 'danger-armed' : 'danger',
                        })}
                        onClick={() => onDelete(d)}
                      >
                        {armed ? 'Confirmar' : 'Excluir'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </>
);

const Admin = ({ initialData }) => {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState('stk');
  const [q, setQ] = useState('');
  const [editCats, setEditCats] = useState(false);
  const [form, setForm] = useState(null);
  const [formErr, setFormErr] = useState('');
  const [viewId, setViewId] = useState(null);
  const [pendingDel, setPendingDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState('');
  const [error, setError] = useState('');
  const [sort, setSort] = useState({ key: 'status', dir: 1 });
  const inFlight = useRef(0);

  const { drinks, stock } = data;
  const items = [...new Set([...allItems(drinks), ...Object.keys(stock)])].sort(
    (a, b) => a.localeCompare(b, 'pt-BR')
  );
  const viewDrink = viewId ? drinks.find((d) => d.id === viewId) : null;
  const viewing = Boolean(viewDrink) && !form;

  const onApiError = (err) => {
    if (err.status === 401) return router.refresh();
    setError(err.message);
  };

  const reload = async () => {
    try {
      setData(await api({ method: 'GET' }));
    } catch (err) {
      onApiError(err);
    }
  };

  const reset = (patch = {}) => {
    setForm(null);
    setFormErr('');
    setFlash('');
    setError('');
    setPendingDel(null);
    if ('tab' in patch) setTab(patch.tab);
    if ('viewId' in patch) setViewId(patch.viewId);
    if ('q' in patch) setQ(patch.q);
    window.scrollTo(0, 0);
  };

  // Stock changes apply on screen right away; the sheet's answer only wins
  // once no other toggle is still in flight, so fast taps don't flicker back.
  const setStock = async (entries) => {
    setError('');
    setData((cur) => {
      const next = { ...cur.stock };
      for (const { item, categoria, disponivel } of entries)
        next[item] = { categoria, disponivel };
      return { ...cur, stock: next };
    });
    inFlight.current += 1;
    try {
      const fresh = await api({
        method: 'POST',
        body: JSON.stringify({ action: 'setStock', items: entries }),
      });
      inFlight.current -= 1;
      if (inFlight.current === 0) setData(fresh);
    } catch (err) {
      inFlight.current -= 1;
      onApiError(err);
      if (inFlight.current === 0) reload();
    }
  };

  const saveDrink = async (drink) => {
    setBusy(true);
    setFormErr('');
    try {
      const fresh = await api({
        method: 'POST',
        body: JSON.stringify({ action: 'saveDrink', drink }),
      });
      setData(fresh);
      reset({ tab: 'drk', viewId: null });
      setFlash(`${drink.nome.trim()} salvo.`);
    } catch (err) {
      if (err.status === 401) router.refresh();
      else setFormErr(err.message);
    }
    setBusy(false);
  };

  const deleteDrink = async (d) => {
    if (pendingDel !== d.id) {
      setPendingDel(d.id);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const fresh = await api({
        method: 'POST',
        body: JSON.stringify({ action: 'deleteDrink', id: d.id }),
      });
      setData(fresh);
      setPendingDel(null);
      setViewId(null);
      setFlash(`${d.nome} excluído.`);
    } catch (err) {
      onApiError(err);
    }
    setBusy(false);
  };

  const logout = async () => {
    await fetch('/api/bar/session', { method: 'DELETE' }).catch(() => {});
    router.refresh();
  };

  const nq = norm(q);
  const rows = sortDrinks(
    drinks.filter(
      (d) =>
        !nq ||
        norm(
          [
            d.nome,
            d.perfil,
            d.destilado,
            d.copo,
            ...d.ingredientes.map((i) => `${i.ingrediente} ${i.item}`),
          ].join(' ')
        ).includes(nq)
    ),
    sort,
    stock
  );

  const active = drinks.filter((d) => d.ativo);
  const nAvail = active.filter((d) => !missing(d, stock).length).length;

  let prev = null;
  let next = null;
  if (viewing) {
    const list = rows.includes(viewDrink)
      ? rows
      : sortDrinks(drinks, sort, stock);
    const pos = list.indexOf(viewDrink);
    prev = list[(pos - 1 + list.length) % list.length];
    next = list[(pos + 1) % list.length];
  }

  const perfis = [...new Set(drinks.map((d) => d.perfil).filter(Boolean))];

  const tabCls = (on) =>
    cx(
      'min-h-11 cursor-pointer border-0 border-b-2 bg-transparent px-1 text-[0.9375rem] font-medium',
      on
        ? 'border-bar-accent text-bar-fg'
        : 'border-transparent text-bar-fg-dim'
    );

  return (
    <>
      <BarHeader>
        <Link className={navBtn(false)} href="/bar">
          Ver o bar
        </Link>
        <button type="button" className={navBtn(false)} onClick={logout}>
          Sair
        </button>
      </BarHeader>

      <main className="mx-auto flex max-w-[73.75rem] flex-col gap-6 px-4 pt-8 pb-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className={cx(display, 'm-0 text-[2.125rem]')}>Admin</h2>
            <p className="m-0 text-bar-fg-dim">
              {nAvail} de{' '}
              {plural(active.length, 'drink disponível', 'drinks disponíveis')}{' '}
              com os ingredientes de hoje.
            </p>
          </div>
          <button
            type="button"
            className={btn({ variant: 'primary' })}
            onClick={() => {
              reset({ viewId: null });
              setForm(blankDrink());
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="size-[1.125rem]"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Novo drink
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Seções do admin"
          className="flex gap-6 border-b border-bar-line"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stk'}
            className={tabCls(tab === 'stk')}
            onClick={() => reset({ tab: 'stk', viewId: null, q: '' })}
          >
            Ingredientes
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'drk'}
            className={tabCls(tab === 'drk')}
            onClick={() => reset({ tab: 'drk', viewId: null, q: '' })}
          >
            Drinks ({drinks.length})
          </button>
        </div>

        {!form && !viewing && (
          <div className="max-w-[32.5rem]">
            <SearchField
              id="adm-busca"
              labelText={tab === 'stk' ? 'Buscar ingrediente' : 'Buscar drink'}
              placeholder={
                tab === 'stk'
                  ? 'Ex.: limão, xarope, destilados'
                  : 'Ex.: negroni, gin, refrescante'
              }
              value={q}
              onChange={setQ}
            />
          </div>
        )}

        {flash && (
          <p
            role="status"
            className="m-0 rounded-[0.625rem] bg-bar-ok-bg px-4 py-3 text-sm text-bar-ok-fg"
          >
            {flash}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="m-0 rounded-[0.625rem] bg-bar-alert-bg px-4 py-3 text-sm text-bar-alert"
          >
            {error}
          </p>
        )}

        {form && (
          <DrinkForm
            key={form.id ?? 'novo'}
            initial={form}
            perfis={perfis}
            items={items}
            saving={busy}
            error={formErr}
            onSave={saveDrink}
            onCancel={() => reset()}
          />
        )}

        {viewing && (
          <Recipe
            drink={viewDrink}
            stock={stock}
            prev={prev}
            next={next}
            onOpen={(id) => reset({ viewId: id })}
            onBack={() => reset({ viewId: null })}
            onEdit={() => {
              reset();
              setForm(structuredClone(viewDrink));
            }}
          />
        )}

        {!form && !viewing && tab === 'stk' && (
          <StockTab
            data={data}
            items={items}
            q={q}
            editCats={editCats}
            onToggleEditCats={() => setEditCats((v) => !v)}
            setStock={setStock}
          />
        )}

        {!form && !viewing && tab === 'drk' && (
          <DrinksTab
            rows={rows}
            stock={stock}
            sort={sort}
            onSort={(key) =>
              setSort((cur) => ({
                key,
                dir: cur.key === key ? -cur.dir : 1,
              }))
            }
            pendingDel={pendingDel}
            busy={busy}
            onView={(id) => reset({ tab: 'drk', viewId: id })}
            onEdit={(d) => {
              reset();
              setForm(structuredClone(d));
            }}
            onDelete={deleteDrink}
          />
        )}
      </main>
    </>
  );
};

export default Admin;
