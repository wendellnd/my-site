import { hasItem, missing, potLabel } from '@/lib/bar/model';
import DrinkImage from './DrinkImage';
import { Dots, badge, btn, cx, display, kicker, label } from './ui';

const Fact = ({ title, children }) => (
  <div className="flex flex-col gap-1.5 rounded-xl bg-bar-raised px-4 py-3.5">
    <span className={label}>{title}</span>
    <span className="flex items-center gap-2.5 text-[1.0625rem] font-medium">
      {children}
    </span>
  </div>
);

const Recipe = ({ drink, stock, prev, next, onOpen, onBack, onEdit }) => {
  const miss = missing(drink, stock);

  return (
    <article aria-label="Receita" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={btn({ size: 'sm' })} onClick={onBack}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Voltar para drinks
        </button>
        {prev && next && prev.id !== drink.id && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={btn({ size: 'sm' })}
              aria-label={`Receita anterior: ${prev.nome}`}
              onClick={() => onOpen(prev.id)}
            >
              ← {prev.nome}
            </button>
            <button
              type="button"
              className={btn({ size: 'sm' })}
              aria-label={`Próxima receita: ${next.nome}`}
              onClick={() => onOpen(next.id)}
            >
              {next.nome} →
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-[1.375rem] rounded-[1.125rem] border border-bar-border bg-bar-panel p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className={cx(kicker, 'tracking-[0.14em]')}>
              {drink.destilado}
            </span>
            <h3
              className={cx(
                display,
                'm-0 text-[2.25rem] leading-[1.05] sm:text-[2.875rem]'
              )}
            >
              {drink.nome}
            </h3>
            <span className="text-[1.0625rem] text-bar-fg-muted">
              {drink.perfil || 'Sem perfil definido'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {!drink.ativo && (
              <span className={badge(false)}>Oculto do bar</span>
            )}
            <span className={badge(!miss.length)}>
              {miss.length ? `Falta ${miss.join(', ')}` : 'Disponível no bar'}
            </span>
            <button
              type="button"
              className={btn({ size: 'sm', variant: 'primary' })}
              onClick={onEdit}
            >
              Editar
            </button>
          </div>
        </div>

        {/* On phones the photo follows the recipe so the text comes first. */}
        <div className="flex flex-col gap-7 md:flex-row md:items-start">
          {drink.imagem && (
            <div className="order-last md:sticky md:top-6 md:order-none md:w-2/5 md:shrink-0">
              <DrinkImage
                key={drink.imagem}
                src={drink.imagem}
                alt={drink.nome}
                className="mx-auto max-h-[36rem]"
              />
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-[1.375rem]">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(11.25rem,100%),1fr))] gap-3">
              <Fact title="Copo">{drink.copo || '—'}</Fact>
              <Fact title="Guarnição">
                {drink.guarnicao || 'Sem guarnição'}
              </Fact>
              <Fact title="Potência alcoólica">
                {potLabel(drink.potencia)}
                {drink.potencia > 0 && <Dots value={drink.potencia} />}
              </Fact>
            </div>

            <div className="flex flex-wrap gap-7">
              <div className="flex min-w-0 flex-[1_1_23.75rem] flex-col gap-3">
                <h4 className={cx(display, 'm-0 text-2xl')}>Ingredientes</h4>
                <ul className="m-0 flex list-none flex-col border-t border-bar-line p-0">
                  {drink.ingredientes.map((i, idx) => (
                    <li
                      key={idx}
                      className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1 border-b border-bar-line py-3"
                    >
                      <span className="w-24 shrink-0 font-semibold text-bar-accent-light">
                        {i.medida || 'a gosto'}
                      </span>
                      <span className="min-w-0 flex-1 text-base">
                        {i.ingrediente}
                      </span>
                      {i.opcional && (
                        <span className="inline-block rounded-full border border-dashed border-bar-border-strong px-2.5 py-0.5 text-xs font-medium text-bar-fg-dim">
                          Opcional
                        </span>
                      )}
                      {i.item && !hasItem(stock, i.item) && (
                        <span className={badge(false)}>Em falta</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex min-w-0 flex-[1_1_21.25rem] flex-col gap-3">
                <h4 className={cx(display, 'm-0 text-2xl')}>Modo de preparo</h4>
                <p className="m-0 text-base leading-[1.65] whitespace-pre-line text-bar-fg-soft">
                  {drink.preparo || 'Modo de preparo ainda não cadastrado.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default Recipe;
