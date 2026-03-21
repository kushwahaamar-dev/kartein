import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Kartein — Spending Firewall for AI Agents on Solana';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Top border accent */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            backgroundColor: '#09090b',
          }}
        />

        {/* Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            maxWidth: 800,
            textAlign: 'center',
          }}
        >
          {/* Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 16px',
              borderRadius: 999,
              border: '1px solid #e4e4e7',
              fontSize: 14,
              color: '#71717a',
            }}
          >
            Built on Solana
          </div>

          {/* Title */}
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              color: '#09090b',
              lineHeight: 1.1,
              letterSpacing: -2,
            }}
          >
            Kartein
          </div>

          {/* Subtitle */}
          <div
            style={{
              fontSize: 28,
              color: '#71717a',
              lineHeight: 1.4,
              fontWeight: 400,
            }}
          >
            The spending firewall for
            autonomous AI agents
          </div>

          {/* Stats row */}
          <div
            style={{
              display: 'flex',
              gap: 32,
              fontSize: 14,
              color: '#a1a1aa',
              marginTop: 16,
            }}
          >
            <span>8 policy checks</span>
            <span style={{ color: '#d4d4d8' }}>·</span>
            <span>Real-time monitoring</span>
            <span style={{ color: '#d4d4d8' }}>·</span>
            <span>Solana devnet</span>
          </div>
        </div>

        {/* Bottom */}
        <div
          style={{
            position: 'absolute',
            bottom: 32,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 14,
            color: '#a1a1aa',
          }}
        >
          Sol Hack3rs 2026
        </div>
      </div>
    ),
    { ...size }
  );
}
