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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Settings,
  Globe,
  Mail,
  Phone,
  CreditCard,
  Coins,
  Key,
  Shield,
  Save,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle,
  AlertTriangle,
  Copy,
} from "lucide-react";
import type { ApiResponse } from "@/types/common";

interface PlatformSettings {
  platformName: string;
  platformDescription: string;
  contactEmail: string;
  contactPhone: string;
  supportUrl: string;
  taxRate: number;
  defaultCurrency: string;
  commissionRate: number;
  goldPriceUpdateInterval: number;
  smtpHost: string;
  smtpPort: string;
  smtpUser: string;
  smtpPassword: string;
  smsProvider: string;
  smsApiKey: string;
}

const mockSettings: PlatformSettings = {
  platformName: "GoldTrade",
  platformDescription: "Premium gold trading platform",
  contactEmail: "support@goldtrade.com",
  contactPhone: "+1 (555) 123-4567",
  supportUrl: "https://support.goldtrade.com",
  taxRate: 15,
  defaultCurrency: "USD",
  commissionRate: 10,
  goldPriceUpdateInterval: 30,
  smtpHost: "smtp.goldtrade.com",
  smtpPort: "587",
  smtpUser: "noreply@goldtrade.com",
  smtpPassword: "••••••••",
  smsProvider: "twilio",
  smsApiKey: "••••••••",
};

