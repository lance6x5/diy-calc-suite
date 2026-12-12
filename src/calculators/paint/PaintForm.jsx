import { useState } from 'react';
import NumberField from '../../components/NumberField.jsx';
import Icon from '../../components/Icon.jsx';
import { wallsFromRoom } from './calc.js';

/** Inputs for the paint calculator: multiple walls (or a whole room at once), openings, coats, coverage. */
export default function PaintForm({ inputs, update, units }) {
  const walls = inputs.walls || [];
  const setWall = (idx, patch) => update({ walls: walls.map((w, i) => (i === idx ? { ...w, ...patch } : w)) });
  const [roomOpen, setRoomOpen] = useState(false);
  const [room, setRoom] = useState({ length: 12, width: 10, height: walls[0]?.height || 8 });

  return (
    <>
      <fieldset>
        <legend>Walls</legend>
        <div className="button-row tight">
          <button type="button" aria-expanded={roomOpen} aria-controls="paint-room" onClick={() => setRoomOpen((o) => !o)}>
            <Icon name="room" size={18} /> Whole room at once
          </button>
        </div>
        {roomOpen ? (
          <div className="room-fill" id="paint-room">
            <p className="hint">Enter the room size and we'll set up its four walls for you. You can still adjust each wall below.</p>
            <div className="row">
              <NumberField label="Room length" dim="length" units={units} value={room.length} onChange={(v) => setRoom({ ...room, length: v })} />
              <NumberField label="Room width" dim="length" units={units} value={room.width} onChange={(v) => setRoom({ ...room, width: v })} />
              <NumberField label="Wall height" dim="length" units={units} value={room.height} onChange={(v) => setRoom({ ...room, height: v })} />
            </div>
            <div className="button-row tight">
              <button
                type="button"
                className="primary"
                onClick={() => {
                  update({ walls: wallsFromRoom(room.length, room.width, room.height) });
                  setRoomOpen(false);
                }}
              >
                <Icon name="check" size={18} /> Use these 4 walls
              </button>
            </div>
          </div>
        ) : null}
        {walls.map((w, idx) => (
          <div className="row wall-row" key={idx}>
            <NumberField label={`Wall ${idx + 1} length`} dim="length" units={units} value={w.length} onChange={(v) => setWall(idx, { length: v })} />
            <NumberField label={`Wall ${idx + 1} height`} dim="length" units={units} value={w.height} onChange={(v) => setWall(idx, { height: v })} />
            <button
              type="button"
              className="icon-btn subtle"
              aria-label={`Remove wall ${idx + 1}`}
              title={`Remove wall ${idx + 1}`}
              onClick={() => update({ walls: walls.filter((_, i) => i !== idx) })}
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        ))}
        {walls.length === 0 ? <p className="hint">No walls yet. Add one, or set up a whole room at once.</p> : null}
        <button type="button" onClick={() => update({ walls: [...walls, { length: 10, height: walls[walls.length - 1]?.height || 8 }] })}>
          <Icon name="plus" size={18} /> Add wall
        </button>
      </fieldset>

      <fieldset>
        <legend>Doors & windows to subtract</legend>
        <div className="row">
          <NumberField label="Doors" step={1} value={inputs.doors} onChange={(v) => update({ doors: Math.round(v) })} />
          <NumberField label="Area per door" dim="area" units={units} value={inputs.doorArea} onChange={(v) => update({ doorArea: v })} />
        </div>
        <div className="row">
          <NumberField label="Windows" step={1} value={inputs.windows} onChange={(v) => update({ windows: Math.round(v) })} />
          <NumberField label="Area per window" dim="area" units={units} value={inputs.windowArea} onChange={(v) => update({ windowArea: v })} />
        </div>
      </fieldset>

      <fieldset>
        <legend>Paint</legend>
        <div className="row">
          <NumberField label="Number of coats" step={1} value={inputs.coats} onChange={(v) => update({ coats: v })} />
          <NumberField
            label="Coverage per gallon"
            dim="coverage"
            units={units}
            value={inputs.coverage}
            onChange={(v) => update({ coverage: v })}
            hint="Typical: 350 sq ft per gallon (≈ 8.6 m²/L). Check the can."
          />
        </div>
      </fieldset>
    </>
  );
}
