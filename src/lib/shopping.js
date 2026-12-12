/**
 * Pure helpers for pricing, building shopping-list entries, aggregating them,
 * and validating backups. Free of browser APIs so they can be unit tested.
 */

/** Price one presented line item. Returns null when no unit price is set. */
export function lineCost(item, prices) {
  if (!item.priceKey) return null;
  const p = Number(prices?.[item.priceKey]);
  return Number.isFinite(p) && p > 0 ? p * item.qty : null;
}

/** Sum the costs of priced items (null when nothing is priced). */
export function totalCost(items, prices) {
  let total = null;
  for (const it of items) {
    const c = lineCost(it, prices);
    if (c != null) total = (total || 0) + c;
  }
  return total;
}

/** Build a snapshot entry for a project from a calculator's presented output. */
export function buildEntry({ id, calculatorId, title, note, units, presented, prices, inputs, now }) {
  const items = presented.items.filter((it) => it.qty > 0).map((it) => ({
    label: it.label,
    qty: it.qty,
    unit: it.unit,
    exact: it.exact,
    exactUnit: it.exactUnit,
    unitPrice: it.priceKey && Number(prices?.[it.priceKey]) > 0 ? Number(prices[it.priceKey]) : null,
    cost: lineCost(it, prices)
  }));
  return {
    id,
    calculatorId,
    title,
    note: note || '',
    units,
    summary: presented.summary,
    items,
    inputs,
    createdAt: now
  };
}

/** Combine identical items (same label + unit) across project entries. */
export function aggregateEntries(entries) {
  const map = new Map();
  for (const e of entries || []) {
    for (const it of e.items || []) {
      const key = `${it.label}|${it.unit}`;
      const cur = map.get(key) || { label: it.label, unit: it.unit, qty: 0, cost: null };
      cur.qty += it.qty;
      if (it.cost != null) cur.cost = (cur.cost || 0) + it.cost;
      map.set(key, cur);
    }
  }
  return [...map.values()];
}

/** Validate and normalise an imported backup object. Throws on bad input. */
export function parseBackup(data) {
  if (!data || typeof data !== 'object' || data.app !== 'diy-calc-suite') {
    throw new Error('This file is not a Measure Twice backup.');
  }
  const projects = Array.isArray(data.projects)
    ? data.projects.filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
    : [];
  projects.forEach((p) => {
    if (!Array.isArray(p.entries)) p.entries = [];
  });
  return {
    units: data.units === 'metric' ? 'metric' : 'imperial',
    inputs: data.inputs && typeof data.inputs === 'object' ? data.inputs : {},
    projects
  };
}

/** Key used to remember a ticked-off shopping-list line (the same key aggregateEntries groups by). */
export function itemKey(item) {
  return `${item.label}|${item.unit}`;
}

/** Count how many aggregated lines are ticked off in a project's `checked` map. */
export function checkedCount(items, checked) {
  return items.filter((it) => checked?.[itemKey(it)]).length;
}

/**
 * Short "what to buy" line for a calculator result, e.g. "2 gal + 1 qt".
 * Only items actually needed (qty > 0) are listed; returns '' when nothing is needed.
 */
export function quickTake(items, format = (n) => String(n), max = 2) {
  const needed = (items || []).filter((it) => it.qty > 0);
  const shown = needed.slice(0, max).map((it) => `${format(it.qty)} ${it.unit}`);
  if (needed.length > max) shown.push(`${needed.length - max} more`);
  return shown.join(' + ');
}

/**
 * Plain-text shopping list for pasting into a message or notes app.
 * Ticked-off lines are marked [x], the rest [ ].
 */
export function listToText(name, items, checked, { format = (n) => String(n), money = (n) => `$${n.toFixed(2)}` } = {}) {
  const lines = [`${name}: shopping list`];
  for (const it of items) {
    const box = checked?.[itemKey(it)] ? '[x]' : '[ ]';
    const cost = it.cost != null ? ` (${money(it.cost)})` : '';
    lines.push(`${box} ${format(it.qty)} ${it.unit}, ${it.label}${cost}`);
  }
  const total = items.reduce((s, it) => (it.cost != null ? (s || 0) + it.cost : s), null);
  if (total != null) lines.push(`Estimated total: ${money(total)}`);
  return lines.join('\n');
}
