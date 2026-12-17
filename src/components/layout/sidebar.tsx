"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { VENDOR_CATEGORIES, vendorCategoryLabel, type VendorCategory } from "@/lib/vendor-category";
import {
  LayoutDashboard,
  Building2,
  Users,
  UserCheck,
  FileText,
  Receipt,
  Camera,
  History,
  CheckCircle,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import VendorSettings from "./vendor-settings";
import ChangePasswordButton from "./change-password-button";

interface SidebarProps {
  role: string;
  userName: string;
  vendorName?: string | null;
}

interface NavItem {
  label: string;
  href: string | null;
  icon: React.ReactNode;
  external?: boolean;
}

function isVendorCategory(value: string | null): value is VendorCategory {
  return VENDOR_CATEGORIES.some((category) => category === value);
}

function getNavItems(role: string, vendorCategory: VendorCategory = "VENDOR_OS"): NavItem[] {
  const dashboardItem = {
    label: "Dashboard",
    href: `/dashboard/roles/${role.toLowerCase()}`,
    icon: <LayoutDashboard size={20} />,
  };

  switch (role) {
    case "MITRA":
      return [
        dashboardItem,
        { label: "Profil Saya", href: "/dashboard/profil", icon: <UserCheck size={20} /> },
        { label: "Absensi", href: "/dashboard/absensi", icon: <Camera size={20} /> },
        { label: "Riwayat Absensi", href: "/dashboard/riwayat-absensi", icon: <History size={20} /> },
      ];
    case "VENDOR":
      return [
        dashboardItem,
        { label: "Request OS", href: "/dashboard/request-os", icon: <FileText size={20} /> },
        { label: "Data Karyawan", href: "/dashboard/data-karyawan", icon: <Users size={20} /> },
        { label: "Data Mitra OS", href: "/dashboard/mitra", icon: <Users size={20} /> },
        { label: "Riwayat Absensi", href: "/dashboard/riwayat-absensi", icon: <History size={20} /> },
        { label: "Invoice", href: "/dashboard/invoice", icon: <Receipt size={20} /> },
      ];
    case "VM":
      if (vendorCategory === "VENDOR_3PL" || vendorCategory === "VENDOR_TRUCKING_FTL") {
        return [
          dashboardItem,
          { label: "Data Vendor", href: "/dashboard/vendor", icon: <Building2 size={20} /> },
          { label: "Daftar Keluhan", href: "/dashboard/keluhan", icon: <FileText size={20} /> },
          { label: "Daftar Invoice", href: "/dashboard/invoice", icon: <Receipt size={20} /> },
          ...(vendorCategory === "VENDOR_TRUCKING_FTL"
            ? [{
                label: "Bidding FTL",
                href: "https://bidding-ftl.stage.wahana.com/ftl/login",
                icon: <FileText size={20} />,
                external: true,
              }]
            : []),
          {
            label: "Daftar Perjalanan FTL",
            href: vendorCategory === "VENDOR_TRUCKING_FTL"
              ? "https://script.google.com/macros/s/AKfycbziIEyuc3ukASbc-UWBrvAf0r2zfCGshfXa5abMRILl5BAOTNu6_p6XKIdcILUchGEm/exec"
              : "/dashboard/perjalanan",
            icon: <History size={20} />,
            external: vendorCategory === "VENDOR_TRUCKING_FTL",
          },
        ];
      }
      if (vendorCategory === "VENDOR_TRUCKING_DEDICATED") {
        return [
          dashboardItem,
          { label: "Data Vendor", href: "/dashboard/vendor", icon: <Building2 size={20} /> },
          { label: "Request Kebutuhan Kendaraan", href: "/dashboard/request-kendaraan", icon: <FileText size={20} /> },
          { label: "Daftar Keluhan", href: "/dashboard/keluhan", icon: <FileText size={20} /> },
          { label: "Daftar Invoice", href: "/dashboard/invoice", icon: <Receipt size={20} /> },
        ];
      }
      return [
        dashboardItem,
        { label: "Data Vendor", href: "/dashboard/vendor", icon: <Building2 size={20} /> },
        { label: "Approval Akun", href: "/dashboard/approval-akun", icon: <UserCheck size={20} /> },
        { label: "Data Mitra OS", href: "/dashboard/mitra", icon: <Users size={20} /> },
        { label: "Data Absensi", href: "/dashboard/riwayat-absensi", icon: <History size={20} /> },
        { label: "Daftar Invoice", href: "/dashboard/invoice", icon: <Receipt size={20} /> },
        { label: "Request OS", href: "/dashboard/request-os", icon: <FileText size={20} /> },
      ];
    case "FINANCE":
      return [dashboardItem, { label: "Invoice & Klaim", href: "/dashboard/invoice", icon: <Receipt size={20} /> }];
    case "SM":
      return [
        dashboardItem,
        { label: "Data Mitra OS", href: "/dashboard/mitra", icon: <Users size={20} /> },
        { label: "Request OS", href: "/dashboard/request-os", icon: <FileText size={20} /> },
      ];
    case "GM":
      return [
        dashboardItem,
        { label: "Approval Request", href: "/dashboard/approval", icon: <CheckCircle size={20} /> },
      ];
    case "COO":
      return [
        dashboardItem,
        { label: "Approval Request", href: "/dashboard/approval", icon: <CheckCircle size={20} /> },
      ];
    default:
      return [];
  }
}

function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    MITRA: "Mitra OS",
    VENDOR: "Vendor OS",
    VM: "Vendor Manager",
    FINANCE: "Finance",
    SM: "Site Manager",
    GM: "General Manager",
    COO: "Chief Operating Officer",
  };
  return labels[role] || role;
}

