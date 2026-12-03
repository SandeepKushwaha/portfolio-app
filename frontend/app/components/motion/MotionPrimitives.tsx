import * as React from "react";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { useThemePreferences } from "../../lib/theme.ts";
import { cn } from "../../lib/utils.ts";
import { Card, type CardProps } from "../ui/card.tsx";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Root motion provider synchronizing user preference (`data-motion="reduced"`)
 * with OS `prefers-reduced-motion` across all Motion primitives.
 */
export function AppMotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { motion: motionPref } = useThemePreferences();
  return (
    <MotionConfig reducedMotion={motionPref === "reduced" ? "always" : "user"}>
      {children}
    </MotionConfig>
  );
}

export interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  id?: string;
  "aria-labelledby"?: string;
}

/**
 * Progressive-reveal section wrapper. Renders at full opacity during SSR
 * (`initial={false}`) so HTML is never hidden when JS is disabled or slow.
 */
export function AnimatedSection({
  children,
  className,
  delay = 0,
  id,
  "aria-labelledby": ariaLabelledBy,
}: AnimatedSectionProps) {
  const prefersReduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (prefersReduced || !hydrated) {
    return (
      <section
        id={id}
        aria-labelledby={ariaLabelledBy}
        className={className}
      >
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={className}
      initial={{ opacity: 0.92, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.section>
  );
}

export interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
}

export function StaggerGrid({ children, className }: StaggerGridProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={false}
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.055,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0.94, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.4, ease: EASE_OUT_EXPO },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export interface SpotlightCardProps extends CardProps {
  spotlight?: boolean;
}

/**
 * Interactive card wrapper tracking pointer coordinates on fine pointers to
 * render a subtle radial `--accent-glow` spotlight without hiding content.
 */
export function SpotlightCard({
  className,
  children,
  spotlight = true,
  variant = "interactive",
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!spotlight || prefersReduced || event.pointerType !== "mouse") return;
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    node.style.setProperty("--spot-x", `${x}px`);
    node.style.setProperty("--spot-y", `${y}px`);
  };

  return (
    <Card
      ref={cardRef}
      variant={variant}
      onPointerMove={handlePointerMove}
      className={cn("group relative overflow-hidden", className)}
      {...props}
    >
      {spotlight && !prefersReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(360px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--accent-glow), transparent 72%)",
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </Card>
  );
}

export interface ScrollProgressLineProps {
  variant?: "top" | "spine";
  className?: string;
}

export function ScrollProgressLine({
  variant = "top",
  className,
}: ScrollProgressLineProps) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  if (variant === "spine") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-[11px] top-2 bottom-2 w-0.5 overflow-hidden rounded-full bg-border",
          className,
        )}
      >
        <motion.div
          className="h-full w-full origin-top rounded-full bg-gradient-to-b from-primary via-[var(--accent-secondary)] to-primary"
          style={{
            scaleY: prefersReduced ? 1 : smoothProgress,
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed left-0 right-0 top-[var(--header-height)] z-40 h-[3px] bg-transparent",
        className,
      )}
    >
      <motion.div
        className="h-full w-full origin-left bg-gradient-to-r from-primary to-[var(--accent-secondary)]"
        style={{
          scaleX: prefersReduced ? 0 : smoothProgress,
        }}
      />
    </div>
  );
}

export function PageTransition({
  children,
  routeKey,
  className,
}: {
  children: React.ReactNode;
  routeKey: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      key={routeKey}
      className={className}
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}
