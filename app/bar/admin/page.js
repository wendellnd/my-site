import Link from 'next/link';
import Admin from '@/components/bar/Admin';
import Login from '@/components/bar/Login';
import { BarHeader, emptyBox, navBtn } from '@/components/bar/ui';
import { isAdmin } from '@/lib/bar/session';
import { getData } from '@/lib/bar/store';

export const metadata = { title: 'Admin · Cardápio de Drinks' };

export const dynamic = 'force-dynamic';

const AdminPage = async () => {
  if (!(await isAdmin())) return <Login />;

  let data;
  try {
    data = await getData({ fresh: true });
  } catch (err) {
    console.error('[bar/admin]', err);
    return (
      <>
        <BarHeader>
          <Link className={navBtn(false)} href="/bar">
            Ver o bar
          </Link>
        </BarHeader>
        <main className="mx-auto max-w-[73.75rem] px-4 py-8 sm:px-6">
          <p className={emptyBox}>
            Não foi possível ler a planilha. Confira BAR_SCRIPT_URL e
            BAR_SCRIPT_SECRET e recarregue a página.
          </p>
        </main>
      </>
    );
  }

  return <Admin initialData={data} />;
};

export default AdminPage;
