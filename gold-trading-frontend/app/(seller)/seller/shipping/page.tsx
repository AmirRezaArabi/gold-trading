"use client";

import { useState, useEffect } from "react";
import { useShippingZones, useUpdateShippingZones } from "@/hooks/use-seller-dashboard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";
import { Truck, Plus, Pencil, Trash2, CheckCircle } from "lucide-react";
import type { ShippingZone, ShippingZone as Zone } from "@/hooks/use-seller-dashboard";

export default function SellerShippingPage() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<Zone | null>(null);
  const [newMethodName, setNewMethodName] = useState("");
  const [newMethodPrice, setNewMethodPrice] = useState(0);
  const [newMethodDays, setNewMethodDays] = useState(3);

  const { data, isLoading } = useShippingZones();
  const updateZones = useUpdateShippingZones();
  const { toast } = useToast();

  useEffect(() => {
    if (data?.data) {
      setZones(data.data);
    }
  }, [data?.data]);

  const handleAddMethod = (zoneId: string) => {
    const newMethod = {
      id: `method-${Date.now()}`,
      name: newMethodName,
      price: newMethodPrice,
      estimatedDays: newMethodDays,
      isActive: true,
    };
    const updated = zones.map((z) =>
      z.id === zoneId ? { ...z, methods: [...z.methods, newMethod] } : z
    );
    setZones(updated);
    setDialogOpen(false);
    setNewMethodName("");
    setNewMethodPrice(0);
    setNewMethodDays(3);
  };

  const handleRemoveMethod = (zoneId: string, methodId: string) => {
    const updated = zones.map((z) =>
      z.id === zoneId ? { ...z, methods: z.methods.filter((m) => m.id !== methodId) } : z
    );
    setZones(updated);
  };

  const handleToggleMethod = (zoneId: string, methodId: string) => {
    const updated = zones.map((z) =>
      z.id === zoneId
        ? {
            ...z,
            methods: z.methods.map((m) =>
              m.id === methodId ? { ...m, isActive: !m.isActive } : m
            ),
          }
        : z
    );
    setZones(updated);
  };

  const handleSave = async () => {
    try {
      await updateZones.mutateAsync(zones);
      toast({ title: "Shipping settings saved" });
    } catch {
      toast({ title: "Failed to save settings", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Seller" }, { label: "Shipping" }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Shipping Settings</h1>
          <p className="text-muted-foreground">Configure shipping methods and rates.</p>
        </div>
        <Button onClick={handleSave} disabled={updateZones.isPending || isLoading}>
          {updateZones.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6 space-y-3">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {zones.map((zone) => (
            <Card key={zone.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">{zone.name}</CardTitle>
                    <CardDescription>
                      {zone.methods.length} shipping method{zone.methods.length !== 1 ? "s" : ""}
                    </CardDescription>
                  </div>
                  <Dialog open={dialogOpen && editingZone?.id === zone.id} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => { setEditingZone(zone); setDialogOpen(true); }}>
                        <Plus className="mr-1 h-4 w-4" /> Add Method
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Shipping Method</DialogTitle>
                        <DialogDescription>Add a new method to {zone.name}</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Method Name</Label>
                          <Input
                            placeholder="e.g. Standard Shipping"
                            value={newMethodName}
                            onChange={(e) => setNewMethodName(e.target.value)}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Price ($)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              min={0}
                              value={newMethodPrice}
                              onChange={(e) => setNewMethodPrice(parseFloat(e.target.value) || 0)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Est. Days</Label>
                            <Input
                              type="number"
                              min={1}
                              value={newMethodDays}
                              onChange={(e) => setNewMethodDays(parseInt(e.target.value) || 1)}
                            />
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button onClick={() => handleAddMethod(zone.id)} disabled={!newMethodName.trim()}>
                          Add Method
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {zone.methods.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">No shipping methods configured.</p>
                ) : (
                  <div className="space-y-2">
                    {zone.methods.map((method) => (
                      <div
                        key={method.id}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div className="flex items-center gap-3">
                          <Truck className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">{method.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatPrice(method.price)} &middot; {method.estimatedDays} day{method.estimatedDays !== 1 ? "s" : ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={method.isActive ? "success" : "secondary"} className="text-xs">
                            {method.isActive ? "Active" : "Inactive"}
                          </Badge>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleToggleMethod(zone.id, method.id)}>
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleRemoveMethod(zone.id, method.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
