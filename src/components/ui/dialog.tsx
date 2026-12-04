"use client";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;
export function DialogContent({ className, children, ...props }: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return <DialogPrimitive.Portal><DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#02060b]/80 backdrop-blur-[7px] data-[state=open]:animate-in data-[state=closed]:animate-out"/><DialogPrimitive.Content className={cn("fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[min(570px,calc(100%-32px))] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-2xl border border-[#3a4c60] bg-[#101a28] text-[#f2f6fc] shadow-[0_28px_80px_#000c] outline-none", className)} {...props}>{children}<DialogPrimitive.Close className="absolute right-4 top-4 grid size-8 place-items-center rounded-md text-[#91a2b5] hover:bg-[#1a2a3c] hover:text-white" aria-label="Tutup"><X size={16}/></DialogPrimitive.Close></DialogPrimitive.Content></DialogPrimitive.Portal>;
}
