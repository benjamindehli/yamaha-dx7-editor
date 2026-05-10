
// --- DX7 Algorithm Data Model ---
// Each algorithm: { carriers: [int], connections: [{from, to}], feedback: Array<{from, to}> }

export const ALGORITHMS = [
	// 1
	{ carriers: [1,3], connections: [
		{from:6,to:5},{from:5,to:4},{from:4,to:3},{from:2,to:1}
	], feedback: [{from:6,to:6}] },
	// 2
	{ carriers: [1,3], connections: [
		{from:6,to:5},{from:5,to:4},{from:4,to:3},{from:2,to:1}
	], feedback: [{from:2,to:2}] },
	// 3
	{ carriers: [1,4], connections: [
		{from:3,to:2},{from:2,to:1},{from:6,to:5},{from:5,to:4}
	], feedback: [{from:6,to:6}] },
	// 4
	{ carriers: [1,4], connections: [
		{from:3,to:2},{from:2,to:1},{from:6,to:5},{from:5,to:4}
	], feedback: [{from:6,to:4}] },
	// 5
	{ carriers: [1,3,5], connections: [
		{from:2,to:1},{from:4,to:3},{from:6,to:5}
	], feedback: [{from:6,to:6}] },
	// 6
	{ carriers: [1,3,5], connections: [
		{from:2,to:1},{from:4,to:3},{from:6,to:5}
	], feedback: [{from:6,to:5}] },
	// 7
	{ carriers: [1,3], connections: [
		{from:2,to:1},{from:4,to:3},{from:6,to:5},{from:5,to:3}
	], feedback: [{from:6,to:6}] },
	// 8
	{ carriers: [1,3], connections: [
		{from:2,to:1},{from:6,to:5},{from:5,to:3},{from:4,to:3}
	], feedback: [{from:4,to:4}] },
	// 9
	{ carriers: [1,3], connections: [
		{from:6,to:5},{from:5,to:3},{from:4,to:3},{from:2,to:1}
	], feedback: [{from:2,to:2}] },
	// 10
	{ carriers: [4, 1], connections: [
		{from:5,to:4},{from:6,to:4},{from:3,to:2},{from:2,to:1}
	], feedback: [{from:3,to:3}] },
	// 11
	{ carriers: [4, 1], connections: [
		{from:5,to:4},{from:6,to:4},{from:3,to:2},{from:2,to:1}
	], feedback: [{from:6,to:6}] },
	// 12
	{ carriers: [1,3], connections: [
		{from:4,to:3},{from:5,to:3},{from:6,to:3},{from:2,to:1}
	], feedback: [{from:2,to:2}] },
	// 13
	{ carriers: [3,1], connections: [
		{from:4,to:3},{from:5,to:3},{from:6,to:3},{from:2,to:1}
	], feedback: [{from:2,to:2}] },
	// 14
	{ carriers: [1,3], connections: [
		{from:5,to:4},{from:6,to:4},{from:4,to:3},{from:2,to:1}
	], feedback: [{from:6,to:6}] },
	// 15
	{ carriers: [1,3], connections: [
		{from:5,to:4},{from:6,to:4},{from:4,to:3},{from:2,to:1}
	], feedback: [{from:2,to:2}] },
	// 16
	{ carriers: [1], connections: [
		{from:2,to:1},{from:4,to:3},{from:3,to:1},{from:6,to:5},{from:5,to:1}
	], feedback: [{from:6,to:6}] },
	// 17
	{ carriers: [1], connections: [
		{from:2,to:1},{from:4,to:3},{from:3,to:1},{from:6,to:5},{from:5,to:1}
	], feedback: [{from:2,to:2}] },
	// 18
	{ carriers: [1], connections: [
		{from:2,to:1},{from:3,to:1},{from:6,to:5},{from:5,to:4},{from:4,to:1}
	], feedback: [{from:3,to:3}] },
	// 19
	{ carriers: [1,4,5], connections: [
		{from:3,to:2},{from:2,to:1},{from:6,to:4},{from:6,to:5}
	], feedback: [{from:6,to:6}] },
	// 20
	{ carriers: [1,2,4], connections: [
		{from:3,to:1},{from:3,to:2},{from:5,to:4},{from:6,to:4}
	], feedback: [{from:3,to:3}] },
	// 21
	{ carriers: [1,2,4,5], connections: [
		{from:3,to:1},{from:3,to:2},{from:6,to:4},{from:6,to:5}
	], feedback: [{from:3,to:3}] },
	// 22
	{ carriers: [1,3,4,5], connections: [
		{from:2,to:1},{from:6,to:3},{from:6,to:4},{from:6,to:5}
	], feedback: [{from:6,to:6}] },
	// 23
	{ carriers: [1,2,4,5], connections: [
		{from:3,to:2},{from:6,to:4},{from:6,to:5}
	], feedback: [{from:6,to:6}] },
	// 24
	{ carriers: [1,2,3,4,5], connections: [
		{from:6,to:3},{from:6,to:4},{from:6,to:5}
	], feedback: [{from:6,to:6}] },
	// 25
	{ carriers: [1,2,3,4,5], connections: [
		{from:6,to:4},{from:6,to:5}
	], feedback: [{from:6,to:6}] },
	// 26
	{ carriers: [1,2,4], connections: [
		{from:3,to:2},{from:5,to:4},{from:6,to:4}
	], feedback: [{from:6,to:6}] },
	// 27
	{ carriers: [1,2,4], connections: [
		{from:3,to:2},{from:5,to:4},{from:6,to:4}
	], feedback: [{from:3,to:3}] },
	// 28
	{ carriers: [1,3,6], connections: [
		{from:2,to:1},{from:5,to:4},{from:4,to:3}
	], feedback: [{from:5,to:5}] },
	// 29
	{ carriers: [1,2,3,5], connections: [
		{from:4,to:3},{from:6,to:5}
	], feedback: [{from:6,to:6}] },
	// 30
	{ carriers: [1,2,3,6], connections: [
		{from:5,to:4},{from:4,to:3}
	], feedback: [{from:5,to:5}] },
	// 31
	{ carriers: [1,2,3,4,5], connections: [
		{from:6,to:5}
	], feedback: [{from:6,to:6}] },
	// 32
	{ carriers: [1,2,3,4,5,6], connections: [
	], feedback: [{from:6,to:6}] },
];

