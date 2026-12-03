"use client";

import { LayoutDashboard, LogOut, Menu, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAV_LINKS } from "@/data/website/navigation";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/app/(dashboard)/_components/shared/UserAvatar";
import { LogoutConfirmModal } from "@/components/auth/LogoutConfirmModal";
import { useCurrentUser } from "@/hooks/useProfile";
import GoldButton from "../shared/GoldButton";
import BrandLogo from "./BrandLogo";

/** Floating glass navbar (Figma "Frame 2147235705"). */
export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { data: session, status } = useSession();

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const user = session?.user;
  const isLoggedIn =
    mounted &&
    (status === "authenticated" ||
      Boolean(user) ||
      (typeof window !== "undefined" && Boolean(localStorage.getItem("accessToken"))));

  // Fresh profile from the API (the session copy can be stale); fall back to the session values.
  const { data: me } = useCurrentUser(isLoggedIn);
  const displayName = me?.name || user?.name;
  const avatarSrc =
    me?.profileImage?.trim() ||
    user?.image?.trim() ||
    user?.profileImage?.trim() ||
    user?.avatarUrl?.trim() ||
    null;

  return (
    <header
      className={cn(
        "fixed inset-x-0 z-50 px-4 transition-[top] duration-300 sm:px-8 lg:px-[60px]",
        scrolled ? "top-3" : "top-5",
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-[1320px] items-center justify-between rounded-lg py-2 pl-6 pr-2 backdrop-blur-md transition-all duration-300",
          scrolled
            ? "border border-pb-bronze/30 bg-black/75 shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl"
            : "border border-transparent bg-white/10",
        )}
      >
        <BrandLogo />

        <nav className="hidden items-center gap-6 xl:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "py-2 text-base transition-colors hover:text-pb-gold",
                  active ? "text-pb-bronze" : "text-white",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  title="Account"
                  aria-label="Account menu"
                  className="group relative flex size-11 items-center justify-center rounded-full border border-pb-gold-dark bg-gold-gradient p-[2px] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_15px_rgba(231,192,66,0.4)] focus:outline-none"
                >
                  <UserAvatar
                    name={displayName}
                    src={avatarSrc}
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={10}
                className="w-56 border border-[#293033] bg-[#121719] p-1.5 text-pb-text shadow-xl"
              >
                <DropdownMenuLabel className="px-2.5 py-2">
                  <p className="truncate text-sm font-semibold text-white">
                    {displayName || "Account"}
                  </p>
                  {(me?.email || user?.email) && (
                    <p className="truncate text-xs font-normal text-pb-muted">
                      {me?.email || user?.email}
                    </p>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-[#293033]" />
                <DropdownMenuItem
                  asChild
                  className="cursor-pointer rounded-md px-2.5 py-2 text-sm text-pb-text focus:bg-white/10 focus:text-pb-gold"
                >
                  <Link href="/dashboard" className="flex items-center gap-2">
                    <LayoutDashboard className="size-4 text-pb-gold" />
                    User Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[#293033]" />
                <DropdownMenuItem
                  onSelect={() => setLogoutOpen(true)}
                  className="cursor-pointer rounded-md px-2.5 py-2 text-sm text-[#d94f59] focus:bg-[rgba(217,79,89,0.12)] focus:text-[#d94f59]"
                >
                  <LogOut className="mr-2 size-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <GoldButton href="/login" size="sm" className="py-3">
              Get Started
            </GoldButton>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="flex size-11 items-center justify-center rounded-lg text-white xl:hidden"
              >
                <Menu className="size-6" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[280px] border-pb-line bg-[#0B0E0F] text-white"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-10 flex flex-col gap-1">
                {isLoggedIn && (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setOpen(false)}
                      className="mb-1 flex items-center gap-2 rounded-md border border-pb-gold-dark/40 bg-gold-gradient-soft px-3 py-3 text-base font-medium text-pb-gold hover:bg-white/5"
                    >
                      <User className="size-5" />
                      User Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        setLogoutOpen(true);
                      }}
                      className="mb-2 flex items-center gap-2 rounded-md border border-[#d94f59]/40 bg-[rgba(217,79,89,0.1)] px-3 py-3 text-left text-base font-medium text-[#d94f59] hover:bg-[rgba(217,79,89,0.2)]"
                    >
                      <LogOut className="size-5" />
                      Logout
                    </button>
                  </>
                )}
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-md px-3 py-3 text-base hover:bg-white/5",
                      pathname === link.href ? "text-pb-bronze" : "text-white",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <LogoutConfirmModal open={logoutOpen} onOpenChange={setLogoutOpen} />
    </header>
  );
}
