"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { Breadcrumb } from "@/components/common/breadcrumb";
import {useCategories, useCategoryTree} from "@/hooks/use-products";
import { Skeleton } from "@/components/ui/skeleton";

export function CategoriesPageContent() {
  const { data: categoryTree, isLoading } = useCategories();

  const categories = categoryTree?.data || [];

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb items={[{ label: "دسته‌بندی‌ها" }]} />

      <div className="mt-6">
        <h1 className="text-2xl font-bold">همه دسته‌بندی‌ها</h1>
        <p className="mt-1 text-muted-foreground">
          مجموعه گسترده محصولات طلای ما را کشف کنید
        </p>
      </div>

      {isLoading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border bg-card overflow-hidden">
              <Skeleton className="aspect-[16/9]" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="mt-16 text-center">
          <div className="text-6xl mb-4">Au</div>
          <p className="text-muted-foreground">دسته‌بندی موجود نیست</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group"
            >
              <div className="overflow-hidden rounded-xl border bg-card transition-all hover:shadow-lg hover:border-primary/20">
                <div className="relative aspect-[16/9] bg-muted overflow-hidden">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="text-5xl font-bold text-primary/20">
                        Au
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold group-hover:text-primary transition-colors">
                        {category.name}
                      </h3>
                      {category.description && (
                        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                          {category.description}
                        </p>
                      )}
                      {category.productCount !== undefined && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {category.productCount} محصول
                        </p>
                      )}
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                  </div>

                  {category.children && category.children.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {category.children.slice(0, 4).map((child) => (
                        <span
                          key={child.id}
                          className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                        >
                          {child.name}
                        </span>
                      ))}
                      {category.children.length > 4 && (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                          +{category.children.length - 4} بیشتر
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
