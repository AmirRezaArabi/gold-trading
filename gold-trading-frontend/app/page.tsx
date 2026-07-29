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
import { useGoldPrice, useExchangeRate } from "@/hooks/use-gold";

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
    title: "فروشندگان تایید شده",
    description: "هر فروشنده از نظر اصالت و قابل اعتماد بودن تایید شده است.",
  },
  {
    icon: TrendingUp,
    title: "قیمت لحظه‌ای طلا",
    description: "قیمت طلا به صورت زنده و هر ۳۰ ثانیه به‌روزرسانی می‌شود.",
  },
  {
    icon: Truck,
    title: "ارسال بیمه شده",
    description: "تمام مرسوله‌ها به طور کامل بیمه و ردیابی می‌شوند.",
  },
  {
    icon: Zap,
    title: "معامله فوری",
    description: "خرید و فروش طلا فوراً با نرخ‌های رقابتی انجام می‌شود.",
  },
];

const testimonials = [
  {
    name: "سارا م.",
    role: "سرمایه‌گذار طلا",
    content: "بهترین پلتفرم برای معامله طلا. قیمت‌های زنده و تراکنش‌های امن به من اعتماد می‌دهد.",
    rating: 5,
  },
  {
    name: "احمد ک.",
    role: "جمع‌کننده جواهرات",
    content: "انتخاب شگفت‌انگیزی از جواهرات طلای تایید شده. تضمین اصالت بی‌ارزش است.",
    rating: 5,
  },
  {
    name: "مریم ل.",
    role: "خریدار اولین بار",
    content: "شروع بسیار آسان بود! راهنمای گام به گام و پشتیبانی مشتری عالی بود.",
    rating: 5,
  },
];

