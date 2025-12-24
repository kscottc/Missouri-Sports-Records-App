import { Home, List, Plus, Trophy } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { useQuery } from "@tanstack/react-query";
import type { SchoolList } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

const mainNavItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "New List",
    url: "/new",
    icon: Plus,
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  
  const { data: lists, isLoading } = useQuery<SchoolList[]>({
    queryKey: ["/api/lists"],
  });

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <Trophy className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-lg font-semibold">MSHSAA Standings</h1>
            <p className="text-xs text-muted-foreground">Conference Tracker</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`nav-${item.title.toLowerCase().replace(" ", "-")}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>
            <div className="flex items-center gap-2">
              <List className="h-3 w-3" />
              <span>Saved Lists</span>
            </div>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {isLoading ? (
                <>
                  <SidebarMenuItem>
                    <Skeleton className="h-8 w-full" />
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <Skeleton className="h-8 w-full" />
                  </SidebarMenuItem>
                </>
              ) : lists && lists.length > 0 ? (
                lists.map((list) => (
                  <SidebarMenuItem key={list.id}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={location === `/list/${list.id}`}
                    >
                      <Link 
                        href={`/list/${list.id}`} 
                        data-testid={`nav-list-${list.id}`}
                      >
                        <Trophy className="h-4 w-4" />
                        <span className="truncate">{list.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))
              ) : (
                <SidebarMenuItem>
                  <div className="px-2 py-1.5 text-sm text-muted-foreground">
                    No saved lists yet
                  </div>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <p className="text-xs text-muted-foreground text-center">
          Data from MSHSAA.org
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
