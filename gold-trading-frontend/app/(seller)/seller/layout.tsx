"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthGuard } from "@/components/auth/auth-guard";
import { RoleGuard } from "@/components/auth/role-guard";
import { useAuthStore } from "@/stores/auth-store";
import { useUnreadCount } from "@/hooks/use-notifications";
import { useLogout } from "@/hooks/use-auth";
import { useSellerProfile } from "@/hooks/use-seller-dashboard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { getInitials } from "@/lib/utils";
import {
  LayoutDashboard,
  Store,
  Package,
  Coins,
  ShoppingCart,
  Users,
  Star,
  Ticket,
  Truck,
  BarChart3,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/seller", label: "Overview", icon: LayoutDashboard },
  { href: "/seller/store", label: "Store", icon: Store },
  { href: "/seller/products", label: "Products", icon: Package },
  { href: "/seller/gold-inventory", label: "Gold Inventory", icon: Coins },
  { href: "/seller/orders", label: "Orders", icon: ShoppingCart },
  { href: "/seller/customers", label: "Customers", icon: Users },
  { href: "/seller/reviews", label: "Reviews", icon: Star },
  { href: "/seller/coupons", label: "Coupons", icon: Ticket },
  { href: "/seller/shipping", label: "Shipping", icon: Truck },
  { href: "/seller/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/seller/settlements", label: "Settlements", icon: CreditCard },
  { href: "/seller/settings", label: "Settings", icon: Settings },
];

function SellerSidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const logout = useLogout();
  const { data: unreadCount } = useUnreadCount();
  const { data: profileData } = useSellerProfile();
  const storeName = profileData?.data?.storeName || "My Store";

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-card transition-transform duration-200 ease-in-out lg:static lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-6">
          <Link href="/seller" className="flex items-center gap-2">
            <Coins className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">Seller Hub</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-1 px-3">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/seller" && pathname.startsWith(item.href));
              const Icon = item.icon;
              const showBadge =
                item.href === "/seller/orders" &&
                unreadCount &&
                unreadCount > 0;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {showBadge && (
                    <Badge variant="destructive" className="ml-auto h-5 min-w-5 px-1 text-xs">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>
        </ScrollArea>

        <Separator />

        <div className="p-4">
          <div className="rounded-lg bg-muted/50 px-3 py-2 mb-3">
            <p className="text-xs text-muted-foreground">Store</p>
            <p className="truncate text-sm font-medium">{storeName}</p>
          </div>
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={user?.avatar || undefined} alt={user?.firstName} />
              <AvatarFallback className="text-xs">
                {user ? getInitials(`${user.firstName} ${user.lastName}`) : "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-medium">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => logout.mutate()}
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}

function SellerTopbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user } = useAuthStore();
  const { data: unreadCount } = useUnreadCount();
  const { data: profileData } = useSellerProfile();
  const storeName = profileData?.data?.storeName || "My Store";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex items-center gap-2">
        <h2 className="hidden text-sm font-medium text-muted-foreground md:block">
          {storeName}
        </h2>
        {profileData?.data?.isVerified && (
          <Badge variant="success" className="text-xs">Verified</Badge>
        )}
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="relative" asChild>
          <Link href="/seller/orders">
            <Bell className="h-5 w-5" />
            {unreadCount && unreadCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            ) : null}
          </Link>
        </Button>

        <Separator orientation="vertical" className="h-6" />

        <Link
          href="/seller/settings"
          className="flex items-center gap-2"
        >
          <Avatar className="h-8 w-8">
            <AvatarImage src={user?.avatar || undefined} alt={user?.firstName} />
            <AvatarFallback className="text-xs">
              {user ? getInitials(`${user.firstName} ${user.lastName}`) : "U"}
            </AvatarFallback>
          </Avatar>
          <span className="hidden text-sm font-medium md:inline">
            {user?.firstName}
          </span>
        </Link>
      </div>
    </header>
  );
}

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AuthGuard>
      <RoleGuard allowedRoles={["seller"]}>
        <div className="flex h-screen overflow-hidden bg-muted/30">
          <SellerSidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
          <div className="flex flex-1 flex-col overflow-hidden">
            <SellerTopbar onMenuClick={() => setSidebarOpen(true)} />
            <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
          </div>
        </div>
      </RoleGuard>
    </AuthGuard>
  );
}
