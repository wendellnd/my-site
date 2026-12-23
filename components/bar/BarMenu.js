'use client';

import { useMemo, useRef, useState } from 'react';
import {
  DESTILADOS,
  POTENCIAS,
  byName,
  cap,
  hasItem,
  missing,
  norm,
  perfTags,
  plural,
  potLabel,
} from '@/lib/bar/model';
import Reveal from '@/components/Reveal';
import DrinkThumb from './DrinkThumb';
import {
  BarHeader,
  Dots,
  SearchField,
  btn,
  chip,
  cx,
  display,
  emptyBox,
  input,
  label,
  navBtn,
} from './ui';

const toggleIn = (arr, val) =>
  arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

const DrinkCard = ({ drink, stock, qty, onToggle }) => {
  const miss = missing(drink, stock);
  const off = miss.length > 0;
  const seen = new Set();
  const ings = [];
  for (const i of drink.ingredientes) {
    const text = i.item || i.ingrediente;
    if (!text || seen.has(text)) continue;
    seen.add(text);
    ings.push({
      text: text + (i.opcional ? ' (opcional)' : ''),
      state: i.opcional ? 'opt' : hasItem(stock, i.item) ? 'ok' : 'miss',
    });
  }

  const status = qty
    ? qty > 1
      ? `${qty}× no pedido`
      : 'No pedido'
    : 'Selecionar';

  return (
    <div
      className={cx(
        'relative flex w-full flex-col items-stretch gap-3.5 rounded-[0.875rem] border p-5 text-left text-bar-fg transition-[border-color,box-shadow] duration-200 hover:border-bar-border-hover',
        off ? 'border-dashed bg-bar-card-off' : 'bg-bar-card',
        qty > 0
          ? 'border-solid border-bar-accent shadow-[inset_0_0_0_1px_var(--color-bar-accent)] hover:border-bar-accent'
          : 'border-bar-border'
      )}
    >
      <div className="flex items-start gap-3">
        <DrinkThumb key={drink.imagem} src={drink.imagem} nome={drink.nome} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span
            className={cx(
              'text-xs tracking-[0.12em] uppercase',
              off ? 'text-bar-fg-dim' : 'text-bar-kicker'
            )}
          >
            {drink.destilado}
          </span>
          <span
            className={cx(
              display,
              'text-2xl leading-[1.15]',
              off && 'text-bar-fg-soft'
            )}
          >
            {drink.nome}
          </span>
          {drink.perfil && (
            <span className="mt-1 text-sm text-bar-fg-muted">
              {drink.perfil}
            </span>
          )}
        </span>
        <button
          type="button"
          aria-pressed={qty > 0}
          aria-label={`${status}: ${drink.nome}`}
          onClick={onToggle}
          className={cx(
            'shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap after:absolute after:inset-0 after:rounded-[0.875rem]',
            'transition-colors duration-200',
            qty
              ? 'bar-pop border-bar-accent bg-bar-accent text-bar-on-accent'
              : 'border-bar-border-strong text-bar-fg-soft'
          )}
        >
          {status}
        </button>
      </div>
      {off && (
        <span className="text-[0.8125rem] font-medium text-bar-alert">
          Falta: {miss.join(', ')}
        </span>
      )}
      <span className="flex flex-wrap gap-1.5">
        {ings.map((i) => (
          <span
            key={i.text}
            className={cx(
              'rounded-md px-2.5 py-1 text-[0.8125rem] leading-[1.3]',
              i.state === 'ok' && 'bg-bar-chip text-bar-fg-soft',
              i.state === 'opt' &&
                'border border-dashed border-bar-border-strong text-bar-fg-dim',
              i.state === 'miss' && 'bg-bar-alert-bg text-bar-alert'
            )}
          >
            {i.text}
          </span>
        ))}
      </span>
      <span className="mt-auto flex items-center justify-between gap-3 border-t border-bar-line pt-3 text-[0.8125rem] text-bar-fg-dim">
        <span className="flex items-center gap-2">
          {drink.potencia > 0 ? (
            <>
              <span>Potência {drink.potencia}/5</span>
              <Dots value={drink.potencia} />
            </>
          ) : (
            <span>Sem álcool</span>
          )}
        </span>
        <span>{drink.copo}</span>
      </span>
    </div>
  );
};

const Grid = ({ children }) => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(min(18.75rem,100%),1fr))] gap-4">
    {children}
  </div>
);

const FilterRow = ({ title, children }) => (
  <div className="flex flex-wrap items-center gap-2.5">
    <span className={cx(label, 'w-full sm:w-[6.875rem]')}>{title}</span>
    {children}
  </div>
);

