import Link from "next/link";
import { type ReactNode } from "react";

type Variant = "primary" | "secondary" | "outline";
type Size = "sm" | "md" | "lg";

interface BaseProps {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
}

interface ButtonProps
  extends BaseProps,
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className"> {
  href?: undefined;
}

interface LinkButtonProps extends BaseProps {
  href: string;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-[#0F172A] text-white border border-[#0F172A] hover:bg-[#1E293B] shadow-[0_1px_2px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.1)]",
  secondary:
    "bg-[#2563EB] text-white border border-[#1D4ED8] hover:bg-[#1D4ED8] shadow-[0_1px_2px_rgba(37,99,235,0.2),inset_0_1px_0_rgba(255,255,255,0.15)]",
  outline:
    "bg-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F8FAFC] shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-11 px-5 text-sm gap-2",
};

const BASE_CLASSES =
  "group inline-flex items-center justify-center rounded-md font-medium tracking-[-0.01em] transition-colors duration-150 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer";

export function IndustrialButton(props: ButtonProps | LinkButtonProps) {
  const {
    variant = "primary",
    size = "md",
    children,
    className = "",
  } = props;

  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if ("href" in props && props.href !== undefined) {
    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    className: _c,
    children: _ch,
    ...buttonProps
  } = props as ButtonProps;

  return (
    <button className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
