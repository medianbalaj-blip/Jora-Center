import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { Nav } from "./components/Nav";
import { Footer } from "./components/Footer";
import { CartDrawer } from "./components/CartDrawer";
import { Search } from "./components/Search";
import { Cursor } from "./components/Cursor";
import { Press } from "./components/Press";
import { Preloader } from "./components/Preloader";
import { Transition } from "./components/Transition";
import { ScrollProgress } from "./components/ScrollProgress";
import Home from "./pages/Home";
import { DELIVERY_POLICY, RETURNS_POLICY } from "./lib/site";

const Products = lazy(() => import("./pages/Products"));
const Product = lazy(() => import("./pages/Product"));
const OffersPage = lazy(() => import("./pages/OffersPage"));
const CardPage = lazy(() => import("./pages/CardPage"));
const About = lazy(() => import("./pages/About"));
const Careers = lazy(() => import("./pages/Careers"));
const Policy = lazy(() => import("./pages/Policy"));
const Favourites = lazy(() => import("./pages/Favourites"));
const NotFound = lazy(() => import("./pages/NotFound"));

function OldCategory() {
  const { cat, slug } = useParams();
  return <Navigate to={`/produktet/kategoria/${cat}${slug ? `/${slug}` : ""}`} replace />;
}

export default function App() {
  const [search, setSearch] = useState(false);
  const loc = useLocation();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => setSearch(false), [loc.pathname]);

  return (
    <>
      <Preloader />
      <Cursor />
      <Press />
      <ScrollProgress />
      <Nav onSearch={() => setSearch(true)} />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/produktet" element={<Products />} />
            <Route path="/produktet/kategoria/:cat" element={<Products />} />
            <Route path="/produktet/kategoria/:cat/:slug" element={<Product />} />
            <Route path="/products" element={<Navigate to="/produktet" replace />} />
            <Route path="/products/category/:cat" element={<OldCategory />} />
            <Route path="/products/category/:cat/:slug" element={<OldCategory />} />
            <Route path="/oferta" element={<OffersPage />} />
            <Route path="/jora-center-card" element={<CardPage />} />
            <Route path="/rreth-nesh" element={<About />} />
            <Route path="/karriera" element={<Careers />} />
            <Route path="/politika-dergesave" element={<Policy doc={DELIVERY_POLICY} />} />
            <Route path="/politika-kthimit" element={<Policy doc={RETURNS_POLICY} />} />
            <Route path="/te-preferuarat" element={<Favourites />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
      <Search open={search} onClose={() => setSearch(false)} />
      <Transition />
    </>
  );
}
