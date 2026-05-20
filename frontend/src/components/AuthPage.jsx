import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../auth/AuthContext';
import ThreeBurgerScene from './ThreeBurgerScene';

const PREMIUM_EASE = [0.76, 0, 0.24, 1];

function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'utente',
    waiterCode: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const redirectUser = (utente) => {
    const requestedPath = location.state?.from;
    if (requestedPath) {
      navigate(requestedPath, { replace: true });
      return;
    }

    navigate(utente.role === 'cameriere' ? '/waiter' : '/order', { replace: true });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const utente = isRegister ? await register(form) : await login(form);
      redirectUser(utente);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-x-clip bg-void px-4 py-6 text-bone sm:px-6 lg:px-10">
      <div className="carbon-noise pointer-events-none absolute inset-0 opacity-60" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(255,61,0,0.52),transparent_32%),radial-gradient(circle_at_78%_12%,rgba(255,122,0,0.25),transparent_26%),linear-gradient(180deg,#050302_0%,#1f0900_55%,#070302_100%)]" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-48px)] max-w-7xl flex-col">
        <header className="flex items-center justify-between">
          <Link to="/" className="font-display text-2xl uppercase tracking-[0.04em]">
            Book<span className="text-ember">&</span>Order
          </Link>
          <Link
            to="/"
            className="border border-bone/15 px-4 py-3 text-xs font-black uppercase tracking-[0.22em] text-smoke transition-colors duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:text-bone"
          >
            Home
          </Link>
        </header>

        <section className="grid flex-1 gap-8 py-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(430px,0.82fr)] lg:items-center xl:gap-12">
          <div className="relative z-10">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, ease: PREMIUM_EASE }}
          >
            <p className="mb-5 text-xs font-black uppercase tracking-[0.46em] text-acid">
              {isRegister ? 'Accesso alla sala del fuoco' : 'Bentornato nel bunker'}
            </p>
            <h1 className="max-w-4xl font-display text-[3.7rem] uppercase leading-[0.8] sm:text-[6.4rem] lg:text-[8.2rem] xl:text-[9rem]">
              {isRegister ? 'Scegli il tuo ruolo.' : 'Entra e mordi.'}
            </h1>
            <p className="mt-7 max-w-xl text-base font-semibold leading-8 text-smoke sm:text-lg">
              Gli utenti ordinano solo da loggati e legano ogni ordine a un tavolo. I camerieri vedono la sala, aggiornano gli stati e liberano i tavoli.
            </p>
          </motion.div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            {[
              ['UTENTE', 'Ordina solo dopo login, tavolo obbligatorio.'],
              ['CAMERIERE', 'Sala live, stati e tavoli liberabili.'],
            ].map(([title, copy], index) => (
                <motion.div
                  key={title}
                  className="border border-ember/25 bg-ember/10 p-5 shadow-[0_18px_60px_rgba(255,61,0,0.12)] transition-transform duration-500 ease-out hover:scale-105 hover:shadow-[0_24px_80px_rgba(255,61,0,0.22)]"
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.82, delay: 0.08 + index * 0.06, ease: PREMIUM_EASE }}
                  whileHover={{ rotateY: index === 0 ? 5 : -5, rotateX: 5 }}
                  style={{ transformPerspective: 800 }}
                >
                  <p className="font-display text-3xl uppercase leading-none text-orange-300">{title}</p>
                  <p className="mt-3 text-xs font-bold uppercase leading-5 tracking-[0.14em] text-smoke">{copy}</p>
                </motion.div>
              ))}
          </div>

          <motion.form
            onSubmit={submit}
            className="relative mt-8 max-w-xl overflow-hidden border border-orange-300/20 bg-[linear-gradient(145deg,rgba(255,61,0,0.28),rgba(18,7,2,0.94)_34%,rgba(255,122,0,0.18)_100%)] p-5 shadow-[0_34px_120px_rgba(255,61,0,0.28)] backdrop-blur-xl sm:p-7"
            initial={false}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1, delay: 0.12, ease: PREMIUM_EASE }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ember via-magma to-acid" />
            <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-ember/25 blur-3xl" />
            <div className="mb-7">
              <p className="mb-3 text-xs font-black uppercase tracking-[0.32em] text-orange-300">
                {isRegister ? 'Crea account' : 'Login'}
              </p>
              <h2 className="font-display text-5xl uppercase leading-none">{isRegister ? 'Nuova identita' : 'Accesso'}</h2>
            </div>

            <div className="space-y-4">
              {isRegister && (
                <label className="block">
                  <span className="mb-2 block text-xs font-black uppercase tracking-[0.22em] text-smoke">Nome</span>
                  <input
                    value={form.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    className="min-h-14 w-full border border-orange-300/15 bg-void/75 px-4 text-bone outline-none transition-colors duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] focus:border-orange-300"
                    required
                    autoComplete="name"
                  />
                </label>
              )}

              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.22em] text-smoke">Email</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  className="min-h-14 w-full border border-orange-300/15 bg-void/75 px-4 text-bone outline-none transition-colors duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] focus:border-orange-300"
                  required
                  autoComplete="email"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.22em] text-smoke">Password</span>
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => updateField('password', event.target.value)}
                  className="min-h-14 w-full border border-orange-300/15 bg-void/75 px-4 text-bone outline-none transition-colors duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] focus:border-orange-300"
                  required
                  minLength={6}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                />
              </label>

              {isRegister && (
                <>
                  <div>
                    <span className="mb-2 block text-xs font-black uppercase tracking-[0.22em] text-smoke">Ruolo</span>
                    <div className="grid grid-cols-2 gap-3">
                      {['utente', 'cameriere'].map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => updateField('role', role)}
                          className={`min-h-12 border px-4 text-xs font-black uppercase tracking-[0.22em] transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                            form.role === role
                              ? 'border-orange-300 bg-ember text-white shadow-inferno'
                              : 'border-orange-300/15 bg-void/75 text-smoke hover:border-orange-300/50 hover:text-bone'
                          }`}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>

                  {form.role === 'cameriere' && (
                    <label className="block">
                      <span className="mb-2 block text-xs font-black uppercase tracking-[0.22em] text-smoke">Codice staff</span>
                      <input
                        value={form.waiterCode}
                        onChange={(event) => updateField('waiterCode', event.target.value)}
                        className="min-h-14 w-full border border-orange-300/15 bg-void/75 px-4 text-bone outline-none transition-colors duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] focus:border-orange-300"
                        placeholder="Richiesto se impostato nel backend"
                      />
                    </label>
                  )}
                </>
              )}
            </div>

            {error && (
              <div className="mt-5 border border-blood/40 bg-blood/15 px-4 py-3 text-sm font-bold text-bone">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 min-h-14 w-full bg-orange-400 px-6 text-sm font-black uppercase tracking-[0.24em] text-void shadow-[0_22px_70px_rgba(255,122,0,0.34)] transition-[transform,background-color,color,box-shadow] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:-translate-y-1 hover:bg-acid hover:text-void hover:shadow-acid disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Caricamento' : isRegister ? 'Registrati' : 'Accedi'}
            </button>

            <p className="mt-6 text-center text-sm font-semibold text-smoke">
              {isRegister ? 'Hai gia un account?' : 'Non hai un account?'}{' '}
              <Link className="font-black text-acid" to={isRegister ? '/login' : '/register'}>
                {isRegister ? 'Accedi' : 'Registrati'}
              </Link>
            </p>
          </motion.form>
          </div>

          <motion.aside
            className="relative z-10 hidden min-h-[620px] overflow-hidden border border-orange-300/15 bg-[radial-gradient(circle_at_50%_26%,rgba(255,122,0,0.22),transparent_36%),linear-gradient(180deg,rgba(255,61,0,0.14),rgba(5,3,2,0.74))] shadow-[0_34px_140px_rgba(0,0,0,0.55)] lg:block"
            initial={{ opacity: 0, x: 70, rotate: 1.5 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ duration: 1.05, delay: 0.18, ease: PREMIUM_EASE }}
          >
            <div className="carbon-noise pointer-events-none absolute inset-0 opacity-45" />
            <ThreeBurgerScene className="absolute inset-0 h-full w-full opacity-95" intensity={1.35} />
            <div className="pointer-events-none absolute inset-x-8 top-8 flex items-center justify-between text-[0.62rem] font-black uppercase tracking-[0.28em] text-acid">
              <span>La Belva di Mezzanotte</span>
              <span>3D Signature</span>
            </div>
            <div className="pointer-events-none absolute bottom-8 left-8 right-8 border border-bone/10 bg-void/72 p-5 backdrop-blur-xl">
              <p className="font-display text-4xl uppercase leading-none text-ember">280g</p>
              <p className="mt-2 text-xs font-black uppercase leading-5 tracking-[0.2em] text-smoke">
                Panino flagship, pane alto al sesamo e cheddar colato.
              </p>
            </div>
          </motion.aside>
        </section>
      </div>
    </main>
  );
}

export default AuthPage;
