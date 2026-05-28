import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { ShieldCheck } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import { useAuthStore } from '../store/authStore.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const loginGoogle = useAuthStore((state) => state.loginGoogle);
  const error = useAuthStore((state) => state.error);

  return (
    <Layout>
      <section className="mx-auto grid min-h-[calc(100vh-72px)] max-w-7xl place-items-center px-4 py-10">
        <div className="w-full max-w-md rounded border border-zinc-200 bg-white p-6 shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-6 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Login to Toggle</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Viewing is open. Mutations require Google OIDC.</p>
            </div>
          </div>
          <GoogleLogin
            onSuccess={async ({ credential }) => {
              await loginGoogle(credential);
              navigate('/');
            }}
            onError={() => null}
            useOneTap
          />
          {error && <p className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{error}</p>}
        </div>
      </section>
    </Layout>
  );
}
