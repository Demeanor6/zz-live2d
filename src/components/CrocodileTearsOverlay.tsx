import React, { useEffect, useState } from 'react';
import type { ParamValues, RenderOptions } from '../types/live2d';

export const CROCODILE_TEARS_DURATION_MS = 9600;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0 || 1e-6));
  return t * t * (3 - 2 * t);
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Evaluates the 3-act "鳄鱼眼泪" (Crocodile Tears) Live2D rig choreography:
 *  Act 1 (0.0s - 3.35s): 嚎啕大哭 (sobbing, trembling head, squeezed shut eyes, wailing mouth)
 *  Act 2 (3.35s - 4.75s): 榜一大哥狂刷礼物 · 瞳孔地震 (head snaps up, wide starry eyes, surprised O-mouth)
 *  Act 3 (4.75s - 9.0s): 秒变脸 · 转哭为笑 (joyful head tilt, smiling starry eyes, radiant laugh)
 *  Outro (9.0s - 9.6s): smooth return to neutral
 */
export function applyCrocodileTearsToParams(target: ParamValues, elapsedMs: number): void {
  const t = elapsedMs / 1000;
  if (t < 0 || elapsedMs >= CROCODILE_TEARS_DURATION_MS) return;

  // Overall envelope for smooth enter/exit blending
  const envIn = smoothstep(0, 0.25, t);
  const envOut = 1 - smoothstep(8.9, 9.6, t);
  const env = envIn * envOut;

  let angleX = 0;
  let angleY = 0;
  let angleZ = 0;
  let bodyAngleX = 0;
  let bodyAngleY = 0;
  let bodyAngleZ = 0;
  let eyeOpenL = 1;
  let eyeOpenR = 1;
  let eyeSmileL = 0;
  let eyeSmileR = 0;
  let eyeBallX = 0;
  let eyeBallY = 0;
  let browLY = 0;
  let browRY = 0;
  let browLAngle = 0;
  let browRAngle = 0;
  let browLForm = 0;
  let browRForm = 0;
  let mouthOpen = 0;
  let mouthSmile = 0;
  let mouthO = 0;
  let blush = 0;
  let starry = 0;
  let armL = 0;
  let armR = 0;

  if (t < 3.35) {
    // Act 1: 嚎啕大哭
    const sob = Math.sin(t * 17.5);
    const sway = Math.sin(t * 6.2);
    angleX = sob * 6.5;
    angleY = -12.5 + Math.sin(t * 11.5) * 2.5;
    angleZ = sway * 8.5;
    bodyAngleX = sob * 2.6;
    bodyAngleY = -3.2;
    bodyAngleZ = sway * 2.4;
    eyeOpenL = 0;
    eyeOpenR = 0;
    eyeSmileL = 0.22;
    eyeSmileR = 0.22;
    browLY = -0.7;
    browRY = -0.7;
    browLAngle = 0.92;
    browRAngle = 0.92;
    browLForm = -0.85;
    browRForm = -0.85;
    mouthOpen = 0.68 + 0.28 * Math.abs(Math.sin(t * 9.5));
    mouthSmile = -0.85;
    mouthO = 0.15;
    blush = 0.9;
    starry = 0;
    armL = -0.25 + sob * 0.14;
    armR = -0.25 - sob * 0.14;
  } else if (t < 4.75) {
    // Act 2: 藏宝图 + 虎牙一号登场 -> 突然止哭、瞳孔地震、星星眼！
    const u = smoothstep(3.35, 3.68, t);
    const localT = t - 3.35;
    angleX = mix(0, Math.sin(localT * 3.8) * 10, u);
    angleY = mix(-12.5, 6.5, u);
    angleZ = mix(0, -5.5 * Math.cos(localT * 3.2), u);
    bodyAngleX = mix(0, Math.sin(localT * 3.8) * 3.5, u);
    bodyAngleY = mix(-3.2, 2.5, u);
    bodyAngleZ = mix(0, -2.5 * Math.cos(localT * 3.2), u);
    eyeOpenL = mix(0, 1.24, u);
    eyeOpenR = mix(0, 1.24, u);
    eyeSmileL = mix(0.22, 0.08, u);
    eyeSmileR = mix(0.22, 0.08, u);
    eyeBallX = Math.sin(localT * 3.4) * 0.72;
    eyeBallY = 0.28;
    browLY = mix(-0.7, 0.85, u);
    browRY = mix(-0.7, 0.85, u);
    browLAngle = mix(0.92, -0.15, u);
    browRAngle = mix(0.92, -0.15, u);
    browLForm = mix(-0.85, 0.35, u);
    browRForm = mix(-0.85, 0.35, u);
    mouthOpen = mix(0.75, 0.82, u);
    mouthSmile = mix(-0.85, 0.25, u);
    mouthO = mix(0.15, 0.92, u);
    blush = 0.82;
    starry = u;
    armL = mix(-0.2, 0.45, u);
    armR = mix(-0.2, 0.45, u);
  } else {
    // Act 3: 秒变脸 · 转哭为笑！
    const u = smoothstep(4.75, 5.15, t);
    const localT = t - 4.75;
    const happySway = Math.sin(localT * 4.4);
    const happyBounce = Math.abs(Math.sin(localT * 4.4));
    angleX = happySway * 11;
    angleY = 3.5 + happyBounce * 4.5;
    angleZ = happySway * 11.5;
    bodyAngleX = happySway * 4.2;
    bodyAngleY = 1.5 + happyBounce * 2.2;
    bodyAngleZ = happySway * 4.8;
    eyeOpenL = mix(1.24, 0.88, u);
    eyeOpenR = mix(1.24, 0.88, u);
    eyeSmileL = mix(0.08, 0.88, u);
    eyeSmileR = mix(0.08, 0.88, u);
    eyeBallX = happySway * 0.25;
    eyeBallY = 0.1;
    browLY = 0.55;
    browRY = 0.55;
    browLAngle = -0.25;
    browRAngle = -0.25;
    browLForm = 0.6;
    browRForm = 0.6;
    mouthOpen = mix(0.82, 0.48 + 0.26 * Math.abs(Math.sin(localT * 6.2)), u);
    mouthSmile = mix(0.25, 1.0, u);
    mouthO = mix(0.92, 0, u);
    blush = 0.95;
    starry = 1.0;
    armL = 0.55 + Math.sin(localT * 7.5) * 0.28;
    armR = 0.55 - Math.sin(localT * 7.5) * 0.28;
  }

  target.ParamAngleX = mix(target.ParamAngleX, angleX, env);
  target.ParamAngleY = mix(target.ParamAngleY, angleY, env);
  target.ParamAngleZ = mix(target.ParamAngleZ, angleZ, env);
  target.ParamBodyAngleX = mix(target.ParamBodyAngleX, bodyAngleX, env);
  target.ParamBodyAngleY = mix(target.ParamBodyAngleY, bodyAngleY, env);
  target.ParamBodyAngleZ = mix(target.ParamBodyAngleZ, bodyAngleZ, env);
  target.ParamEyeLOpen = mix(target.ParamEyeLOpen, eyeOpenL, env);
  target.ParamEyeROpen = mix(target.ParamEyeROpen, eyeOpenR, env);
  target.ParamEyeLSmile = mix(target.ParamEyeLSmile, eyeSmileL, env);
  target.ParamEyeRSmile = mix(target.ParamEyeRSmile, eyeSmileR, env);
  target.ParamEyeBallX = mix(target.ParamEyeBallX, eyeBallX, env);
  target.ParamEyeBallY = mix(target.ParamEyeBallY, eyeBallY, env);
  target.ParamBrowLY = mix(target.ParamBrowLY, browLY, env);
  target.ParamBrowRY = mix(target.ParamBrowRY, browRY, env);
  target.ParamBrowLAngle = mix(target.ParamBrowLAngle, browLAngle, env);
  target.ParamBrowRAngle = mix(target.ParamBrowRAngle, browRAngle, env);
  target.ParamBrowLForm = mix(target.ParamBrowLForm, browLForm, env);
  target.ParamBrowRForm = mix(target.ParamBrowRForm, browRForm, env);
  target.ParamMouthOpenY = mix(target.ParamMouthOpenY, mouthOpen, env);
  target.ParamMouthForm = mix(target.ParamMouthForm, mouthSmile, env);
  target.ParamMouthFunnel = mix(target.ParamMouthFunnel, mouthO, env);
  target.ParamCheek = mix(target.ParamCheek, blush, env);
  target.ParamEyeStarry = mix(target.ParamEyeStarry, starry, env);
  target.ParamArmL = mix(target.ParamArmL, armL, env);
  target.ParamArmR = mix(target.ParamArmR, armR, env);
}

