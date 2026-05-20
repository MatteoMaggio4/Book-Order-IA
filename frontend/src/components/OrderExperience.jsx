import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { apiRequest } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import MenuCard from './MenuCard';
import CategoryFilter from './CategoryFilter';
import ViewportReveal from './ViewportReveal';

const PREMIUM_EASE = [0.76, 0, 0.24, 1];

function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} EUR`;
}

function OrderExperience() {
  const { token, user, logout } = useAuth();
  const [menu, setMenu] = useState([]);
  const [tavoli, setTavoli] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tutto');

  const cartTotal = useMemo(
    () => cart.reduce((total, item) => total + item.price * item.quantity, 0),
    [cart]
  );
  const categories = useMemo(() => [...new Set(menu.map((item) => item.category).filter(Boolean))], [menu]);
  const visibleMenu = useMemo(
    () => (selectedCategory === 'Tutto' ? menu : menu.filter((item) => item.category === selectedCategory)),
    [menu, selectedCategory]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setMessage('');

    try {
      const [menuData, tavoliData, ordiniData] = await Promise.all([
        apiRequest('/api/menu'),
        apiRequest('/api/tavoli', { token }),
        apiRequest('/api/ordini/me', { token }),
      ]);

      setMenu(menuData.piatti || []);
      setTavoli(tavoliData.tavoli || []);
      setOrders(ordiniData.ordini || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addToCart = (piatto) => {
    setCart((current) => {
      const existing = current.find((item) => item.menuId === piatto._id);

      if (existing) {
        return current.map((item) =>
          item.menuId === piatto._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [
        ...current,
        {
          menuId: piatto._id,
          name: piatto.name,
          price: piatto.price,
          quantity: 1,
        },
      ];
    });
  };

  const changeQuantity = (menuId, delta) => {
    setCart((current) =>
      current
        .map((item) => (item.menuId === menuId ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const prenotaTavolo = async (id_tavolo) => {
    setMessage('');
    try {
      await apiRequest('/api/tavoli/prenota', {
        method: 'POST',
        token,
        body: { id_tavolo },
      });
      setMessage(`Tavolo ${id_tavolo} prenotato con successo! Ora ordina.`);
      setSelectedTable(id_tavolo);
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const submitOrder = async () => {
    setMessage('');

    if (!selectedTable || cart.length === 0) {
      setMessage('Scegli un tavolo e aggiungi almeno un panino.');
      return;
    }

    setSubmitting(true);

    try {
      await apiRequest('/api/ordini', {
        method: 'POST',
        token,
        body: {
          id_tavolo: Number(selectedTable),
          note,
          items: cart.map(({ menuId, quantity }) => ({ menuId, quantity })),
        },
      });

      setMessage("Ordine inviato. Il tavolo ora e' legato alla tua comanda.");
      setCart([]);
      setNote('');
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-x-clip bg-void text-bone">
      <div className="carbon-noise pointer-events-none absolute inset-0 opacity-45" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_8%,rgba(255,61,0,0.24),transparent_28%),linear-gradient(180deg,#050302_0%,#120905_50%,#050302_100%)]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10">
        <header className="mb-10 grid gap-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
          <Link to="/" className="font-display text-2xl uppercase tracking-[0.04em]">
            Book<span className="text-ember">&</span>Order
          </Link>
          <div className="grid grid-cols-2 gap-3 text-xs font-black uppercase tracking-[0.16em] sm:flex sm:flex-wrap sm:items-center sm:tracking-[0.2em]">
            <span className="border border-bone/10 px-4 py-3 text-smoke">{user.name}</span>
            <button
              type="button"
              onClick={logout}
              className="border border-bone/10 px-4 py-3 text-smoke transition-colors duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:text-bone"
            >
              Esci
            </button>
          </div>
        </header>

        <section className="mb-10 grid gap-8 lg:grid-cols-[1fr_420px] lg:items-end">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: PREMIUM_EASE }}
          >
            <p className="mb-4 text-xs font-black uppercase tracking-[0.44em] text-acid">Area utente</p>
            <h1 className="font-display text-[3.2rem] uppercase leading-[0.84] sm:text-[7rem] lg:text-[9.5rem]">
              Ordina al tavolo.
            </h1>
            <p className="mt-5 max-w-2xl text-base font-semibold leading-8 text-smoke">
              Qui non parte nulla se non sei loggato: scegli il tavolo, carica il carrello e l'ordine entra in sala in tempo reale.
            </p>
          </motion.div>

          <aside className="border border-bone/10 bg-[#120b07]/90 p-4 shadow-card backdrop-blur-xl sm:p-5">
            <p className="mb-4 text-xs font-black uppercase tracking-[0.32em] text-ember">Tavolo</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {tavoli.map((tavolo) => {
                const selected = Number(selectedTable) === tavolo.id_tavolo;
                const canSelect = tavolo.stato === 'libero' || selected;

                return (
                <div key={tavolo.id_tavolo} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (canSelect) {
                        setSelectedTable(tavolo.id_tavolo);
                      }
                    }}
                    disabled={!canSelect}
                    className={`min-h-16 w-full min-w-0 border text-left transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                      selected
                        ? 'border-ember bg-ember px-3 text-white shadow-inferno'
                        : 'border-bone/10 bg-void px-3 text-smoke hover:border-bone/40 hover:text-bone disabled:cursor-not-allowed disabled:opacity-45'
                    }`}
                  >
                    <span className="block font-display text-2xl leading-none">T{tavolo.id_tavolo}</span>
                    <span className="text-[0.62rem] font-black uppercase tracking-[0.16em]">{tavolo.stato}</span>
                  </button>
                  {tavolo.stato === 'libero' && !selected && (
                    <button
                      onClick={() => prenotaTavolo(tavolo.id_tavolo)}
                      className="absolute -top-3 -right-3 z-10 hidden scale-0 items-center justify-center rounded-full bg-acid px-2 py-1 text-[0.55rem] font-black uppercase text-void shadow-acid transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:flex group-hover:scale-100 hover:bg-white"
                    >
                      Prenota
                    </button>
                  )}
                </div>
                );
              })}
            </div>
          </aside>
        </section>

        {message && (
          <div className="mb-8 border border-ember/35 bg-ember/10 px-4 py-3 text-sm font-bold text-bone">
            {message}
          </div>
        )}

        <section className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,1fr)_390px] xl:items-start">
          <div className="min-w-0">
            {loading ? (
              <div className="min-h-72 border border-bone/10 bg-bone/5 p-8 text-sm font-black uppercase tracking-[0.24em] text-smoke">
                Caricamento menu
              </div>
            ) : (
              <>
                <ViewportReveal className="mb-6">
                  <CategoryFilter categories={categories} selected={selectedCategory} onSelect={setSelectedCategory} />
                </ViewportReveal>
                <div className="grid min-w-0 gap-5 md:grid-cols-2">
                  {visibleMenu.map((piatto, index) => (
                    <MenuCard
                      key={piatto._id}
                      item={{ ...piatto, price: formatPrice(piatto.price) }}
                      index={index}
                      actionLabel="Aggiungi"
                      onAction={() => addToCart(piatto)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <aside className="border border-bone/10 bg-[#120b07]/95 p-4 shadow-card backdrop-blur-xl sm:p-5 xl:sticky xl:top-5">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <p className="mb-2 text-xs font-black uppercase tracking-[0.32em] text-acid">Carrello</p>
                <h2 className="font-display text-5xl uppercase leading-none">{formatPrice(cartTotal)}</h2>
              </div>
              <span className="text-xs font-black uppercase tracking-[0.2em] text-smoke">
                T{selectedTable || '--'}
              </span>
            </div>

            <div className="space-y-3">
              {cart.length === 0 ? (
                <p className="border border-bone/10 bg-void p-4 text-sm font-semibold text-smoke">
                  Il carrello aspetta il primo morso.
                </p>
              ) : (
                cart.map((item) => (
                  <div key={item.menuId} className="border border-bone/10 bg-void p-4">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <p className="font-black uppercase leading-5">{item.name}</p>
                      <span className="font-black text-ember">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-[0.22em] text-smoke">Qty {item.quantity}</span>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => changeQuantity(item.menuId, -1)} className="h-9 w-9 bg-bone text-void">
                          -
                        </button>
                        <button type="button" onClick={() => changeQuantity(item.menuId, 1)} className="h-9 w-9 bg-ember text-white">
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="mt-4 min-h-24 w-full border border-bone/10 bg-void p-4 text-sm text-bone outline-none transition-colors duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] focus:border-ember"
              placeholder="Note per cucina"
            />

            <button
              type="button"
              onClick={submitOrder}
              disabled={submitting}
              className="mt-4 min-h-14 w-full bg-acid px-6 text-sm font-black uppercase tracking-[0.24em] text-void shadow-acid transition-[transform,background-color,color,box-shadow] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:-translate-y-1 hover:bg-ember hover:text-white hover:shadow-inferno disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Invio' : 'Invia ordine'}
            </button>
          </aside>
        </section>

        <section className="py-16">
          <p className="mb-5 text-xs font-black uppercase tracking-[0.32em] text-smoke">I tuoi ordini</p>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {orders.map((ordine) => (
              <article key={ordine._id} className="border border-bone/10 bg-bone/5 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-black text-ember">{ordine.id_ordine}</span>
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-acid">{ordine.stato}</span>
                </div>
                <p className="font-display text-3xl uppercase">Tavolo {ordine.id_tavolo}</p>
                <p className="mt-2 text-sm font-semibold text-smoke">{ordine.piatti.map((item) => `${item.quantity}x ${item.name}`).join(', ')}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default OrderExperience;
