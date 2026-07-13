"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDeleteReview } from "@/hooks/use-reviews";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Rating } from "@/components/common/rating";
import { EmptyState } from "@/components/common/empty-state";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Star, Edit, Trash2 } from "lucide-react";
import type { Review } from "@/types/review";
import type { PaginatedResponse } from "@/types/common";

export default function ReviewsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const deleteReview = useDeleteReview();

  const { data: reviewsData, isLoading } = useQuery({
    queryKey: ["reviews", "mine"],
    queryFn: () =>
      apiClient.get<PaginatedResponse<Review>>("/reviews/mine"),
  });

  const reviews = reviewsData?.data ?? [];
  const meta = reviewsData?.meta;

  const totalReviews = reviews.length;
  const avgRating =
    totalReviews > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
      : 0;

  const myReviews = reviews;
  const pendingReviews = reviews.filter(() => false);

  const displayedReviews = activeTab === "all" ? myReviews : pendingReviews;

  const handleDelete = async () => {
    if (!selectedReview) return;
    try {
      await deleteReview.mutateAsync(selectedReview.id);
      toast({ title: "نظر حذف شد" });
      setDeleteDialogOpen(false);
      setSelectedReview(null);
    } catch (err) {
      toast({
        title: "خطا در حذف نظر",
        description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">نظرات من</h1>
        <p className="text-muted-foreground">
          مدیریت نظرات محصولات.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                میانگین امتیاز
              </p>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-3xl font-bold">{avgRating.toFixed(1)}</p>
                <Rating value={avgRating} size="lg" />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                مجموع نظرات
              </p>
              <p className="mt-1 text-3xl font-bold">{totalReviews}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">نظرات من</TabsTrigger>
          <TabsTrigger value="pending">نظرات در انتظار</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-xl border bg-card p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-12 w-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-32" />
                </div>
              ))}
            </div>
          ) : displayedReviews.length === 0 ? (
            <EmptyState
              icon={<Star className="h-12 w-12" />}
              title={
                activeTab === "all"
                  ? "هنوز نظری ثبت نکرده‌اید"
                  : "نظر در انتظاری وجود ندارد"
              }
              description={
                activeTab === "all"
                  ? "هنوز نظری ثبت نکرده‌اید. یک محصول خریداری کنید تا نظر خود را ثبت کنید."
                  : "همه نظرات بررسی شده‌اند."
              }
            />
          ) : (
            <div className="space-y-4">
              {displayedReviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-semibold">
                          {review.productName}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <Rating value={review.rating} size="sm" />
                          <span className="text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString(
                              "fa-IR",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              }
                            )}
                          </span>
                        </div>
                        {review.title && (
                          <p className="mt-2 text-sm font-medium">
                            {review.title}
                          </p>
                        )}
                        <p className="mt-1 text-sm text-muted-foreground">
                          {review.comment}
                        </p>
                        {review.images && review.images.length > 0 && (
                          <div className="mt-3 flex gap-2">
                            {review.images.map((img, idx) => (
                              <div
                                key={idx}
                                className="h-16 w-16 overflow-hidden rounded-lg border bg-muted"
                              >
                                <img
                                  src={img}
                                  alt={`Review image ${idx + 1}`}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 ml-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setSelectedReview(review);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>حذف نظر</DialogTitle>
            <DialogDescription>
              آیا از حذف این نظر مطمئن هستید؟ این عمل قابل بازگشت نیست.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setSelectedReview(null);
              }}
            >
              لغو
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteReview.isPending}
            >
              {deleteReview.isPending ? "در حال حذف..." : "حذف"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
