declare module "next" {
  import { ComponentType, ReactNode } from "react";

  export interface Metadata {
    title?: string | { default: string; template: string };
    description?: string;
    keywords?: string[];
    authors?: { name: string }[];
    openGraph?: Record<string, unknown>;
    twitter?: Record<string, unknown>;
    robots?: { index?: boolean; follow?: boolean };
    [key: string]: unknown;
  }

  export interface LayoutProps {
    children: ReactNode;
  }

  export type { Metadata, LayoutProps };
}

declare module "next/font/google" {
  interface FontOptions {
    variable: string;
    subsets?: string[];
    display?: string;
    weight?: string | string[];
  }

  type FontFunction = (options: FontOptions) => {
    variable: string;
    className: string;
  };

  export const Geist: FontFunction;
  export const Geist_Mono: FontFunction;
}

declare module "next/navigation" {
  export function useRouter(): {
    push(url: string, options?: { scroll?: boolean }): void;
    replace(url: string, options?: { scroll?: boolean }): void;
    refresh(): void;
    back(): void;
    forward(): void;
    prefetch(url: string): void;
  };
  export function usePathname(): string;
  export function useSearchParams(): URLSearchParams;
  export function useParams<
    T extends Record<string, string | string[]> = Record<string, string | string[]>
  >(): T;
  export function useSelectedLayoutSegment(parallelRoutesKey?: string): string | null;
  export function useSelectedLayoutSegments(parallelRoutesKey?: string): string[];
  export function redirect(url: string): never;
  export function notFound(): never;
  export function readRouteParams(params: Record<string, string>): Record<string, string>;
}

declare module "next/link" {
  import { ComponentProps } from "react";

  interface LinkProps extends Omit<ComponentProps<"a">, "href"> {
    href: string;
    prefetch?: boolean | null;
    replace?: boolean;
    scroll?: boolean;
    shallow?: boolean;
    passHref?: boolean;
    legacyBehavior?: boolean;
    children?: React.ReactNode;
  }

  export default function Link(props: LinkProps): React.ReactElement;
}

declare module "next/image" {
  import { ComponentProps } from "react";

  type StaticImageData = {
    src: string;
    height: number;
    width: number;
    blurDataURL?: string;
    blurWidth?: number;
    blurHeight?: number;
  };

  interface ImageProps extends Omit<ComponentProps<"img">, "src" | "srcSet"> {
    src: string | StaticImageData;
    alt: string;
    width?: number;
    height?: number;
    fill?: boolean;
    loader?: (p: { src: string; width: number; quality?: number }) => string;
    quality?: number;
    priority?: boolean;
    loading?: "lazy" | "eager";
    placeholder?: "blur" | "empty";
    blurDataURL?: string;
    unoptimized?: boolean;
    sizes?: string;
  }

  export default function Image(props: ImageProps): React.ReactElement;
}