export default function HomePage() {
  const { data: featuredData, isLoading: featuredLoading } = useFeaturedProducts();
  const { data: categoriesData } = useCategories();
  const { data: goldPriceData } = useGoldPrice();
  const { data: exchangeRateData } = useExchangeRate();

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
                  مورد اعتماد بیش از ۵۰,۰۰۰ معامله‌گر
                </Badge>
              </motion.div>
              <motion.h1
                variants={fadeInUp}
                className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
              >
                با اعتماد کامل
                {" "}
                <span className="text-primary">طلا معامله کنید</span>
              </motion.h1>
              <motion.p
                variants={fadeInUp}
                className="mt-6 text-lg text-muted-foreground sm:text-xl"
              >
                بازار ممتاز محصولات طلا. خرید، فروش و سرمایه‌گذاری در طلا
                با فروشندگان تایید شده و تراکنش‌های امن.
              </motion.p>
              <motion.div
                variants={fadeInUp}
                className="mt-8 flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Button size="lg" asChild>
                  <Link href="/categories">
                    مشاهده محصولات
                    <ArrowRight className="mr-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/gold-price">مشاهده قیمت طلا</Link>
                </Button>
              </motion.div>
              <motion.div
                variants={fadeInUp}
                className="mt-8 flex items-center justify-center gap-8 text-sm text-muted-foreground"
              >
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span>فروشندگان تایید شده</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span>پرداخت‌های امن</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span>ارسال بیمه شده</span>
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
                  <p className="text-sm text-muted-foreground">قیمت خرید طلا</p>
                  <p className="text-2xl font-bold text-primary">
                    ${goldPriceData.data.buy_price.toFixed(2)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">قیمت فروش طلا</p>
                  <p className="text-2xl font-bold text-primary">
                    ${goldPriceData.data.sell_price.toFixed(2)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">بالاترین ۲۴ ساعته</p>
                  <p className="text-2xl font-bold">
                    ${goldPriceData.data.high_24h.toFixed(2)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">پایین‌ترین ۲۴ ساعته</p>
                  <p className="text-2xl font-bold">
                    ${goldPriceData.data.low_24h.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Categories Section */}
        {categoriesData && categoriesData.length > 0 && (
          <section className="py-16">
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between mb-8">
                <div>
                <h2 className="text-2xl font-bold">دسته‌بندی‌ها</h2>
                <p className="text-muted-foreground mt-1">
                  دقیقاً آنچه را که جستجو می‌کنید پیدا کنید
                </p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/categories">
                  مشاهده همه
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {categoriesData.slice(0, 6).map((category) => (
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
                          {category.productCount} محصول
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
                <h2 className="text-2xl font-bold">محصولات ویژه</h2>
                <p className="text-muted-foreground mt-1">
                  محصولات طلای ممتاز گلچین شده
                </p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/products">
                  مشاهده همه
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
                <p>محصول ویژه‌ای موجود نیست</p>
              </div>
            )}
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold">چگونه کار می‌کند</h2>
              <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
                در سه مرحله ساده معامله طلا را شروع کنید
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  1
                </div>
                <h3 className="text-lg font-semibold mb-2">ایجاد حساب کاربری</h3>
                <p className="text-sm text-muted-foreground">
                  در چند ثانیه با ایمیل خود ثبت‌نام کنید. هویت خود را برای معامله امن تایید کنید.
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  2
                </div>
                <h3 className="text-lg font-semibold mb-2">شارژ کیف پول</h3>
                <p className="text-sm text-muted-foreground">
                  از طریق کارت، انتقال بانکی یا خرید مستقیم طلا حساب خود را شارژ کنید.
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  3
                </div>
                <h3 className="text-lg font-semibold mb-2">شروع معامله</h3>
                <p className="text-sm text-muted-foreground">
                  فروشندگان تایید شده را مرور کنید، طلا بخرید یا محصولات خود را لیست کنید.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Investment Gold Section */}
        <section className="py-16 bg-gradient-to-l from-gold/5 to-background">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <Badge variant="gold" className="mb-4">سرمایه‌گذاری طلا</Badge>
                <h2 className="text-3xl font-bold tracking-tight">طلای آبشده گرمی بخرید</h2>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  طلا را به صورت گرمی و بدون اجرت خرید کنید. سرمایه‌گذاری امن با نقدشوندگی بالا.
                  هر زمان بخواهید می‌توانید طلای خود را به وجه نقد تبدیل کنید.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <Button size="lg" asChild>
                    <Link href="/gold/buy">
                      خرید طلا
                      <ArrowRight className="mr-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/gold/sell">فروش طلا</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/exchange">تبدیل</Link>
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-card">
                  <CardContent className="p-5">
                    <p className="text-xs text-muted-foreground">قیمت خرید هر گرم</p>
                    <p className="text-2xl font-bold text-gold-dark mt-1">
                      {goldPriceData ? `${goldPriceData.data.price_per_gram?.toLocaleString() ?? "---"}` : "---"}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      {goldPriceData && (
                        <Badge variant={goldPriceData.data.change_percent_24h >= 0 ? "success" : "destructive"} className="text-[10px]">
                          {goldPriceData.data.change_percent_24h >= 0 ? "▲" : "▼"} {Math.abs(goldPriceData.data.change_percent_24h || 0).toFixed(2)}%
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card">
                  <CardContent className="p-5">
                    <p className="text-xs text-muted-foreground">قیمت فروش هر گرم</p>
                    <p className="text-2xl font-bold mt-1">{exchangeRateData?.data?.sell_price?.toLocaleString() ?? "---"}</p>
                    <p className="text-xs text-muted-foreground mt-1">کارمزد {exchangeRateData?.data?.platform_fee_percent ?? 3}%</p>
                  </CardContent>
                </Card>
                <Card className="bg-card col-span-2">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-gold-dark" />
                      <span className="text-sm font-medium">مزایای سرمایه‌گذاری در طلا</span>
                    </div>
                    <div className="flex gap-4 text-xs text-muted-foreground">
                      <span>بدون اجرت</span>
                      <span>نقدشوندگی بالا</span>
                      <span>امن و مطمئن</span>
                    </div>
                  </CardContent>
                </Card>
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
              <h2 className="text-2xl font-bold">نظرات کاربران</h2>
              <p className="text-muted-foreground mt-2">
                مورد اعتماد هزاران معامله‌گر طلا در سراسر جهان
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
              <h2 className="text-2xl font-bold">به‌روز باشید</h2>
              <p className="mt-2 opacity-90">
                آخرین قیمت‌های طلا، پیشنهادات ویژه و بینش بازار را
                در ایمیل خود دریافت کنید.
              </p>
              <form
                className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
                onSubmit={(e) => e.preventDefault()}
              >
                <input
                  type="email"
                  placeholder="ایمیل خود را وارد کنید"
                  className="flex-1 rounded-md bg-white/10 px-4 py-2.5 text-sm placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <Button variant="secondary" type="submit">
                  عضویت
                </Button>
              </form>
              <p className="mt-3 text-xs opacity-70">
                بدون اسپم. در هر زمان لغو عضویت کنید.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
