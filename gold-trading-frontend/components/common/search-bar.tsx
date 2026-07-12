"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Clock, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSearchProducts } from "@/hooks/use-products";
import Image from "next/image";
import Link from "next/link";
import { debounce } from "@/lib/utils";

interface SearchBarProps {
  className?: string;
  placeholder?: string;
}

const recentSearches = ["gold ring", "necklace", "earrings", "bracelet"];

export function SearchBar({ className, placeholder = "Search products..." }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { data: searchResults, isLoading } = useSearchProducts(query);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
    }
  };

  const searchProducts = searchResults?.data ?? [];
  const hasProducts = Array.isArray(searchProducts) && searchProducts.length > 0;

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={placeholder}
            className="pl-10 pr-10"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsOpen(true)}
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
              onClick={() => setQuery("")}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </form>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border bg-popover p-2 shadow-lg">
          {query.length < 2 ? (
            <div className="space-y-2">
              <p className="px-2 text-xs font-medium text-muted-foreground">
                Recent Searches
              </p>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setQuery(term);
                    router.push(`/search?q=${encodeURIComponent(term)}`);
                    setIsOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                >
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  {term}
                </button>
              ))}
            </div>
          ) : isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-2 py-1.5">
                  <div className="h-10 w-10 rounded bg-muted animate-pulse" />
                  <div className="space-y-1 flex-1">
                    <div className="h-3 w-3/4 rounded bg-muted animate-pulse" />
                    <div className="h-2 w-1/2 rounded bg-muted animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : hasProducts ? (
            <div className="space-y-2">
              <p className="px-2 text-xs font-medium text-muted-foreground">
                Products
              </p>
              {searchProducts.slice(0, 5).map((product: any) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-accent"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="relative h-10 w-10 overflow-hidden rounded bg-muted">
                    <Image
                      src={product.images[0] || "/placeholder.png"}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-primary font-medium">
                      ${product.price.toFixed(2)}
                    </p>
                  </div>
                </Link>
              ))}
              <Link
                href={`/search?q=${encodeURIComponent(query)}`}
                className="flex items-center justify-center rounded-md px-2 py-2 text-sm font-medium text-primary hover:bg-accent"
                onClick={() => setIsOpen(false)}
              >
                View all results
              </Link>
            </div>
          ) : (
            <p className="px-2 py-4 text-center text-sm text-muted-foreground">
              No results found
            </p>
          )}
        </div>
      )}
    </div>
  );
}
