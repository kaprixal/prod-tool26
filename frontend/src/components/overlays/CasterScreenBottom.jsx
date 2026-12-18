import { useState, useEffect } from 'react';
import { asset, presetAsset, PREDICTION_PRESETS } from '../../api';
import Slideshow from './Slideshow';
import PredictionsBar from './PredictionsBar';

const slideshowModules = import.meta.glob(
  './assets/sponsor_slideshow/*.{png,jpg,jpeg,webp,gif}',
  { eager: true }
);
const SLIDESHOW_IMGS = Object.values(slideshowModules).map((m) => m.default);

const FADE_MS = 500;

// Each half sits on its own full-screen layer so it can fade as one piece.
const LAYER = {
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  transition: `opacity ${FADE_MS}ms ease-in-out`,
};

/** Keeps the predictions panel on screen until its fade-out has finished. */
function useStaysMountedWhileFading(visible) {
  const [mounted, setMounted] = useState(visible);
  useEffect(() => {
    if (visible) {
      setMounted(true);
      return undefined;
    }
    const timer = setTimeout(() => setMounted(false), FADE_MS);
    return () => clearTimeout(timer);
  }, [visible]);
  return mounted;
}

const GAME_LOGOS = { ow2: 'ow', lol: 'lol', val: 'val', mr: 'mr', dl: 'dl', cs2: 'cs2', tft: 'tft' };

/**
 * Bottom half shared by the caster and interview cam screens: the title and
 * sponsor panel on the left, the team logos and score on the right.
 *
 * In presets listed in PREDICTION_PRESETS the cam box images stop above this
 * area and the panels come from casters_bottom.png, so the whole bottom half
 * can switch to the predictions panel from the dashboard. The two crossfade.
 *
 * camBoxWidth: width of the screen's cam frame; the predictions panel is never
 * narrower than it.
 */
export default function CasterScreenBottom({ state, camBoxWidth }) {
  const cm = state.currMatch || '1';
  const match = state.matches?.[cm];
  const t1score = match?.t1TotalScore ?? 0;
  const t2score = match?.t2TotalScore ?? 0;
  const defaultLogo = asset(`/assets/game_logos/${GAME_LOGOS[match?.game] || 'blank'}.png`);
  const t1logo = match?.team1?.logo || defaultLogo;
  const t2logo = match?.team2?.logo || defaultLogo;

  const hasPredictions = PREDICTION_PRESETS.includes(state.stylePreset);
  const showPredictions = hasPredictions && !!state.predictions?.show;
  const predictionsMounted = useStaysMountedWhileFading(showPredictions);
  const teams = {
    t1: { name: match?.team1?.name || 'Team 1', logo: t1logo, fallbackLogo: defaultLogo },
    t2: { name: match?.team2?.name || 'Team 2', logo: t2logo, fallbackLogo: defaultLogo },
  };

  const isZeroZero = t1score === 0 && t2score === 0;
  const vsSrc = isZeroZero
    ? presetAsset('casters_and_interviews', 'casters_vs_1.png')
    : presetAsset('casters_and_interviews', 'casters_vs_2.png');

  return (
    <>
      {predictionsMounted && (
        <div
          style={{
            ...LAYER,
            zIndex: 4,
            opacity: showPredictions ? 1 : 0,
            animation: `caster-bottom-fade-in ${FADE_MS}ms ease-in-out backwards`,
          }}
        >
          <PredictionsBar predictions={state.predictions} teams={teams} minWidth={camBoxWidth} />
        </div>
      )}

      <div style={{ ...LAYER, zIndex: 2, opacity: showPredictions ? 0 : 1 }}>
      {/* Title */}
      <div className="flex flex-col">
        <div id="caster-streamtitle" className="font-built-bold text-4xl text-center">{state.streamTitle}</div>
        <div id="caster-subtitle" className="font-built-bold text-center text-2xl">{state.subtitle}</div>
      </div>

      <div id="divider" />

      {hasPredictions && (
        <img className="stacked-image" src={presetAsset('casters_and_interviews', 'casters_bottom.png')} alt="" />
      )}

      {/* VS asset */}
      <img className="stacked-image" src={vsSrc} style={{ zIndex: 2 }} alt="" />

      {/* Score */}
      {!isZeroZero && (
        <div
          className="text-center font-integral-bold"
          style={{
            fontSize: 80,
            borderRadius: 38,
            fontWeight: 900,
            position: 'absolute',
            top: 875,
            left: 1340,
            width: 259.53,
            height: 115,
            zIndex: 3,
            color: '#172953',
          }}
        >
          {t1score} - {t2score}
        </div>
      )}

      {/* Team logos */}
      <img
        src={t1logo}
        onError={(e) => { e.target.src = defaultLogo; }}
        style={{
          position: 'absolute',
          height: 136,
          width: 136,
          objectFit: 'contain',
          zIndex: 3,
          top: 868,
          left: isZeroZero ? 1229 : 1170,
        }}
        alt=""
      />
      <img
        src={t2logo}
        onError={(e) => { e.target.src = defaultLogo; }}
        style={{
          position: 'absolute',
          height: 136,
          width: 136,
          objectFit: 'contain',
          zIndex: 3,
          top: 868,
          left: isZeroZero ? 1595 : 1640,
        }}
        alt=""
      />

      <Slideshow images={SLIDESHOW_IMGS} top={873} left={140} width={300} height={120} interval={5000} />
      </div>
    </>
  );
}
