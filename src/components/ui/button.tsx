"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007185] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#131921] text-white hover:bg-[#232f3e] border border-[#131921]",
        amazonYellow:
          "bg-[#ffd814] text-[#0f1111] hover:bg-[#f7ca00] border border-[#fcd200]",
        amazonOrange:
          "bg-[#ffa41c] text-[#0f1111] hover:bg-[#fa8900] border border-[#ff8f00]",
        outline:
          "border border-[#dddddd] bg-white text-[#0f1111] hover:bg-[#f7f8f8]",
        ghost: "text-[#0f1111] hover:bg-[#f3f4f6]",
        link: "text-[#007185] underline-offset-4 hover:underline",
        destructive: "bg-[#b12704] text-white hover:bg-[#8a1f04]",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-md px-6",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
