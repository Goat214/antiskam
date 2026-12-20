import { Link } from 'react-router-dom';
import { ROUTES } from '../routes/paths';

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-bold text-blue-600">404</p>
      <h1 className="mt-3 text-xl font-semibold">Sahifa topilmadi</h1>
      <p className="mt-2 text-slate-600">Siz izlagan manzil mavjud emas yoki ko'chirilgan.</p>
      <div className="mt-6 flex gap-3">
        <Link
          to={ROUTES.HOME}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
        >
          Bosh sahifa
        </Link>
        <Link
          to={ROUTES.CHECK}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Xavfni tekshirish
        </Link>
      </div>
    </main>
  );
}
