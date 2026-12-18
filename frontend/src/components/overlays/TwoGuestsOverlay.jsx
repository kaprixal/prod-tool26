import { usePolledState } from '../../hooks/usePolledState';
import { presetAsset } from '../../api';
import CasterScreenBottom from './CasterScreenBottom';

/**
 * 2-guest interview cam overlay.
 * Shows 2 caster names inline + 2 guest names inline, scores, team logos.
 * Ported from legacy general/casters_guests/2guests.html
 */
export default function TwoGuestsOverlay() {
  const { state } = usePolledState(1000);
  if (!state) return null;

  return (
    <div className="stack-container text-white">
      {/* Caster names (inline, left side) */}
      <div id="caster-1-iname" className="caster-int font-built-bold text-4xl" style={{ top: 327 }}>
        {state.caster1?.name}
      </div>
      <div id="caster-2-iname" className="caster-int font-built-bold text-4xl" style={{ top: 675 }}>
        {state.caster2?.name}
      </div>

      {/* Guest names (inline, right side) */}
      <div id="guest-1-name" className="caster-int font-built-bold text-4xl" style={{ left: 970, top: 327 }}>
        {state.guest1?.name}
      </div>
      <div id="guest-2-name" className="caster-int font-built-bold text-4xl" style={{ left: 970, top: 675 }}>
        {state.guest2?.name}
      </div>

      {/* Background */}
      <img className="stacked-image" src={presetAsset('casters_and_interviews', 'interview2_cam_box.png')} alt="" />

      <CasterScreenBottom state={state} camBoxWidth={1247} />
    </div>
  );
}
