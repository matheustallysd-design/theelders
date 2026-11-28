import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X, PenLine, LogIn, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { EText } from "@/components/Editable";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const active = { className: "active" };
  const { user, isAdmin, editMode, setEditMode, signOut } = useAuth();

  return (
    <header className="topbar">
      <Link to="/" className="brand" aria-label="Ir para o início" onClick={close}>
        <span className="brand-mark"><EText id="header-mark" text="E" /></span>
        <span><EText id="header-the" text="THE" /> <b><EText id="header-elder" text="ELDER" /></b><small><EText id="header-subtitle" text="CHRONICLES OF THE LOST AGE" /></small></span>
      </Link>

      <nav className={open ? "nav open" : "nav"}>
        <Link to="/" activeProps={active} activeOptions={{ exact: true }} onClick={close}>Início</Link>
        <Link to="/capitulos" activeProps={active} onClick={close}>Capítulos</Link>
        <Link to="/mundo" activeProps={active} onClick={close}>Arquivo do Mundo</Link>
        <Link to="/personagens" activeProps={active} onClick={close}>Personagens</Link>
        <Link to="/bestiario" activeProps={active} onClick={close}>Bestiário</Link>
        <Link to="/avaliacoes" activeProps={active} onClick={close}>Avaliações</Link>

        {isAdmin && (
          <Link to="/painel" activeProps={active} onClick={close}>
            <LayoutDashboard size={14} /> Painel
          </Link>
        )}

        {isAdmin && (
          <button
            type="button"
            className={editMode ? "nav-edit on" : "nav-edit"}
            onClick={() => setEditMode(!editMode)}
            title="Ligar/desligar modo de edição"
          >
            <PenLine size={14} /> {editMode ? "Editando" : "Modo edição"}
          </button>
        )}

        {user ? (
          <button type="button" className="nav-auth" onClick={() => { signOut(); close(); }}>
            <LogOut size={14} /> Sair
          </button>
        ) : (
          <Link to="/auth" className="nav-auth" onClick={close}>
            <LogIn size={14} /> Entrar
          </Link>
        )}
      </nav>

      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Abrir menu">
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer>
      <div className="footer-brand">
        <EText id="footer-brand-the" text="THE" /> <b><EText id="footer-brand-elder" text="ELDER" /></b>
      </div>
      <p>
        <EText id="footer-slogan" text="Uma história sobre aquilo que o mundo escolheu esquecer." />
      </p>
      <span>
        <EText id="footer-tagline" text="PROJETO INDEPENDENTE · 2026" />
      </span>
    </footer>
  );
}
