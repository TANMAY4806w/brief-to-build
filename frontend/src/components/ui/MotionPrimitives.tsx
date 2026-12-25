"use client";

import { MotionConfig, motion } from "motion/react";
import { type ReactNode } from "react";

const INDUSTRIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface SlideInProps {
  children: ReactNode;
  direction?: "up" | "left" | "right";
  delay?: number;
  className?: string;
}

export function SlideIn({
  children,
  direction = "up",
  delay = 0,
  className = "",
}: SlideInProps) {
  const initialOffset =
    direction === "up"
      ? { y: 14, x: 0 }
      : direction === "left"
        ? { x: -18, y: 0 }
        : { x: 18, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, ...initialOffset }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.32, delay, ease: INDUSTRIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SlideReveal({
  children,
  direction = "up",
  delay = 0,
  className = "",
}: SlideInProps) {
  const initialOffset =
    direction === "up"
      ? { y: 16, x: 0 }
      : direction === "left"
        ? { x: -20, y: 0 }
        : { x: 20, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay, ease: INDUSTRIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
