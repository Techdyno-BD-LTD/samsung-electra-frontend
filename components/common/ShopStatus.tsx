"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { FaPhoneAlt } from "react-icons/fa";
import { SHOP_OPEN, type ShopStatus } from "@/lib/shopStatus";

const ShopStatusContext = createContext<ShopStatus>(SHOP_OPEN);

export const useShopStatus = () => useContext(ShopStatusContext);

export function ShopStatusProvider({ initial, children }: { initial: ShopStatus; children: ReactNode }) {
  const [status, setStatus] = useState(initial);

  // The page may come from a cache made before the admin changed the setting.
  useEffect(() => {
    fetch("/api/shop-status", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (json?.success) setStatus(json.data);
      })
      .catch(() => {});
  }, []);

  return <ShopStatusContext.Provider value={status}>{children}</ShopStatusContext.Provider>;
}

/** Shows its children only while ordering is possible, otherwise the fallback. */
export function ShopOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return <>{useShopStatus().closed ? fallback : children}</>;
}

export function CallToOrder({ className = "", showNumber = false }: { className?: string; showNumber?: boolean }) {
  const { phone } = useShopStatus();
  const classes = `flex items-center justify-center gap-2 whitespace-nowrap ${className}`;
  const label = (
    <>
      <FaPhoneAlt className="h-3 w-3 shrink-0" />
      <span>Call to Order{showNumber && phone ? `: ${phone}` : ""}</span>
    </>
  );

  return phone ? (
    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} title={phone} className={classes}>
      {label}
    </a>
  ) : (
    <Link href="/contact" className={classes}>
      {label}
    </Link>
  );
}
