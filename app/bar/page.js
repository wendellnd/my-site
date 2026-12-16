import BarMenu from '@/components/bar/BarMenu';
import { BarHeader, emptyBox } from '@/components/bar/ui';
import { getData } from '@/lib/bar/store';

export const revalidate = 30;

const BarPage = async () => {
  let data;
  try {
    data = await getData();
  } catch (err) {
    console.error('[bar]', err);
    return (
      <>
        <BarHeader />
        <main className="mx-auto max-w-[73.75rem] px-4 py-8 sm:px-6">
          <p className={emptyBox}>
            O cardápio não carregou agora. Tente de novo em instantes.
          </p>
        </main>
      </>
    );
  }

  return (
    <BarMenu
      // The image is an admin-only reference, so it never reaches the public page.
      drinks={data.drinks
        .filter((d) => d.ativo)
        .map(({ imagem: _imagem, ...d }) => d)}
      stock={data.stock}
    />
  );
};

export default BarPage;
