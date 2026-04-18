import { NavLink } from "react-router-dom";

type SidebarItem = {
  label: string;
  to: string;
};

type SidebarProps = {
  title: string;
  items: SidebarItem[];
};

export function Sidebar({ title, items }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="stack">
        <strong>{title}</strong>
        <nav className="nav-list">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`.trim()}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
