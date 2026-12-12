import React, { useEffect, useState } from 'react';
import type { ParamValues } from '../types/live2d';

export const TOUCH_REACTION_DURATION_MS = 2600;

export type TouchReactionKind =
  | 'angry'
  | 'shy'
  | 'closed_smile'
  | 'wink_tease'
  | 'surprised'
  | 'pout_blush';

export interface TouchReactionState {
  id: number;
  kind: TouchReactionKind;
  startedAt: number;
  clientX: number;
  clientY: number;
  sideSign: 1 | -1;
}

const REACTION_META: Record<
  TouchReactionKind,
  { emoji: string; text: string; bg: string; border: string; color: string }
> = {
  angry: {
    emoji: '💢',
    text: '哼！不许乱摸！',
    bg: 'rgba(255, 240, 242, 0.95)',
    border: 'rgba(239, 68, 68, 0.75)',
    color: '#991B1B',
  },
  shy: {
    emoji: '😳',
    text: '呀…好害羞…',
    bg: 'rgba(255, 240, 248, 0.95)',
    border: 'rgba(244, 114, 182, 0.8)',
    color: '#9D174D',
  },
  closed_smile: {
    emoji: '😆',
    text: '嘻嘻，好痒呀~',
    bg: 'rgba(255, 251, 235, 0.95)',
    border: 'rgba(245, 158, 11, 0.8)',
    color: '#92400E',
  },
  wink_tease: {
    emoji: '😉',
    text: '嘿嘿，抓到你啦~',
    bg: 'rgba(245, 243, 255, 0.95)',
    border: 'rgba(139, 92, 246, 0.8)',
    color: '#5B21B6',
  },
  surprised: {
    emoji: '❗',
    text: '哇吓我一跳！',
    bg: 'rgba(239, 246, 255, 0.95)',
    border: 'rgba(59, 130, 246, 0.8)',
    color: '#1E40AF',
  },
  pout_blush: {
    emoji: '🥺',
    text: '干嘛戳人家啦…',
    bg: 'rgba(253, 242, 248, 0.95)',
    border: 'rgba(217, 70, 239, 0.75)',
    color: '#86198F',
  },
};

const ALL_REACTIONS: TouchReactionKind[] = [
  'angry',
  'shy',
  'closed_smile',
  'wink_tease',
  'surprised',
  'pout_blush',
];

export function pickRandomTouchReaction(prevKind?: TouchReactionKind): TouchReactionKind {
  const pool = prevKind ? ALL_REACTIONS.filter((k) => k !== prevKind) : ALL_REACTIONS;
  return pool[Math.floor(Math.random() * pool.length)];
}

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
 * Applies the active body-touch reaction smoothly onto the Live2D control frame.
 */
