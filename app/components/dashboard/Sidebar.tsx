
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils";
import Logo from "../ui/Logo";
import {
  LayoutDashboard,
  Home,
  Link as LinkIcon,
  BarChart3,
  QrCode,
  Layers,
  Globe,
  Settings,
  LogOut,
  Moon,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { sourGummy } from "@/app/fonts";

const navItems = [
  { name: "Home", href: "/home", icon: Home },
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Links", href: "/links", icon: LinkIcon },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "QR Codes", href: "/qr-codes", icon: QrCode },
  { name: "Bulk Shortening", href: "/bulk", icon: Layers },
  { name: "Settings", href: "/settings", icon: Settings },
  // { name: "Branded Domains", href: "/domains", icon: Globe },
];

export function Sidebar({
  mobileOpen,
  setMobileOpen
}: {
  mobileOpen:
  boolean,
  setMobileOpen: (open: boolean) => void
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const isActive = (href: string) => pathname === href;

  const profile = (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-surface border border-border flex items-center justify-center shrink-0">
        <span className="text-xs font-bold text-primary">JD</span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-heading truncate">
          John Doe
        </p>
        <p className="text-xs text-paragraph truncate">
          john@example.com
        </p>
      </div>

      <button
        type="button"
        aria-label="Toggle theme"
        className="text-paragraph/40 hover:text-heading p-1"
      >
        <Moon size={16} />
      </button>
    </div>
  );

  return (
    <>

      {/* =========================
          MOBILE NAVIGATION
      ========================= */}
      <div
        className={cn(
          "md:hidden fixed inset-0 z-40 transition-[visibility] duration-300",
          mobileOpen ? "visible" : "invisible delay-300"
        )}
        onClick={() => setMobileOpen(false)}
        aria-hidden={!mobileOpen}
      >
        {/* Overlay */}
        <div
          className={cn(
            "absolute inset-0 bg-black/40 transition-opacity duration-300",
            mobileOpen ? "opacity-100" : "opacity-0"
          )}
        />

        {/* Mobile Drawer */}
        <aside
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "absolute left-0 top-0 flex h-dvh w-[280px] max-w-[calc(100vw-64px)] flex-col",
            "border-r border-zinc-100 bg-white shadow-2xl",
            "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {/* Sidebar Header */}
          <div className="h-16 flex items-center justify-between border-b border-border px-4">
            <Logo />
          </div>

          {/* Sidebar Navigation */}
          <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
            {navItems.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  tabIndex={mobileOpen ? 0 : -1}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-paragraph hover:bg-surface hover:text-heading"
                  )}
                >
                  <item.icon
                    size={18}
                    className={cn(
                      "shrink-0",
                      active
                        ? "text-primary"
                        : "text-paragraph/60 group-hover:text-heading"
                    )}
                  />

                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              tabIndex={mobileOpen ? 0 : -1}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group text-paragraph hover:bg-danger/10 hover:text-danger"
            >
              <LogOut
                size={18}
                className="shrink-0 text-paragraph/60 group-hover:text-danger"
              />

              <span>Logout</span>
            </button>
          </nav>

          {/* User Profile */}
          <div className="mt-4 p-4 border-t border-border">
            {profile}
          </div>

          {/* Animated Close Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            tabIndex={mobileOpen ? 0 : -1}
            className={cn(
              "absolute left-[calc(100%+16px)] top-4 flex size-11 items-center justify-center rounded-full bg-white text-zinc-800 shadow-lg",
              "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
              mobileOpen
                ? "scale-100 opacity-100 delay-250"
                : "pointer-events-none scale-0 opacity-0 delay-0"
            )}
          >
            <X size={20} />
          </button>
        </aside>
      </div>

      {/* =========================
          DESKTOP SIDEBAR
      ========================= */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 260 }}
        transition={{
          duration: 0.25,
          ease: [0.4, 0, 0.2, 1],
        }}
        className="hidden md:flex flex-col border-r border-border bg-white h-screen sticky top-0 left-0 z-20"
      >
        {/* Logo Area */}
        <div className="h-16 flex items-center px-4 overflow-x-hidden border-b border-border">
          {collapsed ? (
            <div className="px-2">
              <h1
                className={cn(
                  "leading-[100%] font-bold text-[28px]",
                  sourGummy.className
                )}
              >
                <span className="text-[#3964fe]">M</span>
              </h1>
            </div>
          ) : (
            <Logo />
          )}
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-paragraph hover:bg-surface hover:text-heading"
                )}
              >
                <item.icon
                  size={18}
                  className={cn(
                    "shrink-0",
                    active
                      ? "text-primary"
                      : "text-paragraph/60 group-hover:text-heading"
                  )}
                />

                {!collapsed && (
                  <span className="truncate">{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-border space-y-1">
          <Link
            href="/settings"
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group text-paragraph hover:bg-surface hover:text-heading",
              isActive("/settings") && "bg-primary/10 text-primary"
            )}
          >
            <Settings
              size={18}
              className={cn(
                "shrink-0",
                isActive("/settings")
                  ? "text-primary"
                  : "text-paragraph/60 group-hover:text-heading"
              )}
            />

            {!collapsed && <span>Settings</span>}
          </Link>

          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group text-paragraph hover:bg-danger/10 hover:text-danger"
          >
            <LogOut
              size={18}
              className="shrink-0 text-paragraph/60 group-hover:text-danger"
            />

            {!collapsed && <span>Logout</span>}
          </button>

          {/* User Profile Summary */}
          {!collapsed && (
            <div className="mt-4 pt-4 border-t border-border">
              {profile}
            </div>
          )}

          {/* Collapse Toggle */}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="absolute -right-3 top-5 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-white text-paragraph/50 hover:text-heading hover:shadow-sm transition-all z-30"
          >
            {collapsed ? (
              <ChevronRight size={14} />
            ) : (
              <ChevronLeft size={14} />
            )}
          </button>
        </div>
      </motion.aside>
    </>
  );
}
