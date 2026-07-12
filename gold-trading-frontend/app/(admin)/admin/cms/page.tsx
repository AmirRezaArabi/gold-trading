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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  MoreHorizontal,
  FileText,
  Image,
  HelpCircle,
  Plus,
  Edit,
  Trash2,
  Eye,
  GripVertical,
  Upload,
  Globe,
  Calendar,
  CheckCircle,
  XCircle,
} from "lucide-react";
import type { ApiResponse } from "@/types/common";

interface CmsPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Banner {
  id: string;
  title: string;
  image: string;
  link?: string;
  position: string;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
}

interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  isActive: boolean;
}

const mockPages: CmsPage[] = [
  { id: "1", title: "About Us", slug: "about", content: "GoldTrade is a premium gold trading platform...", isPublished: true, createdAt: "2024-01-01", updatedAt: "2024-01-15" },
  { id: "2", title: "Terms of Service", slug: "terms", content: "Terms and conditions...", isPublished: true, createdAt: "2024-01-01", updatedAt: "2024-02-01" },
  { id: "3", title: "Privacy Policy", slug: "privacy", content: "Your privacy is important to us...", isPublished: true, createdAt: "2024-01-01", updatedAt: "2024-01-20" },
  { id: "4", title: "Shipping Policy", slug: "shipping", content: "We ship worldwide...", isPublished: false, createdAt: "2024-02-01", updatedAt: "2024-02-01" },
  { id: "5", title: "Return Policy", slug: "returns", content: "30-day return policy...", isPublished: true, createdAt: "2024-01-01", updatedAt: "2024-03-01" },
];

const mockBanners: Banner[] = [
  { id: "1", title: "Spring Sale", image: "/banners/spring-sale.jpg", link: "/deals", position: "homepage", isActive: true, startDate: "2024-03-01", endDate: "2024-05-31" },
  { id: "2", title: "Gold Collection", image: "/banners/gold-collection.jpg", link: "/categories/gold", position: "homepage", isActive: true },
  { id: "3", title: "New Sellers", image: "/banners/new-sellers.jpg", position: "category-page", isActive: false, startDate: "2024-02-01", endDate: "2024-03-01" },
];

const mockFaqs: Faq[] = [
  { id: "1", question: "How do I buy gold?", answer: "You can buy gold by...", category: "Trading", order: 1, isActive: true },
  { id: "2", question: "What is the minimum purchase?", answer: "The minimum purchase is 0.1 grams.", category: "Trading", order: 2, isActive: true },
  { id: "3", question: "How do I become a seller?", answer: "To become a seller, you need to...", category: "Selling", order: 1, isActive: true },
  { id: "4", question: "What are the commission rates?", answer: "Commission rates vary by...", category: "Selling", order: 2, isActive: true },
  { id: "5", question: "How do I track my order?", answer: "You can track your order in...", category: "Orders", order: 1, isActive: true },
  { id: "6", question: "What payment methods are accepted?", answer: "We accept credit cards, bank transfers...", category: "Payments", order: 1, isActive: true },
];