const BarView = ({ drinks, stock, sel, onToggle, onReview, onClearSel }) => {
  const [q, setQ] = useState('');
  const [fDest, setFDest] = useState([]);
  const [fPot, setFPot] = useState([]);
  const [fPerf, setFPerf] = useState([]);
  const [showFilt, setShowFilt] = useState(false);

  const allPerf = useMemo(
    () =>
      [...new Set(drinks.flatMap((d) => perfTags(d.perfil)))].sort((a, b) =>
        a.localeCompare(b, 'pt-BR')
      ),
    [drinks]
  );
  const destPresent = DESTILADOS.filter((x) =>
    drinks.some((d) => d.destilado === x)
  );

  const nq = norm(q);
  const filtered = drinks
    .filter((d) => {
      if (nq) {
        const hay = norm(
          [
            d.nome,
            d.perfil,
            d.destilado,
            ...d.ingredientes.map((i) => `${i.ingrediente} ${i.item}`),
          ].join(' ')
        );
        if (!hay.includes(nq)) return false;
      }
      if (fDest.length && !fDest.includes(d.destilado)) return false;
      if (fPot.length && !fPot.includes(d.potencia)) return false;
      if (fPerf.length) {
        const tags = perfTags(d.perfil);
        if (!fPerf.every((t) => tags.includes(t))) return false;
      }
      return true;
    })
    .sort(byName);
  const avail = filtered.filter((d) => !missing(d, stock).length);
  const unavail = filtered.filter((d) => missing(d, stock).length);

  const nFilt = fDest.length + fPot.length + fPerf.length;
  const hasFilters = Boolean(nq || nFilt);
  const selCount = Object.values(sel).reduce((a, b) => a + b, 0);
  const selNames = drinks
    .filter((d) => sel[d.id])
    .sort(byName)
    .map((d) => (sel[d.id] > 1 ? `${sel[d.id]}× ${d.nome}` : d.nome))
    .join(', ');

  const card = (d, i) => (
    <Reveal key={d.id} delay={(i % 3) * 60} className="flex">
      <DrinkCard
        drink={d}
        stock={stock}
        qty={sel[d.id] ?? 0}
        onToggle={() => onToggle(d.id)}
      />
    </Reveal>
  );

  return (
    <>
      <main className="mx-auto flex max-w-[73.75rem] flex-col gap-9 px-4 pt-8 pb-12 sm:px-6">
        <section aria-label="Busca e filtros" className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-end gap-2.5">
            <div className="flex-[1_1_20rem]">
              <SearchField
                id="busca"
                labelText="Buscar drink, ingrediente ou perfil"
                placeholder="Ex.: gin, refrescante, ginger beer"
                value={q}
                onChange={setQ}
              />
            </div>
            <button
              type="button"
              className={btn({ active: showFilt || nFilt > 0 })}
              aria-expanded={showFilt}
              aria-controls="painel-filtros"
              onClick={() => setShowFilt((v) => !v)}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="size-[1.125rem]"
              >
                <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" />
                <circle cx="16" cy="6" r="2" />
                <circle cx="10" cy="12" r="2" />
                <circle cx="18" cy="18" r="2" />
              </svg>
              Filtros{nFilt ? ` (${nFilt})` : ''}
            </button>
          </div>

          {showFilt && (
            <div
              id="painel-filtros"
              className="bar-drop flex flex-col gap-[1.125rem] rounded-2xl border border-bar-line bg-bar-panel p-[1.375rem]"
            >
              <FilterRow title="Destilado">
                {destPresent.map((x) => (
                  <button
                    key={x}
                    type="button"
                    className={chip(fDest.includes(x))}
                    aria-pressed={fDest.includes(x)}
                    onClick={() => setFDest((a) => toggleIn(a, x))}
                  >
                    {x}
                  </button>
                ))}
              </FilterRow>
              <FilterRow title="Potência">
                {POTENCIAS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={chip(fPot.includes(n))}
                    aria-pressed={fPot.includes(n)}
                    onClick={() => setFPot((a) => toggleIn(a, n))}
                  >
                    {potLabel(n)}
                  </button>
                ))}
              </FilterRow>
              <FilterRow title="Perfil">
                {allPerf.map((x) => (
                  <button
                    key={x}
                    type="button"
                    className={chip(fPerf.includes(x))}
                    aria-pressed={fPerf.includes(x)}
                    onClick={() => setFPerf((a) => toggleIn(a, x))}
                  >
                    {cap(x)}
                  </button>
                ))}
              </FilterRow>
            </div>
          )}

          {hasFilters && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-bar-fg-dim">
                {plural(
                  filtered.length,
                  'drink encontrado',
                  'drinks encontrados'
                )}
              </span>
              <button
                type="button"
                className={btn({ size: 'sm' })}
                onClick={() => {
                  setQ('');
                  setFDest([]);
                  setFPot([]);
                  setFPerf([]);
                }}
              >
                Limpar filtros
              </button>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-[1.125rem]">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className={cx(display, 'm-0 text-[1.75rem]')}>
              Disponíveis agora
            </h2>
            <span className="text-sm text-bar-fg-dim">
              {plural(avail.length, 'drink', 'drinks')}
            </span>
          </div>
          {avail.length === 0 && (
            <p className={emptyBox}>
              Nenhum drink disponível com esses filtros.
            </p>
          )}
          <Grid>{avail.map(card)}</Grid>
        </section>

        {unavail.length > 0 && (
          <section className="flex flex-col gap-[1.125rem]">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-baseline gap-3">
                <h2
                  className={cx(
                    display,
                    'm-0 text-[1.75rem] text-bar-fg-quiet'
                  )}
                >
                  Indisponíveis no momento
                </h2>
                <span className="text-sm text-bar-fg-dim">
                  {plural(unavail.length, 'drink', 'drinks')}
                </span>
              </div>
              <p className="m-0 text-sm text-bar-fg-dim">
                Falta algum ingrediente, mas você ainda pode escolher e a gente
                vê o que dá para fazer.
              </p>
            </div>
            <Grid>{unavail.map(card)}</Grid>
          </section>
        )}
      </main>

      {selCount > 0 && (
        <div className="bar-slide-up sticky bottom-0 border-t border-bar-border bg-bar-bg pb-[env(safe-area-inset-bottom)] shadow-[0_-0.75rem_2rem_rgba(0,0,0,0.45)]">
          <div className="mx-auto flex max-w-[73.75rem] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-semibold">
                {plural(selCount, 'drink selecionado', 'drinks selecionados')}
              </span>
              <span className="truncate text-sm text-bar-fg-dim">
                {selNames}
              </span>
            </div>
            <div className="flex gap-2.5">
              <button type="button" className={btn()} onClick={onClearSel}>
                Limpar
              </button>
              <button
                type="button"
                className={btn({ variant: 'primary' })}
                onClick={onReview}
              >
                Revisar pedido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const orderText = (lines, cliente, obs) =>
  `Oi! Meu pedido${cliente.trim() ? ` (${cliente.trim()})` : ''}:\n` +
  lines.map((l) => `• ${l.qty}x ${l.drink.nome}`).join('\n') +
  (obs.trim() ? `\n\nObs.: ${obs.trim()}` : '');

const OrderView = ({
  drinks,
  stock,
  sel,
  setQty,
  cliente,
  setCliente,
  obs,
  setObs,
  onBack,
  onReset,
}) => {
  const [copied, setCopied] = useState('');
  const taRef = useRef(null);

  const lines = drinks
    .filter((d) => sel[d.id])
    .sort(byName)
    .map((d) => ({ drink: d, qty: sel[d.id], miss: missing(d, stock) }));
  const text = orderText(lines, cliente, obs);

  const copy = async () => {
    const fallback = () => {
      taRef.current?.focus();
      taRef.current?.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      setCopied(ok ? 'ok' : 'manual');
    };
    try {
      if (!navigator.clipboard?.writeText) return fallback();
      await navigator.clipboard.writeText(text);
      setCopied('ok');
    } catch {
      fallback();
    }
  };

  const change = (setter) => (e) => {
    setter(e.target.value);
    setCopied('');
  };

  return (
    <main className="rise mx-auto flex max-w-[47.5rem] flex-col gap-7 px-4 pt-10 pb-20 sm:px-6">
      <div className="flex flex-col gap-1.5">
        <h2 className={cx(display, 'm-0 text-[2.125rem]')}>Seu pedido</h2>
        <p className="m-0 text-bar-fg-dim">
          Confira os drinks, copie o texto e me mande por mensagem.
        </p>
      </div>

      {lines.length === 0 ? (
        <div className="flex flex-col items-start gap-3.5 rounded-[0.875rem] border border-dashed border-bar-border p-7">
          <p className="m-0 text-bar-fg-muted">
            Você ainda não escolheu nenhum drink.
          </p>
          <button
            type="button"
            className={btn({ variant: 'primary' })}
            onClick={onBack}
          >
            Ver o bar
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col rounded-[0.875rem] border border-bar-border bg-bar-panel">
            {lines.map(({ drink, qty, miss }) => (
              <div
                key={drink.id}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-bar-line px-[1.125rem] py-4 last:border-b-0"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className={cx(display, 'text-[1.3125rem]')}>
                    {drink.nome}
                  </span>
                  <span className="text-[0.8125rem] text-bar-fg-dim">
                    {[drink.copo, drink.perfil].filter(Boolean).join(' · ')}
                  </span>
                  {miss.length > 0 && (
                    <span className="text-[0.8125rem] text-bar-alert">
                      Indisponível agora, falta {miss.join(', ')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    className="size-11 cursor-pointer rounded-lg border border-bar-border-strong bg-bar-raised text-lg font-semibold text-bar-fg"
                    aria-label={`Diminuir ${drink.nome}`}
                    onClick={() => setQty(drink.id, qty - 1)}
                  >
                    −
                  </button>
                  <span
                    className="min-w-6 text-center font-semibold"
                    aria-live="polite"
                  >
                    <span key={qty} className="bar-pop inline-block">
                      {qty}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="size-11 cursor-pointer rounded-lg border border-bar-border-strong bg-bar-raised text-lg font-semibold text-bar-fg"
                    aria-label={`Aumentar ${drink.nome}`}
                    onClick={() => setQty(drink.id, qty + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className={btn({ size: 'sm' })}
                    onClick={() => setQty(drink.id, 0)}
                  >
                    Remover
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={label} htmlFor="cliente">
              Seu nome (opcional)
            </label>
            <input
              id="cliente"
              className={input}
              type="text"
              autoComplete="given-name"
              placeholder="Para eu saber de quem é o pedido"
              value={cliente}
              onChange={change(setCliente)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={label} htmlFor="obs">
              Observação (opcional)
            </label>
            <input
              id="obs"
              className={input}
              type="text"
              placeholder="Ex.: menos gelo, sem açúcar"
              value={obs}
              onChange={change(setObs)}
            />
          </div>

          <div className="flex flex-col gap-2.5 rounded-[0.875rem] border border-bar-border-strong bg-bar-card p-5">
            <label className={label} htmlFor="texto">
              Texto para mandar
            </label>
            <textarea
              id="texto"
              ref={taRef}
              readOnly
              rows={7}
              value={text}
              className={cx(input, 'resize-y font-mono text-sm leading-normal')}
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className={btn({ variant: 'primary' })}
                onClick={copy}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-[1.125rem]"
                >
                  <rect x="9" y="9" width="12" height="12" rx="2" />
                  <path d="M5 15V5a2 2 0 0 1 2-2h10" />
                </svg>
                {copied === 'ok' ? 'Copiado!' : 'Copiar texto'}
              </button>
              <span role="status" className="text-sm text-bar-fg-dim">
                {copied === 'ok'
                  ? 'Agora é só colar na conversa comigo.'
                  : copied === 'manual'
                    ? 'Texto selecionado: use Ctrl+C ou Cmd+C.'
                    : ''}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button type="button" className={btn()} onClick={onBack}>
              Adicionar mais drinks
            </button>
            <button type="button" className={btn()} onClick={onReset}>
              Começar de novo
            </button>
          </div>
        </>
      )}
    </main>
  );
};

const BarMenu = ({ drinks, stock }) => {
  const [view, setView] = useState('bar');
  const [sel, setSel] = useState({});
  const [cliente, setCliente] = useState('');
  const [obs, setObs] = useState('');
  const selCount = Object.values(sel).reduce((a, b) => a + b, 0);

  const go = (v) => {
    setView(v);
    window.scrollTo(0, 0);
  };

  const setQty = (id, n) =>
    setSel(({ [id]: _old, ...rest }) => (n > 0 ? { ...rest, [id]: n } : rest));

  return (
    <>
      <BarHeader>
        <button
          type="button"
          className={navBtn(view === 'bar')}
          aria-current={view === 'bar' ? 'page' : undefined}
          onClick={() => go('bar')}
        >
          Bar
        </button>
        <button
          type="button"
          className={navBtn(view === 'pedido')}
          aria-current={view === 'pedido' ? 'page' : undefined}
          onClick={() => go('pedido')}
        >
          Pedido{selCount ? ` (${selCount})` : ''}
        </button>
      </BarHeader>

      {view === 'bar' ? (
        <BarView
          drinks={drinks}
          stock={stock}
          sel={sel}
          onToggle={(id) => setQty(id, sel[id] ? 0 : 1)}
          onClearSel={() => setSel({})}
          onReview={() => go('pedido')}
        />
      ) : (
        <OrderView
          drinks={drinks}
          stock={stock}
          sel={sel}
          setQty={setQty}
          cliente={cliente}
          setCliente={setCliente}
          obs={obs}
          setObs={setObs}
          onBack={() => go('bar')}
          onReset={() => {
            setSel({});
            setCliente('');
            setObs('');
            go('bar');
          }}
        />
      )}
    </>
  );
};

export default BarMenu;
