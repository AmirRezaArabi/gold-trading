"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Bell,
  Send,
  Plus,
  Users,
  ShoppingCart,
  Coins,
  Gift,
  AlertTriangle,
  Clock,
  CheckCircle,
  FileText,
  Trash2,
  Eye,
} from "lucide-react";
import type { ApiResponse } from "@/types/common";
import type { Notification } from "@/types/notification";

interface NotificationTemplate {
  id: string;
  name: string;
  type: string;
  subject: string;
  body: string;
}

const mockTemplates: NotificationTemplate[] = [
  { id: "1", name: "Order Confirmation", type: "order_update", subject: "Order Confirmed", body: "Your order {{orderNumber}} has been confirmed." },
  { id: "2", name: "Gold Price Alert", type: "gold_price_alert", subject: "Gold Price Update", body: "Gold price has changed to {{price}} per gram." },
  { id: "3", name: "Promotion", type: "promotion", subject: "Special Offer!", body: "Enjoy {{discount}} off your next purchase." },
  { id: "4", name: "System Maintenance", type: "system", subject: "Scheduled Maintenance", body: "We will be performing maintenance on {{date}}." },
  { id: "5", name: "Shipping Update", type: "shipping", subject: "Your order has shipped!", body: "Your order {{orderNumber}} is on its way." },
];

const mockSendHistory = [
  { id: "1", type: "promotion", title: "Spring Sale 25% Off", audience: "All Users", sent: 2847, delivered: 2801, sentAt: "2024-03-01T10:00:00Z" },
  { id: "2", type: "system", title: "System Maintenance Notice", audience: "All Users", sent: 2847, delivered: 2789, sentAt: "2024-02-28T14:00:00Z" },
  { id: "3", type: "gold_price_alert", title: "Gold Price Surge Alert", audience: "Gold Traders", sent: 1200, delivered: 1180, sentAt: "2024-02-27T09:00:00Z" },
  { id: "4", type: "order_update", title: "Holiday Shipping Reminder", audience: "Active Buyers", sent: 1500, delivered: 1478, sentAt: "2024-02-25T11:00:00Z" },
];

const typeIcons: Record<string, React.ElementType> = {
  order_update: ShoppingCart,
  gold_price_alert: Coins,
  promotion: Gift,
  system: AlertTriangle,
  shipping: Send,
  payment: CheckCircle,
  wallet: Coins,
};

export default function AdminNotificationsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState("compose");
  const [sendOpen, setSendOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    type: "system" as string,
    audience: "all" as string,
    useTemplate: false,
    templateId: "",
  });

  const [selectedTemplate, setSelectedTemplate] =
    useState<NotificationTemplate | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notification Management</h1>
          <p className="text-muted-foreground">
            Send bulk notifications and manage templates.
          </p>
        </div>
        <Button onClick={() => setSendOpen(true)}>
          <Send className="mr-2 h-4 w-4" />
          Send Notification
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Sent</p>
                <p className="text-xl font-bold">8,394</p>
              </div>
              <Send className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Delivered</p>
                <p className="text-xl font-bold text-emerald-600">8,248</p>
              </div>
              <CheckCircle className="h-5 w-5 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Templates</p>
                <p className="text-xl font-bold">{mockTemplates.length}</p>
              </div>
              <FileText className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="compose">Compose</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="history">Send History</TabsTrigger>
        </TabsList>

        <TabsContent value="compose" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Compose Notification</CardTitle>
              <CardDescription>
                Create and send a new notification to users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-w-2xl space-y-4">
                <div className="space-y-2">
                  <Label>Notification Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(v) =>
                      setFormData({ ...formData, type: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="system">System</SelectItem>
                      <SelectItem value="promotion">Promotion</SelectItem>
                      <SelectItem value="gold_price_alert">
                        Gold Price Alert
                      </SelectItem>
                      <SelectItem value="order_update">
                        Order Update
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Target Audience</Label>
                  <Select
                    value={formData.audience}
                    onValueChange={(v) =>
                      setFormData({ ...formData, audience: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="customers">Customers</SelectItem>
                      <SelectItem value="sellers">Sellers</SelectItem>
                      <SelectItem value="gold_traders">
                        Gold Traders
                      </SelectItem>
                      <SelectItem value="active_buyers">
                        Active Buyers (30d)
                      </SelectItem>
                      <SelectItem value="inactive">
                        Inactive Users (90d)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    placeholder="Notification title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Message</Label>
                  <Textarea
                    placeholder="Notification message content..."
                    rows={5}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button onClick={() => setSendOpen(true)}>
                    <Send className="mr-2 h-4 w-4" />
                    Send Now
                  </Button>
                  <Button variant="outline">Schedule</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Notification Templates</CardTitle>
                  <CardDescription>
                    Reusable templates for common notifications
                  </CardDescription>
                </div>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  New Template
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockTemplates.map((template) => {
                  const Icon = typeIcons[template.type] || Bell;
                  return (
                    <div
                      key={template.id}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{template.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {template.subject}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {template.type.replace(/_/g, " ")}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedTemplate(template);
                            setFormData({
                              ...formData,
                              title: template.subject,
                              message: template.body,
                              type: template.type,
                            });
                            setTab("compose");
                          }}
                        >
                          Use
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Send History</CardTitle>
              <CardDescription>
                Previously sent notifications and their delivery status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Notification</TableHead>
                      <TableHead>Audience</TableHead>
                      <TableHead>Sent</TableHead>
                      <TableHead>Delivered</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockSendHistory.map((item) => {
                      const Icon = typeIcons[item.type] || Bell;
                      return (
                        <TableRow key={item.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Icon className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{item.title}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{item.audience}</Badge>
                          </TableCell>
                          <TableCell className="text-sm">{item.sent}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="text-sm">{item.delivered}</span>
                              <span className="text-xs text-muted-foreground">
                                ({((item.delivered / item.sent) * 100).toFixed(1)}%)
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(item.sentAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm">
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Send Confirmation Dialog */}
      <Dialog open={sendOpen} onOpenChange={setSendOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Send</DialogTitle>
            <DialogDescription>
              Send this notification to the selected audience?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="rounded-lg border p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Type</span>
                <Badge variant="outline" className="capitalize">
                  {formData.type.replace(/_/g, " ")}
                </Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Audience</span>
                <span className="font-medium capitalize">
                  {formData.audience.replace(/_/g, " ")}
                </span>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Title</p>
                <p className="font-medium">{formData.title || "(no title)"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Message</p>
                <p className="text-sm">
                  {formData.message || "(no message)"}
                </p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSendOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast({ title: "Notification sent successfully" });
                setSendOpen(false);
                setFormData({
                  title: "",
                  message: "",
                  type: "system",
                  audience: "all",
                  useTemplate: false,
                  templateId: "",
                });
              }}
            >
              <Send className="mr-2 h-4 w-4" />
              Send Now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
