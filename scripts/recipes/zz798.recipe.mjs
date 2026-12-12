#!/usr/bin/env node
/**
 * 朝朝798 (zz798) Live2D character pack recipe.
 * Packs 43 pixel-aligned native RGBA sheets generated via Google Flow (Nano Banana 3)
 * into a decoupled schema-2 Live2D character pack for LangCore Live2D Studio.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PNG } from 'pngjs';
import {
  assertSourcesExist,
  createAtomicPackWriter,
  extractLayerAlpha,
  loadRequiredPng,
} from '../rigkit/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const SRC_DIR =
  process.env.ZZ798_SRC_DIR ||
  path.resolve(REPO_ROOT, '..', 'assets-src', 'zz798', 'parts_full');
const PACK_ID = 'zz798';

function main() {
  const spec = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'parts.json'), 'utf8'));
  const [width, height] = spec.canvas;

  assertSourcesExist(SRC_DIR, ['avatar.png', ...spec.parts.map((p) => `${p.id}.png`)]);

  const sheets = spec.parts.map((p) => {
    const src = loadRequiredPng(SRC_DIR, `${p.id}.png`, width, height);
    return {
      spec: p,
      png: extractLayerAlpha(src, { mode: 'native', label: `${PACK_ID}/${p.id}.png` }),
    };
  });

  const avatar = extractLayerAlpha(
    PNG.sync.read(fs.readFileSync(path.join(SRC_DIR, 'avatar.png'))),
    { mode: 'native', label: `${PACK_ID}/avatar.png` }
  );

  // Verify back_hair completely covers face_base
  const layers = new Map(sheets.map(({ spec: s, png }) => [s.id, png]));
  const face = layers.get('face_base');
  const rear = layers.get('back_hair');
  let uncovered = 0;
  for (let i = 3; i < face.data.length; i += 4) {
    if (face.data[i] > 128 && rear.data[i] < 128) uncovered++;
  }
  if (uncovered > 0) {
    throw new Error(`${PACK_ID}: back_hair has ${uncovered} uncovered pixels under face_base`);
  }

  const targetDir = path.join(REPO_ROOT, 'public', 'characters', PACK_ID);
  const writer = createAtomicPackWriter(targetDir, PACK_ID, width, height);
  try {
    for (const { spec: p, png } of sheets) {
      writer.registerPart({
        id: p.id,
        name: p.name,
        nameZh: p.nameZh,
        group: p.group,
        png,
        pivotPx: p.pivot,
        meshCols: p.meshCols,
        meshRows: p.meshRows,
        clipBy: p.clipBy,
        grip: p.grip,
        visible: p.visible ?? true,
        opacity: p.opacity ?? 1,
        includeInSanity: false,
      });
    }
    writer.writeAvatar(avatar);
    writer.commit({
      modelName: 'zz798-chaochao-nb3-rgba',
      version: '1.0.0',
      ...spec.header,
    });
  } catch (err) {
    writer.abort();
    throw err;
  }

  // Write LICENSE.md after atomic directory swap
  fs.writeFileSync(
    path.join(targetDir, 'LICENSE.md'),
    `# 朝朝798 (zz798) Live2D Character Pack\n\nCustom Live2D character pack generated from user-supplied character artwork using Google Flow (Nano Banana 3) native RGBA layer decomposition and rigged with LangCore Live2D Studio's schema-2 pipeline.\n\nFor personal/non-commercial use unless otherwise authorized by the character rights holder.\n`
  );

  // Write decoupled src/characters/zz798/pack.json (order: -1 so she appears first!)
  const packJson = {
    schema: 1,
    id: PACK_ID,
    creator: { name: '朝朝798', url: '' },
    order: -1,
    accent: '#8E5CC8',
    assetBase: `./characters/${PACK_ID}`,
    rig: 'rig.json',
    avatar: {
      candidates: ['avatar.png', 'parts/face_base.png'],
      badgeStyle: 'portrait',
    },
    render: {
      bangsShadow: {
        alpha: 0.14,
        offsetY: 8,
      },
    },
    license: 'Personal / Non-Commercial',
    i18n: {
      'zh-CN': {
        name: '朝朝798',
        studioTitle: '朝朝798 Studio',
        tagline: '皇冠小鳄鱼 · 43 件精细拆层',
        featureHint: '紫眸果冻眼、白玫瑰与皇冠鳄鱼发饰、蕾丝蓬蓬裙随动作摇曳',
        keywords: '朝朝798 zz798 chaochao 鳄鱼 玫瑰 偶像 蕾丝裙 换角色 switch character',
      },
      'zh-TW': {
        name: '朝朝798',
        studioTitle: '朝朝798 Studio',
        tagline: '皇冠小鱷魚 · 43 件精細拆層',
        featureHint: '紫眸果凍眼、白玫瑰與皇冠鱷魚髮飾、蕾絲蓬蓬裙隨動作搖曳',
        keywords: '朝朝798 zz798 chaochao 鱷魚 玫瑰 偶像 蕾絲裙 換角色 switch character',
      },
      en: {
        name: 'Chaochao 798',
        studioTitle: 'Chaochao 798 Studio',
        tagline: 'Crowned Croc Idol · 43 Parts',
        featureHint: 'Violet jelly eyes, white rose & crowned crocodile clips, swaying lace idol gown',
        keywords: 'zz798 chaochao 798 idol crocodile rose lace dress switch character',
      },
      ja: {
        name: '朝朝798',
        studioTitle: '朝朝798 Studio',
        tagline: '王冠ワニのアイドル · 43パーツ',
        featureHint: '紫のぷるぷる瞳、白バラ＆王冠ワニの髪飾り、レースドレスが揺れます',
        keywords: '朝朝798 zz798 アイドル ワニ バラ ドレス キャラ切替',
      },
      ko: {
        name: '차오차오 798',
        studioTitle: '차오차오 798 Studio',
        tagline: '왕관 악어 아이돌 · 43파츠',
        featureHint: '보라빛 젤리 눈, 흰 장미·왕관 악어 헤어핀, 레이스 드레스가 자연스럽게 흔들립니다',
        keywords: '차오차오798 zz798 아이돌 악어 장미 드레스 캐릭터 전환',
      },
    },
  };

  const packDir = path.join(REPO_ROOT, 'src', 'characters', PACK_ID);
  fs.mkdirSync(packDir, { recursive: true });
  fs.writeFileSync(path.join(packDir, 'pack.json'), `${JSON.stringify(packJson, null, 2)}\n`);
  console.log(`OK ${PACK_ID}: ${sheets.length} native RGBA parts -> public/characters/${PACK_ID}`);
}

main();
