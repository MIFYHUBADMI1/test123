import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const alt = 'waitelisted — waitlists, referrals and early access';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#FBFAF7',
          padding: 64,
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -180,
            right: -120,
            width: 560,
            height: 560,
            borderRadius: 999,
            background: 'radial-gradient(circle at 40% 40%, #D4502E 0%, #E7A93C 55%, rgba(231,169,60,0) 72%)',
            opacity: 0.55,
            display: 'flex',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: '#D4502E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FBFAF7',
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            w
          </div>
          <div style={{ display: 'flex', fontSize: 34, fontWeight: 700, color: '#111110', letterSpacing: -1 }}>
            waitelisted
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 880 }}>
          <div style={{ display: 'flex', fontSize: 76, lineHeight: 1.03, color: '#111110', letterSpacing: -2.5 }}>
            Launch to an audience, not to silence.
          </div>
          <div style={{ display: 'flex', fontSize: 30, color: '#5B5750', lineHeight: 1.35 }}>
            Waitlists, referral growth loops and early access in one place.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 22, color: '#8A8377' }}>
          <span style={{ display: 'flex' }}>waitelisted.app</span>
          <span style={{ display: 'flex' }}>·</span>
          <span style={{ display: 'flex' }}>Referrals</span>
          <span style={{ display: 'flex' }}>·</span>
          <span style={{ display: 'flex' }}>Early access</span>
        </div>
      </div>
    ),
    size,
  );
}
