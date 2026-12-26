
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState } from "react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="absolute top-0 left-0 z-50 w-full border-b border-white/20">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-12">

        <Link to="/" className="text-3xl font-semibold tracking-wide text-white">
          Hotel<span className="text-amber-400">Ease.</span>
        </Link>

        <div className="hidden items-center gap-10 text-sm font-medium text-white/90 md:flex">
          <Link to="/" className="transition hover:text-amber-400">Home</Link>
          <a href="#hotels" className="transition hover:text-amber-400">Explore Hotels</a>
          <a href="#about" className="transition hover:text-amber-400">About</a>
          <a href="#contact" className="transition hover:text-amber-400">Contact</a>
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <Link to="/login" className="text-sm font-medium text-white transition hover:text-amber-400">
            Sign In
          </Link>

          <Link
            to="/register"
            className="rounded-full bg-amber-500 px-7 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            Get Started
          </Link>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-white md:hidden"
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {menuOpen && (
        <div className="flex flex-col gap-5 bg-slate-950 px-8 py-7 text-white md:hidden">
          <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <a href="#hotels" onClick={() => setMenuOpen(false)}>Explore Hotels</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <Link to="/login" onClick={() => setMenuOpen(false)}>Sign In</Link>
          <Link to="/register" onClick={() => setMenuOpen(false)}>Get Started</Link>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
