import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { apiRequest } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import ThreeBurgerScene from './ThreeBurgerScene';
import ViewportReveal from './ViewportReveal';

const PREMIUM_EASE = [0.76, 0, 0.24, 1];

function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} EUR`;
}

function WaiterDashboard() {
  const { token, user, logout } = useAuth();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const totals = useMemo(() => {
    const ordini = tables.flatMap((table) => table.ordini || []);
    const active = ordini.filter((ordine) => ['inviato', 'in_preparazione'].includes(ordine.stato));
    return {
      ordini: ordini.length,
      attivi: active.length,
      revenue: ordini.reduce((sum, ordine) => sum + Number(ordine.total || 0), 0),
    };
  }, [tables]);

  const loadTables = useCallback(async () => {
    setLoading(true);
    setMessage('');

    try {
      const data = await apiRequest('/api/ordini/tables', { token });
      setTables(data.tavoli || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  const mutateOrder = async (action) => {
    setMessage('');

    try {
      const result = await action();
      setMessage(result.message || 'Operazione completata');
      await loadTables();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const updateStatus = (ordineId, stato) =>
    mutateOrder(() =>
      apiRequest(`/api/ordini/${ordineId}/status`, {
        method: 'PATCH',
        token,
        body: { stato },
      })
    );

  const deleteOrder = (ordineId) =>
    mutateOrder(() =>
      apiRequest(`/api/ordini/${ordineId}`, {
        method: 'DELETE',
        token,
      })
    );

  const clearTable = (tableId) =>
    mutateOrder(() =>
      apiRequest(`/api/ordini/table/${tableId}`, {
        method: 'DELETE',
        token,
      })
    );

  return (
    <main className="relative min-h-screen overflow-x-clip bg-void text-bone">
      <div className="carbon-noise pointer-events-none absolute inset-0 opacity-50" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_12%,rgba(215,255,55,0.14),transparent_25%),radial-gradient(circle_at_80%_8%,rgba(255,61,0,0.26),transparent_32%),linear-gradient(180deg,#050302_0%,#120805_100%)]" />
      <ThreeBurgerScene className="pointer-events-none absolute right-[-18vw] top-[3vh] z-[2] h-[62vh] w-[70vw] opacity-35 mix-blend-screen lg:right-[-12vw] lg:w-[46vw]" intensity={1.05} />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10">
        <header className="mb-12 grid gap-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
          <Link to="/" className="font-display text-2xl uppercase tracking-[0.04em]">
            Book<span className="text-ember">&</span>Order
          </Link>
          <div className="grid grid-cols-2 gap-3 text-xs font-black uppercase tracking-[0.16em] sm:flex sm:flex-wrap sm:items-center sm:tracking-[0.2em]">
            <span className="min-w-0 break-words border border-bone/10 px-4 py-3 text-smoke">Staff: {user.name}</span>
            <button
              type="button"
              onClick={logout}
              className="border border-bone/10 px-4 py-3 text-smoke transition-colors duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:text-bone"
            >
              Esci
            </button>
          </div>
        </header>

        <section className="mb-12 grid gap-8 lg:grid-cols-[1fr_520px] lg:items-end">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: PREMIUM_EASE }}
          >
            <p className="mb-4 text-xs font-black uppercase tracking-[0.44em] text-acid">Console cameriere</p>
            <h1 className="font-display text-[3.15rem] uppercase leading-[0.82] sm:text-[7rem] lg:text-[9.5rem]">
              Domina la sala.
            </h1>
            <p className="mt-5 max-w-2xl text-base font-semibold leading-8 text-smoke">
              Ogni tavolo espone le comande agganciate. Puoi cambiare stato, rimuovere singoli ordini o liberare tutto il tavolo.
            </p>
          </motion.div>

          <motion.div
            className="grid gap-3 sm:grid-cols-3"
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: PREMIUM_EASE }}
          >
            <div className="min-w-0 border border-bone/10 bg-bone/5 p-4">
              <span className="text-xs font-black uppercase tracking-[0.22em] text-smoke">Ordini</span>
              <p className="mt-2 font-display text-5xl">{totals.ordini}</p>
            </div>
            <div className="min-w-0 border border-bone/10 bg-bone/5 p-4">
              <span className="text-xs font-black uppercase tracking-[0.22em] text-smoke">Attivi</span>
              <p className="mt-2 font-display text-5xl text-acid">{totals.attivi}</p>
            </div>
            <div className="min-w-0 border border-bone/10 bg-bone/5 p-4">
              <span className="text-xs font-black uppercase tracking-[0.22em] text-smoke">Totale</span>
              <p className="mt-2 break-words font-display text-4xl text-ember">{formatPrice(totals.revenue)}</p>
            </div>
          </motion.div>
        </section>

        {message && (
          <div className="mb-8 border border-ember/35 bg-ember/10 px-4 py-3 text-sm font-bold text-bone">
            {message}
          </div>
        )}

        {loading ? (
          <div className="min-h-72 border border-bone/10 bg-bone/5 p-8 text-sm font-black uppercase tracking-[0.24em] text-smoke">
            Caricamento sala
          </div>
        ) : (
          <section className="grid gap-5 lg:grid-cols-2">
            {tables.map((table) => {
              const activeOrders = (table.ordini || []).filter((ordine) => ['inviato', 'in_preparazione'].includes(ordine.stato));
              const hasOrders = (table.ordini || []).length > 0;
              const canClear = hasOrders || table.stato !== 'libero';
              const statusTone =
                activeOrders.length || table.stato === 'occupato'
                  ? 'bg-ember text-white shadow-inferno'
                  : table.stato === 'servizio'
                    ? 'bg-magma text-void'
                    : 'bg-acid text-void shadow-acid';

              return (
                <ViewportReveal key={table.id_tavolo} y={54}>
                <article key={table.id_tavolo} className="border border-bone/10 bg-[#120b07]/90 p-4 shadow-card sm:p-5">
                  <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-black uppercase tracking-[0.32em] text-smoke">{table.sala}</p>
                      <h2 className="mt-2 font-display text-5xl uppercase leading-none sm:text-6xl">Tavolo {table.id_tavolo}</h2>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex px-3 py-2 text-xs font-black uppercase tracking-[0.2em] ${statusTone}`}>
                        {table.stato}
                      </span>
                      <p className="mt-2 text-xs font-black uppercase tracking-[0.18em] text-smoke">{table.numero_posti} posti</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {!hasOrders ? (
                      <p className="border border-bone/10 bg-void p-4 text-sm font-semibold text-smoke">
                        {table.stato === 'libero'
                          ? 'Nessuna comanda su questo tavolo.'
                          : 'Tavolo occupato senza comande attive: puoi liberarlo subito.'}
                      </p>
                    ) : (
                      table.ordini.map((ordine) => (
                        <div key={ordine._id} className="border border-bone/10 bg-void p-4">
                          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="font-black text-ember">{ordine.id_ordine}</p>
                              <p className="mt-1 text-sm font-semibold text-smoke">Cliente: {ordine.userName}</p>
                            </div>
                            <span className="text-xs font-black uppercase tracking-[0.2em] text-acid">{ordine.stato}</span>
                          </div>

                          <div className="space-y-2">
                            {ordine.piatti.map((item) => (
                              <div key={`${ordine._id}-${item.name}`} className="flex justify-between gap-3 text-sm font-semibold">
                                <span>{item.quantity}x {item.name}</span>
                                <span className="text-smoke">{formatPrice(item.price * item.quantity)}</span>
                              </div>
                            ))}
                          </div>

                          {ordine.note && <p className="mt-3 border-l border-ember pl-3 text-sm font-semibold text-smoke">{ordine.note}</p>}

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <span className="font-display text-3xl text-bone">{formatPrice(ordine.total)}</span>
                            <div className="flex flex-wrap gap-2">
                              <button type="button" onClick={() => updateStatus(ordine._id, 'in_preparazione')} className="bg-bone px-3 py-2 text-[0.65rem] font-black uppercase tracking-[0.18em] text-void">
                                Prepara
                              </button>
                              <button type="button" onClick={() => updateStatus(ordine._id, 'servito')} className="bg-acid px-3 py-2 text-[0.65rem] font-black uppercase tracking-[0.18em] text-void">
                                Servito
                              </button>
                              <button type="button" onClick={() => deleteOrder(ordine._id)} className="border border-blood/50 px-3 py-2 text-[0.65rem] font-black uppercase tracking-[0.18em] text-bone">
                                Rimuovi
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => clearTable(table.id_tavolo)}
                    disabled={!canClear}
                    className="mt-4 min-h-12 w-full border border-ember/50 px-4 text-xs font-black uppercase tracking-[0.22em] text-ember transition-[transform,background-color,color,opacity] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:-translate-y-1 hover:bg-ember hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    Libera tavolo
                  </button>
                </article>
                </ViewportReveal>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

export default WaiterDashboard;
