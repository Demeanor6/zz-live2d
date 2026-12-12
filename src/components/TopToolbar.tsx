import React from 'react';
import {
  Compass,
  Layers,
  Music2,
  MousePointer2,
  SlidersHorizontal,
  Sparkles,
  Video,
} from 'lucide-react';
import type { CharacterId, RenderOptions, TrackingMode } from '../types/live2d';
import { useI18n } from '../i18n/translations';
import { CharacterSwitcher } from './CharacterSwitcher';
import { Md3BackdropSelect } from './Md3BackdropSelect';
import type { Md3Backdrop } from '../stage/md3Backdrops';
import { OptionMenu, type MusicChoice } from './OptionMenu';

interface TopToolbarProps {
  activeCharacterId: CharacterId;
  onSelectCharacter: (id: CharacterId) => void;
  characterLoading?: boolean;
  onOpenTools: () => void;
  backgroundStyle: RenderOptions['backgroundStyle'];
  stageThemeLabel?: string;
  hasCustomBackground?: boolean;
  /** The MD3 baseline backdrop on stage right now, or null when another background is showing. */
  md3Backdrop?: Md3Backdrop | null;
  onSelectMd3Background?: (id: string) => void;
  onRestoreBackground?: () => void;
  castOpen?: boolean;
  castCount?: number;
  onToggleCast?: () => void;
  accessoryOpen?: boolean;
  accessoryCount?: number;
  onToggleAccessories?: () => void;
  onUploadBackground: () => void;
  onChangeRenderOptions: (patch: Partial<RenderOptions>) => void;
  musicChoice: MusicChoice;
  hasCustomMusic?: boolean;
  onChangeMusic: (choice: MusicChoice) => void;
  onUploadMusic: () => void;
  onSnapshot: () => void;
  onCopyShareUrl: () => void;
  holoCardOpen?: boolean;
  onToggleHoloCard?: () => void;
  /** 语核酱 SAR 3D card overlay (src/sarCard). */
  sarCardOpen?: boolean;
  onToggleSarCard?: () => void;
  petBridgeAvailable?: boolean;
  petOpen?: boolean;
  petBusy?: boolean;
  onTogglePet?: () => void;
  miniStageAvailable?: boolean;
  miniStageOpen?: boolean;
  miniStageBusy?: boolean;
  onToggleMiniStage?: () => void;
}

const MODE_ITEMS: Array<{ id: TrackingMode; icon: React.ReactNode }> = [
  { id: 'cursor', icon: <MousePointer2 className="w-3.5 h-3.5" /> },
  { id: 'gyro', icon: <Compass className="w-3.5 h-3.5" /> },
  { id: 'demo', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'webcam', icon: <Video className="w-3.5 h-3.5" /> },
  { id: 'manual', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
];

interface DesktopModeCapsuleProps {
  trackingMode: TrackingMode;
  onChangeMode: (mode: TrackingMode) => void;
  faceDetected: boolean;
  gyroActive?: boolean;
}

export const DesktopModeCapsule: React.FC<DesktopModeCapsuleProps> = React.memo(
  ({ trackingMode, onChangeMode, faceDetected, gyroActive = false }) => {
    const { getModeLabel, t } = useI18n();
    return (
      <nav
        aria-label={t.trackingMode}
        className="h-10 px-1 rounded-full hig-material flex items-center gap-0.5 shrink-0"
      >
        {MODE_ITEMS.map((item) => {
          const active = trackingMode === item.id;
          const label = getModeLabel(item.id);
          const showLiveDot =
            (item.id === 'webcam' && faceDetected) || (item.id === 'gyro' && gyroActive);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeMode(item.id)}
              aria-pressed={active}
              aria-label={label}
              data-tooltip={label}
              className="md3-interactive relative flex items-center justify-center w-8 h-8 rounded-full cursor-pointer"
              style={{
                background: active ? 'var(--md-sys-color-primary)' : 'transparent',
                color: active
                  ? 'var(--md-sys-color-on-primary)'
                  : 'var(--md-sys-color-on-surface-variant)',
                boxShadow: active ? 'var(--hig-shadow-sm)' : 'none',
              }}
            >
              {item.icon}
              {showLiveDot && (
                <span
                  className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                  style={{ background: active ? '#6EF24C' : '#238626' }}
                />
              )}
            </button>
          );
        })}
      </nav>
    );
  },
);

