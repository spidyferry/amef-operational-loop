import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/modules/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        error: {
          DEFAULT: "hsl(var(--error))",
          foreground: "hsl(var(--error-foreground))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        s1: {
          DEFAULT: "hsl(var(--s1-bg))",
          foreground: "hsl(var(--s1-fg))",
          border: "hsl(var(--s1-border))",
        },
        s2: {
          DEFAULT: "hsl(var(--s2-bg))",
          foreground: "hsl(var(--s2-fg))",
          border: "hsl(var(--s2-border))",
        },
        s3: {
          DEFAULT: "hsl(var(--s3-bg))",
          foreground: "hsl(var(--s3-fg))",
          border: "hsl(var(--s3-border))",
        },
        s4: {
          DEFAULT: "hsl(var(--s4-bg))",
          foreground: "hsl(var(--s4-fg))",
          border: "hsl(var(--s4-border))",
        },
        unavailable: {
          DEFAULT: "hsl(var(--unavailable-bg))",
          foreground: "hsl(var(--unavailable-fg))",
          border: "hsl(var(--unavailable-border))",
        },
        stale: {
          DEFAULT: "hsl(var(--stale-bg))",
          foreground: "hsl(var(--stale-fg))",
          border: "hsl(var(--stale-border))",
        },
        closed: {
          DEFAULT: "hsl(var(--closed-bg))",
          foreground: "hsl(var(--closed-fg))",
          border: "hsl(var(--closed-border))",
        },
        restricted: {
          DEFAULT: "hsl(var(--restricted-bg))",
          foreground: "hsl(var(--restricted-fg))",
          border: "hsl(var(--restricted-border))",
        },
        maintenance: {
          DEFAULT: "hsl(var(--maintenance-bg))",
          foreground: "hsl(var(--maintenance-fg))",
          border: "hsl(var(--maintenance-border))",
        },
        techFailure: {
          DEFAULT: "hsl(var(--tech-failure-bg))",
          foreground: "hsl(var(--tech-failure-fg))",
          border: "hsl(var(--tech-failure-border))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
