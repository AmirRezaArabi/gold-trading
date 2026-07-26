"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthGuard } from "@/components/auth/auth-guard";
import { RoleGuard } from "@/components/auth/role-guard";
import { useAuthStore } from "@/stores/auth-store";
import { useLogout } from "@/hooks/use-auth";
import { useUnreadCount } from "@/hooks/use-notifications";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  ShoppingCart,
  Wallet,
  Coins,
  CreditCard,
  Ticket,
  FileText,
  Bell,
  BarChart3,
  Settings,
  ScrollText,
  Menu,
  X,
  LogOut,
  ChevronLeft,
  Search,
  Moon,
  Sun,
} from "lucide-react";

const sidebarNavItems = [
  { title: "پنل مدیریت", href: "/admin", icon: LayoutDashboard },
  { title: "کاربران", href: "/admin/users", icon: Users },
  { title: "فروشندگان", href: "/admin/sellers", icon: Store },
  { title: "محصولات", href: "/admin/products", icon: Package },
  { title: "سفارشات", href: "/admin/orders", icon: ShoppingCart },
  { title: "کیف پول", href: "/admin/wallet", icon: Wallet },
  { title: "مدیریت طلا", href: "/admin/gold", icon: Coins },
  { title: "پرداخت‌ها", href: "/admin/payments", icon: CreditCard },
  { title: "کوپن‌ها", href: "/admin/coupons", icon: Ticket },
  { title: "مدیریت محتوا", href: "/admin/cms", icon: FileText },
  { title: "اعلانات", href: "/admin/notifications", icon: Bell },
  { title: "گزارش‌ها", href: "/admin/reports", icon: BarChart3 },
  { title: "تنظیمات", href: "/admin/settings", icon: Settings },
  { title: "گزارش‌های بازبینی", href: "/admin/logs", icon: ScrollText },
];

function AdminSidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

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
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gray-900 text-white transition-transform duration-200 lg:static lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/admin" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold">
              <Coins className="h-5 w-5 text-gray-900" />
            </div>
            <span className="text-lg font-bold">GoldTrade</span>
            <span className="rounded bg-gold/20 px-1.5 py-0.5 text-xs font-medium text-gold">
              مدیر
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-white hover:text-white hover:bg-gray-800"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <Separator className="bg-gray-800" />

        <ScrollArea className="flex-1 py-3">
          <nav className="space-y-1 px-3">
            {sidebarNavItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/admin" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-gold/20 text-gold"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  )}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </ScrollArea>

        <div className="border-t border-gray-800 p-4">
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-xs text-gray-400">سیستم آنلاین</span>
          </div>
        </div>
      </aside>
    </>
  );
}

function AdminTopbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user } = useAuthStore();
  const logout = useLogout();
  const { data: unreadCount } = useUnreadCount();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white px-4 shadow-sm lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="hidden lg:flex lg:items-center lg:gap-2">
        <Link
          href="/"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          بازگشت به فروشگاه
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-end gap-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="جستجو..."
            className="h-9 w-64 rounded-lg border bg-muted/50 pl-9 pr-3 text-sm outline-none focus:ring-1 focus:ring-gold"
          />
        </div>

        <Link href="/admin/notifications" className="relative">
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
            {unreadCount !== undefined && unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Button>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user?.avatar || undefined} alt={user?.firstName} />
                <AvatarFallback className="bg-gold/20 text-gold-dark text-sm">
                  {user?.firstName?.[0]}
                  {user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/admin/settings">
                <Settings className="mr-2 h-4 w-4" />
                تنظیمات
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => logout.mutate()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              خروج
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AuthGuard>
      <RoleGuard allowedRoles={["admin", "super_admin"]}>
        <div className="flex h-screen overflow-hidden bg-gray-50">
          <AdminSidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
          <div className="flex flex-1 flex-col overflow-hidden">
            <AdminTopbar onMenuClick={() => setSidebarOpen(true)} />
            <main className="flex-1 overflow-y-auto p-4 lg:p-6">
              {children}
            </main>
          </div>
        </div>
      </RoleGuard>
    </AuthGuard>
  );
}
