import { ImageResponse } from "next/og";
import { FACE, RING_ARROW, RING_PATH, TILE_GRADIENT } from "@/components/brand/LogoMark";

/**
 * App icon (logo_ref.jpg): white reset arrow on a blue gradient, the companion's glowing
 * face in the centre. Full-bleed so the OS applies its own corner mask. Rendered at build time.
 */
export function renderIcon(size: number, opts: { maskable?: boolean } = {}) {
  const art = size * (opts.maskable ? 0.78 : 1);
  const u = art / 100; // 1 logo unit in px
  const face = FACE.r * 2 * u;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: `linear-gradient(135deg, ${TILE_GRADIENT.join(", ")})`,
        }}
      >
        <div style={{ position: "relative", width: art, height: art, display: "flex" }}>
          <svg width={art} height={art} viewBox="0 0 100 100" style={{ position: "absolute", left: 0, top: 0 }}>
            <path d={RING_PATH} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
            <polygon points={RING_ARROW} fill="#ffffff" stroke="#ffffff" strokeWidth={1.5} strokeLinejoin="round" />
          </svg>
          {/* glowing head */}
          <div
            style={{
              position: "absolute",
              left: (FACE.cx - FACE.r) * u,
              top: (FACE.cy - FACE.r) * u,
              width: face,
              height: face,
              borderRadius: "50%",
              display: "flex",
              backgroundImage: "radial-gradient(circle at 42% 36%, #ffffff 0%, #d8f6ff 45%, #7fd3ff 100%)",
              boxShadow: `0 0 ${4 * u}px ${1.5 * u}px rgba(191,239,255,0.6)`,
            }}
          />
          <svg width={art} height={art} viewBox="0 0 100 100" style={{ position: "absolute", left: 0, top: 0 }}>
            <ellipse cx={FACE.cx - 5.6} cy={FACE.cy + 1.5} rx={1.9} ry={2.3} fill="#0b1426" />
            <ellipse cx={FACE.cx + 5.6} cy={FACE.cy + 1.5} rx={1.9} ry={2.3} fill="#0b1426" />
            <path
              d={`M${FACE.cx - 4.2} ${FACE.cy + 6.2} Q${FACE.cx} ${FACE.cy + 9.6} ${FACE.cx + 4.2} ${FACE.cy + 6.2}`}
              fill="none"
              stroke="#0b1426"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
