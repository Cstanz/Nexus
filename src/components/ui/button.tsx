import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78dfeb] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14] disabled:pointer-events-none disabled:opacity-50", {
  variants: {
    variant: {
      default: "border border-[#8be8ee] bg-[#78dfeb] text-[#06131a] hover:bg-[#a7eff4]",
      secondary: "border border-[#304254] bg-transparent text-[#bdc9d6] hover:bg-[#172638] hover:text-white",
      ghost: "text-[#9aaabc] hover:bg-[#172638] hover:text-white",
      destructive: "border border-[#593942] bg-transparent text-[#ef939c] hover:bg-[#301c24]",
    },
    size: { default: "h-10 px-3.5 text-xs", sm: "h-8 px-2.5 text-[11px]", icon: "size-9 p-0 text-sm" },
  }, defaultVariants: { variant: "default", size: "default" },
});

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => <button ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />);
Button.displayName = "Button";
