"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Shield,
  TrendingUp,
  Star,
  Truck,
  ChevronRight,
  Check,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ProductCard } from "@/components/common/product-card";
import { useFeaturedProducts, useCategories } from "@/hooks/use-products";
import { useGoldPrice } from "@/hooks/use-gold";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const features = [
  {
    icon: Shield,
    title: "Verified Sellers",
    description: "Every seller is verified for authenticity and trustworthiness.",
  },
  {
    icon: TrendingUp,
    title: "Live Gold Prices",
    description: "Real-time gold prices updated every 30 seconds.",
  },
  {
    icon: Truck,
    title: "Insured Shipping",
    description: "All shipments are fully insured and tracked.",
  },
  {
    icon: Zap,
    title: "Instant Trading",
    description: "Buy and sell gold instantly with competitive rates.",
  },
];

const testimonials = [
  {
    name: "Sarah M.",
    role: "Gold Investor",
    content: "Best platform for gold trading. The live prices and secure transactions give me confidence.",
    rating: 5,
  },
  {
    name: "Ahmad K.",
    role: "Jewelry Collector",
    content: "Amazing selection of verified gold jewelry. The authenticity guarantee is invaluable.",
    rating: 5,
  },
  {
    name: "Maria L.",
    role: "First-time Buyer",
    content: "So easy to get started! The step-by-step guide and customer support were fantastic.",
    rating: 5,
  },
];

export default function HomePage() {
  const { data: featuredData, isLoading: featuredLoading } = useFeaturedProducts();
  const { data: categoriesData } = useCategories();
  const { data: goldPriceData } = useGoldPrice();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-gold-dark via-background to-background">
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
          <div className="container mx-auto px-4 py-16 sm:py-24 lg:py-32">
            <motion.div
              initial="initial"
              animate="animate"
              variants={stagger}
              className="max-w-3xl mx-auto text-center"
            >
              <motion.div variants={fadeInUp}>
                <Badge variant="gold" className="mb-4">
                  Trusted by 50,000+ traders
                </Badge>
              </motion.div>
              <motion.h1
                variants={fadeInUp}
                className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
              >
                Trade Gold with{" "}
                <span className="text-primary">Confidence</span>
              </motion.h1>
              <motion.p
                variants={fadeInUp}
                className="mt-6 text-lg text-muted-foreground sm:text-xl"
              >
                The premium marketplace for gold products. Buy, sell, and invest
                in gold with verified sellers and secure transactions.
              </motion.p>
              <motion.div
                variants={fadeInUp}
                className="mt-8 flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Button size="lg" asChild>
                  <Link href="/categories">
                    Explore Products
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/gold">View Gold Prices</Link>
                </Button>
              </motion.div>
              <motion.div
                variants={fadeInUp}
                className="mt-8 flex items-center justify-center gap-8 text-sm text-muted-foreground"
              >
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span>Verified Sellers</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span>Secure Payments</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span>Insured Shipping</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Gold Price Section */}
        {goldPriceData && (
          <section className="border-y bg-card">
            <div className="container mx-auto px-4 py-8">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Gold Buy Price</p>
                  <p className="text-2xl font-bold text-primary">
                    ${goldPriceData.data.buyPrice.toFixed(2)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Gold Sell Price</p>
                  <p className="text-2xl font-bold text-primary">
                    ${goldPriceData.data.sellPrice.toFixed(2)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">24h High</p>
                  <p className="text-2xl font-bold">
                    ${goldPriceData.data.high24h.toFixed(2)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">24h Low</p>
                  <p className="text-2xl font-bold">
                    ${goldPriceData.data.low24h.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Categories Section */}
        {categoriesData && categoriesData.data.length > 0 && (
          <section className="py-16">
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold">Browse Categories</h2>
                  <p className="text-muted-foreground mt-1">
                    Find exactly what you&apos;re looking for
                  </p>
                </div>
                <Button variant="outline" asChild>
                  <Link href="/categories">
                    View All
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {categoriesData.data.slice(0, 6).map((category) => (
                  <Link
                    key={category.id}
                    href={`/categories/${category.slug}`}
                    className="group"
                  >
                    <div className="rounded-xl border bg-card p-4 text-center transition-all hover:shadow-md hover:border-primary/20">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        {category.icon ? (
                          <span className="text-lg">{category.icon}</span>
                        ) : (
                          <span className="text-sm font-bold">Au</span>
                        )}
                      </div>
                      <h3 className="text-sm font-medium">{category.name}</h3>
                      {category.productCount !== undefined && (
                        <p className="text-xs text-muted-foreground">
                          {category.productCount} products
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Featured Products */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold">Featured Products</h2>
                <p className="text-muted-foreground mt-1">
                  Handpicked premium gold products
                </p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/products">
                  View All
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
            {featuredLoading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="rounded-xl border bg-card animate-pulse">
                    <div className="aspect-square bg-muted" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 w-3/4 bg-muted rounded" />
                      <div className="h-3 w-1/2 bg-muted rounded" />
                      <div className="h-6 w-1/3 bg-muted rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : featuredData?.data ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featuredData.data.slice(0, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p>No featured products available</p>
              </div>
            )}
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold">How It Works</h2>
              <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
                Start trading gold in three simple steps
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  1
                </div>
                <h3 className="text-lg font-semibold mb-2">Create Account</h3>
                <p className="text-sm text-muted-foreground">
                  Sign up in seconds with your email. Verify your identity for secure trading.
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  2
                </div>
                <h3 className="text-lg font-semibold mb-2">Fund Your Wallet</h3>
                <p className="text-sm text-muted-foreground">
                  Add funds via card, bank transfer, or buy gold directly.
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  3
                </div>
                <h3 className="text-lg font-semibold mb-2">Start Trading</h3>
                <p className="text-sm text-muted-foreground">
                  Browse verified sellers, buy gold, or list your own products.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card key={feature.title} className="border-0 bg-background">
                    <CardContent className="p-6">
                      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-semibold mb-1">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold">What Our Users Say</h2>
              <p className="text-muted-foreground mt-2">
                Trusted by thousands of gold traders worldwide
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {testimonials.map((testimonial) => (
                <Card key={testimonial.name} className="border-0 bg-muted/50">
                  <CardContent className="p-6">
                    <div className="flex mb-3">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-primary text-primary"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      &quot;{testimonial.content}&quot;
                    </p>
                    <div>
                      <p className="font-medium text-sm">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter CTA */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold">Stay Updated</h2>
              <p className="mt-2 opacity-90">
                Get the latest gold prices, deals, and market insights delivered
                to your inbox.
              </p>
              <form
                className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
                onSubmit={(e) => e.preventDefault()}
              >
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 rounded-md bg-white/10 px-4 py-2.5 text-sm placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <Button variant="secondary" type="submit">
                  Subscribe
                </Button>
              </form>
              <p className="mt-3 text-xs opacity-70">
                No spam. Unsubscribe anytime.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
