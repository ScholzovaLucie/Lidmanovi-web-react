import { installErrorLogging } from "./utils/errorLogging.js";
import React from "react";
import { createRoot } from "react-dom/client";
import { StyledEngineProvider, CssBaseline } from "@mui/material";
import { ThemeProvider } from "@emotion/react";
import App from "./App.jsx";
import { createAppTheme } from "./theme";
import "./locales";
import { Provider } from "react-redux";
import { store } from "./redux/store.js";

import "./fonts.css";
import { AppContextProvider } from "./context/AppContextProvider.jsx";
import { SnackbarProvider } from "notistack";

installErrorLogging();
const theme = createAppTheme();

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <AppContextProvider>
        <SnackbarProvider
          maxSnack={5}
          anchorOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
        >
          <StyledEngineProvider injectFirst>
            <ThemeProvider theme={theme}>
              <CssBaseline />
              <App />
            </ThemeProvider>
          </StyledEngineProvider>
        </SnackbarProvider>
      </AppContextProvider>
    </Provider>
  </React.StrictMode>,
);
