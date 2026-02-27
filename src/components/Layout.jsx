import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Activity, LayoutDashboard, History, Info, Play, LogOut } from "lucide-react";

export default function Layout() {
    const { logout, user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const navItems = [
        { title: "Home", path: "/", icon: LayoutDashboard },
        { title: "Run Scan", path: "/scan", icon: Play },
        { title: "History", path: "/history", icon: History },
        { title: "About", path: "/about", icon: Info },
    ];

    return (
        <TooltipProvider>
            <SidebarProvider>
                <div className="flex min-h-screen w-full bg-background text-foreground">
                    {/* Shadcn Sidebar */}
                    <Sidebar>
                        <SidebarHeader className="border-b p-4">
                            <div className="flex flex-col items-center justify-center gap-2">
                                <img src="/assets/synapsbranch.png" alt="SynapseBranch Logo" className="h-10 w-auto object-contain" />
                            </div>
                        </SidebarHeader>

                        <SidebarContent>
                            <SidebarGroup>
                                <SidebarGroupLabel className="text-xs uppercase tracking-wider">Navigation</SidebarGroupLabel>
                                <SidebarGroupContent>
                                    <SidebarMenu>
                                        {navItems.map((item) => (
                                            <SidebarMenuItem key={item.title}>
                                                <SidebarMenuButton asChild isActive={location.pathname === item.path}>
                                                    <Link to={item.path} className="flex flex-row items-center gap-2">
                                                        <item.icon className="h-4 w-4" />
                                                        <span>{item.title}</span>
                                                    </Link>
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        ))}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </SidebarGroup>
                        </SidebarContent>

                        <SidebarFooter className="border-t p-4 flex flex-col gap-4">
                            {/* Branding Image Placeholders */}
                            <div className="flex items-center justify-center border-b pb-4 w-full">
                                <img src="/assets/logoisteah.jpg" alt="ISTEAH Logo" className="h-12 w-auto object-contain" />
                            </div>

                            <div className="w-full">
                                <p className="text-sm font-medium truncate px-2">{user?.username}</p>
                                <p className="text-xs text-muted-foreground truncate px-2">{user?.email}</p>
                            </div>

                            <SidebarMenuButton
                                onClick={handleLogout}
                                className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                                <LogOut className="h-4 w-4 mr-2" />
                                <span>Sign Out</span>
                            </SidebarMenuButton>
                        </SidebarFooter>
                    </Sidebar>

                    {/* Main Content Area */}
                    <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden relative">
                        {/* Header for global sidebar toggle & topbar branding */}
                        <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b bg-background/95 backdrop-blur px-4">
                            <SidebarTrigger className="-ml-1" />
                            <div className="flex items-center gap-2 border-l pl-4">
                                <img src="/assets/synapsbranch.png" alt="SynapseBranch Logo" className="h-6 w-auto object-contain" />
                            </div>
                        </header>

                        <div className="flex-1 overflow-auto">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </SidebarProvider>
        </TooltipProvider>
    );
}
