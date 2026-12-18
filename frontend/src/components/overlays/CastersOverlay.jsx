import { usePolledState } from '../../hooks/usePolledState';
import { presetAsset } from '../../api';
import CasterScreenBottom from './CasterScreenBottom';

/**
 * 2-caster cam overlay – shows caster names/tags, scores, team logos.
 * Ported from legacy general/casters_guests/2casters.html
 */
export default function CastersOverlay() {
  const { state } = usePolledState(1000);
  if (!state) return null;

  return (
    <div className="stack-container text-white">
      {/* Caster 1 */}
      <div id="caster-1-name" className="font-built-bold text-4xl">{state.caster1?.name}</div>
      <div id="caster-1-tag" className="font-built-bold text-2xl">{state.caster1?.info}</div>

      {/* Caster 2 */}
      <div id="caster-2-name" className="font-built-bold text-4xl">{state.caster2?.name}</div>
      <div id="caster-2-tag" className="font-built-bold text-2xl">{state.caster2?.info}</div>

      {/* Background */}
      <img className="stacked-image" src={presetAsset('casters_and_interviews', 'casters_cam_box.png')} alt="" />

      <CasterScreenBottom state={state} camBoxWidth={1459} />
    </div>
  );
}
