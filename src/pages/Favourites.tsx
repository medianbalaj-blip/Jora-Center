import { Link } from "react-router-dom";
import { useCatalog } from "../lib/catalog";
import { useCart } from "../lib/cart";
import { ROUTES, storeUrl } from "../lib/site";
import { Page, PageHead } from "../components/Page";
import { ProductCard } from "../components/ProductCard";
import { IHeart, IArrow } from "../components/Icons";

export default function Favourites() {
  const { byId, ready } = useCatalog();
  const { favs } = useCart();
  const list = favs.map((id) => byId.get(id)).filter(Boolean);
  return (
    <Page title="Të preferuarat | Jora Center" deps={[ready, list.length]} className="favs">
      <PageHead kicker="Të preferuarat" title="Të preferuarat" lead={<>Produktet që keni ruajtur në këtë pajisje. Për t’i ruajtur në llogari, përdorni <a href={storeUrl(ROUTES.wishlist)}>listën e dëshirave</a>.</>} />
      <div className="wrap">
        {list.length === 0 ? (
          <div className="pg__empty"><IHeart size={42} /><strong>Ende asnjë produkt</strong><p>Prekni zemrën te çdo produkt për ta ruajtur këtu.</p><Link to="/produktet" className="btn btn--red">Shiko produktet <IArrow /></Link></div>
        ) : <div className="pg__grid">{list.map((p) => p && <ProductCard key={p.id} p={p} />)}</div>}
      </div>
    </Page>
  );
}
