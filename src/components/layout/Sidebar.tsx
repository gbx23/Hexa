import { Home, Search, Library, User, Shield } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const links = [
  { to: "/", icon: Home, label: "Início" },
  { to: "/search", icon: Search, label: "Buscar" },
  { to: "/library", icon: Library, label: "Biblioteca" },
  { to: "/profile", icon: User, label: "Perfil" },
];

export const Sidebar = () => {
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();

  return (
    <aside className="hidden md:flex w-64 flex-col bg-sidebar border-r border-sidebar-border">
      <div className="p-6">
        <h1 className="text-2xl font-extrabold text-primary">🎵 Hexa</h1>
      </div>
      <nav className="flex-1 px-3 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              pathname === to
                ? "bg-sidebar-accent text-sidebar-primary"
                : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50"
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </Link>
        ))}
        {isAdmin && (
          <Link
            to="/admin"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              pathname.startsWith("/admin")
                ? "bg-sidebar-accent text-sidebar-primary"
                : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50"
            }`}
          >
            <Shield className="w-5 h-5" />
            Admin
          </Link>
        )}
      </nav>
    </aside>
  );
};
