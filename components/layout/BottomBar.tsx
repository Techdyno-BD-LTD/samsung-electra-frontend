"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { HiViewGrid } from "react-icons/hi";
import { FaHome, FaSearch, FaUser } from "react-icons/fa";
import { FiHeart, FiShoppingCart } from "react-icons/fi";
import { ShopOnly, useShopStatus } from "@/components/common/ShopStatus";
import { isShopPath } from "@/lib/shopStatus";
import { useAppSelector } from "@/store/hooks";
import { useRouter } from "next/navigation";

type HeaderNavItem = {
  id: number;
  title: string;
  link: string;
  external_link: string | null;
  children?: Array<{
    id: number;
    title: string;
    link: string;
    external_link: string | null;
  }>;
};

type HeaderNavResponse = {
  data?: {
    navigation?: HeaderNavItem[];
  };
  success: boolean;
  status: number;
};

type NavLink = {
  name: string;
  href: string;
  active?: boolean;
  subLinks?: Array<{ name: string; href: string }>;
};

type HeroCategory = {
  id: number;
  name: string;
  count: number;
  icon: string | null;
  coverImage: string | null;
  lifestyle: string | null;
  slug?: string;
  parent_id?: number;
  subcategories: Array<{
    id: number;
    name: string;
    slug: string;
    icon: string | null;
    coverImage: string | null;
  }>;
};

const DEBUG_PERSIST_MENU = true; // Set to true to keep the category dropdown persistently open for design inspection

