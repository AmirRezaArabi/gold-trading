"use client";

import { useState } from "react";
import { useSellerReviews, useReplyToReview, useUpdateReviewStatus } from "@/hooks/use-seller-dashboard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { Rating } from "@/components/common/rating";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Star, MessageSquare, CheckCircle, XCircle, Package } from "lucide-react";

export default function SellerReviewsPage() {
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState("all");
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const params: Record<string, string | number | boolean | undefined> = {
    page,
    limit: 10,
  };
  if (tab === "pending") params.status = "pending";

  const { data, isLoading } = useSellerReviews(params);
  const replyToReview = useReplyToReview();
  const updateReviewStatus = useUpdateReviewStatus();
  const { toast } = useToast();

  const reviews = data?.data || [];
  const meta = data?.meta;

  const handleReply = async () => {
    if (!selectedReviewId || !replyText.trim()) return;
    try {
      await replyToReview.mutateAsync({ reviewId: selectedReviewId, comment: replyText });
      toast({ title: "Reply sent" });
      setReplyDialogOpen(false);
      setReplyText("");
      setSelectedReviewId(null);
    } catch {
      toast({ title: "Failed to send reply", variant: "destructive" });
    }
  };

  const handleApprove = async (reviewId: string) => {
    try {
      await updateReviewStatus.mutateAsync({ reviewId, status: "approved" });
      toast({ title: "Review approved" });
    } catch {
      toast({ title: "Failed to approve review", variant: "destructive" });
    }
  };

  const handleReject = async (reviewId: string) => {
    try {
      await updateReviewStatus.mutateAsync({ reviewId, status: "rejected" });
      toast({ title: "Review rejected" });
    } catch {
      toast({ title: "Failed to reject review", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Seller" }, { label: "Reviews" }]} />

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reviews</h1>
        <p className="text-muted-foreground">Manage customer reviews for your products.</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => { setTab(v); setPage(1); }}>
        <TabsList>
          <TabsTrigger value="all">All Reviews</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
        </TabsList>

        <TabsContent value={tab}>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <Skeleton className="h-4 flex-1" />
                  </div>
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-16 w-full" />
                </CardContent></Card>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <EmptyState
              icon={<Star className="h-12 w-12" />}
              title="No reviews found"
              description="Reviews from customers will appear here."
            />
          ) : (
            <>
              <div className="space-y-3">
                {reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-bold">
                            {review.userName?.[0] || "U"}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{review.userName}</p>
                            <Rating value={review.rating} size="sm" />
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {new Date(review.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </Badge>
                      </div>

                      <div>
                        <p className="text-sm font-medium">{review.title}</p>
                        <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Package className="h-3 w-3" />
                        <span>{review.productName}</span>
                      </div>

                      {review.isVerifiedPurchase && (
                        <Badge variant="success" className="w-fit text-xs">Verified Purchase</Badge>
                      )}

                      <div className="flex gap-2 pt-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedReviewId(review.id);
                            setReplyDialogOpen(true);
                          }}
                        >
                          <MessageSquare className="mr-1 h-3 w-3" /> Reply
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleApprove(review.id)}>
                          <CheckCircle className="mr-1 h-3 w-3 text-emerald-500" /> Approve
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleReject(review.id)}>
                          <XCircle className="mr-1 h-3 w-3 text-red-500" /> Reject
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {meta && meta.totalPages > 1 && (
                <div className="mt-4">
                  <Pagination currentPage={meta.currentPage} totalPages={meta.totalPages} onPageChange={setPage} />
                </div>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={replyDialogOpen} onOpenChange={setReplyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reply to Review</DialogTitle>
            <DialogDescription>Your reply will be visible publicly.</DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Write your reply..."
            rows={4}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setReplyDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleReply} disabled={!replyText.trim() || replyToReview.isPending}>
              {replyToReview.isPending ? "Sending..." : "Send Reply"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
