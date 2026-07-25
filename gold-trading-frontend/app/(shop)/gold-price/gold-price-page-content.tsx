"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import {ArrowRight, BarChart3, DollarSign, ExternalLink, Info, TrendingDown, TrendingUp, Weight} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Separator} from "@/components/ui/separator";
import {Breadcrumb} from "@/components/common/breadcrumb";
import {useGoldPrice} from "@/hooks/use-gold";

export function GoldPricePageContent() {
    const {data: goldPriceData, isLoading} = useGoldPrice();
    const [chartData, setChartData] = useState<number[]>([]);

    const price = goldPriceData?.data;

    useEffect(() => {
        if (price) {
            setChartData((prev) => {
                const newChart = [...prev, price.buyPrice].slice(-24);
                return newChart;
            });
        }
    }, [price]);

    const pricePerGram = price ? price.buyPrice / 31.1035 : 0;
    const pricePerTola = price ? price.buyPrice * (11.664 / 31.1035) : 0;
    const pricePerOz = price?.buyPrice || 0;

    const isPositive = (price?.changePercent24h || 0) >= 0;

    const chartMin = chartData.length > 0 ? Math.min(...chartData) * 0.999 : 0;
    const chartMax = chartData.length > 0 ? Math.max(...chartData) * 1.001 : 1;

    const chartPoints =
        chartData.length > 1
            ? chartData
                .map((val, i) => {
                    const x = (i / (chartData.length - 1)) * 100;
                    const y =
                        100 - ((val - chartMin) / (chartMax - chartMin)) * 100;
                    return `${x},${y}`;
                })
                .join(" ")
            : "";

    return (
        <div className="container mx-auto px-4 py-6">
            <Breadcrumb items={[{label: "قیمت طلا"}]}/>

            <div className="mt-6">
                <h1 className="text-2xl font-bold sm:text-3xl">قیمت لحظه‌ای طلا</h1>
                <p className="mt-1 text-muted-foreground">
                    قیمت طلا به صورت زنده و هر ۳۰ ثانیه به‌روزرسانی می‌شود
                </p>
            </div>


            {/* Gold Widget Section */}
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                        <ExternalLink className="h-4 w-4"/>
                        ابزار نمایش قیمت طلا (Gold Widget)
                    </CardTitle>
                    <Badge variant="outline" className="text-xs">
                        iframe embed
                    </Badge>
                </CardHeader>
                <CardContent className="pt-0">
                    <div className="rounded-lg overflow-hidden border border-primary/20 bg-background">
                        <iframe
                            src="https://www.tala.ir/webservice/price_live.php?new=1&bg=f0f4f6&upc=196900&dc=FF0000&obc=f9f9f9&oc=09334d&ebc=ffffff&ec=09334d&hbc=09334d&hc=ffffff&fs=13"></iframe>
                        <a href="https://www.tala.ir" target="_blank">سایت طلا</a>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground text-center">
                        منبع: <a href="https://www.tgju.org" target="_blank" rel="noopener noreferrer"
                                 className="underline hover:text-primary">TGJU.org</a>
                        {' '}•{' '}
                        برای نمایش در سایت خود، کد iframe بالا را کپی کنید
                    </p>
                </CardContent>
            </Card>


            <Card>
                <CardHeader>
                    <CardTitle className="text-base">جزئیات قیمت</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    قیمت طلا به ازای اونس (۳۱.۱۰۳۵ گرم)
                  </span>
                            <span className="font-medium">${pricePerOz.toFixed(2)}</span>
                        </div>
                        <Separator/>
                        <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    قیمت طلا به ازای گرم
                  </span>
                            <span className="font-medium">${pricePerGram.toFixed(2)}</span>
                        </div>
                        <Separator/>
                        <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    قیمت طلا به ازای مثقال (۱۱.۶۶۴ گرم)
                  </span>
                            <span className="font-medium">${pricePerTola.toFixed(2)}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Info className="h-4 w-4"/>
                        درباره سرمایه‌گذاری در طلا
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="prose max-w-none text-sm text-muted-foreground space-y-3">
                        <p>
                            طلا هزاران سال است که به عنوان ذخیره ارزش شناخته می‌شود. سرمایه‌گذاری در طلا
                            محافظتی در برابر تورم و نوسانات ارزی فراهم می‌کند. پلتفرم ما
                            قیمت‌های رقابتی بر اساس بازارهای بین‌المللی طلا در زمان واقعی ارائه می‌دهد.
                        </p>
                        <p>
                            می‌توانید طلا را در وزن‌های مختلف از ۰.۱ گرم خریداری کنید. تمام طلا
                            اصالت‌سنجی شده و دارای گواهی خلوص است. گزینه‌های نگهداری شامل
                            تحویل درب منزل یا نگهداری در خزانه امن است.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    )

}
