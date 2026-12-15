import { DM_Serif_Display } from 'next/font/google';

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-dm-serif',
  display: 'swap',
});

export const metadata = {
  title: 'Cardápio de Drinks',
  description: 'Carta da casa: escolha seus drinks e mande o pedido.',
  robots: { index: false, follow: false },
};

export const viewport = {
  themeColor: '#15110E',
};

const BarLayout = ({ children }) => (
  <div
    lang="pt-BR"
    className={`bar ${dmSerif.variable} min-h-dvh bg-bar-bg text-[0.9375rem] leading-[1.45] text-bar-fg`}
  >
    {children}
  </div>
);

export default BarLayout;
