/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        carbon: '#0d0f12',
        neonCyan: '#00f0ff',
        neonPink: '#ff007f',
        neonGreen: '#39ff14'
      },
      fontFamily: {
        title: ['Orbitron', 'sans-serif'],
        body: ['Rajdhani', 'sans-serif']
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 12px rgba(0,240,255,0.2), 0 0 24px rgba(0,240,255,0.12)' },
          '50%': { boxShadow: '0 0 18px rgba(0,240,255,0.45), 0 0 30px rgba(255,0,127,0.22)' }
        },
        riseIn: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0px)' }
        }
      },
      animation: {
        glowPulse: 'glowPulse 2.5s ease-in-out infinite',
        riseIn: 'riseIn 0.6s ease forwards'
      }
    }
  },
  plugins: []
};
