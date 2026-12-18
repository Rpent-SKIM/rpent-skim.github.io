export type Bounds = { x: number; y: number; width: number; height: number };
const SOURCE_BASE = './assets/method-source/';
const NS = {
  presentation: 'http://schemas.openxmlformats.org/presentationml/2006/main',
  drawing: 'http://schemas.openxmlformats.org/drawingml/2006/main',
  relationships: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
  packageRelationships: 'http://schemas.openxmlformats.org/package/2006/relationships',
  chart: 'http://schemas.openxmlformats.org/drawingml/2006/chart',
};

// Geometry, strokes, filters and typography share the slide's point coordinate system.
// Passing raw EMUs to SVG exceeds Chromium's layout and font-size limits.
const toPt = (emu: number) => emu / 12700;
const svgNamespace = 'http://www.w3.org/2000/svg';
const scheme: Record<string, string> = {};

export function svgElement(name: string, attrs: Record<string, string | number> = {}) {
  const node = document.createElementNS(svgNamespace, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function direct(node: Element | null, namespace: string, name: string): Element | null {
  if (!node) return null;
  for (const child of Array.from(node.children)) {
    if (child.namespaceURI === namespace && child.localName === name) return child;
  }
  return null;
}

function firstDescendant(node: Element | Document | null, namespace: string, name: string): Element | null {
  return node?.getElementsByTagNameNS(namespace, name).item(0) ?? null;
}

function attrNumber(node: Element | null, name: string, fallback = 0): number {
  const raw = node?.getAttribute(name);
  if (raw === null || raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

function childElements(node: Element): Element[] {
  return Array.from(node.children).filter(child => child.namespaceURI === NS.presentation);
}

function readTransform(node: Element, property: string): Element | null {
  let propertyNode: Element | null = null;
  if (property === 'group') propertyNode = direct(node, NS.presentation, 'grpSpPr');
  else if (property === 'frame') return direct(node, NS.presentation, 'xfrm');
  else propertyNode = direct(node, NS.presentation, 'spPr');
  return direct(propertyNode, NS.drawing, 'xfrm');
}

function readBounds(xfrm: Element | null): Bounds {
  const off = direct(xfrm, NS.drawing, 'off') ?? direct(xfrm, NS.presentation, 'off');
  const ext = direct(xfrm, NS.drawing, 'ext') ?? direct(xfrm, NS.presentation, 'ext');
  return {
    x: toPt(attrNumber(off, 'x')), y: toPt(attrNumber(off, 'y')),
    width: toPt(attrNumber(ext, 'cx')), height: toPt(attrNumber(ext, 'cy')),
  };
}

function cNvPr(node: Element): Element | null {
  const branch = direct(node, NS.presentation, ({
    sp: 'nvSpPr', pic: 'nvPicPr', cxnSp: 'nvCxnSpPr',
    grpSp: 'nvGrpSpPr', graphicFrame: 'nvGraphicFramePr',
  } as Record<string, string>)[node.localName] ?? 'nvSpPr');
  return direct(branch, NS.presentation, 'cNvPr');
}

function themeColors(doc: Document) {
  const colors = firstDescendant(doc, NS.drawing, 'clrScheme');
  for (const color of Array.from(colors?.children ?? [])) {
    const value = color.firstElementChild;
    scheme[color.localName] = value?.getAttribute('lastClr') || value?.getAttribute('val') || '000000';
  }
  Object.assign(scheme, { tx1: scheme.dk1, tx2: scheme.dk2, bg1: scheme.lt1, bg2: scheme.lt2 });
}

// DrawingML applies lumMod/lumOff to HSL lightness. Scaling RGB washes out the tints.
function colorNodeInfo(node: Element | null) {
  const raw = node?.getAttribute('val') ?? '';
  const hex = (node?.localName === 'schemeClr' ? scheme[raw] : raw) || '000000';
  const rgb = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
  const value = (name: string, fallback: number) => attrNumber(direct(node, NS.drawing, name), 'val', fallback * 100000) / 100000;
  const light = (Math.min(...rgb) + Math.max(...rgb)) / 2;
  const target = Math.max(0, Math.min(1, light * value('lumMod', 1) + value('lumOff', 0)));
  const ratio = Math.min(target, 1 - target) / (Math.min(light, 1 - light) || 1);
  const channels = rgb.map(channel => {
    const result = Number.isFinite(channel) ? target + ratio * (channel - light) : 0;
    return Math.round(255 * Math.max(0, Math.min(1, result))).toString(16).padStart(2, '0');
  });
  return { color: '#' + channels.join(''), opacity: value('alpha', 1) };
}

function solidFill(element: Element | null) {
  const fill = direct(element, NS.drawing, 'solidFill');
  if (!fill) return null;
  const color = Array.from(fill.children).find(child => child.namespaceURI === NS.drawing) ?? null;
  return colorNodeInfo(color);
}

function shapeStyle(spPr: Element | null, defs: SVGElement, uid: string) {
  const result: Record<string, string> = { fill: 'none', stroke: 'none' };
  if (!spPr) return result;
  const solid = solidFill(spPr);
  if (solid) {
    result.fill = solid.color;
    if (solid.opacity < 1) result['fill-opacity'] = String(solid.opacity);
  }
  const gradient = direct(spPr, NS.drawing, 'gradFill');
  if (gradient) {
    const gradId = `ppt-gradient-${uid}`;
    const lin = direct(gradient, NS.drawing, 'lin');
    const angle = attrNumber(lin, 'ang') / 60000 * Math.PI / 180;
    const dx = Math.cos(angle) * 0.5;
    const dy = Math.sin(angle) * 0.5;
    const grad = svgElement('linearGradient', {
      id: gradId, x1: `${50 - dx * 100}%`, y1: `${50 - dy * 100}%`,
      x2: `${50 + dx * 100}%`, y2: `${50 + dy * 100}%`,
    });
    const stopList = direct(gradient, NS.drawing, 'gsLst');
    for (const stop of Array.from(stopList?.children ?? []).sort((a, b) => attrNumber(a, 'pos') - attrNumber(b, 'pos'))) {
      const pos = attrNumber(stop, 'pos') / 1000;
      const color = Array.from(stop.children).find(child => child.namespaceURI === NS.drawing) ?? null;
      const info = colorNodeInfo(color);
      grad.append(svgElement('stop', { offset: `${pos}%`, 'stop-color': info.color, 'stop-opacity': info.opacity }));
    }
    defs.append(grad);
    result.fill = `url(#${gradId})`;
  }
  const line = direct(spPr, NS.drawing, 'ln');
  if (line) {
    const hasNoFill = direct(line, NS.drawing, 'noFill');
    const lineRef = firstDescendant(spPr.parentElement, NS.drawing, 'lnRef');
    const fill = solidFill(line) ?? (!hasNoFill && lineRef && colorNodeInfo(lineRef.firstElementChild));
    if (fill) {
      result.stroke = fill.color;
      result['stroke-width'] = String(toPt(attrNumber(line, 'w', 9525)));
      result['stroke-linecap'] = line.getAttribute('cap') === 'rnd' ? 'round' : 'butt';
      result['stroke-linejoin'] = 'round';
      if (fill.opacity < 1) result['stroke-opacity'] = String(fill.opacity);
      const dash = direct(line, NS.drawing, 'prstDash')?.getAttribute('val');
      if (dash && dash !== 'solid') {
        const w = Number(result['stroke-width']);
        result['stroke-dasharray'] = dash === 'sysDash' ? `${3 * w} ${w}` : `${4 * w} ${3 * w}`;
      }
    } else if (hasNoFill) result.stroke = 'none';
  }
  return result;
}

// Draw the two quadratic edges up to the moving tip. At 1 this is the slide's complete swoosh.
export function swooshPath(w: number, h: number, body: number, end: number, p: number) {
  const edge = (cx: number, cy: number, y: number) => {
    const x1 = p * cx, y1 = h + p * (cy - h);
    return [x1, y1, 2 * (1 - p) * x1 + p * p * (w - end), y1 * (1 - p) + p * (cy + p * (y - cy))];
  };
  const [x1, y1, ax, ay] = edge(.24 * w, .16 * body, body / 2);
  const [x2, y2, bx, by] = edge(.31 * w, 1.14 * body, 1.5 * body);
  const theta = Math.atan2((body - h) * (1 - p), .275 * w * (1 - p) + (w - end - .275 * w) * p);
  const c = Math.cos(theta), s = Math.sin(theta), k = Math.sqrt(p);
  const offset = end * Math.tan(Math.PI / 30);
  const x = (ax + bx) / 2, y = (ay + by) / 2 + offset * p, half = (body + offset) * k;
  return `M0 ${h} Q${x1} ${y1} ${ax} ${ay} L${x+s*half} ${y-c*half} ${x+c*end*k} ${y+s*end*k} ${x-s*half} ${y+c*half} ${bx} ${by} Q${x2} ${y2} 0 ${h}Z`;
}

function drawGeometry(node: Element, bounds: Bounds, style: Record<string, string>) {
  const geom = direct(direct(node, NS.presentation, 'spPr'), NS.drawing, 'prstGeom');
  const type = geom?.getAttribute('prst') ?? 'rect';
  const { width: w, height: h } = bounds;
  const min = Math.min(w, h);
  const adj = (key: string, fallback: number) => {
    const guide = Array.from(direct(geom, NS.drawing, 'avLst')?.children ?? []).find(el => el.getAttribute('name') === key);
    return guide ? Number(guide.getAttribute('fmla')?.split(' ')[1]) / 100000 : fallback;
  };
  const path = (d: string) => svgElement('path', { d, ...style });
  if (type === 'line') return svgElement('line', { x1: 0, y1: 0, x2: w, y2: h, ...style });
  if (type === 'ellipse') return svgElement('ellipse', { cx: w / 2, cy: h / 2, rx: w / 2, ry: h / 2, ...style });
  if (type === 'downArrow') {
    const neck = w * (1 - adj('adj1', .5)) / 2;
    const shoulder = Math.max(0, h - min * adj('adj2', .5));
    return path(`M${neck} 0 H${w-neck} V${shoulder} H${w} L${w/2} ${h} 0 ${shoulder} H${neck}Z`);
  }
  if (type === 'plus') {
    const x = min * adj('adj', .25);
    return path(`M${x} 0H${w-x}V${x}H${w}V${h-x}H${w-x}V${h}H${x}V${h-x}H0V${x}H${x}Z`);
  }
  if (type === 'swooshArrow') {
    const body = min * adj('adj1', .25);
    const end = min * adj('adj2', .25);
    const arrow = path(swooshPath(w, h, body, end, 1));
    arrow.setAttribute('data-swoosh', [w, h, body, end].join(' '));
    return arrow;
  }
  if (type === 'round2SameRect') {
    const r = min * adj('adj1', .16667);
    return path(`M0 ${h}V${r}A${r} ${r} 0 0 1 ${r} 0H${w-r}A${r} ${r} 0 0 1 ${w} ${r}V${h}Z`);
  }
  return svgElement('rect', { width: w, height: h, rx: type === 'roundRect' ? min * adj('adj', .16667) : 0, ...style });
}

function localTransform(xfrm: Element | null, bounds: Bounds) {
  const rotation = attrNumber(xfrm, 'rot') / 60000;
  const flipH = xfrm?.getAttribute('flipH') === '1' ? -1 : 1;
  const flipV = xfrm?.getAttribute('flipV') === '1' ? -1 : 1;
  const centerX = bounds.width / 2;
  const centerY = bounds.height / 2;
  return `translate(${bounds.x} ${bounds.y}) translate(${centerX} ${centerY}) rotate(${rotation}) scale(${flipH} ${flipV}) translate(${-centerX} ${-centerY})`;
}

function groupTransform(xfrm: Element | null, bounds: Bounds) {
  const childOff = direct(xfrm, NS.drawing, 'chOff');
  const childExt = direct(xfrm, NS.drawing, 'chExt');
  const sx = childExt && toPt(attrNumber(childExt, 'cx')) ? bounds.width / toPt(attrNumber(childExt, 'cx')) : 1;
  const sy = childExt && toPt(attrNumber(childExt, 'cy')) ? bounds.height / toPt(attrNumber(childExt, 'cy')) : 1;
  const rotation = attrNumber(xfrm, 'rot') / 60000;
  const flipH = xfrm?.getAttribute('flipH') === '1' ? -1 : 1;
  const flipV = xfrm?.getAttribute('flipV') === '1' ? -1 : 1;
  const cx = bounds.width / 2;
  const cy = bounds.height / 2;
  return `translate(${bounds.x} ${bounds.y}) translate(${cx} ${cy}) rotate(${rotation}) scale(${flipH} ${flipV}) translate(${-cx} ${-cy}) scale(${sx} ${sy}) translate(${-toPt(attrNumber(childOff, 'x'))} ${-toPt(attrNumber(childOff, 'y'))})`;
}

// Keep source IDs and nesting. Effects use these groups without replacing their transforms.
function classify({ x, y, width, height }: Bounds, id: string) {
  const cx = x + width / 2;
  const cy = y + height / 2;
  if (['572', '546', '749', '570', '4', '3'].includes(id)) return 'paper';
  if (cx < 390) return 'task';
  if (cy > 730) return cx < 1464 ? 'request' : 'agent';
  if (cx > 1464) return 'cost';
  if (cx < 761) return cy < 395 ? 'early-history' : 'early-selection';
  return cy < 395 ? 'late-history' : 'late-selection';
}

function shadowFilter(node: Element | null, defs: SVGElement) {
  const shadow = direct(direct(node, NS.drawing, 'effectLst'), NS.drawing, 'outerShdw');
  if (!shadow) return '';
  const blur = toPt(attrNumber(shadow, 'blurRad')) / 2;
  const distance = toPt(attrNumber(shadow, 'dist'));
  const direction = attrNumber(shadow, 'dir');
  const angle = direction / 60000 * Math.PI / 180;
  const alpha = attrNumber(firstDescendant(shadow, NS.drawing, 'alpha'), 'val', 40000) / 100000;
  const key = 'ppt-shadow-' + [blur, distance, direction, alpha].join('-').replaceAll('.', '_');
  if (!defs.querySelector('#' + key)) {
    const filter = svgElement('filter', {
      id: key, x: '-36%', y: '-65%', width: '172%', height: '230%', 'color-interpolation-filters': 'sRGB',
    });
    filter.append(svgElement('feDropShadow', {
      dx: distance * Math.cos(angle), dy: distance * Math.sin(angle),
      stdDeviation: blur, 'flood-color': '#000', 'flood-opacity': alpha,
    }));
    defs.append(filter);
  }
  return 'url(#' + key + ')';
}

// Preserve the slide's line breaks and text positions while inheriting the page font.
// Advances are in thousandths of an em.
const widths: Record<string, [number, number]> = {
  "0": [610, 610], "1": [450, 610], "2": [610, 610], "3": [610, 610], "4": [610, 610], "5": [610, 610],
  "6": [610, 610], "7": [610, 610], "8": [610, 610], "9": [610, 610], " ": [299, 434], "%": [820, 820],
  "(": [366, 366], ")": [366, 366], "-": [417, 610], ".": [249, 434], ":": [299, 434], ";": [299, 434],
  "A": [731, 731], "C": [603, 619], "E": [625, 625], "F": [607, 607], "H": [768, 768], "I": [546, 546],
  "K": [611, 611], "L": [551, 551], "M": [883, 883], "N": [797, 813], "O": [798, 798], "P": [521, 533],
  "R": [628, 640], "S": [693, 693], "T": [680, 696], "U": [737, 737], "W": [1040, 1040], "_": [627, 627],
  "a": [512, 556], "b": [593, 593], "c": [514, 514], "d": [587, 587], "e": [548, 559], "f": [508, 508],
  "g": [531, 531], "h": [578, 578], "i": [280, 280], "k": [540, 540], "l": [274, 274], "m": [777, 777],
  "n": [523, 523], "o": [526, 526], "p": [535, 535], "r": [480, 480], "s": [487, 487], "t": [471, 471],
  "u": [520, 520], "v": [486, 486], "w": [684, 684], "x": [590, 590], "y": [521, 553], "z": [538, 538],
  "|": [421, 421], "“": [394, 434], "”": [394, 434], "…": [675, 675],
};
type Run = { value: string; size: number; bold: boolean; color: string; shadow: string };
function measure(run: Run, text = run.value) {
  return Array.from(text).reduce((sum, c) => sum + (widths[c]?.[run.bold ? 1 : 0] ?? 540), 0) * run.size / 1000;
}

function wrap(runs: Run[], limit: number) {
  const lines: Run[][] = [[]];
  let width = 0;
  for (const run of runs) {
    // A word may span several formatting runs. Merge matching styles before wrapping.
    const tokens = Number.isFinite(limit) ? run.value.split(/(?<=\s|-)/u) : [run.value];
    for (const value of tokens) {
      if (width && width + measure(run, value.trimEnd()) > limit + .4 && value.trim()) {
        lines.push([]);
        width = 0;
      }
      const line = lines.at(-1)!;
      const last = line.at(-1);
      if (last && last.bold === run.bold && last.size === run.size && last.color === run.color && last.shadow === run.shadow) {
        last.value += value;
      } else line.push({ ...run, value });
      width += measure(run, value);
    }
  }
  return lines.filter(line => line.length);
}

// Display labels in the source slide. Records and axis ticks inherit the body font.
const displayLabels = new Set([
  4, 7, 229, 272, 276, 87, 79, 479, // Title and task stages
  94, 100, 76, 104, 132, 96, 64, 465, 105, 75, // History and context totals
  21, 136, 52, 121, 124, 483, 309, 313, 523, 474, 477, 551, // Modality headings
  233, 237, 66, 91, 556, 540, 542, // Selection and agent pipeline
  32, 15, 28, 61, 62, 453, 24, 455, 456, 457, 458, 466, // Cost chart labels and values
]);

function appendText(node: Element, group: SVGElement, bounds: Bounds, defs: SVGElement, scaleX: number, scaleY: number) {
  const body = direct(node, NS.presentation, 'txBody');
  if (!body || !firstDescendant(body, NS.drawing, 't')) return;
  const bodyPr = direct(body, NS.drawing, 'bodyPr');
  const listStyle = direct(body, NS.drawing, 'lstStyle');
  const defaults = direct(listStyle, NS.drawing, 'lvl1pPr') ?? direct(listStyle, NS.drawing, 'defPPr');
  const badge = firstDescendant(node, NS.drawing, 'prstGeom')?.getAttribute('prst') === 'ellipse';
  const text = svgElement('g', { class: 'method-source-text', transform: `scale(${1/scaleX} ${1/scaleY})` });
  if (displayLabels.has(Number(group.dataset.sourceId))) text.classList.add('method-display');
  // PowerPoint groups scale the text box, while keeping its font size in points.
  const width = bounds.width * scaleX;
  const height = bounds.height * scaleY;
  const left = toPt(attrNumber(bodyPr, 'lIns', 91440));
  const right = toPt(attrNumber(bodyPr, 'rIns', 91440));
  const top = toPt(attrNumber(bodyPr, 'tIns', 45720));
  const wrapWidth = bodyPr?.getAttribute('wrap') === 'square' ? width - left - right : Infinity;
  // These two Memory cards use manual word breaks in the source slide.
  const earlyMemory = group.dataset.sourceId === '534';
  const selectedMemory = earlyMemory || group.dataset.sourceId === '558';
  let y = top;
  for (const p of Array.from(body.children).filter(el => el.localName === 'p')) {
    const pPr = direct(p, NS.drawing, 'pPr');
    const def = direct(pPr, NS.drawing, 'defRPr') ?? direct(defaults, NS.drawing, 'defRPr');
    const align = pPr?.getAttribute('algn') ?? defaults?.getAttribute('algn') ?? 'l';
    const spacing = earlyMemory ? 1 : attrNumber(firstDescendant(direct(pPr, NS.drawing, 'lnSpc'), NS.drawing, 'spcPct'), 'val', 100000) / 100000;
    const rows: Run[][] = [[]];
    for (const run of Array.from(p.children)) {
      if (run.localName === 'br') { rows.push([]); continue; }
      const raw = direct(run, NS.drawing, 't')?.textContent;
      if (!raw) continue;
      const value = selectedMemory ? raw.replace(/([a-z])-(?=[a-z])/g, '$1') : raw;
      const props = direct(run, NS.drawing, 'rPr');
      const style = {
        value, size: attrNumber(props, 'sz', attrNumber(def, 'sz', 1880)) / 100,
        bold: (props?.getAttribute('b') ?? def?.getAttribute('b')) === '1',
        color: solidFill(props)?.color ?? solidFill(def)?.color ?? (badge ? '#fff' : '#000'),
        shadow: shadowFilter(props, defs),
      };
      const prev = rows.at(-1)!.at(-1);
      if (prev && prev.size === style.size && prev.bold === style.bold && prev.color === style.color && prev.shadow === style.shadow) {
        prev.value += value;
      } else rows.at(-1)!.push(style);
    }
    for (const row of rows.flatMap(runs => wrap(runs, wrapWidth))) {
      const size = Math.max(...row.map(run => run.size));
      const advance = size * 1.2 * spacing;
      const lineWidth = row.reduce((total, run) => total + measure(run), 0);
      let x = align === 'ctr' ? (width - lineWidth) / 2 : align === 'r' ? width - right - lineWidth : left;
      const baseline = badge ? height / 2 + size * .345 : y + size * (.955 + (spacing - 1) * .72);
      for (const run of row) {
        const length = measure(run);
        if (run.value.trim()) {
          const t = svgElement('text', {
            x, y: baseline, 'font-size': run.size, 'font-weight': run.bold ? 'bold' : 'normal',
            'xml:space': 'preserve', fill: run.color, textLength: length, lengthAdjust: 'spacingAndGlyphs',
          });
          if (run.shadow) t.setAttribute('filter', run.shadow);
          t.textContent = run.value;
          text.append(t);
        }
        x += length;
      }
      y += advance;
    }
  }
  group.append(text);
}

type PictureInfo = Bounds & { group: SVGElement; projection: SVGElement; image: SVGElement };
type Scene = {
  defs: SVGElement;
  charts: Map<string, XMLDocument>;
  relationships: Map<string, string>;
  pictures: Map<string, PictureInfo>;
};

function renderPicture(scene: Scene, node: Element, group: SVGElement, bounds: Bounds, id: string) {
  const blip = firstDescendant(node, NS.drawing, 'blip');
  const ref = blip?.getAttributeNS(NS.relationships, 'embed')
    ?? node.getElementsByTagNameNS('*', 'svgBlip')[0]?.getAttributeNS(NS.relationships, 'embed');
  const file = scene.relationships.get(ref ?? '')?.split('/').at(-1);
  if (!file) throw new Error('Missing slide image ' + id);
  const spPr = direct(node, NS.presentation, 'spPr');
  const camera = firstDescendant(spPr, NS.drawing, 'camera')?.getAttribute('prst');
  const projection = svgElement('g', { class: 'method-photo' });
  const { width, height } = bounds;
  if (camera === 'isometricRightUp') {
    // Project the two picture axes around their common centre. This keeps all
    // vertical image edges vertical while the top and bottom edges rise by 30°.
    const x = Math.SQRT1_2, rise = Math.sqrt(1 / 6), y = Math.sqrt(2 / 3);
    projection.dataset.projection = camera;
    projection.setAttribute('transform',
      `matrix(${x} ${-rise} 0 ${y} ${width*(1-x)/2} ${(height*(1-y)+width*rise)/2})`);
  }
  const crop = firstDescendant(node, NS.drawing, 'srcRect');
  const fraction = (side: string) => attrNumber(crop, side) / 100000;
  const w = width / (1 - fraction('l') - fraction('r'));
  const h = height / (1 - fraction('t') - fraction('b'));
  const alpha = attrNumber(direct(blip, NS.drawing, 'alphaModFix'), 'amt', 100000) / 100000;
  const image = svgElement('image', {
    href: SOURCE_BASE + 'media/' + file, preserveAspectRatio: 'none',
    x: -w * fraction('l'), y: -h * fraction('t'), width: w, height: h, opacity: alpha,
  });
  if (crop) {
    const clip = svgElement('clipPath', { id: 'ppt-crop-' + id });
    clip.append(svgElement('rect', { width, height }));
    scene.defs.append(clip);
    image.setAttribute('clip-path', 'url(#ppt-crop-' + id + ')');
  }
  // The transparent image sits on its own white card, masking the photos behind it.
  const style = shapeStyle(spPr, scene.defs, id);
  if (style.fill !== 'none') projection.append(svgElement('rect', { width, height, fill: style.fill }));
  projection.append(image);
  if (style.stroke !== 'none') {
    projection.append(svgElement('rect', { width, height, ...style, fill: 'none', class: 'method-photo-edge' }));
  }
  group.append(projection);
  scene.pictures.set(id, { ...bounds, group, projection, image });
}

function renderConnector(node: Element, scene: Scene, group: SVGElement, bounds: Bounds, id: string) {
  const props = direct(node, NS.presentation, 'spPr');
  const style = shapeStyle(props, scene.defs, id);
  const tail = firstDescendant(props, NS.drawing, 'tailEnd');
  let length = 0;
  if (tail?.getAttribute('type') === 'triangle') {
    length = 3 * Number(style['stroke-width']);
    const marker = svgElement('marker', {
      id: 'ppt-tip-' + id, markerWidth: 3, markerHeight: 3, refX: 0, refY: 1.5, orient: 'auto',
    });
    marker.append(svgElement('path', { d: 'M0 0L3 1.5L0 3Z', fill: style.stroke }));
    scene.defs.append(marker);
    style['marker-end'] = 'url(#ppt-tip-' + id + ')';
  }
  const f = 1 - length / Math.max(1, Math.hypot(bounds.width, bounds.height));
  group.append(svgElement('line', { x1: 0, y1: 0, x2: bounds.width * f, y2: bounds.height * f, ...style }));
}

function renderChart(node: Element, scene: Scene, group: SVGElement, bounds: Bounds) {
  const ref = firstDescendant(node, NS.chart, 'chart')?.getAttributeNS(NS.relationships, 'id');
  const name = scene.relationships.get(ref ?? '')?.split('/').at(-1);
  const doc = scene.charts.get(name ?? '');
  if (!doc) throw new Error('Missing chart data');
  const series = firstDescendant(doc, NS.chart, 'ser');
  const values = Array.from(direct(series, NS.chart, 'val')!.getElementsByTagNameNS(NS.chart, 'v'), v => Number(v.textContent));
  const colors = Array.from(series!.getElementsByTagNameNS(NS.chart, 'dPt'), point =>
    solidFill(direct(point, NS.chart, 'spPr'))?.color ?? '#a9cdeb');
  const step = Math.max(...values) < 30 ? 5 : 20;
  const max = Math.ceil(Math.max(...values) / step) * step;
  const gap = attrNumber(firstDescendant(doc, NS.chart, 'gapWidth'), 'val') / 100;
  const layout = firstDescendant(doc, NS.chart, 'manualLayout');
  const fraction = (key: string) => attrNumber(direct(layout, NS.chart, key), 'val');
  // Excel reserves a gutter for two digits even with manual plot bounds.
  const left = 33.3;
  const top = bounds.height * fraction('y');
  const height = bounds.height * fraction('h');
  const width = Math.min(bounds.width * fraction('w'), bounds.width - left - 1.8);
  const spacing = width / values.length;
  const barWidth = spacing / (1 + gap);
  const axis = firstDescendant(doc, NS.chart, 'valAx');
  const grid = firstDescendant(direct(axis, NS.chart, 'majorGridlines'), NS.drawing, 'ln');
  const font = firstDescendant(axis, NS.drawing, 'defRPr');
  const size = attrNumber(font, 'sz', 1400) / 100;
  for (let v = 0; v <= max; v += step) {
    const y = top + height * (1 - v / max);
    group.append(svgElement('line', { x1: left, x2: left + width, y1: y, y2: y,
      stroke: solidFill(grid)?.color ?? '#d9d9d9', 'stroke-width': toPt(attrNumber(grid, 'w', 9525)) }));
    const label = svgElement('text', { x: left - 14, y: y + size * .32, 'text-anchor': 'end',
      fill: solidFill(font)?.color ?? '#595959', 'font-size': size });
    label.textContent = String(v);
    group.append(label);
  }
  // Value labels, category labels, reduction arrows and percentages are independent slide shapes.
  values.forEach((value, i) => {
    const h = height * value / max;
    group.append(svgElement('rect', { class: 'method-bar', 'data-value': value, fill: colors[i],
      x: left + (i + .5) * spacing - barWidth / 2, y: top + height - h, width: barWidth, height: h }));
  });
}


function renderTree(tree: Element, parent: SVGElement, scene: Scene, parentRegion?: string, sx = 1, sy = 1) {
  for (const node of childElements(tree)) {
    const type = node.localName;
    if (!['sp', 'pic', 'cxnSp', 'grpSp', 'graphicFrame'].includes(type)) continue;
    const source = cNvPr(node)!;
    const id = source.getAttribute('id')!;
    const groupNode = type === 'grpSp';
    const tf = readTransform(node, groupNode ? 'group' : type === 'graphicFrame' ? 'frame' : 'shape');
    const bounds = readBounds(tf);
    const region = parentRegion ?? classify(bounds, id);
    const group = svgElement('g', {
      'data-source-id': id, 'data-source-type': type, 'data-source-name': source.getAttribute('name') || type,
      'data-region': region, transform: groupNode ? groupTransform(tf, bounds) : localTransform(tf, bounds),
    });
    const props = direct(node, NS.presentation, 'spPr');
    const shadow = shadowFilter(props, scene.defs);
    if (shadow) group.setAttribute('filter', shadow);
    if (groupNode) {
      const ext = direct(tf, NS.drawing, 'chExt');
      renderTree(node, group, scene, region, sx * bounds.width / toPt(attrNumber(ext, 'cx')), sy * bounds.height / toPt(attrNumber(ext, 'cy')));
    } else if (type === 'pic') renderPicture(scene, node, group, bounds, id);
    else if (type === 'graphicFrame') renderChart(node, scene, group, bounds);
    else if (type === 'cxnSp') renderConnector(node, scene, group, bounds, id);
    else {
      const style = shapeStyle(props, scene.defs, id);
      if (style.fill !== 'none' || style.stroke !== 'none') group.append(drawGeometry(node, bounds, style));
      appendText(node, group, bounds, scene.defs, sx, sy);
    }
    parent.append(group);
  }
}

function parseRelationships(doc: XMLDocument) {
  const result = new Map<string, string>();
  for (const rel of Array.from(doc.getElementsByTagNameNS(NS.packageRelationships, 'Relationship'))) {
    const id = rel.getAttribute('Id');
    const target = rel.getAttribute('Target');
    if (id && target) result.set(id, target);
  }
  return result;
}

function xmlParser(source: string) {
  const parsed = new DOMParser().parseFromString(source, 'application/xml');
  if (parsed.getElementsByTagName('parsererror').length) throw new Error('The PowerPoint source XML could not be read.');
  return parsed;
}

async function fetchText(path: string) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status}).`);
  return response.text();
}

export async function drawSourceScene(svg: SVGSVGElement) {
  const [slide, rels, presentation, theme, tokenChart, latencyChart] = await Promise.all([
    'slides/slide1.xml', 'slides/_rels/slide1.xml.rels', 'presentation.xml', 'theme/theme1.xml',
    'charts/chart1.xml', 'charts/chart2.xml',
  ].map(path => fetchText(SOURCE_BASE + path).then(xmlParser)));
  themeColors(theme);
  const size = firstDescendant(presentation, NS.presentation, 'sldSz');
  const width = toPt(attrNumber(size, 'cx')), height = toPt(attrNumber(size, 'cy'));
  const scene: Scene = {
    relationships: parseRelationships(rels), pictures: new Map(), defs: svgElement('defs'),
    charts: new Map([['chart1.xml', tokenChart], ['chart2.xml', latencyChart]]),
  };
  const tree = firstDescendant(slide, NS.presentation, 'spTree');
  if (!tree || !width || !height) throw new Error('Invalid PowerPoint slide');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  const layer = svgElement('g', { class: 'method-slide' });
  renderTree(tree, layer, scene);
  // A viewBox alone can expose neighbouring shapes in a tall or wide viewport.
  const windowClip = svgElement('clipPath', { id: 'method-window' });
  const crop = svgElement('rect', { width, height });
  windowClip.append(crop);
  scene.defs.append(windowClip);
  const viewport = svgElement('g', { 'clip-path': 'url(#method-window)' });
  viewport.append(layer);
  svg.replaceChildren(scene.defs, viewport);
  return { width, height, layer, crop, pictures: scene.pictures };
}

export type FigureScene = Awaited<ReturnType<typeof drawSourceScene>>;