const BG_CYCLE: Array<RenderOptions['backgroundStyle']> = ['studio', 'dark', 'transparent', 'chroma'];

export const TopToolbar: React.FC<TopToolbarProps> = React.memo(
  ({
    activeCharacterId,
    onSelectCharacter,
    characterLoading = false,
    onOpenTools,
    backgroundStyle,
    stageThemeLabel,
    hasCustomBackground = false,
    md3Backdrop = null,
    onSelectMd3Background,
    onRestoreBackground,
    castOpen = false,
    castCount = 1,
    onToggleCast,
    accessoryOpen = false,
    accessoryCount = 0,
    onToggleAccessories,
    onUploadBackground,
    onChangeRenderOptions,
    musicChoice,
    hasCustomMusic = false,
    onChangeMusic,
    onUploadMusic,
    onSnapshot,
    onCopyShareUrl,
    holoCardOpen = false,
    onToggleHoloCard,
    sarCardOpen = false,
    onToggleSarCard,
    petBridgeAvailable = false,
    petOpen = false,
    petBusy = false,
    onTogglePet,
    miniStageAvailable = false,
    miniStageOpen = false,
    miniStageBusy = false,
    onToggleMiniStage,
  }) => {
    const { t, getBgLabel } = useI18n();
    const backgroundItems = [
      ...BG_CYCLE.map((id) => ({
        id,
        label: getBgLabel(id),
        active: !stageThemeLabel && backgroundStyle === id,
        onSelect: () => onChangeRenderOptions({ backgroundStyle: id }),
      })),
      ...(hasCustomBackground
        ? [{
            id: 'image',
            label: getBgLabel('image'),
            active: !stageThemeLabel && backgroundStyle === 'image',
            onSelect: () => onChangeRenderOptions({ backgroundStyle: 'image' }),
          }]
        : []),
      {
        id: 'upload',
        label: t.uploadBg,
        onSelect: onUploadBackground,
      },
    ];
    const musicItems = [
      {
        id: 'default',
        label: t.musicDefault,
        active: musicChoice === 'default',
        onSelect: () => onChangeMusic('default'),
      },
      ...(hasCustomMusic
        ? [{
            id: 'custom',
            label: t.musicCustom,
            active: musicChoice === 'custom',
            onSelect: () => onChangeMusic('custom'),
          }]
        : []),
      {
        id: 'upload',
        label: t.musicUpload,
        onSelect: onUploadMusic,
      },
      {
        id: 'off',
        label: t.musicOff,
        active: musicChoice === 'off',
        onSelect: () => onChangeMusic('off'),
      },
    ];
    return (
      <header
        data-tour="header"
        className="fixed top-3 left-3 right-3 z-30 h-13 px-3 rounded-[18px] hig-material flex items-center justify-between gap-2"
      >
        {/* Left: Character Switcher Capsule */}
        <div className="flex items-center gap-2 shrink-0 pl-1">
          <CharacterSwitcher
            activeCharacterId={activeCharacterId}
            onSelectCharacter={onSelectCharacter}
            loading={characterLoading}
          />
        </div>

        {/* Right: Stage Background & Music */}
        <div className="flex items-center gap-1.5 shrink-0">
          {!holoCardOpen && (
            <>
              <OptionMenu
                ariaLabel={t.switchBg}
                icon={<Layers className="w-3.5 h-3.5" />}
                label={stageThemeLabel ?? getBgLabel(backgroundStyle)}
                highlighted={backgroundStyle === 'image'}
                items={backgroundItems}
              />

              {onSelectMd3Background && (
                <Md3BackdropSelect current={md3Backdrop} onSelect={onSelectMd3Background} onRestore={onRestoreBackground} />
              )}
            </>
          )}

          <OptionMenu
            ariaLabel={t.music}
            icon={<Music2 className="w-3.5 h-3.5" />}
            label={t.music}
            highlighted={musicChoice !== 'off'}
            items={musicItems}
          />
        </div>
      </header>
    );
  }
);
