import { usePolledState } from '../../hooks/usePolledState';
import { asset } from '../../api';
import Slideshow from './Slideshow';
import FantuanChatAnim from './FantuanChatAnim';

const slideshowModules = import.meta.glob(
  './assets/sponsor_slideshow_ingame/*.{png,jpg,jpeg,webp,gif}',
  { eager: true }
);
const SLIDESHOW_IMGS = Object.values(slideshowModules).map((m) => m.default);

const isLolNameLong = (name) => name && name.length > 5;

/**
 * Per-game slideshow position/size config.
 * Add or adjust entries here to position the sponsor slideshow for each game.
 * Games omitted from this map will not show the slideshow.
 *
 * Properties mirror the Slideshow component props:
 *   top, left, width, height, size, interval, fadeDuration
 */
const SLIDESHOW_CONFIG = {
  ow2: { top: 170, left: 40, size: 100 },
  lol: { top: 973, left: 10, width: 288 , height: 99},
  val: { top: 0, left: 1800, size: 100 },
  mr:  { top: 1010, left: 1190, width: 230, height: 70 },
  dl:  { top: 812, left: 230, size: 200 },
  cs2: { top: 1000, left: 1680, height: 80, width: 240 },
};

/**
 * In-game overlay – shows team names, logos, scores, format
 * and map-set display with game-specific styling.
 *
 * Ported from legacy live/overlay.html
 */

/* ---- Pip ID lookup tables matching legacy HTML exactly ---- */
const VAL_BO5_T1 = ['p_1', 'p_2', 'p_3'];
const VAL_BO5_T2 = ['p_4', 'p_5', 'p_6'];
const VAL_BO3_T1 = [
  { id: 'p_7', style: { left: 890 } },
  { id: 'p_8', style: { top: 110, left: 908 } },
];
const VAL_BO3_T2 = [
  { id: 'p_9', style: { right: 890 } },
  { id: 'p_10', style: { top: 110, right: 908 } },
];

const LOL_BO5_T1 = ['s1', 's2', 's3'];
const LOL_BO5_T2 = ['s4', 's5', 's6'];
const LOL_BO3_T1 = [
  { id: 's7', style: { top: 17 } },
  { id: 's8', style: { top: 40 } },
];
const LOL_BO3_T2 = [
  { id: 's9', style: { top: 17 } },
  { id: 's10', style: { top: 40 } },
];

const MR_BO5_T1 = ['mr1', 'mr2', 'mr3'];
const MR_BO5_T2 = ['mr4', 'mr5', 'mr6'];
const MR_BO3_T1 = ['mr7', 'mr8'];
const MR_BO3_T2 = ['mr9', 'mr10'];

/* OW ban indicator: one side of the format box per team. The portrait is the
   ban screen's tile cropped to its 114px portrait window at (8, 9). */
function renderOwBans(bans, team) {
  const heroes = Object.keys(bans).filter((hero) => bans[hero] === team);
  if (heroes.length === 0) return null;
  return (
    <div className={`ow-overlay-bans ow-overlay-bans-${team}`} style={{ zIndex: 3 }}>
      {heroes.map((hero) => (
        <div key={hero} className="ow-ban-portrait">
          <img src={asset(`/assets/ow_ban_assets/${hero}.png`)} alt={hero} />
        </div>
      ))}
      <div className="ow-ban-label">BAN</div>
    </div>
  );
}

/* Render a group of pips/squares with their legacy IDs */
function renderPipGroup(items, filledCount, className) {
  return items.map((item, i) => {
    const id = typeof item === 'string' ? item : item.id;
    const extraStyle = typeof item === 'string' ? {} : item.style;
    return (
      <div
        key={id}
        id={id}
        className={className}
        style={{
          backgroundColor: i < filledCount ? '#fff' : 'black',
          ...extraStyle,
        }}
      />
    );
  });
}