interface GiftBannerSpec {
  id: string;
  startSec: number;
  endSec: number;
  sender: string;
  giftName: string;
  combo: string;
  iconSrc: string;
  gradient: string;
  borderColor: string;
  topOffsetPx: number;
}

const GIFT_BANNERS: GiftBannerSpec[] = [
  {
    id: 'map-1',
    startSec: 2.85,
    endSec: 6.4,
    sender: '榜一大哥',
    giftName: '藏宝图',
    combo: '×1',
    iconSrc: './fx/gift_treasure_map.png',
    gradient: 'linear-gradient(135deg, rgba(168, 92, 12, 0.92), rgba(245, 179, 36, 0.92))',
    borderColor: 'rgba(255, 236, 153, 0.95)',
    topOffsetPx: 0,
  },
  {
    id: 'rocket-1',
    startSec: 3.55,
    endSec: 7.2,
    sender: '神秘土豪',
    giftName: '虎牙一号',
    combo: '×1',
    iconSrc: './fx/gift_huya_rocket.png',
    gradient: 'linear-gradient(135deg, rgba(212, 62, 16, 0.92), rgba(255, 148, 28, 0.92))',
    borderColor: 'rgba(255, 214, 140, 0.95)',
    topOffsetPx: 66,
  },
  {
    id: 'map-3',
    startSec: 4.35,
    endSec: 8.1,
    sender: '朝朝守护团',
    giftName: '藏宝图',
    combo: '×3',
    iconSrc: './fx/gift_treasure_map.png',
    gradient: 'linear-gradient(135deg, rgba(114, 46, 184, 0.92), rgba(235, 168, 42, 0.92))',
    borderColor: 'rgba(255, 228, 168, 0.95)',
    topOffsetPx: 132,
  },
  {
    id: 'rocket-5',
    startSec: 5.05,
    endSec: 8.9,
    sender: '小鳄鱼骑士',
    giftName: '虎牙一号',
    combo: '×5',
    iconSrc: './fx/gift_huya_rocket.png',
    gradient: 'linear-gradient(135deg, rgba(224, 48, 108, 0.92), rgba(255, 152, 42, 0.92))',
    borderColor: 'rgba(255, 224, 178, 0.95)',
    topOffsetPx: 198,
  },
];

