import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";

const links = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const Header = () => {
  const { pathname } = useLocation();
  const [bgOpacity, setBgOpacity] = useState(0);
  const [open, setOpen] = useState(false);
  const rafRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        // Smooth fade over 90px of scroll — no sudden pop-in
        const fraction = Math.min(window.scrollY / 50, 1);
        setBgOpacity(fraction);
        rafRef.current = null;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      data-testid="site-header"
      className="fixed top-0 left-0 right-0 z-[100]"
    >
      {/* Smooth-fading background layer — fully opaque white once scrolled, so no text ever bleeds through */}
      <div
        className="absolute inset-0 transition-opacity duration-150 ease-out pointer-events-none"
        style={{
          opacity: bgOpacity,
          background: "#FFFFFF",
          backdropFilter: "blur(20px) saturate(1.2)",
          WebkitBackdropFilter: "blur(20px) saturate(1.2)",
          borderBottom: `1px solid rgba(0,0,0,${0.06 * bgOpacity})`,
          boxShadow: `0 2px 24px -6px rgba(0,0,0,${0.08 * bgOpacity})`,
        }}
      />

      <div className="relative mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-24">
          <Link to="/" data-testid="brand-logo" className="flex items-center gap-2.5 group">
            <img src="/images/logo-icon.png" alt="Duncan Ventures" className="h-14 sm:h-[70px] w-auto" />
            <span className="font-display text-2xl tracking-tight text-[--primary]">{site.brand}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-10">
            {links.map((l) => (
              <Link key={l.to} to={l.to} data-testid={`nav-${l.label.toLowerCase()}`}
                className={`nav-link text-sm tracking-wide uppercase ${
                  pathname === l.to ? "active text-[--primary]" : "text-[--muted]"
                }`}>
                {l.label}
              </Link>
            ))}
          </nav>

          <Link to="/contact" data-testid="header-cta"
            className="hidden md:inline-flex btn-pill items-center gap-2 bg-[--primary] text-white px-5 py-2.5 text-sm font-medium">
            Get in touch <ArrowUpRight size={16} />
          </Link>

          <button data-testid="mobile-menu-toggle" className="md:hidden text-[--primary]"
            onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="md:hidden overflow-hidden bg-white/95 backdrop-blur-2xl border-b border-black/5 relative"
          >
            <div className="px-6 py-8 flex flex-col gap-6">
              {links.map((l) => (
                <Link key={l.to} to={l.to} className="font-display text-3xl text-[--primary]">{l.label}</Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;