const mockApiKeys = [
  { id: "1", name: "Production API Key", key: "gt_prod_a1b2c3d4e5f6...", lastUsed: "2024-01-15T10:30:00Z", isActive: true },
  { id: "2", name: "Development API Key", key: "gt_dev_x7y8z9w0v1u2...", lastUsed: "2024-01-14T08:15:00Z", isActive: true },
  { id: "3", name: "Webhook Key", key: "whk_m3n4o5p6q7r8...", lastUsed: "2024-01-13T14:20:00Z", isActive: false },
];

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("general");
  const [showPassword, setShowPassword] = useState(false);
  const [settings, setSettings] = useState<PlatformSettings>(mockSettings);

  const updateSettings = useMutation({
    mutationFn: async (data: PlatformSettings) => {
      return apiClient.put<ApiResponse<PlatformSettings>>(
        "/admin/settings",
        data
      );
    },
    onSuccess: () => {
      toast({ title: "Settings updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update settings", variant: "destructive" });
    },
  });

  const handleSave = () => {
    updateSettings.mutate(settings);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Platform Settings</h1>
          <p className="text-muted-foreground">
            Configure platform settings, tax, and integrations.
          </p>
        </div>
        <Button onClick={handleSave} disabled={updateSettings.isPending}>
          {updateSettings.isPending ? (
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Changes
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="general" className="gap-1">
            <Globe className="h-3 w-3" />
            General
          </TabsTrigger>
          <TabsTrigger value="tax" className="gap-1">
            <CreditCard className="h-3 w-3" />
            Tax & Commission
          </TabsTrigger>
          <TabsTrigger value="gold" className="gap-1">
            <Coins className="h-3 w-3" />
            Gold Settings
          </TabsTrigger>
          <TabsTrigger value="email" className="gap-1">
            <Mail className="h-3 w-3" />
            Email / SMS
          </TabsTrigger>
          <TabsTrigger value="api" className="gap-1">
            <Key className="h-3 w-3" />
            API Keys
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Basic platform configuration and contact information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Platform Name</Label>
                  <Input
                    value={settings.platformName}
                    onChange={(e) =>
                      setSettings({ ...settings, platformName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Default Currency</Label>
                  <Select
                    value={settings.defaultCurrency}
                    onValueChange={(v) =>
                      setSettings({ ...settings, defaultCurrency: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      <SelectItem value="SAR">SAR - Saudi Riyal</SelectItem>
                      <SelectItem value="AED">AED - UAE Dirham</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Platform Description</Label>
                <Textarea
                  value={settings.platformDescription}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      platformDescription: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>
              <Separator />
              <h3 className="font-semibold flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Contact Information
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Contact Email</Label>
                  <Input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contactEmail: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Phone</Label>
                  <Input
                    value={settings.contactPhone}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contactPhone: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Support URL</Label>
                  <Input
                    value={settings.supportUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, supportUrl: e.target.value })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tax" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Tax & Commission Settings</CardTitle>
              <CardDescription>
                Configure VAT/tax rates and platform commission
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-amber-800">
                    Important: Tax Configuration
                  </p>
                  <p className="text-amber-700">
                    Changes to tax rates will affect all future orders. Consult
                    with your tax advisor before making changes.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>VAT / Tax Rate (%)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={settings.taxRate}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        taxRate: Number(e.target.value),
                      })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    Applied to all orders at checkout
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Platform Commission Rate (%)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="50"
                    step="0.5"
                    value={settings.commissionRate}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        commissionRate: Number(e.target.value),
                      })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    Platform fee deducted from each seller sale
                  </p>
                </div>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm font-medium mb-2">Preview</p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Order Amount</span>
                    <span>$100.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax ({settings.taxRate}%)</span>
                    <span>${(100 * settings.taxRate / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Customer Pays</span>
                    <span className="font-medium text-foreground">
                      ${(100 + 100 * settings.taxRate / 100).toFixed(2)}
                    </span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between">
                    <span>Seller Receives</span>
                    <span>
                      ${(100 - 100 * settings.commissionRate / 100).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Platform Commission</span>
                    <span>
                      ${(100 * settings.commissionRate / 100).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gold" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Gold Price Settings</CardTitle>
              <CardDescription>
                Configure gold price update frequency and sources
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Price Update Interval (seconds)</Label>
                <Select
                  value={String(settings.goldPriceUpdateInterval)}
                  onValueChange={(v) =>
                    setSettings({
                      ...settings,
                      goldPriceUpdateInterval: Number(v),
                    })
                  }
                >
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">Every 15 seconds</SelectItem>
                    <SelectItem value="30">Every 30 seconds</SelectItem>
                    <SelectItem value="60">Every 1 minute</SelectItem>
                    <SelectItem value="300">Every 5 minutes</SelectItem>
                    <SelectItem value="600">Every 10 minutes</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  How often the platform fetches updated gold prices
                </p>
              </div>
              <Separator />
              <div className="space-y-4">
                <h3 className="font-semibold">Price Sources</h3>
                <div className="space-y-3">
                  {[
                    { name: "Gold API", status: "active", url: "https://api.goldapi.io" },
                    { name: "Manual Admin Entry", status: "active", url: "N/A" },
                    { name: "Market Feed", status: "inactive", url: "https://feed.goldmarket.com" },
                  ].map((source) => (
                    <div
                      key={source.name}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div>
                        <p className="font-medium">{source.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {source.url}
                        </p>
                      </div>
                      <Badge
                        variant={
                          source.status === "active" ? "success" : "secondary"
                        }
                      >
                        {source.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email" className="mt-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Email Settings (SMTP)</CardTitle>
              <CardDescription>
                Configure email delivery settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>SMTP Host</Label>
                  <Input
                    value={settings.smtpHost}
                    onChange={(e) =>
                      setSettings({ ...settings, smtpHost: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>SMTP Port</Label>
                  <Input
                    value={settings.smtpPort}
                    onChange={(e) =>
                      setSettings({ ...settings, smtpPort: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>SMTP Username</Label>
                  <Input
                    value={settings.smtpUser}
                    onChange={(e) =>
                      setSettings({ ...settings, smtpUser: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>SMTP Password</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={settings.smtpPassword}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          smtpPassword: e.target.value,
                        })
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-9 w-9"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Mail className="mr-2 h-4 w-4" />
                Send Test Email
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SMS Settings</CardTitle>
              <CardDescription>
                Configure SMS notification delivery
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>SMS Provider</Label>
                  <Select
                    value={settings.smsProvider}
                    onValueChange={(v) =>
                      setSettings({ ...settings, smsProvider: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="twilio">Twilio</SelectItem>
                      <SelectItem value="aws_sns">AWS SNS</SelectItem>
                      <SelectItem value="nexmo">Nexmo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input
                    type="password"
                    value={settings.smsApiKey}
                    onChange={(e) =>
                      setSettings({ ...settings, smsApiKey: e.target.value })
                    }
                  />
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Phone className="mr-2 h-4 w-4" />
                Send Test SMS
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>API Keys</CardTitle>
                  <CardDescription>
                    Manage platform API keys for integrations
                  </CardDescription>
                </div>
                <Button size="sm">
                  <Key className="mr-2 h-4 w-4" />
                  Generate New Key
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockApiKeys.map((apiKey) => (
                  <div
                    key={apiKey.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{apiKey.name}</p>
                        <Badge
                          variant={apiKey.isActive ? "success" : "secondary"}
                        >
                          {apiKey.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-muted px-2 py-0.5 rounded font-mono">
                          {apiKey.key}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => {
                            navigator.clipboard.writeText(apiKey.key);
                            toast({ title: "API key copied" });
                          }}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Last used:{" "}
                        {new Date(apiKey.lastUsed).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm">
                        <Shield className="mr-2 h-4 w-4" />
                        {apiKey.isActive ? "Revoke" : "Enable"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg bg-muted p-4">
                <div className="flex items-start gap-2">
                  <Shield className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    Keep your API keys secure. Never share them publicly or
                    commit them to version control. If a key is compromised,
                    revoke it immediately and generate a new one.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
