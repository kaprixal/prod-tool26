import fantuanLogo from './assets/sponsor_slideshow/fantuan.png';

/**
 * Fantuan "Final Picks" predictions panel: takes the place of the caster
 * screens' title and VS panels. Each card shows one person's predicted
 * winner (by team logo) and score; the card's lower half takes the picked
 * team's colour (team 1 navy, team 2 white).
 */

const TEAL = '#20BDBE';
const INK = '#141414';
const CREAM = '#F4EFE6';
const NAVY = '#1E3765';

const LOGO_WIDTH = 240;
const CARD_WIDTH = 212;

/** fantuan.png is cropped close to the wordmark, so it is shown whole. */
function FantuanWordmark() {
  return (
    <img
      src={fantuanLogo}
      alt="Fantuan Delivery"
      style={{ width: LOGO_WIDTH, height: 'auto', display: 'block' }}
    />
  );
}

/** '2-1', '2 – 1' or '2:1' -> ['2', '1']; anything else is shown as typed. */
function splitScore(score) {
  const parts = (score || '').trim().split(/\s*[-–—:]\s*/);
  return parts.length === 2 && parts[0] && parts[1] ? parts : null;
}

function nameSize(name) {
  if (name.length <= 9) return 38;
  if (name.length <= 12) return 31;
  return 25;
}

function Score({ score, color }) {
  const parts = splitScore(score);
  const style = { fontFamily: 'DrukBold', fontSize: 54, lineHeight: 1, color };
  if (!parts) return <div style={style}>{score}</div>;
  return (
    <div style={{ ...style, display: 'flex', alignItems: 'center', gap: 8 }}>
      <span>{parts[0]}</span>
      <span style={{ width: 22, height: 6, background: TEAL, display: 'inline-block' }} />
      <span>{parts[1]}</span>
    </div>
  );
}

function PredictionCard({ entry, team, index }) {
  const picked = entry.pick === 't1' || entry.pick === 't2';
  const onNavy = entry.pick === 't1';
  const bodyColor = onNavy ? NAVY : picked ? '#FFFFFF' : '#D9D6CF';
  const scoreColor = onNavy ? '#FFFFFF' : INK;

  return (
    <div
      className="prediction-card"
      style={{
        flex: '1 1 0',
        minWidth: CARD_WIDTH, // fewer cards stretch to fill the panel
        height: 139,
        display: 'flex',
        flexDirection: 'column',
        border: `3px solid ${INK}`,
        borderRadius: 14,
        boxShadow: `5px 5px 0 ${INK}`,
        overflow: 'hidden',
        animationDelay: `${index * 70}ms`,
      }}
    >
      {/* Who */}
      <div
        style={{
          height: 62,
          flexShrink: 0,
          background: CREAM,
          borderBottom: `3px solid ${INK}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 8px',
        }}
      >
        <div
          style={{
            fontFamily: 'DrukBold',
            fontSize: nameSize(entry.name),
            textTransform: 'uppercase', // the trial Druk's lowercase i has no dot
            lineHeight: 1.05,
            color: INK,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '100%',
          }}
        >
          {entry.name}
        </div>
        {entry.role && (
          <div
            style={{
              fontFamily: 'DrukWideMedium',
              fontSize: 10,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#0B7173',
              marginTop: 3,
              whiteSpace: 'nowrap',
            }}
          >
            {entry.role}
          </div>
        )}
      </div>

      {/* Pick */}
      <div
        style={{
          flex: 1,
          background: bodyColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          padding: '0 10px',
        }}
      >
        {picked ? (
          <>
            <img
              src={team.logo}
              onError={(e) => { e.target.src = team.fallbackLogo; }}
              alt=""
              style={{
                width: 52,
                height: 52,
                flexShrink: 0,
                objectFit: 'cover',
                borderRadius: 10,
                border: `3px solid ${onNavy ? '#FFFFFF' : INK}`,
                background: '#FFFFFF',
              }}
            />
            {entry.score && <Score score={entry.score} color={scoreColor} />}
          </>
        ) : (
          <div
            style={{
              fontFamily: 'DrukWideMedium',
              fontSize: 12,
              letterSpacing: '0.2em',
              color: '#6B6760',
            }}
          >
            NO PICK YET
          </div>
        )}
      </div>
    </div>
  );
}

function tally(entries, teams) {
  const t1 = entries.filter((e) => e.pick === 't1').length;
  const t2 = entries.filter((e) => e.pick === 't2').length;
  if (t1 + t2 === 0) return '';
  if (t1 === t2) return `SPLIT ${t1}–${t2}`;
  const [count, team] = t1 > t2 ? [t1, teams.t1.name] : [t2, teams.t2.name];
  return `${count} OF ${entries.length} PICK ${team}`;
}

/**
 * teams: { t1: { name, logo, fallbackLogo }, t2: { ... } }
 * predictions: { entries: [{ name, role, pick, score }] }; entries with no
 * name are left out. The panel is as wide as its cards, at least minWidth,
 * and stays centred.
 */
export default function PredictionsBar({ predictions, teams, minWidth = 0 }) {
  const entries = (predictions?.entries || []).filter((e) => e.name?.trim());

  return (
    <div
      style={{
        position: 'absolute',
        zIndex: 4,
        left: 960,
        transform: 'translateX(-50%)',
        top: 848,
        width: 'max-content',
        minWidth,
        maxWidth: 1710,
        height: 176,
        boxSizing: 'border-box',
        borderRadius: 34,
        border: '2px solid rgba(255, 255, 255, 0.9)',
        background: `repeating-linear-gradient(-14deg, rgba(255,255,255,0) 0 46px, rgba(255,255,255,0.07) 46px 58px), ${TEAL}`,
        padding: '14px 25px 19px 22px',
        display: 'flex',
        alignItems: 'center',
        gap: 24,
      }}
    >
      {/* Segment title */}
      <div
        style={{
          minWidth: 250,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        <FantuanWordmark />
        <div
          style={{
            fontFamily: 'DrukWideBold',
            fontSize: 17,
            letterSpacing: '0.14em',
            color: '#FFFFFF',
          }}
        >
          FINAL PICKS
        </div>
        <div
          style={{
            fontFamily: 'DrukWideMedium',
            fontSize: 11,
            letterSpacing: '0.1em',
            color: INK,
            textTransform: 'uppercase',
            maxWidth: 320,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            minHeight: 13,
          }}
        >
          {tally(entries, teams)}
        </div>
      </div>

      {/* Picks */}
      <div style={{ flex: 1, display: 'flex', gap: 16 }}>
        {entries.map((entry, i) => (
          <PredictionCard
            key={i}
            index={i}
            entry={entry}
            team={entry.pick === 't2' ? teams.t2 : teams.t1}
          />
        ))}
      </div>
    </div>
  );
}
