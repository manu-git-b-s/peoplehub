import { Bell, ChevronDown, Menu, Moon, Sun } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { User } from "../shared/types";
import { ProfileMenu } from "../features/profile/ProfileMenu";
import { navigation } from "./navigation";

export function AppShell({
  user,
  page,
  dark,
  children,
  onNavigate,
  onToggleDark,
  onSignOut,
}: {
  user: User;
  page: string;
  dark: boolean;
  children: ReactNode;
  onNavigate: (page: string) => void;
  onToggleDark: () => void;
  onSignOut: () => void;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState("");
  function navigate(label: string) {
    setSidebarOpen(false);
    onNavigate(label);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">P</span>
          <span>PeopleHub</span>
        </div>
        <div className="workspace">
          <span className="workspace-logo">AC</span>
          <div>
            <strong>Acme Corporation</strong>
            <small>Human resources</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <nav>
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map(([label, Icon]) => (
                <button
                  key={label}
                  className={page === label ? "active" : ""}
                  onClick={() => navigate(label)}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-user">
          <span className="avatar">
            <ProfileAvatar user={user} photo={profilePhoto} />
          </span>
          <div>
            <strong>{user.name}</strong>
            <small>{user.role.replace("_", " ")}</small>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={19} />
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <span>/</span>
              <strong>{page}</strong>
            </div>
          </div>
          <div className="topbar-right">
            <button
              className="icon-button"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={onToggleDark}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="icon-button">
              <Bell size={18} />
            </button>
            <ProfileMenu
              user={user}
              photo={profilePhoto}
              onPhotoChange={setProfilePhoto}
              onSettings={() => navigate("Settings")}
              onSignOut={onSignOut}
            />
          </div>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}

function ProfileAvatar({ user, photo }: { user: User; photo: string }) {
  return (
    <span aria-hidden="true">
      {photo ? (
        <img src={photo} alt="" />
      ) : (
        user.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase() || "U"
      )}
    </span>
  );
}
