import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import HeroSection from './components/HeroSection';
import BurgerAssembly from './components/BurgerAssembly';
import MenuCard from './components/MenuCard';
import AuthPage from './components/AuthPage';
import OrderExperience from './components/OrderExperience';
import WaiterDashboard from './components/WaiterDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import CategoryFilter from './components/CategoryFilter';
import ViewportReveal from './components/ViewportReveal';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { apiRequest } from './api/client';
import { fallbackMenu } from './data/fallbackMenu';
import './App.css';

function useLenisSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.82,
      touchMultiplier: 1.15,
    });

    let frameId;

    const raf = (time) => {
      lenis.raf(time);
      frameId = requestAnimationFrame(raf);
    };

    frameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frameId);
      lenis.destroy();
    };
  }, []);
}

function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [menuItems, setMenuItems] = useState(fallbackMenu);
  const [selectedCategory, setSelectedCategory] = useState('Tutto');
  const orderRoute = user?.role === 'cameriere' ? '/waiter' : user ? '/order' : '/login';
  const categories = useMemo(() => [...new Set(menuItems.map((item) => item.category).filter(Boolean))], [menuItems]);
  const visibleMenu = useMemo(
    () => (selectedCategory === 'Tutto' ? menuItems : menuItems.filter((item) => item.category === selectedCategory)),
    [menuItems, selectedCategory]
  );

  useEffect(() => {
    let cancelled = false;

    apiRequest('/api/menu')
      .then((data) => {
        if (!cancelled && data.piatti?.length) {
          setMenuItems(data.piatti);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMenuItems(fallbackMenu);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen overflow-x-clip bg-void text-bone selection:bg-acid selection:text-void">
      <HeroSection user={user} />
      <BurgerAssembly />

      <section id="menu" className="relative overflow-hidden bg-[linear-gradient(180deg,#050302_0%,#0f0804_48%,#050302_100%)] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="carbon-noise pointer-events-none absolute inset-0 opacity-45" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <ViewportReveal className="mb-8 flex flex-col gap-6 md:mb-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-4xl">
              <p className="mb-4 text-xs font-black uppercase tracking-[0.42em] text-acid">Menu da battaglia</p>
              <h2 className="max-w-5xl font-display text-[3.1rem] uppercase leading-[0.86] text-bone sm:text-[5rem] lg:text-[7.5rem]">
                Tutte le categorie. Nessuna pietà.
              </h2>
            </div>
            <p className="max-w-sm text-sm font-medium uppercase leading-6 tracking-[0.18em] text-smoke">
              Burger, chicken, special, veggie, fritti, salse, bevande e dolci: ogni card entra in scena con fade, blur e magnetismo.
            </p>
          </ViewportReveal>

          <ViewportReveal className="mb-8" delay={0.08}>
            <CategoryFilter categories={categories} selected={selectedCategory} onSelect={setSelectedCategory} />
          </ViewportReveal>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleMenu.map((item, index) => (
              <MenuCard
                key={item._id || item.name}
                item={{ ...item, price: `${Number(item.price || 0).toFixed(2)} EUR` }}
                index={index}
                actionLabel={user?.role === 'cameriere' ? 'Vai sala' : user ? 'Ordina' : 'Login'}
                onAction={() => navigate(orderRoute)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-bone px-5 py-20 text-void lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="mb-5 text-xs font-black uppercase tracking-[0.42em] text-blood">Ultima chiamata</p>
            <h2 className="font-display text-[3rem] uppercase leading-[0.88] sm:text-[5.4rem] lg:text-[8rem]">
              Prenota il morso.
            </h2>
          </div>
          <div className="space-y-6">
            <p className="text-lg font-semibold leading-8 text-[#2a1b12]">
              Book&Order separa cliente e sala: l'utente ordina solo da loggato, il cameriere governa i tavoli e libera le comande.
            </p>
            <button
              type="button"
              onClick={() => navigate(orderRoute)}
              className="inline-flex min-h-14 items-center justify-center bg-void px-8 text-sm font-black uppercase tracking-[0.24em] text-bone shadow-[0_18px_50px_rgba(5,3,2,0.35)] transition-[transform,box-shadow,background-color,color] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] hover:-translate-y-1 hover:bg-ember hover:text-white hover:shadow-[0_22px_70px_rgba(255,61,0,0.38)]"
            >
              {user?.role === 'cameriere' ? 'Apri sala' : user ? 'Ordina ora' : 'Accedi per ordinare'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

function AppRoutes() {
  useLenisSmoothScroll();

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route
        path="/order"
        element={
          <ProtectedRoute role="utente">
            <OrderExperience />
          </ProtectedRoute>
        }
      />
      <Route
        path="/waiter"
        element={
          <ProtectedRoute role="cameriere">
            <WaiterDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
