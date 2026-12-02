"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "ghost" | "link";
  size?: "default" | "sm" | "lg";
  as?: "button" | "a";
  href?: string;
  target?: string;
  rel?: string;
  asChild?: boolean;
}

const buttonVariants = (props: {
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
}) => {
  const { variant = "default", size = "default", className } = props;
  const base = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black disabled:pointer-events-none disabled:opacity-50";
  const variants = {
    default: "bg-black text-white hover:bg-black/90",
    destructive: "bg-red-600 text-white hover:bg-red-700",
    outline:
      "border border-black bg-transparent hover:bg-black/5 text-black",
    ghost: "hover:bg-black/5 text-black",
    link: "text-black underline-offset-4 hover:underline",
  };
  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 rounded-md px-3",
    lg: "h-11 rounded-md px-8",
  };
  return cn(base, variants[variant], sizes[size], className);
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, as = "button", href, asChild, ...props }, ref) => {
    if (asChild) {
      return (
        <span
          ref={ref}
          className={cn(buttonVariants({ variant, size, className }))}
          {...props}
        />
      );
    }
    const isLink = as === "a" || !!href;
    if (isLink) {
      return (
        <a
          ref={ref as unknown as React.Ref<HTMLAnchorElement>}
          href={href ?? "#"}
          className={cn(buttonVariants({ variant, size, className }))}
          {...(props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        />
      );
    }
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
