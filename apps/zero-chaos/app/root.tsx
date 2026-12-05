import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { useEffect } from "react";
import "./app.css";

export function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  useEffect(() => {
    const fontStylesheet = document.querySelector<HTMLLinkElement>("[data-async-fonts]");
    if (!fontStylesheet) return;

    const enableFonts = () => {
      fontStylesheet.media = "all";
    };

    if (fontStylesheet.sheet) {
      enableFonts();
      return;
    }

    fontStylesheet.addEventListener("load", enableFonts, { once: true });
    return () => fontStylesheet.removeEventListener("load", enableFonts);
  }, []);

  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@300;400;500;600;700&display=optional"
          media="print"
          fetchPriority="high"
          data-async-fonts=""
        />
        <Links />
      </head>
      <body className="antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}