export default function Overlay() {
  const { state } = usePolledState(1000);
  if (!state) return null;

  const cm = state.currMatch || '1';
  const match = state.matches?.[cm];
  if (!match) return null;

  const game = match.game || '';

  const t1name = match.team1?.name || '';
  const t2name = match.team2?.name || '';
  const gameLogoMap = { ow2: 'ow', lol: 'lol', val: 'val', mr: 'mr', dl: 'dl', cs2: 'cs2', tft: 'tft' };
  const defaultLogo = asset(`/assets/game_logos/${gameLogoMap[game] || 'blank'}.png`);
  const t1logo = match.team1?.logo || defaultLogo;
  const t2logo = match.team2?.logo || defaultLogo;
  const t1score = match.t1TotalScore ?? 0;
  const t2score = match.t2TotalScore ?? 0;
  const format = match.format || 'ft2';
  const maps = match.maps || {};
  const streamTitle = state.streamTitle || '';

  /* ---- map label helpers (OW / VAL) ---- */
  const mapCount = format === 'ft1' ? 1 : format === 'ft2' ? 3 : 5;
  const mapEntries = [];
  for (let i = 1; i <= mapCount; i++) {
    const m = maps[`map${i}`] || {};
    mapEntries.push({
      name: m.name === '+' ? (m.type === '+' ? 'Undecided' : m.type) : m.name,
      type: m.type || '+',
      state: m.state || 'unplayed',
    });
  }

  const findActiveMapIndex = () => {
    for (let i = 0; i < mapEntries.length; i++) {
      if (mapEntries[i].state === 'in progress' || mapEntries[i].state === 'up next') return i;
    }
    return mapEntries.length - 1;
  };
  const activeIdx = findActiveMapIndex();

  /* ---- Determine overlay image ---- */
  const overlayImgMap = {
    ow2: asset('/assets/in_game_overlay/ingame_ow_main.png'),
    lol: asset('/assets/in_game_overlay/ingame_league_main.png'),
    val: asset('/assets/in_game_overlay/ingame_valo_main.png'),
    mr: asset('/assets/in_game_overlay/ingame_rivals_main.png'),
    dl: asset('/assets/in_game_overlay/ingame_deadlock_main.png'),
    cs2: asset('/assets/in_game_overlay/ingame_cs2_main.png'),
    tft: asset('/assets/in_game_overlay/ingame_tft_main.png'),
  };
  const overlayImg = overlayImgMap[game] || '';

  /* Deadlock: surface player names for overlay */
  const players = match.players || {};

  /* ---- Format text for OW ---- */
  const formatLabel = format === 'ft3' ? 'Best of 5' : format === 'ft2' ? 'Best of 3' : 'Best of 1';
  const formatLabelcs2 = format === 'ft3' ? 'bo5' : format === 'ft2' ? 'bo3' : 'bo1';

  /* ---- OW map-type icon path ---- */
  const owTypeIcon = (type) =>
    type === '+'
      ? asset('/assets/in_game_overlay/ow_icons/undecided.png')
      : asset(`/assets/in_game_overlay/ow_icons/${type.toLowerCase()}.png`);

  /* ------------ RENDER ------------ */
  return (
    <div className="stack-container font-integral-bold">
      <div style={{ color: 'black' }}>
        {/* Background overlay image */}
        <img className="stacked-image" src={overlayImg} style={{ zIndex: 0 }} alt="" />

        {/* Team logos */}
        {/* eslint-disable-next-line no-extra-parens */}
        {(() => {
          const hideLolNames = game === 'lol' && (isLolNameLong(t1name) || isLolNameLong(t2name));
          return (
            <>
              <img
                className={`overlay-logo ${game === 'ow2' ? 'ow-overlay-logo1' : game === 'lol' ? 'lol-overlay-logo1' : game === 'val' ? 'val-overlay-logo1' : game === 'mr' ? 'rivals-overlay-logo1' : game === 'dl' ? 'dl-overlay-logo1' : game === 'cs2' ? 'cs2-overlay-logo1' : game === 'tft' ? 'tft-overlay-logo1' : ''}`}
                style={hideLolNames ? { left: '255px' } : {}}
                src={t1logo}
                onError={(e) => { e.target.src = defaultLogo; }}
                alt=""
              />
              <img
                className={`overlay-logo ${game === 'ow2' ? 'ow-overlay-logo2' : game === 'lol' ? 'lol-overlay-logo2' : game === 'val' ? 'val-overlay-logo2' : game === 'mr' ? 'rivals-overlay-logo2' : game === 'dl' ? 'dl-overlay-logo2' : game === 'cs2' ? 'cs2-overlay-logo2' : game === 'tft' ? 'tft-overlay-logo2' : ''}`}
                style={hideLolNames ? { left: '1628px', right: 'unset' } : {}}
                src={t2logo}
                onError={(e) => { e.target.src = defaultLogo; }}
                alt=""
              />

              {/* Team names */}
              {!hideLolNames && (
                <div
                  className={`font-integral-bold text-white ${game === 'ow2' ? 'ow-overlay-name-1' : game === 'lol' ? 'lol-overlay-name-1' : game === 'val' ? 'val-overlay-name-1' : game === 'mr' ? 'rivals-overlay-name-1' : game === 'dl' ? 'dl-overlay-name-1' : game === 'cs2' ? 'cs2-overlay-name-1' : game === 'tft' ? 'tft-overlay-name-1' : ''}`}
                  style={{ zIndex: 2 }}
                >
                  {t1name}
                </div>
              )}
              {!hideLolNames && (
                <div
                  className={`font-integral-bold text-white ${game === 'ow2' ? 'ow-overlay-name-2' : game === 'lol' ? 'lol-overlay-name-2' : game === 'val' ? 'val-overlay-name-2' : game === 'mr' ? 'rivals-overlay-name-2' : game === 'dl' ? 'dl-overlay-name-2' : game === 'cs2' ? 'cs2-overlay-name-2' : game === 'tft' ? 'tft-overlay-name-2' : ''}`}
                  style={{ zIndex: 2 }}
                >
                  {t2name}
                </div>
              )}
            </>
          );
        })()}

        {/* OW scores (only visible for OW) */}
        {game === 'ow2' && (
          <>
            <div className="font-integral-bold ow-overlay-score-1" style={{ zIndex: 2 }}>{t1score}</div>
            <div className="font-integral-bold ow-overlay-score-2" style={{ zIndex: 2 }}>{t2score}</div>
          </>
        )}

        {/* OW format + title */}
        {game === 'ow2' && (
          <>
            <div className="font-integral-bold ow-overlay-format capitalize">{formatLabel}</div>
            <div className="font-integral-bold ow-overlay-title capitalize" style={{ marginTop: 4 }}>{streamTitle}</div>
            {renderOwBans(state.owBans || {}, 't1')}
            {renderOwBans(state.owBans || {}, 't2')}
          </>
        )}

        {/* VAL title */}
        {game === 'val' && (
          <div className="font-integral-bold val-overlay-title capitalize" style={{ marginTop: 4 }}>{streamTitle}</div>
        )}

        {/* ---- CS2 overlay data ---- */}
        {game === 'cs2' && (
          <>
            {/* TODO: position scores */}
            <div className="font-integral-bold cs2-overlay-score-1" style={{ zIndex: 2 }}>{t1score}</div>
            <div className="font-integral-bold cs2-overlay-score-2" style={{ zIndex: 2 }}>{t2score}</div>
            {/* TODO: position match title */}
            <div className="font-integral-bold cs2-overlay-title capitalize" style={{ zIndex: 2 }}>{streamTitle}</div>
            {/* TODO: position format label */}
            <div className="font-integral-bold cs2-overlay-format capitalize" style={{ zIndex: 2 }}>{formatLabelcs2}</div>
          </>
        )}

        {/* ---- TFT overlay data: logo + team name (above, generic) + subtitle + 4 players per team ---- */}
        {game === 'tft' && (
          <>
            {/* TODO: position subtitle */}
            <div className="font-integral-bold tft-overlay-subtitle capitalize" style={{ zIndex: 2 }}>{state.subtitle || ''}</div>
            <div className="tft-overlay-players tft-overlay-players-t1" style={{ zIndex: 2 }}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="tft-player-name">{players[`p${i}`]?.name || ''}</div>
              ))}
            </div>
            <div className="tft-overlay-players tft-overlay-players-t2" style={{ zIndex: 2 }}>
              {[6, 7, 8, 9].map((i) => (
                <div key={i} className="tft-player-name">{players[`p${i}`]?.name || ''}</div>
              ))}
            </div>
          </>
        )}

        {/* ---- Deadlock overlay data ---- */}
        {game === 'dl' && (
          <>
            <div className="font-integral-bold dl-overlay-format capitalize" style={{ zIndex: 2 }}>{formatLabel}</div>
            <div className="dl-overlay-players dl-overlay-players-t1" style={{ zIndex: 2 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="dl-player-name">{players[`p${i}`]?.name || ''}</div>
              ))}
              <div className="dl-player-name">{players['p11']?.name || ''}</div>
            </div>
            <div className="dl-overlay-players dl-overlay-players-t2" style={{ zIndex: 2 }}>
              {[6, 7, 8, 9, 10].map((i) => (
                <div key={i} className="dl-player-name">{players[`p${i}`]?.name || ''}</div>
              ))}
              <div className="dl-player-name">{players['p12']?.name || ''}</div>
            </div>
            <div className="font-integral-bold dl-overlay-score-1" style={{ zIndex: 2 }}>{t1score}</div>
            <div className="font-integral-bold dl-overlay-score-2" style={{ zIndex: 2 }}>{t2score}</div>
          </>
        )}

        {/* ---- LoL Score Pips ---- */}
        {game === 'lol' && format === 'ft2' && (
          <div id="lol-bo3">
            {renderPipGroup(LOL_BO3_T1, t1score, 'lol_square')}
            {renderPipGroup(LOL_BO3_T2, t2score, 'lol_square')}
          </div>
        )}
        {game === 'lol' && format === 'ft3' && (
          <div id="lol-bo5" style={{ zIndex: 10 }}>
            {renderPipGroup(LOL_BO5_T1, t1score, 'lol_square')}
            {renderPipGroup(LOL_BO5_T2, t2score, 'lol_square')}
          </div>
        )}

        {/* ---- MR Score Pips ---- */}
        {game === 'mr' && format === 'ft2' && (
          <div id="mr-bo3">
            {renderPipGroup(MR_BO3_T1, t1score, 'mr_square')}
            {renderPipGroup(MR_BO3_T2, t2score, 'mr_square')}
          </div>
        )}
        {game === 'mr' && format === 'ft3' && (
          <div id="mr-bo5" style={{ zIndex: 10 }}>
            {renderPipGroup(MR_BO5_T1, t1score, 'mr_square')}
            {renderPipGroup(MR_BO5_T2, t2score, 'mr_square')}
          </div>
        )}

        {/* ---- VAL Score Pips ---- */}
        {game === 'val' && format === 'ft2' && (
          <div id="val-bo3">
            {renderPipGroup(VAL_BO3_T1, t1score, 'val_p')}
            {renderPipGroup(VAL_BO3_T2, t2score, 'val_p')}
          </div>
        )}
        {game === 'val' && format === 'ft3' && (
          <div id="val-bo5">
            {renderPipGroup(VAL_BO5_T1, t1score, 'val_p')}
            {renderPipGroup(VAL_BO5_T2, t2score, 'val_p')}
          </div>
        )}

        {/* ---- Map-set labels (OW / VAL) ---- */}
        {(game === 'ow2' || game === 'val') && format !== 'ft1' && (
          <div
            className={`mapset ${
              game === 'ow2'
                ? format === 'ft2' ? 'ow-bo3-mapset' : 'ow-bo5-mapset'
                : format === 'ft2' ? 'val-bo3-mapset' : 'val-bo5-mapset'
            }`}
            style={{ color: 'white', fontSize: format === 'ft2' ? '8px' : undefined }}
          >
            {mapEntries.map((entry, i) => {
              const isActive = i === activeIdx;
              const iconSrc = game === 'ow2'
                ? owTypeIcon(entry.type)
                : asset('/assets/in_game_overlay/ow_icons/undecided.png');
              return (
                <div className="map-label" key={i}>
                  <div className={`font-integral-bold ${isActive ? 'map-on' : 'map-off'}`}>
                    {game === 'ow2' ? (entry.name === '+' ? (entry.type === '+' ? 'Undecided' : entry.type.toUpperCase()) : entry.name.toUpperCase()) : (entry.name === '+' ? 'Undecided' : entry.name.toUpperCase())}
                  </div>
                  <img
                    src={iconSrc}
                    style={{ height: 12, width: 12, opacity: isActive ? 1 : 0.31 }}
                    alt=""
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sponsor slideshow — position/size configured per game above */}
      {SLIDESHOW_CONFIG[game] && (
        <Slideshow images={SLIDESHOW_IMGS} {...SLIDESHOW_CONFIG[game]} />
      )}

      <FantuanChatAnim />
    </div>
  );
}
