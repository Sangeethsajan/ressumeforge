"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Workspace", icon: "⚡" },
  { href: "/dashboard/tracker", label: "Tracker", icon: "📊" },
  { href: "/dashboard/settings", label: "Settings", icon: "⚙️" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) setUserEmail(user.email);
    });
  }, [supabase.auth]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname.startsWith(href);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 40,
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          width: "240px",
          flexShrink: 0,
          background: "var(--color-surface)",
          borderRight: "1px solid var(--color-border)",
          display: "flex",
          flexDirection: "column",
          position: "fixed",
          top: 0,
          bottom: 0,
          left: sidebarOpen ? 0 : "-240px",
          zIndex: 50,
          transition: "left 0.2s ease",
          overflowY: "auto",
        }}
        className="sidebar"
      >
        {/* Logo */}
        <div
          style={{
            padding: "20px",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "var(--radius-sm)",
                background:
                  "linear-gradient(135deg, var(--color-primary), var(--color-accent))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "16px",
              }}
            >
              ⚒
            </div>
            <span style={{ fontSize: "16px", fontWeight: 600 }}>
              Resume<span className="gradient-text">Forge</span>
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px" }}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                router.push(item.href);
                setSidebarOpen(false);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "10px 12px",
                borderRadius: "var(--radius-sm)",
                fontSize: "14px",
                fontWeight: isActive(item.href) ? 500 : 400,
                color: isActive(item.href)
                  ? "var(--color-text)"
                  : "var(--color-text-muted)",
                background: isActive(item.href)
                  ? "var(--color-primary-dim)"
                  : "transparent",
                textDecoration: "none",
                transition: "all 0.15s ease",
                marginBottom: "2px",
              }}
            >
              <span style={{ fontSize: "16px" }}>{item.icon}</span>
              {item.label}
            </a>
          ))}
        </nav>

        {/* User section */}
        <div
          style={{
            padding: "16px",
            borderTop: "1px solid var(--color-border)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "var(--color-primary-dim)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "14px",
                fontWeight: 600,
                color: "var(--color-primary)",
              }}
            >
              {userEmail?.charAt(0).toUpperCase() || "?"}
            </div>
            <div
              style={{
                flex: 1,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  fontSize: "13px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {userEmail || "Loading..."}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-ghost"
            style={{
              width: "100%",
              fontSize: "13px",
              justifyContent: "flex-start",
              color: "var(--color-text-muted)",
            }}
          >
            ↪ Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="main-content" style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Top bar (mobile) */}
        <header
          style={{
            height: "56px",
            borderBottom: "1px solid var(--color-border)",
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            background: "var(--color-surface)",
            position: "sticky",
            top: 0,
            zIndex: 30,
          }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="btn btn-ghost mobile-menu-btn"
            style={{ marginRight: "12px" }}
          >
            ☰
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "14px", fontWeight: 500 }}>
              Resume<span className="gradient-text">Forge</span>
            </span>
          </div>
          {/* Desktop nav (inline) */}
          <nav className="desktop-nav" style={{ marginLeft: "auto", display: "flex", gap: "4px" }}>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  router.push(item.href);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "6px 12px",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "13px",
                  fontWeight: isActive(item.href) ? 500 : 400,
                  color: isActive(item.href)
                    ? "var(--color-text)"
                    : "var(--color-text-muted)",
                  background: isActive(item.href)
                    ? "var(--color-primary-dim)"
                    : "transparent",
                  textDecoration: "none",
                  transition: "all 0.15s ease",
                }}
              >
                <span style={{ fontSize: "14px" }}>{item.icon}</span>
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflow: "auto" }}>{children}</main>
      </div>

      <style jsx>{`
        @media (min-width: 768px) {
          .sidebar {
            left: 0 !important;
          }
          .main-content {
            margin-left: 240px;
          }
          .mobile-menu-btn {
            display: none !important;
          }
          header {
            display: none !important;
          }
        }
        @media (max-width: 767px) {
          .desktop-nav {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
