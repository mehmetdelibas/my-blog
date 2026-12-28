import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        canvas: "var(--bg)",
        surface: "var(--surface)",
        "surface-hover": "var(--surface-hover)",
        border: "var(--border)",
        ink: "var(--ink)",
        "ink-muted": "var(--ink-muted)",
        "ink-faint": "var(--ink-faint)",
        accent: "var(--accent)",
      },
      typography: {
        DEFAULT: {
          css: {
            "--tw-prose-body": "var(--ink)",
            "--tw-prose-headings": "var(--ink)",
            "--tw-prose-lead": "var(--ink-muted)",
            "--tw-prose-links": "var(--ink)",
            "--tw-prose-bold": "var(--ink)",
            "--tw-prose-counters": "var(--ink-faint)",
            "--tw-prose-bullets": "var(--ink-faint)",
            "--tw-prose-hr": "var(--border)",
            "--tw-prose-quotes": "var(--ink-muted)",
            "--tw-prose-quote-borders": "var(--border)",
            "--tw-prose-captions": "var(--ink-faint)",
            "--tw-prose-code": "var(--ink)",
            "--tw-prose-pre-code": "var(--ink)",
            "--tw-prose-pre-bg": "var(--surface)",
            "--tw-prose-th-borders": "var(--border)",
            "--tw-prose-td-borders": "var(--border)",
            maxWidth: "none",
            fontSize: "0.975rem",
            lineHeight: "1.75",
            a: {
              textDecorationLine: "underline",
              textDecorationColor: "var(--border)",
              textUnderlineOffset: "4px",
              fontWeight: "450",
              transition: "text-decoration-color 150ms ease, color 150ms ease",
              "&:hover": {
                textDecorationColor: "var(--ink)",
              },
            },
            "h2, h3, h4": {
              letterSpacing: "-0.02em",
              fontWeight: "550",
            },
            code: {
              fontWeight: "450",
              backgroundColor: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "0.375rem",
              padding: "0.125rem 0.35rem",
              fontSize: "0.85em",
            },
            "code::before": {
              content: '""',
            },
            "code::after": {
              content: '""',
            },
            "pre code": {
              backgroundColor: "transparent",
              border: "none",
              padding: "0",
              fontSize: "0.84rem",
            },
            blockquote: {
              fontStyle: "normal",
              fontWeight: "400",
              borderLeftWidth: "2px",
              paddingLeft: "1rem",
            },
          },
        },
      },
    },
  },
  plugins: [typography],
};

export default config;
