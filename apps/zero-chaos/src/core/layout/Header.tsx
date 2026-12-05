import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router";
import logo from "../../assets/brand/zerochaos-sello-192.webp";
import { useZeroChaosPath } from "../hooks/useZeroChaosPath";

const navLinks = [
  { name: "Filosofía", href: "#filosofia" },
  { name: "Servicios", href: "#servicios" },
  { name: "Espacios", href: "#espacios" },
  { name: "Proceso", href: "#proceso" },
  { name: "Preguntas", href: "#preguntas" },
];

export const Header = () => {
  const zcPath = useZeroChaosPath();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 32);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) menuCloseRef.current?.focus();
  }, [menuOpen]);

  const closeMenu = (restoreFocus = true) => {
    setMenuOpen(false);
    if (restoreFocus) requestAnimationFrame(() => menuToggleRef.current?.focus());
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key !== "Tab") return;
    const focusable = menuPanelRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <header className={`zc-header ${isScrolled ? "is-scrolled" : ""}`}>
      <div className="zc-header__inner">
        <Link to={zcPath("/")} className="zc-header__brand">
          <img className="zc-header__monogram" src={logo} width={192} height={192} alt="" />
          <span className="zc-header__wordmark">ZERO <span>CHAOS</span></span>
        </Link>
        <nav className="zc-header__nav" aria-label="Navegación principal">
          {navLinks.map((link) => <a key={link.href} href={zcPath(link.href)}>{link.name}</a>)}
          <Link className="zc-header__cta" to={zcPath("/contacto")}>Hablemos <span aria-hidden="true">↗</span></Link>
        </nav>
        <button
          ref={menuToggleRef}
          className="zc-header__toggle"
          type="button"
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
          aria-controls="zc-mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "×" : "☰"}
        </button>
        <div
          ref={menuPanelRef}
          id="zc-mobile-navigation"
          className={`zc-header__mobile ${menuOpen ? "is-open" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          aria-hidden={!menuOpen}
          inert={!menuOpen}
          onKeyDown={handleMenuKeyDown}
        >
          <button ref={menuCloseRef} className="zc-header__mobile-close" type="button" aria-label="Cerrar menú" onClick={() => closeMenu()}>×</button>
          <nav aria-label="Navegación móvil">
            {navLinks.map((link) => <a key={link.href} href={zcPath(link.href)} onClick={() => closeMenu(false)}>{link.name}</a>)}
            <Link to={zcPath("/contacto")} onClick={() => closeMenu(false)}>Hablemos ↗</Link>
          </nav>
        </div>
      </div>
    </header>
  );
};
