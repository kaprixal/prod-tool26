import { useEffect, useRef, useState } from 'react';
import { usePolledState } from '../../hooks/usePolledState';

// Source pages are 720x450 canvases; the card itself starts 16px in.
const SRC_W = 720;
const SRC_H = 450;
const CARD_INSET = 16;
const SCALE = 0.7; // card ≈ 479x291, enough to cover the OW chat box

const LEFT = 51;
const TOP = 476;

const SHOW_MS = 6000; // 2.8s animation + hold
const FADE_MS = 400;
const STALE_MS = 10000; // ignore triggers older than this when the source (re)loads

/**
 * UTES Fantuan "Checkpoint" / "Arrival" cards, drawn inside the in-game
 * overlay. Plays the triggered animation once over the OW chat, then hides.
 */
export default function FantuanChatAnim() {
  const { state } = usePolledState(250);
  const [playing, setPlaying] = useState(null); // { type, nonce }
  const [fading, setFading] = useState(false);
  const lastNonce = useRef(null);

  const ready = !!state;
  const anim = state?.fantuanAnim;
  const animType = anim?.type;
  const animNonce = anim?.nonce ?? 0;

  useEffect(() => {
    if (!ready) return;
    const nonce = animNonce;
    if (lastNonce.current === null) {
      lastNonce.current = nonce;
      if (!nonce || Date.now() - nonce > STALE_MS) return;
    } else if (nonce === lastNonce.current) {
      return;
    }
    lastNonce.current = nonce;
    if (animType !== 'checkpoint' && animType !== 'arrival') return;

    setFading(false);
    setPlaying({ type: animType, nonce });
  }, [ready, animNonce, animType]);

  const playingNonce = playing?.nonce;
  useEffect(() => {
    if (!playingNonce) return;
    const fadeTimer = setTimeout(() => setFading(true), SHOW_MS);
    const endTimer = setTimeout(() => setPlaying(null), SHOW_MS + FADE_MS);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
    };
  }, [playingNonce]);

  if (!playing) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: LEFT - CARD_INSET * SCALE,
        top: TOP - CARD_INSET * SCALE,
        width: SRC_W * SCALE,
        height: SRC_H * SCALE,
        overflow: 'hidden',
        opacity: fading ? 0 : 1,
        transition: `opacity ${FADE_MS}ms ease`,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <iframe
        key={playing.nonce}
        src={`/fantuan/${playing.type}.html`}
        title={playing.type}
        scrolling="no"
        allowTransparency
        style={{
          width: SRC_W,
          height: SRC_H,
          border: 0,
          background: 'transparent',
          transform: `scale(${SCALE})`,
          transformOrigin: 'top left',
        }}
      />
    </div>
  );
}