export default function BottomBar() {
  const { closed: shopClosed } = useShopStatus();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [navLinks, setNavLinks] = useState<NavLink[]>([]);
  const [categories, setCategories] = useState<HeroCategory[]>([]);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<HeroCategory | null>(
    null,
  );
  const [activeMenuCategory, setActiveMenuCategory] =
    useState<HeroCategory | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hoveredSubcategory, setHoveredSubcategory] = useState<any | null>(
    null,
  );
  const [allCategoriesFlat, setAllCategoriesFlat] = useState<any[]>([]);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [mounted, setMounted] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const router = useRouter();

  const handleSearchClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const input = document.getElementById("mainbar-search-input");
    if (input) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => {
        input.focus();
      }, 500);
    } else {
      router.push("/search");
    }
  };

  const cartItems = useAppSelector((state) => state.cart.items);
  const cartTotalCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const wishlistTotalCount = useAppSelector(
    (state) => state.wishlist.items.length,
  );
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      if (window.scrollY > 120) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCategoryHover = (category: HeroCategory | null) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);

    if (category) {
      if (!isMenuOpen) {
        setActiveMenuCategory(category);
        setHoveredSubcategory(category.subcategories[0] || null);
        hoverTimeoutRef.current = setTimeout(() => {
          setIsMenuOpen(true);
        }, 10);
      } else if (activeMenuCategory?.id !== category.id) {
        setIsMenuOpen(false);
        hoverTimeoutRef.current = setTimeout(() => {
          setActiveMenuCategory(category);
          setHoveredSubcategory(category.subcategories[0] || null);
          setIsMenuOpen(true);
        }, 150);
      }
      setHoveredCategory(category);
    } else {
      if (DEBUG_PERSIST_MENU) return;
      setHoveredCategory(null);
      hoverTimeoutRef.current = setTimeout(() => {
        setIsMenuOpen(false);
        hoverTimeoutRef.current = setTimeout(() => {
          setActiveMenuCategory(null);
          setHoveredSubcategory(null);
        }, 200);
      }, 100);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function loadNavLinks() {
      try {
        const [headerRes, brandsRes] = await Promise.all([
          fetch("/api/header", { cache: "no-store" }),
          fetch("/api/brands"),
        ]);

        let fetchedBrands: Array<{ name: string; slug: string }> = [];
        if (brandsRes.ok) {
          const brandsJson = await brandsRes.json();
          fetchedBrands = brandsJson.data || [];
        }

        if (!headerRes.ok) return;

        const payload = (await headerRes.json()) as HeaderNavResponse;
        const items = (payload.data?.navigation ?? [])
          .map((item) => {
            const name = item.title?.trim() || "";
            const isOurBrands =
              name.toLowerCase() === "our brands" ||
              name.toLowerCase() === "brands";

            const subLinks = isOurBrands
              ? fetchedBrands.map((b) => ({
                  name: b.name,
                  href: `/brand/${b.slug}`,
                }))
              : (item.children ?? [])
                  .map((child) => ({
                    name: child.title?.trim() || "",
                    href: child.link?.trim() || "",
                  }))
                  .filter((child) => child.name || child.href);

            return {
              name,
              href: item.link?.trim() || "",
              subLinks,
            };
          })
          .filter(
            (item) =>
              item.name || item.href || (item.subLinks?.length ?? 0) > 0,
          );

        if (isMounted) {
          setNavLinks(items);
        }
      } catch (err) {
        console.error("Failed to load nav links/brands:", err);
        if (isMounted) setNavLinks([]);
      }
    }

    async function loadCategories() {
      try {
        const response = await fetch("/api/categories", { cache: "no-store" });
        if (response.ok) {
          const categoryPayload = await response.json();
          const allApiCategories = categoryPayload.data || [];
          const topLevelCategories = allApiCategories.filter(
            (item: any) =>
              item.parent_id === 0 && (item.number_of_products || 0) > 0,
          );

          const fetchedCategories: HeroCategory[] = topLevelCategories.map(
            (item: any) => ({
              id: item.id,
              name: item.name,
              count: item.number_of_products || 0,
              icon: item.icon,
              coverImage: item.cover_image,
              lifestyle:
                item.lifestyle &&
                !item.lifestyle.toLowerCase().includes("placeholder")
                  ? item.lifestyle
                  : null,
              slug: item.slug,
              parent_id: item.parent_id,
              subcategories: allApiCategories
                .filter(
                  (sub: any) =>
                    sub.parent_id === item.id &&
                    (sub.number_of_products || 0) > 0,
                )
                .map((sub: any) => ({
                  id: sub.id,
                  name: sub.name,
                  slug: sub.slug,
                  icon: sub.icon,
                  coverImage: sub.cover_image,
                })),
            }),
          );

          if (isMounted) {
            setCategories(fetchedCategories);
            setAllCategoriesFlat(allApiCategories);
          }
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    }

    loadNavLinks();
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <nav className="bg-[#266BF9]  flex items-center py-0.5  relative z-30">
      <div className="mainwidth flex items-center justify-between gap-6">
        {/* Category Button & Sidebar Dropdown */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setIsCategoryOpen(!isCategoryOpen)}
            className="flex items-center justify-center w-10 h-10 bg-[#1554d4] hover:bg-[#0c3e9c] text-white rounded-md transition-colors"
            title="Categories"
          >
            <Image
              src="/images/categoryicon.svg"
              alt="Categories"
              width={24}
              height={24}
              className="h-5 w-5 object-contain"
            />
          </button>

          {isCategoryOpen && (
            <>
              <div
                className="fixed inset-0 z-[110]"
                onClick={() => {
                  setIsCategoryOpen(false);
                  handleCategoryHover(null);
                }}
              />

              <aside
                className="absolute top-full left-0 mt-2 w-[320px] bg-[#072F5B]/95 backdrop-blur-md rounded-xl shadow-2xl z-[120] flex flex-col border border-[#1b3e6d]"
                onMouseLeave={() => handleCategoryHover(null)}
              >
                {/* Header */}
                <div className="bg-[#266BF9] h-[3.25rem] flex items-center justify-between px-4 text-white font-semibold text-sm rounded-t-xl">
                  <span>Categories</span>
                  <button
                    onClick={() => setShowAllCategories(!showAllCategories)}
                    className="flex items-center gap-1.5 hover:opacity-85 text-xs font-bold uppercase tracking-wider"
                  >
                    <span>{showAllCategories ? "See Less" : "See All"}</span>
                    <span className="text-[10px]">▼</span>
                  </button>
                </div>

                {/* Categories List */}
                <div
                  className={`w-full custom-scrollbar divide-y divide-[#1e3f6e] ${showAllCategories ? "overflow-y-auto pr-1" : "overflow-hidden"} h-[420px]`}
                >
                  {(showAllCategories
                    ? categories
                    : categories.slice(0, 6)
                  ).map((category) => {
                    const categoryUrl = `/category/${
                      category.slug ||
                      category.name
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/(^-|-$)/g, "")
                    }`;
                    const isHovered =
                      hoveredCategory?.id === category.id ||
                      activeMenuCategory?.id === category.id;
                    return (
                      <Link
                        key={category.id}
                        href={categoryUrl}
                        onClick={() => setIsCategoryOpen(false)}
                        onMouseEnter={() => handleCategoryHover(category)}
                        className={`flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors duration-150 ${
                          isHovered
                            ? "bg-[#e3ebf6] text-[#072F5B]"
                            : "bg-transparent text-white hover:bg-[#1a3e6d]/40"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {/* Icon Container with blue glow */}
                          <div
                            className={`w-12 h-10 flex items-center justify-center flex-shrink-0 relative p-1 ${isHovered ? "bg-[radial-gradient(circle,_rgba(38,107,249,0.95)_0%,_transparent_70%)] drop-shadow-[0_0_8px_rgba(38,107,249,0.8)]" : "bg-[radial-gradient(circle,_rgba(38,107,249,0.85)_0%,_transparent_70%)] drop-shadow-[0_0_6px_rgba(38,107,249,0.6)]"}`}
                          >
                            {category.icon ? (
                              <Image
                                src={category.icon}
                                alt={category.name}
                                width={36}
                                height={36}
                                className="h-full w-full object-contain"
                              />
                            ) : null}
                          </div>
                          <span className="text-[14px] font-semibold leading-tight">
                            {category.name}
                          </span>
                        </div>

                        {/* Right Caret Indicator */}
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[11px] font-bold ${isHovered ? "text-[#266BF9]" : "text-blue-400"}`}
                          >
                            ▶
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* Subcategory Mega Menu overlay sitting exactly beside the categories sidebar */}
                {activeMenuCategory && (
                  <div
                    className={`absolute left-full top-0 ml-1.5 w-[890px] h-full bg-[#072F5B]/95 backdrop-blur-md p-6 shadow-2xl border border-[#1b3e6d] rounded-xl flex gap-6 transition-all duration-300 z-[130] before:content-[''] before:absolute before:right-full before:top-0 before:w-[20px] before:h-full before:bg-transparent ${isMenuOpen ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 pointer-events-none"}`}
                    onMouseEnter={() => handleCategoryHover(activeMenuCategory)}
                  >
                    {/* Subcategories list - Column 1 */}
                    <div className="w-[240px] flex-shrink-0 flex flex-col justify-start pr-4 overflow-y-auto custom-scrollbar border-r border-[#1e3f6e]/30">
                      <h2 className="mb-4 text-lg font-semibold text-white tracking-wide border-b border-slate-500/20 pb-2">
                        {activeMenuCategory.name}
                      </h2>

                      {activeMenuCategory.subcategories.length > 0 ? (
                        <div className="flex flex-col divide-y divide-[#1e3f6e]/30">
                          {activeMenuCategory.subcategories.map((sub) => {
                            const isSubHovered =
                              hoveredSubcategory?.id === sub.id;
                            return (
                              <Link
                                key={sub.id}
                                href={`/category/${sub.slug}`}
                                onClick={() => {
                                  setIsCategoryOpen(false);
                                  setActiveMenuCategory(null);
                                }}
                                onMouseEnter={() => setHoveredSubcategory(sub)}
                                className={`group flex items-center justify-between py-3 px-3 rounded-lg text-left transition-all hover:bg-white ${
                                  isSubHovered
                                    ? "bg-[#e3ebf6] text-[#072F5B]"
                                    : "bg-transparent text-[#cbe0ff] hover:text-white"
                                }`}
                              >
                                <span
                                  className={`text-[14px] font-semibold transition-colors ${
                                    isSubHovered
                                      ? "text-[#072F5B]"
                                      : "text-[#cbe0ff] group-hover:text-white"
                                  }`}
                                >
                                  {sub.name}
                                </span>
                                <span
                                  className={`text-xs transition-opacity ${
                                    isSubHovered
                                      ? "text-[#266BF9] opacity-100"
                                      : "text-[#266BF9] opacity-0 group-hover:opacity-100"
                                  }`}
                                >
                                  ▶
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="py-8 text-center text-sm text-slate-400">
                          No subcategories available
                        </div>
                      )}
                    </div>

                    {/* Sub-subcategories list - Column 2 */}
                    <div className="w-[280px] flex-shrink-0 flex flex-col justify-start pr-4 overflow-y-auto custom-scrollbar border-r border-[#1e3f6e]/30">
                      <h2 className="mb-4 text-lg font-semibold text-white tracking-wide border-b border-slate-500/20 pb-2">
                        {hoveredSubcategory
                          ? hoveredSubcategory.name
                          : "Subcategories"}
                      </h2>

                      {hoveredSubcategory ? (
                        (() => {
                          const subSubcategories = allCategoriesFlat.filter(
                            (item: any) =>
                              Number(item.parent_id) ===
                              Number(hoveredSubcategory.id),
                          );
                          if (subSubcategories.length > 0) {
                            return (
                              <div className="flex flex-col divide-y divide-[#1e3f6e]/30">
                                {subSubcategories.map((subSub) => (
                                  <Link
                                    key={subSub.id}
                                    href={`/category/${subSub.slug}`}
                                    onClick={() => {
                                      setIsCategoryOpen(false);
                                      setActiveMenuCategory(null);
                                    }}
                                    className="group flex items-center justify-between py-3 px-3 rounded-lg text-left transition-all hover:bg-[#1a3e6d]/40"
                                  >
                                    <span className="text-[14px] font-medium text-[#cbe0ff] transition-colors group-hover:text-white">
                                      {subSub.name}
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            );
                          } else {
                            return (
                              <div className="py-8 text-center text-sm text-slate-400">
                                No subcategories available
                              </div>
                            );
                          }
                        })()
                      ) : (
                        <div className="py-8 text-center text-sm text-slate-400">
                          Hover on a category to view
                        </div>
                      )}
                    </div>

                    {/* Banner Image - Column 3 */}
                    <div className="relative w-[280px] h-full flex-shrink-0 rounded-lg overflow-hidden flex items-center justify-center">
                      {activeMenuCategory.lifestyle ? (
                        <Image
                          src={activeMenuCategory.lifestyle}
                          alt={activeMenuCategory.name}
                          fill
                          className="object-contain"
                        />
                      ) : activeMenuCategory.coverImage ? (
                        <Image
                          src={activeMenuCategory.coverImage}
                          alt={activeMenuCategory.name}
                          fill
                          className="object-contain"
                        />
                      ) : activeMenuCategory.icon ? (
                        <Image
                          src={activeMenuCategory.icon}
                          alt={activeMenuCategory.name}
                          width={240}
                          height={240}
                          className="object-contain p-4"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-slate-50 text-slate-400 text-sm font-semibold">
                          {activeMenuCategory.name}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </aside>
            </>
          )}
        </div>

        {/* Existing Navigation Links */}
        <ul
          className={`flex flex-nowrap uppercase items-center ${isSticky ? "justify-start ml-14 " : "justify-center"} flex-1 gap-2 lg:gap-6 py-1`}
        >
          {/* HOME link with separator */}
          <li className="relative flex items-center group  pl-2 lg:pl-4">
            <Link
              href="/"
              className="text-[14px] 2xl:text-[14px] flex items-center gap-1 transition-colors whitespace-nowrap py-1 text-[#ffffff] hover:text-[#000000] font-medium"
            >
              <FaHome className="text-[18px] mr-1 flex-shrink-0" />
              <span>HOME</span>
            </Link>
          </li>

          {navLinks.filter((link) => !shopClosed || !isShopPath(link.href)).map((link, index) => (
            <li
              key={`${link.name}-${index}`}
              className="relative flex items-center group border-l border-white/20 pl-2 lg:pl-4"
              onMouseEnter={() =>
                link.subLinks &&
                link.subLinks.length > 0 &&
                setActiveDropdown(link.name)
              }
              onMouseLeave={() => setActiveDropdown(null)}
            >
              {link.href.startsWith("http") ? (
                <a
                  href={link.href}
                  className={`text-[14px] 2xl:text-[14px] flex items-center gap-1 transition-colors whitespace-nowrap py-1 ${
                    link.active
                      ? "text-[#ffffff] font-bold border-b-2 border-[#0054A6]"
                      : "text-[#ffffff] hover:text-[#000000] font-medium"
                  }`}
                >
                  {link.name}
                </a>
              ) : link.href ? (
                <Link
                  href={link.href}
                  className={`text-[14px] 2xl:text-[14px] flex items-center gap-1 transition-colors whitespace-nowrap py-1 ${
                    link.active
                      ? "text-[#ffffff] font-bold border-b-2 border-[#0054A6]"
                      : "text-[#ffffff] hover:text-[#000000] font-medium"
                  }`}
                >
                  {link.name}
                  {link.subLinks && link.subLinks.length > 0 ? (
                    <span
                      className={`text-[8px] ml-2 transition-transform duration-200 ${activeDropdown === link.name ? "rotate-180" : ""}`}
                    >
                      ▼
                    </span>
                  ) : null}
                </Link>
              ) : (
                <div className="text-[14px] lg:text-[15px] flex items-center gap-1 transition-colors whitespace-nowrap py-1 text-[#ffffff] font-medium cursor-default">
                  {link.name}
                  {link.subLinks && link.subLinks.length > 0 ? (
                    <span
                      className={`text-[8px] ml-2 transition-transform duration-200 ${activeDropdown === link.name ? "rotate-180" : ""}`}
                    >
                      ▼
                    </span>
                  ) : null}
                </div>
              )}

              {link.subLinks &&
              link.subLinks.length > 0 &&
              activeDropdown === link.name ? (
                <div className="absolute top-[100%] left-0 mt-0 w-48 bg-white shadow-xl border border-slate-100 z-50 py-2 max-h-[350px] overflow-y-auto scrollbar-thin">
                  {link.subLinks.map((sub) => {
                    const href = sub.href || "#";
                    return href.startsWith("http") ? (
                      <a
                        key={`${sub.name}-${href}`}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block px-4 py-2 text-[13px] text-[#072F5B] hover:bg-blue-50 hover:text-[#0054A6]"
                      >
                        {sub.name}
                      </a>
                    ) : (
                      <Link
                        key={`${sub.name}-${href}`}
                        href={href}
                        className="block px-4 py-2 text-[13px] text-[#072F5B] hover:bg-blue-50 hover:text-[#0054A6]"
                      >
                        {sub.name}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </li>
          ))}
        </ul>

        {/* Sticky Action Icons */}
        {isSticky && (
          <div className="flex items-center gap-5 text-white flex-shrink-0 mr-32">
            {/* Search */}
            <button
              onClick={handleSearchClick}
              className="hover:opacity-85 transition-opacity"
              title="Search"
            >
              <FaSearch className="text-[18px]" />
            </button>

            {/* Login / Profile */}
            {mounted && isAuthenticated ? (
              <Link
                href="/dashboard"
                className="hover:opacity-85 transition-opacity flex items-center"
                title="My Dashboard"
              >
                {user?.avatar || user?.avatar_original ? (
                  <div className="h-6 w-6 overflow-hidden rounded-full border border-white">
                    <Image
                      src={user.avatar_original || user.avatar || ""}
                      alt="User"
                      width={24}
                      height={24}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <Image
                    src="/images/navlogin.svg"
                    alt="User"
                    width={18}
                    height={18}
                    className="h-[18px] w-[18px] object-contain"
                  />
                )}
              </Link>
            ) : (
              <Link
                href="/login"
                className="hover:opacity-85 transition-opacity flex items-center"
                title="Login"
              >
                <Image
                  src="/images/navlogin.svg"
                  alt="Login"
                  width={20}
                  height={20}
                  className="object-contain"
                />
              </Link>
            )}

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative hover:opacity-85 transition-opacity"
              title="Wishlist"
            >
              <FiHeart className="text-[20px]" />
              {mounted && wishlistTotalCount > 0 && (
                <span className="absolute -top-2 -right-2 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#F7941D] px-1 text-[9px] font-bold text-white leading-none">
                  {wishlistTotalCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <ShopOnly>
              <Link
                href="/cart"
                className="relative hover:opacity-85 transition-opacity"
                title="Cart"
              >
                <Image
                  src="/images/navcart.svg"
                  alt="Cart"
                  width={20}
                  height={20}
                  className="h-5 w-5 object-contain"
                />
                {mounted && cartTotalCount > 0 && (
                  <span className="absolute -top-2 -right-2 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#F7941D] px-1 text-[9px] font-bold text-white leading-none">
                    {cartTotalCount}
                  </span>
                )}
              </Link>
            </ShopOnly>
          </div>
        )}
      </div>
    </nav>
  );
}
