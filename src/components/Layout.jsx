// Layout.jsx
import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useTranslation } from "react-i18next";
import Header from "./Header";
import { Seo } from "./Seo";
import Footer from "./Footer";
import InlineEditClickGuard from "./InlineEditClickGuard.jsx";

const related = {
  "/ubytovani": ["/cenik", "/galerie", "/rezervace"],
  "/restaurace": ["/sal", "/kontakt"],
  "/galerie": ["/ubytovani", "/restaurace", "/svatby"],
  "/okoli": ["/ubytovani", "/pobytove_balicky"],
  "/pobytove_balicky": ["/ubytovani", "/rezervace"],
};
const labels = {
  "/cenik": ["priceList", "Ceník"],
  "/galerie": ["gallery", "Galerie"],
  "/rezervace": ["bookStay", "Rezervovat pobyt"],
  "/sal": ["weddings", "Sál"],
  "/kontakt": ["contact", "Kontakt"],
  "/ubytovani": ["accommodation", "Ubytování"],
  "/restaurace": ["restaurant", "Restaurace"],
  "/svatby": ["weddingsSvatby", "Svatby"],
  "/pobytove_balicky": ["packages", "Pobyty"],
};

function RelatedLinks() {
  const { pathname } = useLocation();
  const { t } = useTranslation("global");
  const paths = related[pathname];
  if (!paths) return null;
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 2, py: 3 }}>
      {paths.map((path) => {
        const [key, fallback] = labels[path];
        return (
          <Button key={path} component={Link} to={path} variant="outlined">
            {t("nav." + key, { defaultValue: fallback })}
          </Button>
        );
      })}
    </Box>
  );
}

export default function Layout() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100dvh",
      }}
    >
      <InlineEditClickGuard>
        <Seo />
        <Header />
        <Box
          component="main"
          sx={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Outlet />
          <RelatedLinks />
        </Box>
        <Footer />
      </InlineEditClickGuard>
    </Box>
  );
}