export default function AdminCmsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState("pages");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState<unknown>(null);
  const [formType, setFormType] = useState<"page" | "banner" | "faq">("page");
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    content: "",
    image: "",
    link: "",
    position: "homepage",
    question: "",
    answer: "",
    category: "",
    isActive: true,
  });

  const resetForm = () => {
    setFormData({
      title: "",
      slug: "",
      content: "",
      image: "",
      link: "",
      position: "homepage",
      question: "",
      answer: "",
      category: "",
      isActive: true,
    });
  };

  const filteredPages = mockPages.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );
  const filteredBanners = mockBanners.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase())
  );
  const filteredFaqs = mockFaqs.filter(
    (f) =>
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">CMS Management</h1>
          <p className="text-muted-foreground">
            Manage pages, banners, and FAQs for the platform.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setFormType(tab === "pages" ? "page" : tab === "banners" ? "banner" : "faq");
            setCreateOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create{" "}
          {tab === "pages"
            ? "Page"
            : tab === "banners"
            ? "Banner"
            : "FAQ"}
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="pages" className="gap-2">
            <FileText className="h-4 w-4" />
            Pages ({mockPages.length})
          </TabsTrigger>
          <TabsTrigger value="banners" className="gap-2">
            <Image className="h-4 w-4" />
            Banners ({mockBanners.length})
          </TabsTrigger>
          <TabsTrigger value="faqs" className="gap-2">
            <HelpCircle className="h-4 w-4" />
            FAQs ({mockFaqs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pages" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Pages</CardTitle>
                  <CardDescription>
                    Manage static content pages
                  </CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search pages..."
                    className="pl-9 sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPages.map((page) => (
                      <TableRow key={page.id}>
                        <TableCell>
                          <p className="font-medium">{page.title}</p>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Globe className="h-3 w-3" />
                            /{page.slug}
                          </div>
                        </TableCell>
                        <TableCell>
                          {page.isPublished ? (
                            <Badge variant="success" className="gap-1">
                              <CheckCircle className="h-3 w-3" />
                              Published
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="gap-1">
                              <XCircle className="h-3 w-3" />
                              Draft
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(page.updatedAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Eye className="mr-2 h-4 w-4" />
                                Preview
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setFormType("page");
                                  setFormData({
                                    title: page.title,
                                    slug: page.slug,
                                    content: page.content,
                                    image: "",
                                    link: "",
                                    position: "homepage",
                                    question: "",
                                    answer: "",
                                    category: "",
                                    isActive: page.isPublished,
                                  });
                                  setEditItem(page);
                                  setCreateOpen(true);
                                }}
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {filteredPages.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">
                  No pages found.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="banners" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Banners</CardTitle>
                  <CardDescription>
                    Manage promotional banners
                  </CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search banners..."
                    className="pl-9 sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Banner</TableHead>
                      <TableHead>Position</TableHead>
                      <TableHead>Schedule</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBanners.map((banner) => (
                      <TableRow key={banner.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-20 overflow-hidden rounded-lg bg-muted">
                              <div className="flex h-full items-center justify-center">
                                <Image className="h-5 w-5 text-muted-foreground" />
                              </div>
                            </div>
                            <div>
                              <p className="font-medium">{banner.title}</p>
                              {banner.link && (
                                <p className="text-xs text-muted-foreground">
                                  Link: {banner.link}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {banner.position.replace("-", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {banner.startDate && banner.endDate ? (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(banner.startDate).toLocaleDateString()} -{" "}
                              {new Date(banner.endDate).toLocaleDateString()}
                            </div>
                          ) : (
                            "Always active"
                          )}
                        </TableCell>
                        <TableCell>
                          {banner.isActive ? (
                            <Badge variant="success">Active</Badge>
                          ) : (
                            <Badge variant="secondary">Inactive</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  setFormType("banner");
                                  setFormData({
                                    title: banner.title,
                                    slug: "",
                                    content: "",
                                    image: banner.image,
                                    link: banner.link || "",
                                    position: banner.position,
                                    question: "",
                                    answer: "",
                                    category: "",
                                    isActive: banner.isActive,
                                  });
                                  setEditItem(banner);
                                  setCreateOpen(true);
                                }}
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Upload className="mr-2 h-4 w-4" />
                                Replace Image
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="faqs" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>FAQs</CardTitle>
                  <CardDescription>
                    Manage frequently asked questions
                  </CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search FAQs..."
                    className="pl-9 sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-8"></TableHead>
                      <TableHead>Question</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredFaqs.map((faq) => (
                      <TableRow key={faq.id}>
                        <TableCell>
                          <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{faq.question}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {faq.answer}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{faq.category}</Badge>
                        </TableCell>
                        <TableCell>
                          {faq.isActive ? (
                            <Badge variant="success">Active</Badge>
                          ) : (
                            <Badge variant="secondary">Inactive</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  setFormType("faq");
                                  setFormData({
                                    title: "",
                                    slug: "",
                                    content: "",
                                    image: "",
                                    link: "",
                                    position: "homepage",
                                    question: faq.question,
                                    answer: faq.answer,
                                    category: faq.category,
                                    isActive: faq.isActive,
                                  });
                                  setEditItem(faq);
                                  setCreateOpen(true);
                                }}
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create/Edit Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editItem ? "Edit" : "Create"}{" "}
              {formType === "page"
                ? "Page"
                : formType === "banner"
                ? "Banner"
                : "FAQ"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {formType === "page" && (
              <>
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="Page title"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Slug</Label>
                  <Input
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        slug: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                      })
                    }
                    placeholder="page-slug"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Content</Label>
                  <Textarea
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                    placeholder="Page content (HTML supported)"
                    rows={10}
                  />
                </div>
              </>
            )}
            {formType === "banner" && (
              <>
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="Banner title"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input
                    value={formData.image}
                    onChange={(e) =>
                      setFormData({ ...formData, image: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Link</Label>
                  <Input
                    value={formData.link}
                    onChange={(e) =>
                      setFormData({ ...formData, link: e.target.value })
                    }
                    placeholder="/deals"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Position</Label>
                  <Select
                    value={formData.position}
                    onValueChange={(v) =>
                      setFormData({ ...formData, position: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="homepage">Homepage</SelectItem>
                      <SelectItem value="category-page">
                        Category Page
                      </SelectItem>
                      <SelectItem value="product-page">Product Page</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
            {formType === "faq" && (
              <>
                <div className="space-y-2">
                  <Label>Question</Label>
                  <Input
                    value={formData.question}
                    onChange={(e) =>
                      setFormData({ ...formData, question: e.target.value })
                    }
                    placeholder="How do I...?"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Answer</Label>
                  <Textarea
                    value={formData.answer}
                    onChange={(e) =>
                      setFormData({ ...formData, answer: e.target.value })
                    }
                    placeholder="Detailed answer..."
                    rows={6}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(v) =>
                      setFormData({ ...formData, category: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Trading">Trading</SelectItem>
                      <SelectItem value="Selling">Selling</SelectItem>
                      <SelectItem value="Orders">Orders</SelectItem>
                      <SelectItem value="Payments">Payments</SelectItem>
                      <SelectItem value="Account">Account</SelectItem>
                      <SelectItem value="General">General</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCreateOpen(false);
                setEditItem(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast({
                  title: editItem
                    ? "Item updated successfully"
                    : "Item created successfully",
                });
                setCreateOpen(false);
                setEditItem(null);
                resetForm();
              }}
            >
              {editItem ? "Save Changes" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
