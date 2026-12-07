// ShimmerButton.tsx
"use client";

// Based on Shimmer Button from Magic UI (https://magicui.design/docs/components/shimmer-button), MIT License, Copyright (c) Magic UI. Modified by Codearia. Full license: src/frontend-lib/sources/magicui/LICENSE

import React, {
  type AnchorHTMLAttributes,
  type ComponentPropsWithoutRef,
  type CSSProperties,
} from "react";

import { cn } from "@/lib/utils";

import "./shimmer-button.css";

export interface ShimmerButtonBaseProps {
  shimmerColor?: string;
  shimmerSize?: string;
  borderRadius?: string;
  shimmerDuration?: string;
  background?: string;
  className?: string;
  children?: React.ReactNode;
}

export type ShimmerButtonProps = ShimmerButtonBaseProps &
  (
    | ({ href?: undefined } & ComponentPropsWithoutRef<"button">)
    | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
  );

export const ShimmerButton = React.forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ShimmerButtonProps
>(
  (
    {
      shimmerColor = "#ffffff",
      shimmerSize = "0.05em",
      shimmerDuration = "3s",
      borderRadius = "100px",
      background = "rgba(0, 0, 0, 1)",
      className,
      children,
      style,
      ...props
    },
    ref
  ) => {
    const sharedStyle = {
      "--spread": "90deg",
      "--shimmer-color": shimmerColor,
      "--radius": borderRadius,
      "--speed": shimmerDuration,
      "--cut": shimmerSize,
      "--bg": background,
      borderColor:
        "color-mix(in oklab, var(--shimmer-color) 35%, transparent)",
      boxShadow:
        "0 0 28px -6px color-mix(in oklab, var(--shimmer-color) 55%, transparent)",
      ...style,
    } as CSSProperties;

    const sharedClassName = cn(
      "group relative z-0 inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden [border-radius:var(--radius)] border px-6 py-3 whitespace-nowrap text-white [background:var(--bg)]",
      "transform-gpu transition-transform duration-300 ease-in-out active:translate-y-px",
      className
    );

    const innerContent = (
      <>
        {/* spark container */}
        <div
          aria-hidden="true"
          className={cn(
            "-z-30 blur-[2px]",
            "@container-[size] pointer-events-none absolute inset-0 overflow-visible"
          )}
        >
          {/* spark */}
          <div className="cf-shimmer-slide absolute inset-0 aspect-[1] h-[100cqh] rounded-none [mask:none]">
            {/* spark before */}
            <div className="cf-spin-around absolute -inset-full w-auto [translate:0_0] rotate-0 [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,var(--shimmer-color)_var(--spread),transparent_var(--spread))]" />
          </div>
        </div>
        {children}

        {/* Highlight */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 size-full",
            "[border-radius:var(--radius)] px-4 py-1.5 text-sm font-medium shadow-[inset_0_-8px_10px_#ffffff1f]",
            "transform-gpu transition-all duration-300 ease-in-out",
            "group-hover:shadow-[inset_0_-6px_10px_#ffffff3f]",
            "group-active:shadow-[inset_0_-10px_10px_#ffffff3f]"
          )}
        />

        {/* backdrop: the dark background with a soft shimmer-coloured glow rising from the bottom */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-(--cut) -z-20 [border-radius:var(--radius)]"
          )}
          style={{
            background:
              "radial-gradient(120% 140% at 50% 120%, color-mix(in oklab, var(--shimmer-color) 30%, transparent), transparent 70%), var(--bg)",
          }}
        />
      </>
    );

    if ("href" in props && typeof props.href === "string") {
      const anchorProps = props as AnchorHTMLAttributes<HTMLAnchorElement>;
      return (
        <a
          style={sharedStyle}
          className={sharedClassName}
          ref={ref as React.Ref<HTMLAnchorElement>}
          {...anchorProps}
        >
          {innerContent}
        </a>
      );
    }

    const buttonProps = props as ComponentPropsWithoutRef<"button">;
    return (
      <button
        style={sharedStyle}
        className={sharedClassName}
        ref={ref as React.Ref<HTMLButtonElement>}
        {...buttonProps}
      >
        {innerContent}
      </button>
    );
  }
);

ShimmerButton.displayName = "ShimmerButton";
