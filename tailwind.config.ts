import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Editorial Hospitality Meets Intelligent SaaS palette
        ivory: '#F8F6F1',
        linen: '#F1EEE7',
        forest: {
          DEFAULT: '#143328',
          deep: '#0E241C',
          soft: '#1E4638',
        },
        charcoal: '#1C211E',
        terracotta: {
          DEFAULT: '#B85D3B',
          hover: '#9E4B2D',
          soft: '#F7EAE3',
          ring: '#E8C5B5',
        },
        sagebg: {
          DEFAULT: '#E9EFEA',
          deep: '#DCE5DD',
          border: '#C9D6CB',
        },
        neutralwarm: '#DFDDD5',
        slatecopy: '#4A524D',
        mutedcopy: '#6A716C',
        // Semantic aliases mapped cleanly across all components
        nocturne: '#143328',
        pine: '#1A3B2F',
        porcelain: '#F8F6F1',
        pebble: '#EFECE4',
        chalk: '#FFFFFF',
        wire: '#DFDDD5',
        mossy: '#4A524D',
        sage: '#6A716C',
        emeraldbrand: {
          DEFAULT: '#143328',
          hover: '#0E241C',
          soft: '#E9EFEA',
          ring: '#C9D6CB',
        },
        saffron: {
          DEFAULT: '#B85D3B',
          hover: '#9E4B2D',
          soft: '#F7EAE3',
          ring: '#E8C5B5',
        },
        carbon: '#1C211E',
        graphite: '#252B27',
        slateink: '#4A524D',
        subtle: '#6A716C',
        canvas: '#F6F4EE',
        well: '#ECE9E1',
        surface: '#FFFFFF',
        borderline: '#DFDDD5',
        cobalt: {
          DEFAULT: '#143328',
          hover: '#0E241C',
          soft: '#E9EFEA',
          ring: '#C9D6CB',
        },
        signal: {
          DEFAULT: '#245F47',
          soft: '#E6F0EB',
          ring: '#BDD7C9',
        },
        amberwarn: {
          DEFAULT: '#9E6116',
          soft: '#FBF1E1',
        },
        danger: {
          DEFAULT: '#A9382C',
          soft: '#FAEAE8',
        },
        ink: '#1C211E',
        moss: '#245F47',
        leaf: '#D2E2D7',
        cream: '#F8F6F1',
        stone: '#EFECE4',
        paper: '#FFFFFF',
        clay: '#B85D3B',
        apricot: '#E3A78B',
        gold: '#9E6116',
        line: '#DFDDD5',
        muted: '#6A716C',
        mist: '#E9EFEA',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', '"Instrument Serif"', 'Georgia', 'serif'],
        serif: ['"Instrument Serif"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        xs: '0 1px 2px rgba(20, 51, 40, 0.05)',
        card: '0 1px 3px rgba(28, 33, 30, 0.04), 0 10px 28px -16px rgba(20, 51, 40, 0.10)',
        soft: '0 18px 44px -18px rgba(20, 51, 40, 0.14)',
        elevated: '0 26px 64px -20px rgba(20, 51, 40, 0.22), 0 2px 6px rgba(28, 33, 30, 0.04)',
        emerald: '0 10px 26px -10px rgba(20, 51, 40, 0.42)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};

export default config;
