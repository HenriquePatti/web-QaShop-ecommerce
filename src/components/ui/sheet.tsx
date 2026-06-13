"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Sheet (drawer) construído sobre o Radix Dialog. Reusamos o Dialog porque
 * já depende de `@radix-ui/react-dialog` (instalado), evitando uma dep nova.
 *
 * Variants: "right" (legado), "cart" (mini-carrinho), "nav" (departamentos), "left", "top", "bottom".
 */

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetPortal = DialogPrimitive.Portal;

const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className,
    )}
    {...props}
  />
));
SheetOverlay.displayName = "SheetOverlay";

const sheetVariants = cva(
  "fixed z-50 gap-4 bg-white shadow-xl transition ease-in-out data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-200 data-[state=open]:duration-300 flex flex-col",
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 border-b border-[#dddddd] data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
        bottom:
          "inset-x-0 bottom-0 border-t border-[#dddddd] data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
        left: "inset-y-0 left-0 h-full w-3/4 border-r border-[#dddddd] data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-md",
        /** Menu de departamentos — estreito, abaixo do header, sem cobrir a barra superior. */
        nav: "top-[var(--site-header-offset)] left-0 h-[calc(100dvh-var(--site-header-offset))] w-[220px] max-w-[min(calc(100vw-1.5rem),220px)] border-r border-[#dddddd] rounded-r-md data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left",
        /** Mini-carrinho pós add-to-cart — mesmo padrão do drawer de departamentos (lado direito). */
        cart: "top-[var(--site-header-offset)] right-0 h-[calc(100dvh-var(--site-header-offset))] w-[280px] max-w-[min(calc(100vw-1.5rem),280px)] border-l border-[#dddddd] rounded-l-md data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right",
        right:
          "inset-y-0 right-0 h-full w-full sm:w-[420px] border-l border-[#dddddd] data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right",
      },
    },
    defaultVariants: { side: "right" },
  },
);

interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
    VariantProps<typeof sheetVariants> {
  /** Mostra o "X" no canto superior direito. */
  showClose?: boolean;
  /** Classes extras no overlay (ex.: drawer de nav mais leve). */
  overlayClassName?: string;
}

export const SheetContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  SheetContentProps
>(
  (
    {
      side = "right",
      className,
      children,
      showClose = true,
      overlayClassName,
      ...props
    },
    ref,
  ) => (
  <SheetPortal>
    <SheetOverlay className={overlayClassName} />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(sheetVariants({ side }), className)}
      {...props}
    >
      {children}
      {showClose && (
        <DialogPrimitive.Close
          className="absolute right-4 top-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#007185]"
          aria-label="Fechar"
        >
          <X className="h-5 w-5" />
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </SheetPortal>
  ),
);
SheetContent.displayName = "SheetContent";

export function SheetHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col space-y-1 text-left p-4 border-b border-[#dddddd]",
        className,
      )}
      {...props}
    />
  );
}

export function SheetFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse sm:flex-row sm:justify-end gap-2 p-4 border-t border-[#dddddd] mt-auto",
        className,
      )}
      {...props}
    />
  );
}

export const SheetTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("text-lg font-semibold text-[#0f1111]", className)}
    {...props}
  />
));
SheetTitle.displayName = "SheetTitle";

export const SheetDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-[#565959]", className)}
    {...props}
  />
));
SheetDescription.displayName = "SheetDescription";
