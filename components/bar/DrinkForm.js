'use client';

import { useState } from 'react';
import { COPOS, DESTILADOS, POTENCIAS } from '@/lib/bar/model';
import DrinkImage from './DrinkImage';
import { btn, cx, display, input, label } from './ui';

const blankRow = () => ({
  medida: '',
  ingrediente: '',
  item: '',
  opcional: false,
});

export const blankDrink = () => ({
  id: null,
  nome: '',
  destilado: 'Rum',
  copo: 'Highball',
  potencia: 2,
  guarnicao: '',
  perfil: '',
  preparo: '',
  ativo: true,
  imagem: '',
  ingredientes: [blankRow(), blankRow()],
});

const Field = ({ id, title, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className={label} htmlFor={id}>
      {title}
    </label>
    {children}
  </div>
);

const DrinkForm = ({
  initial,
  perfis,
  items,
  saving,
  error,
  onSave,
  onCancel,
}) => {
  const [f, setF] = useState(initial);
  const [localErr, setLocalErr] = useState('');

  const upd = (patch) => {
    setF((cur) => ({ ...cur, ...patch }));
    setLocalErr('');
  };
  const fld = (k) => (e) => upd({ [k]: e.target.value });
  const setRow = (idx, k) => (e) => {
    const v = k === 'opcional' ? e.target.checked : e.target.value;
    upd({
      ingredientes: f.ingredientes.map((r, j) =>
        j === idx ? { ...r, [k]: v } : r
      ),
    });
  };

  const submit = (e) => {
    e.preventDefault();
    const filled = f.ingredientes.filter(
      (r) => r.ingrediente.trim() || r.item.trim()
    );
    if (!f.nome.trim() || !filled.length) {
      setLocalErr('Preencha o nome e pelo menos um ingrediente.');
      return;
    }
    onSave({ ...f, ingredientes: filled });
  };

  const copoOpts =
    f.copo && !COPOS.includes(f.copo) ? [...COPOS, f.copo] : COPOS;
  const err = localErr || error;

  return (
    <form
      aria-label="Formulário do drink"
      onSubmit={submit}
      className="flex flex-col gap-5 rounded-2xl border border-bar-border-strong bg-bar-panel p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className={cx(display, 'm-0 text-[1.625rem]')}>
          {initial.id ? `Editar ${initial.nome}` : 'Novo drink'}
        </h3>
        <button
          type="button"
          className={btn({ size: 'sm' })}
          onClick={onCancel}
        >
          Cancelar
        </button>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(15rem,100%),1fr))] gap-4">
        <Field id="f-nome" title="Nome">
          <input
            id="f-nome"
            className={input}
            type="text"
            placeholder="Ex.: Dark ’n’ Stormy"
            value={f.nome}
            onChange={fld('nome')}
          />
        </Field>
        <Field id="f-dest" title="Destilado base">
          <select
            id="f-dest"
            className={input}
            value={f.destilado}
            onChange={fld('destilado')}
          >
            {DESTILADOS.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </Field>
        <Field id="f-copo" title="Copo">
          <select
            id="f-copo"
            className={input}
            value={f.copo}
            onChange={fld('copo')}
          >
            {copoOpts.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </Field>
        <Field id="f-guar" title="Guarnição">
          <input
            id="f-guar"
            className={input}
            type="text"
            placeholder="Ex.: gomo ou fatia de limão"
            value={f.guarnicao}
            onChange={fld('guarnicao')}
          />
        </Field>
        <Field id="f-perfil" title="Perfil">
          <input
            id="f-perfil"
            className={input}
            type="text"
            placeholder="Ex.: picante e refrescante"
            value={f.perfil}
            onChange={fld('perfil')}
          />
        </Field>
        <div className="flex flex-col gap-1.5">
          <span className={label} id="f-pot-l">
            Potência alcoólica
          </span>
          <div
            role="group"
            aria-labelledby="f-pot-l"
            className="flex flex-wrap gap-2"
          >
            {POTENCIAS.map((n) => {
              const on = Number(f.potencia) === n;
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={on}
                  onClick={() => upd({ potencia: n })}
                  className={cx(
                    'size-11 cursor-pointer rounded-[0.625rem] border text-[0.9375rem] font-semibold',
                    on
                      ? 'border-bar-accent bg-bar-accent text-bar-on-accent'
                      : 'border-bar-border-strong bg-bar-input text-bar-fg-soft'
                  )}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {perfis.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[0.8125rem] text-bar-fg-dim">
            Perfis já usados:
          </span>
          {perfis.map((p) => (
            <button
              key={p}
              type="button"
              className="min-h-8 cursor-pointer rounded-full border border-bar-border-strong bg-transparent px-3.5 text-[0.8125rem] font-medium text-bar-fg-soft hover:border-bar-border-hover"
              onClick={() => upd({ perfil: p })}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        <div className="flex flex-col gap-0.5">
          <span className="text-[0.9375rem] font-medium text-bar-fg">
            Ingredientes
          </span>
          <span className="text-[0.8125rem] text-bar-fg-dim">
            &ldquo;Item&rdquo; é o nome curto que aparece no bar e no controle
            de estoque (20 ml de suco de limão vira Limão).
          </span>
        </div>
        <div className="hidden grid-cols-[7rem_minmax(0,2fr)_minmax(0,1.2fr)_6rem_2.75rem] gap-2 text-xs tracking-[0.08em] text-bar-fg-dim uppercase md:grid">
          <span>Medida</span>
          <span>Ingrediente</span>
          <span>Item</span>
          <span>Opcional</span>
          <span />
        </div>
        {f.ingredientes.map((r, idx) => (
          <div
            key={idx}
            className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] items-center gap-2 border-b border-bar-line pb-3 md:grid-cols-[7rem_minmax(0,2fr)_minmax(0,1.2fr)_6rem_2.75rem] md:border-0 md:pb-0"
          >
            <label>
              <span className="sr-only">Medida</span>
              <input
                className={input}
                type="text"
                placeholder="60 ml"
                value={r.medida}
                onChange={setRow(idx, 'medida')}
              />
            </label>
            <label className="col-start-1 col-end-3 row-start-2 md:col-auto md:row-auto">
              <span className="sr-only">Ingrediente</span>
              <input
                className={input}
                type="text"
                placeholder="Goslings Rum"
                value={r.ingrediente}
                onChange={setRow(idx, 'ingrediente')}
              />
            </label>
            <label className="col-start-2 row-start-1 md:col-auto md:row-auto">
              <span className="sr-only">Item do estoque</span>
              <input
                className={input}
                type="text"
                list="itens-estoque"
                placeholder="Rum escuro"
                value={r.item}
                onChange={setRow(idx, 'item')}
              />
            </label>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-bar-fg-muted">
              <input
                type="checkbox"
                checked={r.opcional}
                onChange={setRow(idx, 'opcional')}
                className="size-[1.125rem] accent-bar-accent"
              />
              <span className="md:hidden">Opcional</span>
              <span className="hidden md:inline">Sim</span>
            </label>
            <button
              type="button"
              aria-label="Remover ingrediente"
              onClick={() =>
                upd({
                  ingredientes: f.ingredientes.filter((_, j) => j !== idx),
                })
              }
              className="size-11 cursor-pointer justify-self-end rounded-lg border border-bar-border-strong bg-bar-raised text-lg font-semibold text-bar-fg"
            >
              ×
            </button>
          </div>
        ))}
        <datalist id="itens-estoque">
          {items.map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
        <div>
          <button
            type="button"
            className={btn({ size: 'sm' })}
            onClick={() =>
              upd({ ingredientes: [...f.ingredientes, blankRow()] })
            }
          >
            + Adicionar ingrediente
          </button>
        </div>
      </div>

      <Field id="f-prep" title="Modo de preparo">
        <textarea
          id="f-prep"
          rows={4}
          className={cx(input, 'resize-y leading-normal')}
          placeholder="Ex.: Encha o copo com gelo, adicione a ginger beer e finalize com o rum por cima."
          value={f.preparo}
          onChange={fld('preparo')}
        />
      </Field>

      <div className="flex flex-col gap-2.5">
        <Field id="f-img" title="Imagem (link)">
          <input
            id="f-img"
            className={input}
            type="url"
            inputMode="url"
            placeholder="https://..."
            value={f.imagem ?? ''}
            onChange={fld('imagem')}
          />
        </Field>
        <span className="text-[0.8125rem] text-bar-fg-dim">
          Só aparece aqui no admin, como referência. Não vai para o bar.
        </span>
        {/^https?:\/\/\S+$/.test(f.imagem ?? '') && (
          <DrinkImage
            key={f.imagem}
            src={f.imagem}
            alt={`Prévia da imagem de ${f.nome || 'drink'}`}
            className="max-h-56"
          />
        )}
      </div>

      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[0.9375rem] text-bar-fg">
        <input
          type="checkbox"
          checked={f.ativo}
          onChange={(e) => upd({ ativo: e.target.checked })}
          className="size-[1.125rem] accent-bar-accent"
        />
        Mostrar no bar
      </label>

      {err && (
        <p role="alert" className="m-0 text-sm text-bar-alert">
          {err}
        </p>
      )}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="submit"
          className={btn({ variant: 'primary' })}
          disabled={saving}
        >
          {saving ? 'Salvando…' : 'Salvar drink'}
        </button>
        <button type="button" className={btn()} onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
};

export default DrinkForm;
