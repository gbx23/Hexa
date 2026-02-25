import { Home, Search, Library, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const links = [
  { to: "/", icon: Home, label: "Início" },
  { to: "/search", icon: Search, label: "Buscar" },
  { to: "/library", icon: Library, label: "Biblioteca" },
  { to: "/profile", icon: User, label: "Perfil" },
];

export const BottomNav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border">
      <div className="flex justify-around py-3">
        {links.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 text-xs transition-colors ${
              pathname === to ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
};
