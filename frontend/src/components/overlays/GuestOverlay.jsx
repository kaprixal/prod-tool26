import { usePolledState } from '../../hooks/usePolledState';
import { presetAsset } from '../../api';
import CasterScreenBottom from './CasterScreenBottom';

/**
 * 1-guest interview cam overlay.
 * Shows 2 caster names inline, guest name/tag, scores, team logos.
 * Ported from legacy general/casters_guests/1guest.html
 */
export default function GuestOverlay() {
  const { state } = usePolledState(1000);
  if (!state) return null;

  return (
    <div className="stack-container text-white">
      {/* Caster names (inline) */}
      <div id="caster-1-iname" className="caster-int font-built-bold text-3xl" style={{ top: 335 }}>
        {state.caster1?.name}
      </div>
      <div id="caster-2-iname" className="caster-int font-built-bold text-3xl" style={{ top: 685 }}>
        {state.caster2?.name}
      </div>

      {/* Guest info */}
      <div id="caster-2-name" className="font-built-bold text-4xl">{state.guest1?.name}</div>
      <div id="caster-2-tag" className="font-built-bold text-2xl">{state.guest1?.info}</div>

      {/* Background */}
      <img className="stacked-image" src={presetAsset('casters_and_interviews', 'interview_cam_box.png')} alt="" />

      <CasterScreenBottom state={state} camBoxWidth={1247} />
    </div>
  );
}
