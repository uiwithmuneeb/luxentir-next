"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/providers/CartProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";

type IconName = "home" | "collections" | "shop" | "wishlist" | "cart";

function NavIcon({ name }: { name: IconName }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "home" && (
        <>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v12h14V9" />
          <path d="M9 21v-7h6v7" />
        </>
      )}

      {name === "collections" && (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </>
      )}

      {name === "shop" && (
        <>
          <path d="M5 7h14l2 14H3L5 7Z" />
          <path d="M8 9V6a4 4 0 0 1 8 0v3" />
        </>
      )}

      {name === "wishlist" && (
        <path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z" />
      )}

      {name === "cart" && (
        <>
          <path d="M2 3h3l3 13h11l3-10H6" />
          <circle cx="9" cy="21" r="1.4" />
          <circle cx="18" cy="21" r="1.4" />
        </>
      )}
    </svg>
  );
}

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const items = [
    {
      label: "Home",
      href: "/",
      icon: "home",
      count: 0,
    },
    {
      label: "Collections",
      href: "/collections",
      icon: "collections",
      count: 0,
    },
    {
      label: "Shop",
      href: "/shop",
      icon: "shop",
      count: 0,
    },
    {
      label: "Wishlist",
      href: "/wishlist",
      icon: "wishlist",
      count: wishlistCount,
    },
    {
      label: "Cart",
      href: "/cart",
      icon: "cart",
      count: cartCount,
    },
  ] as const;

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/";
    }

    if (href === "/shop") {
      return (
        pathname === "/shop" ||
        pathname.startsWith("/shop/") ||
        pathname.startsWith("/product/")
      );
    }

    if (href === "/cart") {
      return (
        pathname === "/cart" ||
        pathname === "/checkout" ||
        pathname === "/order-success"
      );
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  }

  return (
    <nav
      className="mobile-bottom-nav"
      aria-label="Mobile navigation"
    >
      {items.map((item) => {
        const active = isActive(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={[
              "mobile-nav-item",
              item.icon === "shop" ? "mobile-nav-shop" : "",
              active ? "is-active" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-current={
              pathname === item.href ? "page" : undefined
            }
            aria-label={
              item.count > 0
                ? `${item.label}, ${item.count} items`
                : item.label
            }
          >
            <span className="mobile-nav-icon">
              <NavIcon name={item.icon} />

              {item.count > 0 && (
                <span
                  className="mobile-nav-badge"
                  aria-hidden="true"
                >
                  {item.count > 99 ? "99+" : item.count}
                </span>
              )}
            </span>

            <small className="mobile-nav-label">
              {item.label}
            </small>
          </Link>
        );
      })}
    </nav>
  );
}