// --- SVG Generator ---

/**
 * Render a DX7 algorithm as SVG.
 * @param {number} algoIndex 0-based algorithm index (0..31)
 * @param {object} [opts] Optional: { width, height, opSize, fontSize }
 * @returns {string} SVG markup
 */
export function renderAlgorithmSVG(algoIndex, opts = {}) {
	const algo = ALGORITHMS[algoIndex];
	if (!algo) return '<svg></svg>';

	// Layout constants
	const width = opts.width || 340;
	const height = opts.height || 180;
	const opSize = opts.opSize || 32;
	const fontSize = opts.fontSize || 13;
	const hGap = opts.hGap || 48;
	const vGap = opts.vGap || 44;
	const fbMargin = opts.fbMargin || Math.round(opSize * 0.7); // margin for feedback lines

	// --- Layout: assign (col, row) to each operator ---
	// For simplicity, use a fixed grid for 6 ops, with carriers on bottom row
	// and stacks above, left-to-right order preserved
	// This is a simplified layout, not a full auto-layout
	// Map: opNum (1..6) => {col, row}
	const opPos = {};
	// Place carriers on row 2 (bottom), others above
	const carrierCols = algo.carriers.map((op, i) => i);
	algo.carriers.forEach((op, i) => {
		opPos[op] = { col: i, row: 2 };
	});

	// --- Improved layout for multi-input targets ---
	// 1. For each target with multiple sources, stack sources vertically above target, left-to-right order
	// 2. For single-input, stack directly above target
	// 3. For unused ops, assign unique columns

	// Find all targets and their sources
	const targetSources = {};
	for (const {from, to} of algo.connections) {
		if (!targetSources[to]) targetSources[to] = [];
		targetSources[to].push(from);
	}

	// Place sources for each target
	let usedCols = new Set(carrierCols);
	for (const target in targetSources) {
		const tgt = Number(target);
		const tgtPos = opPos[tgt];
		if (!tgtPos) continue;
		const sources = targetSources[target];
		// Sort sources for stable layout
		sources.sort((a, b) => a - b);
		const baseCol = tgtPos.col - Math.floor((sources.length - 1) / 2);
		sources.forEach((src, i) => {
			if (opPos[src]) return;
			opPos[src] = { col: baseCol + i, row: tgtPos.row - 1 };
			usedCols.add(baseCol + i);
		});
	}

	// Place any remaining ops (not carriers, not sources)
	let nextCol = Math.max(-1, ...Array.from(usedCols)) + 1;
	for (let op = 1; op <= 6; ++op) {
		if (opPos[op]) continue;
		opPos[op] = { col: nextCol, row: 0 };
		nextCol++;
	}


	// --- Center based on actual occupied bounds ---
	const allPos = Object.values(opPos);
	const minCol = Math.min(...allPos.map(p => p.col));
	const maxCol = Math.max(...allPos.map(p => p.col));
	const minRow = Math.min(...allPos.map(p => p.row));
	const maxRow = Math.max(...allPos.map(p => p.row));
	const gridWidth = (maxCol - minCol) * hGap + opSize;
	const gridHeight = (maxRow - minRow) * vGap + opSize;
	const offsetX = Math.round((width - gridWidth) / 2) - minCol * hGap;
	const offsetY = Math.round((height - gridHeight) / 2) - minRow * vGap;

	// --- SVG Elements ---
	const svgOps = [];
	const svgConns = [];
	const svgFeedback = [];

	// Draw connections (lines) -- no arrows
	for (const { from, to } of algo.connections) {
		const p1 = opPos[from], p2 = opPos[to];
		if (!p1 || !p2) continue;
		const x1 = p1.col * hGap + opSize/2 + offsetX, y1 = p1.row * vGap + opSize + offsetY;
		const x2 = p2.col * hGap + opSize/2 + offsetX, y2 = p2.row * vGap + offsetY;
		svgConns.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#888" stroke-width="2"/>`);
	}

	// Draw operators (rects) -- always draw all 6 ops, even if not in carriers or connections
	for (let op = 1; op <= 6; ++op) {
		const pos = opPos[op] || { col: op - 1, row: 0 };
		const x = pos.col * hGap + offsetX, y = pos.row * vGap + offsetY;
		const isCarrier = algo.carriers.includes(op);
		svgOps.push(`
			<rect x="${x}" y="${y}" width="${opSize}" height="${opSize}" rx="6" fill="${isCarrier ? '#444' : '#222'}" stroke="#aaa" stroke-width="2"/>
			<text x="${x + opSize/2}" y="${y + opSize/2 + fontSize/3}" text-anchor="middle" font-size="${fontSize}" fill="#fff">${op}</text>
		`);
	}

	// Draw feedback lines — never enter any operator box interior
	for (const fb of algo.feedback) {
		const from = opPos[fb.from], to = opPos[fb.to];
		if (!from || !to) continue;
		const fromX = from.col * hGap + offsetX;
		const fromY = from.row * vGap + offsetY;
		const toX = to.col * hGap + offsetX;
		const toY = to.row * vGap + offsetY;
		const gap = Math.max(Math.round(opSize * 0.25), 5);

		if (fb.from === fb.to) {
			// Self-feedback: exit top-center → loop top-left → enter left-center
			const exitX = fromX + Math.round(opSize / 2);
			const entryY = fromY + Math.round(opSize / 2);
			svgFeedback.push(
				`<path d="M${exitX},${fromY} V${fromY - gap} H${fromX - gap} V${entryY} H${fromX}" stroke="#f80" stroke-width="2" fill="none"/>`
			);
		} else {
			// Non-self feedback: exit top → arc to side → return through gap just above to-box
			const startX = fromX + Math.round(opSize / 2);
			const endX   = toX   + Math.round(opSize / 2);
			const topY   = Math.min(fromY, toY) - gap;
			// returnY sits in the row-gap immediately above the to-box (safe between any two adjacent rows)
			const returnY = Math.max(fromY, toY) - Math.round((vGap - opSize) / 2);
			const sideX = from.col <= to.col
				? Math.max(fromX, toX) + opSize + gap
				: Math.min(fromX, toX) - gap;
			svgFeedback.push(
				`<path d="M${startX},${fromY} V${topY} H${sideX} V${returnY} H${endX} V${toY}" stroke="#f80" stroke-width="2" fill="none"/>`
			);
		}
	}

	// --- SVG Markup ---
	// Add padding to SVG so feedback lines never touch the edge
	return `
<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="background:#181818">
	${svgConns.join('\n')}
	${svgOps.join('\n')}
	${svgFeedback.join('\n')}
</svg>
	`;
}
