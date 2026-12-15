export const cx = (...parts) => parts.filter(Boolean).join(' ');

const btnBase =
  'inline-flex cursor-pointer items-center justify-center gap-2 border font-medium transition-colors disabled:cursor-default disabled:opacity-60';

export const btn = ({ variant = 'default', size = 'md', active } = {}) =>
  cx(
    btnBase,
    size === 'sm'
      ? 'min-h-9 rounded-lg px-3 text-sm'
      : 'min-h-11 rounded-[0.625rem] px-[1.125rem] text-[0.9375rem]',
    variant === 'primary' &&
      'border-bar-accent bg-bar-accent text-bar-on-accent hover:border-bar-accent-hover hover:bg-bar-accent-hover',
    variant === 'danger' &&
      'border-bar-danger bg-bar-raised text-bar-alert hover:border-bar-alert',
    variant === 'danger-armed' &&
      'border-bar-danger-strong bg-bar-danger-strong text-bar-on-danger',
    variant === 'default' &&
      cx(
        'bg-bar-raised hover:border-bar-border-hover',
        active
          ? 'border-bar-accent text-bar-accent-light'
          : 'border-bar-border-strong text-bar-fg'
      )
  );

export const chip = (on) =>
  cx(
    'min-h-9 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
    on
      ? 'border-bar-accent bg-bar-accent text-bar-on-accent'
      : 'border-bar-border-strong bg-transparent text-bar-fg-soft hover:border-bar-border-hover'
  );

export const input =
  'w-full min-h-11 rounded-[0.625rem] border border-bar-border-strong bg-bar-input px-3 py-2.5 text-[0.9375rem] text-bar-fg placeholder:text-bar-fg-faint focus:border-bar-accent focus:outline-2 focus:outline-offset-1 focus:outline-bar-accent';

export const label = 'text-[0.8125rem] font-medium text-bar-fg-muted';

export const kicker = 'text-xs uppercase tracking-[0.12em] text-bar-kicker';

export const display = 'font-display font-normal';

export const badge = (ok) =>
  cx(
    'inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium',
    ok ? 'bg-bar-ok-bg text-bar-ok-badge' : 'bg-bar-alert-bg text-bar-alert'
  );

export const emptyBox =
  'm-0 rounded-xl border border-dashed border-bar-border p-5 text-bar-fg-dim';

export const Dots = ({ value }) => (
  <span aria-hidden="true" className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <span
        key={n}
        className={cx(
          'size-2 rounded-full',
          n <= value ? 'bg-bar-accent' : 'bg-bar-dot'
        )}
      />
    ))}
  </span>
);

export const SearchField = ({
  id,
  labelText,
  value,
  onChange,
  placeholder,
}) => (
  <div className="flex flex-col gap-1.5">
    <label className={label} htmlFor={id}>
      {labelText}
    </label>
    <div className="relative">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="absolute top-[0.8125rem] left-3.5 size-[1.125rem] text-bar-fg-faint"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <input
        id={id}
        type="search"
        className={cx(input, 'pl-[2.625rem]')}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  </div>
);

export const BarHeader = ({ children }) => (
  <header className="border-b border-bar-line">
    <div className="mx-auto flex max-w-[73.75rem] flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs tracking-[0.14em] text-bar-kicker uppercase">
          Carta da casa
        </span>
        <h1 className={cx(display, 'm-0 text-[2rem] leading-[1.1]')}>
          Cardápio de Drinks
        </h1>
      </div>
      <nav aria-label="Seções" className="flex flex-wrap gap-2">
        {children}
      </nav>
    </div>
  </header>
);

export const navBtn = (on) =>
  cx(
    'inline-flex min-h-11 cursor-pointer items-center rounded-full border px-[1.125rem] text-[0.9375rem] font-medium no-underline transition-colors',
    on
      ? 'border-bar-fg bg-bar-fg text-bar-bg'
      : 'border-bar-border bg-transparent text-bar-fg-soft hover:border-bar-border-hover hover:text-bar-fg-soft'
  );
