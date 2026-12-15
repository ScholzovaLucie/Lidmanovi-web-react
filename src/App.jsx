import {
  createBrowserRouter,
  createRoutesFromElements,
  Link,
  Navigate,
  Outlet,
  Route,
  RouterProvider,
  useLocation,
} from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";
import { Box } from "@mui/material";
import Layout from "./components/Layout.jsx";
import AnimatedLogo from "./components/AnimatedLogo.jsx";
import { useAuth } from "./hooks/useAuth.js";
import { useTranslation } from "react-i18next";
import { EditorialEditorProvider } from "./context/EditorialEditorProvider.jsx";

function normalizeLanguage(value) {
  return String(value || "cs").split("-")[0];
}

function LanguageRouteGuard() {
  const location = useLocation();
  const { i18n } = useTranslation();

  useEffect(() => {
    const savedLanguage = normalizeLanguage(window.localStorage.getItem("appLanguage"));
    const activeLanguage = normalizeLanguage(i18n.resolvedLanguage || i18n.language);
    if (savedLanguage && savedLanguage !== activeLanguage) {
      i18n.changeLanguage(savedLanguage);
    }
  }, [location.pathname, i18n]);

  // Bez tohohle zůstane stránka po přepnutí zascrollovaná tam, kde byla
  // rozjetá ta předchozí - router sám od sebe scroll neresetuje.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <EditorialEditorProvider>
      <Outlet />
    </EditorialEditorProvider>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
}

// Lazy loaded routes
const DateLocalization = lazy(() => import("./components/DateLocalization.jsx"));
const HomePage = lazy(() => import("./routes/Home/HomePage.jsx"));
const Kontakt = lazy(() => import("./routes/Kontakt.jsx"));
const Restauration = lazy(() => import("./routes/Restauration.jsx"));
const Accommodations = lazy(() => import("./routes/Accommodations.jsx"));
const Sal = lazy(() => import("./routes/Sal.jsx"));
const Weddings = lazy(() => import("./routes/Weddings.jsx"));
const Celebrations = lazy(() => import("./routes/Celebrations.jsx"));
const OtherEvents = lazy(() => import("./routes/OtherEvents.jsx"));
const AccommodationPackages = lazy(() => import("./routes/AccommodationPackages.jsx"));
const PriceList = lazy(() => import("./routes/PriceList.jsx"));
const Galerie = lazy(() => import("./routes/Galerie.jsx"));
const NearbyPlaces = lazy(() => import("./routes/NearbyPlaces.jsx"));
const AdminPage = lazy(() => import("./routes/Admin/AdminPage.jsx"));
const ReservationPage2 = lazy(() => import("./routes/Reservation/ReservationPage.jsx"));
const Gdpr = lazy(() => import("./routes/Gdpr.jsx"));
const Vouchers = lazy(() => import("./routes/Vouchers.jsx"));

// Loading component
const LoadingFallback = () => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "50vh",
    }}
  >
    <Box sx={{ width: { xs: 120, sm: 160 } }}>
      <AnimatedLogo />
    </Box>
  </Box>
);

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<LanguageRouteGuard />}>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route
          path="*"
          element={
            <Box sx={{ textAlign: "center", py: 8 }}>
              <h1>Stránka nenalezena</h1>
              <p>Odkaz už nemusí být platný. Vyberte si jinou stránku.</p>
              <Link to="/">Úvod</Link> · <Link to="/kontakt">Kontakt</Link>
            </Box>
          }
        />
        <Route path="/o-nas" element={<Navigate to="/" replace />} />
        <Route path="/kontakt" element={<Kontakt />} />
        <Route path="/restaurace" element={<Restauration />} />
        <Route path="/ubytovani" element={<Accommodations />} />
        <Route path="/sal" element={<Sal />} />
        <Route path="/svatby" element={<Weddings />} />
        <Route path="/oslavy" element={<Celebrations />} />
        <Route path="/ostatni" element={<OtherEvents />} />
        <Route path="/pobytove_balicky" element={<AccommodationPackages />} />
        <Route path="/cenik" element={<PriceList />} />
        <Route path="/galerie" element={<Galerie />} />
        <Route path="/okoli" element={<NearbyPlaces />} />
        <Route path="/pokoje" element={<Navigate to="/ubytovani" replace />} />
        <Route
          path="/rezervace"
          element={
            <DateLocalization>
              <ReservationPage2 />
            </DateLocalization>
          }
        />
        <Route path="/gdpr" element={<Gdpr />} />
        <Route path="/poukazy" element={<Vouchers />} />
      </Route>
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <DateLocalization>
              <AdminPage />
            </DateLocalization>
          </ProtectedRoute>
        }
      />
    </Route>,
  ),
  { basename: import.meta.env.BASE_URL },
);

export default function App() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}
