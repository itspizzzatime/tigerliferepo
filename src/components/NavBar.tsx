"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import {
  LogOut,
  LogIn,
  LayoutDashboard,
  User,
  Home,
  Calculator,
  X,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import fav from "@/app/favicon.ico";

interface NavBarProps {
  applicationMode?: boolean;
  onApplicationHomeClick?: () => void;
}

export default function NavBar({
  applicationMode = false,
  onApplicationHomeClick,
}: NavBarProps) {
  const { user, logout, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isPremiumPage = pathname === "/premium";
  const isDashboardPage = pathname === "/dashboard";
  const isTestPage = pathname === "/test";

  return (
    <header
      className={`z-50 border-b bg-background/80 backdrop-blur-lg ${
        applicationMode ? "relative w-full" : "fixed inset-x-0 top-0"
      }`}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6"
      >
        <Link
          href="/"
          onClick={applicationMode ? onApplicationHomeClick : undefined}
          className="group flex items-center gap-2 rounded-md no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ust-gold"
        >
          <Image
            src={fav}
            alt="TigerCare"
            className="h-8 w-auto object-contain transition-transform group-hover:scale-105 sm:h-10"
            priority
          />
          <span
            className="text-2xl font-extrabold tracking-tight sm:text-3xl"
          >
            <span className="text-ust-gold">Tiger</span>
            <span className="text-tiger-brown">Care</span>
          </span>
        </Link>

        {applicationMode ? (
          <Button
            type="button"
            variant="ghost"
            aria-label="Close application and return to home"
            onClick={() => {
              onApplicationHomeClick?.();
              if (pathname !== "/") router.push("/");
            }}
            className="h-9 w-9 p-0 text-tiger-brown hover:bg-transparent hover:text-ust-gold"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </Button>
        ) : isLoading ? (
          <div className="flex items-center gap-2">
            <div className="h-9 w-24 rounded-md bg-muted animate-pulse" />
            <div className="h-9 w-20 rounded-md bg-muted animate-pulse" />
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {!applicationMode && (
              <Button
                variant="ghost"
                size="sm"
                aria-label="Open pricing explanation"
                aria-current={isTestPage ? "page" : undefined}
                className={cn(isTestPage && "bg-muted font-medium")}
                onClick={() => router.push("/test")}
              >
                <Calculator className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Pricing Explanation</span>
              </Button>
            )}

            {!applicationMode && isPremiumPage && (
              <Button variant="ghost" size="sm" onClick={() => router.push("/")}>
                <Home className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Home</span>
              </Button>
            )}

            {!applicationMode && !isPremiumPage && (
              <Button
                variant="ghost"
                size="sm"
                aria-current={isDashboardPage ? "page" : undefined}
                className={cn(isDashboardPage && "bg-muted font-medium")}
                onClick={() =>
                  router.push(isDashboardPage ? "/" : "/dashboard")
                }
              >
                {isDashboardPage ? (
                  <Home className="h-4 w-4 sm:mr-2" />
                ) : (
                  <LayoutDashboard className="h-4 w-4 sm:mr-2" />
                )}
                <span className="hidden sm:inline">
                  {isDashboardPage ? "Home" : "Dashboard"}
                </span>
              </Button>
            )}

            {user ? (
              <>
                {!applicationMode && !isPremiumPage && (
                  <span className="text-sm text-gray-700 hidden md:inline max-w-[160px] truncate">
                    Welcome,{" "}
                    <span className="font-medium text-tiger-brown">
                      {user.email}
                    </span>
                  </span>
                )}

                {!applicationMode && !isPremiumPage && (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-current={isPremiumPage ? "page" : undefined}
                    onClick={() => router.push("/premium")}
                  >
                    <User className="h-4 w-4 sm:mr-2" />
                    <span className="hidden sm:inline">My Policy</span>
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Log out"
                  onClick={logout}
                >
                  <LogOut className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </>
            ) : (
              !applicationMode && !isPremiumPage && (
                <Button size="sm" onClick={() => router.push("/login")}>
                  <LogIn className="h-4 w-4 sm:mr-2" />
                  Login
                </Button>
              )
            )}
          </div>
        )}
      </nav>
    </header>
  );
}