const CONFETTI_ITEMS = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  leftPct: 14 + ((idx * 37) % 72),
  delaySec: (idx % 8) * 0.16,
  speed: 0.72 + (idx % 5) * 0.14,
  symbol: ['✨', '💛', '💖', '⭐', '💎', '🐊'][idx % 6],
  sizePx: 16 + (idx % 4) * 5,
  swayAmp: 14 + (idx % 3) * 10,
}));

interface CrocodileTearsOverlayProps {
  startedAt: number | null;
  renderOptions: RenderOptions;
}

export const CrocodileTearsOverlay: React.FC<CrocodileTearsOverlayProps> = ({
  startedAt,
  renderOptions,
}) => {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (startedAt === null) {
      setElapsedMs(0);
      return;
    }
    let raf = 0;
    const tick = () => {
      const next = performance.now() - startedAt;
      setElapsedMs(next);
      if (next < CROCODILE_TEARS_DURATION_MS) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [startedAt]);

  if (startedAt === null || elapsedMs >= CROCODILE_TEARS_DURATION_MS) return null;

  const t = elapsedMs / 1000;

  // Exact mirror of webglRenderer.ts VERT_SRC projection so tears lock to zz798's eyes
  // on every viewport (desktop, ultrawide, portrait mobile) and every zoom/pan level!
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const modelW = 1152;
  const modelH = 1536;
  const modelAspect = modelW / modelH; // 0.75
  const viewAspect = vw / Math.max(1, vh);
  const scaleX = viewAspect > modelAspect ? modelAspect / viewAspect : 1.0;
  const scaleY = viewAspect > modelAspect ? 1.0 : viewAspect / modelAspect;
  const zoom = renderOptions.zoom;

  // Anchor at zz798's exact eye midpoint (575, 355) — overlapping the closed crying eye arch!
  const normX = (575 / modelW) * 2 - 1;
  const normY = -((355 / modelH) * 2 - 1);
  const clipX = normX * scaleX * zoom + renderOptions.panX;
  const clipY = normY * scaleY * zoom + renderOptions.panY;
  const tearLeftPx = (clipX * 0.5 + 0.5) * vw;
  const tearTopPx = (0.5 - clipY * 0.5) * vh;

  // Exact screen pixel distance between her two eyes (78px in 1152 model space)
  // Divided by fx_anime_tears spout span (0.45 snug) so both tear spouts sit right inside her eyes!
  const eyeSpanPx = (78 / modelW) * scaleX * zoom * vw;
  const tearWidthPx = Math.max(24, eyeSpanPx / 0.45);

  // Act 1: Tears pouring (0.05s - 3.55s)
  const tearOpacity =
    t < 3.55
      ? smoothstep(0.05, 0.28, t) * (1 - smoothstep(3.32, 3.55, t))
      : 0;
  const tearShakeX = Math.sin(t * 17.5) * (eyeSpanPx * 0.08);
  const tearBounceY = Math.sin(t * 11.5) * (eyeSpanPx * 0.04);

  // Act 2A: 藏宝图 full-stage centerpiece (2.95s - 5.95s)
  const mapIn = smoothstep(2.95, 3.4, t);
  const mapOut = 1 - smoothstep(5.35, 5.95, t);
  const mapAlpha = mapIn * mapOut;
  const mapScale = 0.42 + 0.62 * mapIn + Math.sin(t * 5) * 0.03;

  // Act 2B: 虎牙一号 rocket flying diagonally across stage (3.65s - 6.45s)
  const rocketProg = clamp01((t - 3.65) / 2.65);
  const rocketAlpha =
    t >= 3.65 && t <= 6.45
      ? smoothstep(3.65, 3.9, t) * (1 - smoothstep(5.95, 6.45, t))
      : 0;
  const rocketX = -22 + rocketProg * 140; // vw %
  const rocketY = 82 - rocketProg * 86; // vh %

  // Speech bubbles
  const cryBubbleAlpha =
    smoothstep(0.25, 0.55, t) * (1 - smoothstep(3.05, 3.35, t));
  const happyBubbleAlpha =
    smoothstep(5.05, 5.45, t) * (1 - smoothstep(8.7, 9.25, t));

  // Celebration confetti (4.85s - 9.3s)
  const confettiAlpha =
    smoothstep(4.85, 5.25, t) * (1 - smoothstep(8.7, 9.3, t));

  return (
    <div
      className="fixed inset-0 z-[26] pointer-events-none overflow-hidden select-none"
      aria-live="polite"
    >
      {/* 1. Waterfall Anime Tears locked near character eyes */}
      {tearOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: `${tearLeftPx.toFixed(1)}px`,
            top: `${tearTopPx.toFixed(1)}px`,
            width: `${tearWidthPx.toFixed(1)}px`,
            transform: `translate(-50%, 0) translate(${tearShakeX.toFixed(1)}px, ${tearBounceY.toFixed(1)}px)`,
            opacity: tearOpacity * 0.94,
            filter: 'drop-shadow(0 4px 10px rgba(72, 182, 255, 0.45))',
          }}
        >
          <img
            src="./fx/fx_anime_tears.png"
            alt=""
            draggable={false}
            className="w-full h-auto block"
          />
        </div>
      )}

      {/* 2. Sobbing Speech Bubble (Act 1) */}
      {cryBubbleAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '14%',
            transform: `translate(-50%, ${(1 - cryBubbleAlpha) * 10}px)`,
            opacity: cryBubbleAlpha,
            background: 'rgba(255, 255, 255, 0.92)',
            color: '#2B3553',
            border: '2px solid rgba(114, 184, 255, 0.85)',
            boxShadow: '0 8px 28px rgba(76, 152, 230, 0.28)',
          }}
          className="px-4 py-2 rounded-full text-[13.5px] font-semibold tracking-wide backdrop-blur-md whitespace-nowrap"
        >
          😭 呜呜呜…没人给朝朝刷礼物…
        </div>
      )}

      {/* 3. Livestream Gift Barrage Banners (Top-Right / Left side clear of dock) */}
      <div className="fixed left-[292px] max-lg:left-3 top-[86px] flex flex-col gap-2">
        {GIFT_BANNERS.map((b) => {
          if (t < b.startSec || t > b.endSec) return null;
          const enter = smoothstep(b.startSec, b.startSec + 0.3, t);
          const exit = 1 - smoothstep(b.endSec - 0.35, b.endSec, t);
          const alpha = enter * exit;
          const tx = (1 - enter) * -90;
          return (
            <div
              key={b.id}
              style={{
                opacity: alpha,
                transform: `translateX(${tx}px) scale(${0.92 + 0.08 * enter})`,
                background: b.gradient,
                border: `1.5px solid ${b.borderColor}`,
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
              }}
              className="flex items-center gap-2.5 pl-2.5 pr-3.5 py-1.5 rounded-full text-white backdrop-blur-md"
            >
              <img
                src={b.iconSrc}
                alt={b.giftName}
                className="w-9 h-9 object-contain shrink-0 drop-shadow"
              />
              <div className="leading-tight">
                <div className="text-[11px] font-medium text-amber-100/95">
                  {b.sender} 送出
                </div>
                <div className="text-[13.5px] font-extrabold tracking-wide">
                  【{b.giftName}】
                </div>
              </div>
              <span
                className="ml-1 text-[18px] font-black italic text-yellow-200"
                style={{ textShadow: '0 2px 8px rgba(180, 60, 0, 0.7)' }}
              >
                {b.combo}
              </span>
            </div>
          );
        })}
      </div>

      {/* 4. 藏宝图 Full-Stage Luxury Gift Animation */}
      {mapAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '56%',
            width: 'min(340px, 68vw)',
            transform: `translate(-50%, -50%) scale(${mapScale}) rotate(${Math.sin(t * 3.5) * 4}deg)`,
            opacity: mapAlpha,
            filter: 'drop-shadow(0 0 36px rgba(255, 200, 56, 0.85))',
          }}
        >
          <img
            src="./fx/gift_treasure_map.png"
            alt="藏宝图"
            draggable={false}
            className="w-full h-auto block"
          />
          <div
            className="mt-1 text-center text-[17px] font-black tracking-widest text-amber-200"
            style={{ textShadow: '0 2px 14px rgba(186, 92, 0, 0.95), 0 0 4px #4a2200' }}
          >
            ✦ 黄金藏宝图降临 ✦
          </div>
        </div>
      )}

      {/* 5. 虎牙一号 Rocket Launching Diagonally Across Stage */}
      {rocketAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: `${rocketX}%`,
            top: `${rocketY}%`,
            width: 'min(320px, 62vw)',
            transform: 'translate(-50%, -50%)',
            opacity: rocketAlpha,
            filter: 'drop-shadow(0 0 34px rgba(255, 132, 32, 0.92))',
          }}
        >
          <img
            src="./fx/gift_huya_rocket.png"
            alt="虎牙一号"
            draggable={false}
            className="w-full h-auto block"
          />
        </div>
      )}

      {/* 6. Joyful Confetti & Hearts Shower (Act 3: 转哭为笑) */}
      {confettiAlpha > 0.01 &&
        CONFETTI_ITEMS.map((item) => {
          const ct = Math.max(0, t - 4.85 - item.delaySec);
          const yPct = -8 + ((ct * 28 * item.speed) % 116);
          const xOffset = Math.sin(ct * 3.5 + item.id) * item.swayAmp;
          return (
            <div
              key={item.id}
              style={{
                position: 'absolute',
                left: `${item.leftPct}%`,
                top: `${yPct}%`,
                fontSize: `${item.sizePx}px`,
                transform: `translateX(${xOffset}px) rotate(${ct * 110}deg)`,
                opacity: confettiAlpha * 0.92,
                textShadow: '0 2px 8px rgba(255, 180, 70, 0.55)',
              }}
            >
              {item.symbol}
            </div>
          );
        })}

      {/* 7. Happy Reaction Speech Bubble (Act 3) */}
      {happyBubbleAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '14%',
            transform: `translate(-50%, ${(1 - happyBubbleAlpha) * -10}px) scale(${0.92 + 0.08 * happyBubbleAlpha})`,
            opacity: happyBubbleAlpha,
            background: 'linear-gradient(135deg, rgba(255, 248, 232, 0.96), rgba(255, 232, 248, 0.96))',
            color: '#6E2B7A',
            border: '2px solid rgba(255, 196, 68, 0.95)',
            boxShadow: '0 10px 30px rgba(240, 148, 48, 0.32)',
          }}
          className="px-4 py-2 rounded-full text-[13.5px] font-bold tracking-wide backdrop-blur-md whitespace-nowrap"
        >
          ✨ 谢谢大哥的藏宝图和虎牙一号！不哭啦~ ♡
        </div>
      )}
    </div>
  );
};