export function applyTouchReactionToParams(
  target: ParamValues,
  reaction: TouchReactionState,
  nowMs: number
): boolean {
  const elapsedMs = nowMs - reaction.startedAt;
  if (elapsedMs < 0 || elapsedMs >= TOUCH_REACTION_DURATION_MS) return false;

  const t = elapsedMs / 1000;
  const dur = TOUCH_REACTION_DURATION_MS / 1000;
  const envIn = smoothstep(0, 0.16, t);
  const envOut = 1 - smoothstep(dur - 0.55, dur, t);
  const env = envIn * envOut;
  const s = reaction.sideSign;

  let angleX = target.ParamAngleX;
  let angleY = target.ParamAngleY;
  let angleZ = target.ParamAngleZ;
  let bodyAngleX = target.ParamBodyAngleX;
  let bodyAngleY = target.ParamBodyAngleY;
  let bodyAngleZ = target.ParamBodyAngleZ;
  let eyeOpenL = target.ParamEyeLOpen;
  let eyeOpenR = target.ParamEyeROpen;
  let eyeSmileL = target.ParamEyeLSmile;
  let eyeSmileR = target.ParamEyeRSmile;
  let eyeBallX = target.ParamEyeBallX;
  let eyeBallY = target.ParamEyeBallY;
  let browLY = target.ParamBrowLY;
  let browRY = target.ParamBrowRY;
  let browLAngle = target.ParamBrowLAngle;
  let browRAngle = target.ParamBrowRAngle;
  let browLForm = target.ParamBrowLForm;
  let browRForm = target.ParamBrowRForm;
  let mouthOpen = target.ParamMouthOpenY;
  let mouthSmile = target.ParamMouthForm;
  let mouthO = target.ParamMouthFunnel;
  let cheekPuff = target.ParamCheekPuff;
  let blush = target.ParamCheek;
  let starry = target.ParamEyeStarry;
  let armL = target.ParamArmL;
  let armR = target.ParamArmR;

  switch (reaction.kind) {
    case 'angry': {
      const huff = Math.sin(t * 14) * Math.exp(-t * 1.4);
      angleX = s * 14 + huff * 4;
      angleY = -5 + huff * 3;
      angleZ = s * 8;
      bodyAngleX = s * 4.5;
      bodyAngleZ = s * 2.5;
      eyeOpenL = 0.82;
      eyeOpenR = 0.82;
      eyeSmileL = 0;
      eyeSmileR = 0;
      eyeBallX = -s * 0.45;
      eyeBallY = 0.1;
      browLY = -0.55;
      browRY = -0.55;
      browLAngle = -0.9;
      browRAngle = -0.9;
      browLForm = -0.75;
      browRForm = -0.75;
      mouthOpen = 0.24 + 0.14 * Math.abs(Math.sin(t * 9));
      mouthSmile = -0.9;
      mouthO = 0.1;
      cheekPuff = 0.65;
      blush = 0.65;
      starry = 0;
      armL = -0.35;
      armR = -0.35;
      break;
    }
    case 'shy': {
      const wiggle = Math.sin(t * 5.2);
      angleX = -s * 9 + wiggle * 3;
      angleY = -8;
      angleZ = s * 10 + wiggle * 2.5;
      bodyAngleX = -s * 3;
      bodyAngleY = -2;
      bodyAngleZ = s * 3.5;
      eyeOpenL = 0.76;
      eyeOpenR = 0.76;
      eyeSmileL = 0.48;
      eyeSmileR = 0.48;
      eyeBallX = s * 0.75;
      eyeBallY = -0.25;
      browLY = -0.2;
      browRY = -0.2;
      browLAngle = 0.58;
      browRAngle = 0.58;
      browLForm = -0.3;
      browRForm = -0.3;
      mouthOpen = 0.12;
      mouthSmile = 0.3;
      mouthO = 0.45;
      cheekPuff = 0.25;
      blush = 1.0;
      starry = 0;
      armL = 0.22;
      armR = 0.22;
      break;
    }
    case 'closed_smile': {
      const bounce = Math.sin(t * 7.2);
      angleX = bounce * 8;
      angleY = 4 + Math.abs(bounce) * 3.5;
      angleZ = bounce * 10.5;
      bodyAngleX = bounce * 3.5;
      bodyAngleY = 1.5 + Math.abs(bounce) * 2;
      bodyAngleZ = bounce * 4.2;
      eyeOpenL = 0;
      eyeOpenR = 0;
      eyeSmileL = 1.0;
      eyeSmileR = 1.0;
      browLY = 0.5;
      browRY = 0.5;
      browLAngle = -0.15;
      browRAngle = -0.15;
      browLForm = 0.6;
      browRForm = 0.6;
      mouthOpen = 0.42 + 0.24 * Math.abs(Math.sin(t * 8.5));
      mouthSmile = 1.0;
      mouthO = 0;
      cheekPuff = 0;
      blush = 0.85;
      starry = 0;
      armL = 0.48 + bounce * 0.25;
      armR = 0.48 - bounce * 0.25;
      break;
    }
    case 'wink_tease': {
      angleX = s * 10;
      angleY = 4;
      angleZ = s * 11;
      bodyAngleX = s * 3.5;
      bodyAngleZ = s * 3.8;
      eyeOpenL = s > 0 ? 0 : 1.05;
      eyeOpenR = s > 0 ? 1.05 : 0;
      eyeSmileL = s > 0 ? 1.0 : 0.25;
      eyeSmileR = s > 0 ? 0.25 : 1.0;
      eyeBallX = -s * 0.25;
      eyeBallY = 0.08;
      browLY = 0.35;
      browRY = 0.35;
      browLAngle = -0.15;
      browRAngle = -0.15;
      mouthOpen = 0.22;
      mouthSmile = 0.92;
      mouthO = 0;
      blush = 0.72;
      starry = 0.85;
      armL = 0.4;
      armR = 0.25;
      break;
    }
    case 'surprised': {
      const jolt = Math.exp(-t * 3.8);
      angleX = -s * 5 * jolt;
      angleY = 8 * jolt + 3;
      angleZ = s * 6 * jolt;
      bodyAngleY = 4 * jolt;
      eyeOpenL = 1.24;
      eyeOpenR = 1.24;
      eyeSmileL = 0;
      eyeSmileR = 0;
      eyeBallX = 0;
      eyeBallY = 0.2;
      browLY = 0.9;
      browRY = 0.9;
      browLAngle = 0.1;
      browRAngle = 0.1;
      mouthOpen = 0.74;
      mouthSmile = 0;
      mouthO = 0.88;
      blush = 0.5;
      starry = 0.75;
      armL = 0.55 * jolt + 0.15;
      armR = 0.55 * jolt + 0.15;
      break;
    }
    case 'pout_blush': {
      const sway = Math.sin(t * 4.5);
      angleX = s * 7 + sway * 2.5;
      angleY = -4;
      angleZ = -s * 8;
      bodyAngleZ = -s * 2.5;
      eyeOpenL = 0.88;
      eyeOpenR = 0.88;
      eyeSmileL = 0.1;
      eyeSmileR = 0.1;
      eyeBallX = -s * 0.35;
      eyeBallY = 0.2;
      browLY = -0.25;
      browRY = -0.25;
      browLAngle = 0.65;
      browRAngle = 0.65;
      browLForm = -0.45;
      browRForm = -0.45;
      mouthOpen = 0.14;
      mouthSmile = -0.4;
      mouthO = 0.8;
      cheekPuff = 0.95;
      blush = 0.92;
      starry = 0;
      armL = -0.15;
      armR = -0.15;
      break;
    }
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
  target.ParamEyeStarry = mix(target.ParamEyeStarry, starry, env);
  target.ParamArmL = mix(target.ParamArmL, armL, env);
  target.ParamArmR = mix(target.ParamArmR, armR, env);

  return true;
}

export const TouchReactionOverlay: React.FC<{ reaction: TouchReactionState | null }> = ({
  reaction,
}) => {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!reaction) {
      setElapsedMs(0);
      return;
    }
    let raf = 0;
    const tick = () => {
      const next = performance.now() - reaction.startedAt;
      setElapsedMs(next);
      if (next < TOUCH_REACTION_DURATION_MS) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reaction]);

  if (!reaction || elapsedMs >= TOUCH_REACTION_DURATION_MS) return null;

  const t = elapsedMs / 1000;
  const dur = TOUCH_REACTION_DURATION_MS / 1000;
  const enter = smoothstep(0, 0.18, t);
  const exit = 1 - smoothstep(dur - 0.45, dur, t);
  const alpha = enter * exit;
  const floatY = -18 - t * 14;
  const meta = REACTION_META[reaction.kind];

  return (
    <div className="fixed inset-0 z-[27] pointer-events-none select-none" aria-live="polite">
      <div
        data-touch-reaction-bubble={reaction.kind}
        style={{
          position: 'absolute',
          left: `${Math.min(Math.max(reaction.clientX, 110), window.innerWidth - 110)}px`,
          top: `${Math.min(Math.max(reaction.clientY, 96), window.innerHeight - 96)}px`,
          transform: `translate(-50%, ${floatY}px) scale(${0.86 + 0.14 * enter})`,
          opacity: alpha,
          background: meta.bg,
          border: `1.5px solid ${meta.border}`,
          color: meta.color,
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.14)',
        }}
        className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold tracking-wide backdrop-blur-md whitespace-nowrap flex items-center gap-1.5"
      >
        <span>{meta.emoji}</span>
        <span>{meta.text}</span>
      </div>
    </div>
  );
};
