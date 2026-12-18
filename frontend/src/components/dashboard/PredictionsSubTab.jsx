import { useState, useEffect } from 'react';
import { updatePredictions } from '../../api';
import { makeDefaultPredictions } from '../../localStore';

/**
 * Up to six predictions for the Fantuan "Final Picks" panel, which replaces the
 * bottom half of the caster screens when it is shown. Only presets in
 * PREDICTION_PRESETS (UTES Fantuan) can show it.
 */
export default function PredictionsSubTab({ state, onUpdate }) {
  const [entries, setEntries] = useState(makeDefaultPredictions().entries);

  useEffect(() => {
    const saved = state.predictions?.entries || [];
    setEntries(makeDefaultPredictions().entries.map((empty, i) => ({ ...empty, ...saved[i] })));
  }, [state]);

  const match = state.matches?.[state.currMatch || '1'];
  const team1 = match?.team1?.name || 'Team 1';
  const team2 = match?.team2?.name || 'Team 2';
  const showing = !!state.predictions?.show;

  const handleChange = (i, field) => (e) => {
    const value = e.target.value;
    setEntries((prev) => prev.map((entry, j) => (j === i ? { ...entry, [field]: value } : entry)));
  };

  const handleToggle = () => {
    updatePredictions({ show: !showing });
    onUpdate();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updatePredictions({ entries });
    onUpdate();
  };

  const handleClear = () => {
    const empty = makeDefaultPredictions().entries;
    setEntries(empty);
    updatePredictions({ entries: empty });
    onUpdate();
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3 p-2 bg-gray-700 rounded-lg">
        <h2 className="mb-2 text-gray-400">CASTER SCREEN BOTTOM</h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className={`px-4 py-1 rounded font-semibold transition-colors ${
              showing ? 'bg-green-700 hover:bg-green-600 text-white' : 'bg-gray-600 hover:bg-gray-500 text-gray-200'
            }`}
            onClick={handleToggle}
          >
            {showing ? 'Showing predictions' : 'Showing title & VS'}
          </button>
        </div>
      </div>

      <div className="mb-2 p-2 bg-gray-700 rounded-lg">
        <h2 className="mb-2 text-gray-400">PREDICTIONS</h2>
        <div className="grid grid-cols-[1.5rem_1fr_1fr_8rem_4rem] gap-x-2 gap-y-2 items-center text-xs">
          <span />
          <span className="text-gray-400">Name</span>
          <span className="text-gray-400">Role</span>
          <span className="text-gray-400">Picks</span>
          <span className="text-gray-400">Score</span>
          {entries.map((entry, i) => (
            <div key={i} className="contents">
              <span className="text-gray-400 text-right">{i + 1}</span>
              <input
                type="text"
                className="bg-gray-800 h-6 rounded-md p-1"
                placeholder="kaprixal"
                value={entry.name}
                onChange={handleChange(i, 'name')}
              />
              <input
                type="text"
                className="bg-gray-800 h-6 rounded-md p-1"
                placeholder="UofT Caster"
                value={entry.role}
                onChange={handleChange(i, 'role')}
              />
              <select
                className="bg-gray-800 h-6 rounded-md"
                value={entry.pick}
                onChange={handleChange(i, 'pick')}
              >
                <option value="">No pick</option>
                <option value="t1">{team1}</option>
                <option value="t2">{team2}</option>
              </select>
              <input
                type="text"
                className="bg-gray-800 h-6 rounded-md p-1"
                placeholder="2-1"
                value={entry.score}
                onChange={handleChange(i, 'score')}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between mt-4">
        <button
          type="button"
          className="w-10 h-10 bg-gray-700 hover:bg-red-500 rounded-full flex items-center justify-center"
          onClick={handleClear}
        >
          <span className="text-xl text-gray-200">X</span>
        </button>
        <button type="submit" className="bg-blue-500 hover:bg-blue-400 px-6 py-2 rounded-lg text-white">
          APPLY
        </button>
      </div>
    </form>
  );
}