export default function Sidebar({ role, userName, vendorName }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [notificationCounts, setNotificationCounts] = React.useState<Record<string, number>>({});
  const [vendorCategory, setVendorCategory] = React.useState<VendorCategory>("VENDOR_OS");
  const [openVendorCategory, setOpenVendorCategory] = React.useState<VendorCategory | null>("VENDOR_OS");
  const navItems = getNavItems(role, vendorCategory);

  React.useEffect(() => {
    const savedCategory = window.sessionStorage.getItem("vm-vendor-category");
    if (isVendorCategory(savedCategory)) {
      setVendorCategory(savedCategory);
      setOpenVendorCategory(savedCategory);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    const loadNotifications = async () => {
      try {
        const response = await fetch("/api/notifications");
        if (!response.ok) throw new Error(`Notification API returned ${response.status}`);
        const result = await response.json() as { counts?: Record<string, number> } & Record<string, number>;
        if (active) {
          setNotificationCounts(result.counts || result);
        }
      } catch (error) {
        console.error("Sidebar notifications error:", error);
      }
    };

    loadNotifications();
    const interval = window.setInterval(loadNotifications, 30_000);
    window.addEventListener("focus", loadNotifications);
    window.addEventListener("dashboard:notifications-refresh", loadNotifications);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", loadNotifications);
      window.removeEventListener("dashboard:notifications-refresh", loadNotifications);
    };
  }, [role, pathname]);

  function renderNavItem(item: NavItem, category?: VendorCategory) {
    if (!item.href) {
      return (
        <div
          key={item.label}
          aria-disabled="true"
          title="Menu belum tersedia"
          className="flex cursor-not-allowed items-center gap-3 px-3 py-2.5 text-sm font-medium text-muted-foreground"
        >
          {item.icon}
          <span className="flex-1">{item.label}</span>
        </div>
      );
    }

    const href = role === "VM" && category && ["/dashboard/vendor", "/dashboard/invoice"].includes(item.href)
      ? `${item.href}?category=${category}`
      : item.href;
    return (
      <div key={item.label}>
        <Link
          href={href}
          target={item.external ? "_blank" : undefined}
          rel={item.external ? "noopener noreferrer" : undefined}
          onClick={() => {
            if (category) {
              setVendorCategory(category);
              window.sessionStorage.setItem("vm-vendor-category", category);
            }
            setMobileOpen(false);
          }}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
            !item.external && pathname === item.href ? "bg-primary text-white" : "text-gray-700 hover:bg-muted"
          )}
        >
          {item.icon}
          <span className="flex-1">{item.label}</span>
          {item.external && <ExternalLink size={20} aria-hidden="true" />}
          {!item.external && (notificationCounts[item.href] || 0) > 0 && (
            <span aria-label={`${notificationCounts[item.href]} aksi atau pemberitahuan`} className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold leading-none text-white">
              {notificationCounts[item.href]}
            </span>
          )}
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-primary text-white rounded-md"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-full w-64 bg-white border-r shadow-sm transition-transform lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="relative flex flex-col items-center py-6 border-b">
          {role === "VENDOR" && <VendorSettings />}
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl">
            OS
          </div>
          <h1 className="mt-2 font-bold text-lg">Outsourcing System</h1>
          <span className="text-xs text-muted-foreground">{getRoleLabel(role)}</span>
        </div>

        {/* User Info */}
        <div className="px-4 py-3 border-b bg-muted/30">
          <p className="font-medium text-sm truncate">{userName}</p>
          {vendorName && <p className="text-xs text-muted-foreground truncate">{vendorName}</p>}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {role === "VM" ? (
            <>
              {renderNavItem(navItems[0])}
              {VENDOR_CATEGORIES.map((category) => {
                const isOpen = openVendorCategory === category;
                const categoryItems = getNavItems("VM", category).slice(1);
                return (
                  <section key={category} className="space-y-1">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => {
                        setOpenVendorCategory(isOpen ? null : category);
                        setVendorCategory(category);
                        window.sessionStorage.setItem("vm-vendor-category", category);
                      }}
                      className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-muted"
                    >
                      <Building2 size={20} />
                      <span className="flex-1">{vendorCategoryLabel(category)}</span>
                      <ChevronDown size={16} className={cn("transition-transform", isOpen && "rotate-180")} />
                    </button>
                    {isOpen && (
                      <div className="ml-4 space-y-1 border-l pl-3">
                        {categoryItems.map((item) => renderNavItem(item, category))}
                      </div>
                    )}
                  </section>
                );
              })}
            </>
          ) : (
            navItems.map((item) => renderNavItem(item))
          )}
        </nav>

        {/* Account Actions & Logout */}
        <div className="p-3 border-t space-y-1">
          <ChangePasswordButton onOpened={() => setMobileOpen(false)} />
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut size={20} />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
