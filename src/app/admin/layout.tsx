
import Link from "next/link"
import {
  CheckSquare,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react"

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from "@/components/ui/sidebar"
import { createClient } from "@/lib/supabase/server"
import { UserNav, MobileNav } from "@/app/dashboard/user-nav" // Reuse existing user nav components
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const navItems = [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/approval", label: "Persetujuan Cuti", icon: CheckSquare },
      // Placeholder for future features
      // { href: "/admin/users", label: "Pegawai", icon: Users },
      // { href: "/admin/settings", label: "Pengaturan", icon: Settings },
  ];

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4 flex items-center justify-between">
          <h1 className="font-headline text-2xl font-semibold text-primary">
            ADMIN PANEL
          </h1>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
             {navItems.map(item => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    tooltip={item.label}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
             ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex h-svh flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur">
            <div className="flex items-center gap-2 md:hidden">
               <h1 className="font-headline text-lg font-semibold text-primary">ADMIN</h1>
            </div>
            <div className="hidden flex-1 md:block">
              <h2 className="text-lg font-semibold font-headline">
                Administrator Area
              </h2>
            </div>
            <div className="flex flex-1 items-center justify-end gap-2">
              <Suspense fallback={<Skeleton className="h-8 w-8 rounded-full" />}>
                 <UserNav user={user} />
              </Suspense>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-6">{children}</main>
           <Suspense>
            <MobileNav />
          </Suspense>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
