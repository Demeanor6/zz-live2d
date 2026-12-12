import React, { useEffect, useState } from 'react';
import type { ParamValues } from '../types/live2d';

export const STEPPED_FOOT_DURATION_MS = 4800;
const IMPACT_SEC = 1.68;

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
 * 3-Act "踩到我脚了" (Stepped on my foot!) Live2D rig choreography:
 *  Act 1 (0.0s - 1.45s): 暴怒蓄力 (furious glare, furrowed brows, shouting, winding fist back)
 *  Act 2 (1.45s - 2.05s): 爆裂出拳 (explosive forward lunge & punch)
 *  Act 3 (2.05s - 4.8s): 碎屏傲娇哼气 (huffy puffed cheeks, turning head away, smooth recover)
 */
export function applySteppedFootToParams(target: ParamValues, elapsedMs: number): void {
  const t = elapsedMs / 1000;
  if (t < 0 || elapsedMs >= STEPPED_FOOT_DURATION_MS) return;

  const envIn = smoothstep(0, 0.14, t);
  const envOut = 1 - smoothstep(4.15, 4.8, t);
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
  let cheekPuff = 0;
  let blush = 0;
  let armL = 0;
  let armR = 0;

  if (t < 1.45) {
    // Act 1: 踩到脚 -> 暴怒蓄力！
    const shake = Math.sin(t * 26) * 2.5;
    const windup = smoothstep(0.6, 1.4, t);
    angleX = -6 - windup * 6 + shake;
    angleY = -6 + Math.sin(t * 14) * 2;
    angleZ = -7 - windup * 4;
    bodyAngleX = -5 - windup * 8;
    bodyAngleY = -2;
    bodyAngleZ = -4 - windup * 3;
    eyeOpenL = 0.84;
    eyeOpenR = 0.84;
    eyeBallX = 0.15;
    eyeBallY = 0.12;
    browLY = -0.78;
    browRY = -0.78;
    browLAngle = -1.0;
    browRAngle = -1.0;
    browLForm = -0.9;
    browRForm = -0.9;
    mouthOpen = 0.52 + 0.24 * Math.abs(Math.sin(t * 13));
    mouthSmile = -1.0;
    cheekPuff = 0.65;
    blush = 0.82;
    armL = -0.35;
    armR = -0.4 - windup * 0.6;
  } else if (t < 2.05) {
    // Act 2: 一拳砸碎屏幕！
    const punch = smoothstep(1.45, 1.66, t);
    const recoil = Math.sin((t - 1.68) * 32) * Math.exp(-Math.max(0, t - 1.68) * 10);
    angleX = mix(-12, 9, punch) + recoil * 5;
    angleY = mix(-6, 6, punch) + recoil * 4;
    angleZ = mix(-11, 8, punch);
    bodyAngleX = mix(-13, 14, punch);
    bodyAngleY = mix(-2, 4, punch);
    bodyAngleZ = mix(-7, 6, punch);
    eyeOpenL = 1.18;
    eyeOpenR = 1.18;
    browLY = -0.85;
    browRY = -0.85;
    browLAngle = -1.0;
    browRAngle = -1.0;
    browLForm = -0.95;
    browRForm = -0.95;
    mouthOpen = 0.92;
    mouthSmile = -0.95;
    blush = 0.88;
    armL = -0.45;
    armR = mix(-1.0, 1.0, punch);
  } else {
    // Act 3: 傲娇哼气，斜眼鼓腮
    const settle = smoothstep(2.05, 2.45, t);
    angleX = mix(9, 13, settle);
    angleY = mix(6, -3, settle);
    angleZ = mix(8, 9, settle);
    bodyAngleX = mix(14, 5, settle);
    bodyAngleY = mix(4, 0, settle);
    bodyAngleZ = mix(6, 3, settle);
    eyeOpenL = 0.86;
    eyeOpenR = 0.86;
    eyeBallX = -0.5;
    eyeBallY = 0.1;
    browLY = -0.45;
    browRY = -0.45;
    browLAngle = -0.8;
    browRAngle = -0.8;
    browLForm = -0.6;
    browRForm = -0.6;
    mouthOpen = mix(0.92, 0.14, settle);
    mouthSmile = -0.75;
    mouthO = 0.35;
    cheekPuff = mix(0.2, 0.88, settle);
    blush = 0.78;
    armL = -0.25;
    armR = mix(1.0, -0.25, settle);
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
  target.ParamCheekPuff = mix(target.ParamCheekPuff, cheekPuff, env);
  target.ParamCheek = mix(target.ParamCheek, blush, env);
  target.ParamArmL = mix(target.ParamArmL, armL, env);
  target.ParamArmR = mix(target.ParamArmR, armR, env);
}

const SHARDS = Array.from({ length: 16 }, (_, idx) => {
  const angle = (idx / 16) * Math.PI * 2 + (idx % 3) * 0.17;
  return {
    id: idx,
    dx: Math.cos(angle) * (28 + (idx % 4) * 14),
    dy: Math.sin(angle) * (24 + (idx % 3) * 14),
    rot: (idx * 67) % 360,
    size: 12 + (idx % 4) * 7,
  };
});

export const SteppedFootOverlay: React.FC<{ startedAt: number | null }> = ({ startedAt }) => {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (startedAt === null) {
      setElapsedMs(0);
      document.body.style.transform = '';
      return;
    }
    let raf = 0;
    const tick = () => {
      const next = performance.now() - startedAt;
      setElapsedMs(next);
      const t = next / 1000;
      // Violent decaying screen shake right at punch impact (1.66s - 2.18s)
      if (t >= IMPACT_SEC - 0.02 && t <= IMPACT_SEC + 0.52) {
        const dt = t - (IMPACT_SEC - 0.02);
        const decay = Math.exp(-dt * 8.5);
        const sx = Math.sin(dt * 95) * 18 * decay;
        const sy = Math.cos(dt * 82) * 14 * decay;
        document.body.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      } else {
        document.body.style.transform = '';
      }
      if (next < STEPPED_FOOT_DURATION_MS) {
        raf = requestAnimationFrame(tick);
      } else {
        document.body.style.transform = '';
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.transform = '';
    };
  }, [startedAt]);

  if (startedAt === null || elapsedMs >= STEPPED_FOOT_DURATION_MS) return null;

  const t = elapsedMs / 1000;

  // Act 1 angry bubble: "💢 踩到我的脚了！！"
  const angryBubbleAlpha =
    smoothstep(0.06, 0.2, t) * (1 - smoothstep(1.38, 1.56, t));
  const angryShakeX = Math.sin(t * 42) * 3.5;

  // Act 2 giant anime fist flying straight at camera (1.44s -> 1.68s impact -> 2.18s retract)
  const fistIn = clamp01((t - 1.44) / (IMPACT_SEC - 1.44));
  const fistEase = fistIn * fistIn * fistIn; // explosive acceleration into camera!
  const fistRetract = smoothstep(1.86, 2.22, t);
  const fistAlpha =
    t >= 1.44 && t <= 2.24
      ? smoothstep(1.44, 1.5, t) * (1 - fistRetract)
      : 0;
  const fistScale = 0.14 + 1.24 * fistEase - 0.45 * fistRetract;

  // White impact flash right at 1.68s
  const flashAlpha =
    t >= IMPACT_SEC - 0.02 && t <= IMPACT_SEC + 0.22
      ? (1 - clamp01((t - (IMPACT_SEC - 0.02)) / 0.24)) * 0.85
      : 0;

  // Spiderweb shattered glass screen overlay (1.67s -> 4.65s)
  const crackAlpha =
    t >= IMPACT_SEC - 0.01
      ? smoothstep(IMPACT_SEC - 0.01, IMPACT_SEC + 0.03, t) * (1 - smoothstep(3.95, 4.7, t))
      : 0;
  const crackPop = 1.06 - 0.06 * smoothstep(IMPACT_SEC, IMPACT_SEC + 0.14, t);

  // Flying glass shards burst (1.68s -> 2.65s)
  const shardProg = clamp01((t - IMPACT_SEC) / 0.92);
  const shardAlpha =
    t >= IMPACT_SEC && t <= IMPACT_SEC + 0.95
      ? (1 - smoothstep(0.45, 1.0, shardProg)) * 0.92
      : 0;

  // Act 3 huffy follow-up bubble (2.25s -> 4.35s)
  const huffBubbleAlpha =
    smoothstep(2.25, 2.52, t) * (1 - smoothstep(3.95, 4.35, t));

  return (
    <div
      className="fixed inset-0 z-[28] pointer-events-none overflow-hidden select-none"
      aria-live="polite"
    >
      {/* 1. Act 1 Speech Bubble: "踩到我的脚了" */}
      {angryBubbleAlpha > 0.01 && (
        <div
          data-stepped-foot-bubble="angry"
          style={{
            position: 'absolute',
            left: '50%',
            top: '14%',
            transform: `translate(-50%, 0) translateX(${angryShakeX}px) scale(${0.86 + 0.18 * angryBubbleAlpha})`,
            opacity: angryBubbleAlpha,
            background: 'linear-gradient(135deg, rgba(255, 240, 242, 0.97), rgba(254, 215, 226, 0.97))',
            color: '#991B1B',
            border: '2.5px solid rgba(239, 68, 68, 0.9)',
            boxShadow: '0 10px 28px rgba(220, 38, 38, 0.32)',
          }}
          className="px-5 py-2.5 rounded-full text-[16px] font-extrabold tracking-wide backdrop-blur-md whitespace-nowrap flex items-center gap-2"
        >
          <span className="text-[19px]">💢</span>
          <span>踩到我的脚了！！</span>
        </div>
      )}

      {/* 2. Spiderweb Shattered Glass Screen Overlay */}
      {crackAlpha > 0.01 && (
        <div
          data-stepped-foot-crack=""
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: crackAlpha * 0.94,
            transform: `scale(${crackPop})`,
          }}
        >
          <img
            src="./fx/fx_screen_crack.png"
            alt="碎屏特效"
            draggable={false}
            style={{
              width: 'min(115vmax, 1280px)',
              height: 'min(115vmax, 1280px)',
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 12px rgba(180, 225, 255, 0.65))',
            }}
          />
        </div>
      )}

      {/* 3. Flying Glass Shards */}
      {shardAlpha > 0.01 &&
        SHARDS.map((s) => {
          const ease = 1 - Math.pow(1 - shardProg, 2.2);
          return (
            <div
              key={s.id}
              style={{
                position: 'absolute',
                left: `calc(50% + ${(s.dx * ease).toFixed(1)}vw)`,
                top: `calc(50% + ${(s.dy * ease + shardProg * shardProg * 14).toFixed(1)}vh)`,
                width: `${s.size}px`,
                height: `${s.size}px`,
                opacity: shardAlpha,
                transform: `translate(-50%, -50%) rotate(${s.rot + shardProg * 260}deg)`,
                background: 'linear-gradient(135deg, rgba(255,255,255,0.92), rgba(186,230,253,0.65))',
                clipPath: 'polygon(50% 0%, 100% 72%, 14% 100%)',
                boxShadow: '0 0 8px rgba(147, 197, 253, 0.8)',
              }}
            />
          );
        })}

      {/* 4. Giant Anime Fist Punching Straight at the Screen! */}
      {fistAlpha > 0.01 && (
        <div
          data-stepped-foot-fist=""
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(520px, 82vw)',
            transform: `translate(-50%, -50%) scale(${fistScale}) rotate(${-6 + fistEase * 6}deg)`,
            opacity: fistAlpha,
            filter: 'drop-shadow(0 16px 40px rgba(236, 72, 153, 0.55))',
          }}
        >
          <img
            src="./fx/fx_anime_fist.png"
            alt="一拳碎屏"
            draggable={false}
            className="w-full h-auto block"
          />
        </div>
      )}

      {/* 5. White Comic Impact Flash */}
      {flashAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,1), rgba(255,220,235,0.85))',
            opacity: flashAlpha,
          }}
        />
      )}

      {/* 6. Act 3 Huffy Follow-up Bubble */}
      {huffBubbleAlpha > 0.01 && (
        <div
          data-stepped-foot-bubble="huff"
          style={{
            position: 'absolute',
            left: '50%',
            top: '14%',
            transform: `translate(-50%, ${(1 - huffBubbleAlpha) * -8}px)`,
            opacity: huffBubbleAlpha,
            background: 'rgba(255, 245, 247, 0.95)',
            color: '#9D174D',
            border: '2px solid rgba(244, 114, 182, 0.85)',
            boxShadow: '0 8px 24px rgba(190, 24, 93, 0.22)',
          }}
          className="px-4 py-2 rounded-full text-[13.5px] font-bold tracking-wide backdrop-blur-md whitespace-nowrap"
        >
          😤 哼！下次走路看脚下！
        </div>
      )}
    </div>
  );
};
