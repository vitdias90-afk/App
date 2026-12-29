/**
 * Motor Unificado de Slots luck833
 * Suporta grades dinâmicas: '3x3', '3-4-3', '5x3' e '6x5'
 * Zero dependências externas (apenas SVG embutido + lógica pura).
 */

export type UnifiedGridShape = '3x3' | '3-4-3' | '5x3' | '6x5';

export type UnifiedBonusRule =
  | 'wild_base_multiplier'
  | 'dragon_center_respin'
  | 'rabbit_golden_carrots'
  | 'scatter_6x5';

export type UnifiedSymbolId =
  | 'moeda'
  | 'lingote'
  | 'rubi'
  | 'coroa'
  | 'orbe'
  | 'dragaozinho'
  | 'cenoura'
  | 'coelho'
  | 'lanterna'
  | 'leque'
  | 'jade'
  | 'wild';

export interface UnifiedSymbolDef {
  id: UnifiedSymbolId;
  label: string;
  mult: number;
  weight: number;
  color: string;
  accent: string;
  isWild?: boolean;
  isBonus?: boolean;
}

export interface UnifiedSlotConfig {
  id: 'imperio-wild' | 'dragaozinho-yo' | 'graca-coelho';
  title: string;
  subtitle: string;
  gridShape: UnifiedGridShape;
  colHeights: number[]; // ex: [3,3,3], [3,4,3], [3,3,3,3,3], [5,5,5,5,5,5]
  bonusRule: UnifiedBonusRule;
  accentHex: string;
  secondaryHex: string;
  symbols: UnifiedSymbolDef[];
  ruleSummary: string;
}

export interface UnifiedSpinResult {
  grid: UnifiedSymbolId[];
  winIndices: number[];
  winningLinesCount: number;
  basePayout: number;
  appliedMultiplier: number;
  finalPayout: number;
  wildParticipated: boolean;
  triggerDragonRespin: boolean;
  orbMultipliers: number[];
  carrotsCollected: number;
  expandedCols: number[];
  bonusLabel: string | null;
}

function encodeSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const SVG_CARD_COVERS = {
  imperioWild: encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <defs>
        <radialGradient id="bg1" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stop-color="#451a03"/>
          <stop offset="60%" stop-color="#140c07"/>
          <stop offset="100%" stop-color="#070506"/>
        </radialGradient>
        <linearGradient id="gd1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fff3b0"/>
          <stop offset="50%" stop-color="#f4c14e"/>
          <stop offset="100%" stop-color="#92400e"/>
        </linearGradient>
      </defs>
      <rect width="360" height="360" fill="url(#bg1)"/>
      <circle cx="180" cy="175" r="126" fill="none" stroke="url(#gd1)" stroke-width="5" opacity="0.55"/>
      <polygon points="180,55 212,132 296,138 232,190 252,272 180,226 108,272 128,190 64,138 148,132" fill="url(#gd1)" stroke="#451a03" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="180" cy="178" r="56" fill="#7f1d1d" stroke="#fff3b0" stroke-width="5"/>
      <text x="180" y="190" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="38" fill="#fff3b0">10×</text>
      <text x="180" y="318" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="24" letter-spacing="2" fill="#fde68a">WILD 3-4-3</text>
    </svg>
  `),
  coringaReal: encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <defs>
        <radialGradient id="bg2" cx="50%" cy="38%" r="70%">
          <stop offset="0%" stop-color="#064e3b"/>
          <stop offset="65%" stop-color="#091512"/>
          <stop offset="100%" stop-color="#050708"/>
        </radialGradient>
        <linearGradient id="gd2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fff8d6"/>
          <stop offset="100%" stop-color="#d49b2a"/>
        </linearGradient>
      </defs>
      <rect width="360" height="360" fill="url(#bg2)"/>
      <g transform="rotate(-14 140 185)">
        <rect x="78" y="88" width="124" height="176" rx="16" fill="#fffdf5" stroke="#f4c14e" stroke-width="5"/>
        <text x="104" y="130" font-family="serif" font-weight="900" font-size="36" fill="#dc2626">A</text>
        <text x="140" y="198" text-anchor="middle" font-family="serif" font-size="68" fill="#dc2626">♥</text>
      </g>
      <g transform="rotate(10 218 182)">
        <rect x="156" y="82" width="128" height="182" rx="16" fill="#171019" stroke="url(#gd2)" stroke-width="6"/>
        <path d="M188 158 L200 120 L220 144 L240 120 L252 158 Z" fill="#f4c14e" stroke="#fff3b0" stroke-width="2.5"/>
        <circle cx="200" cy="118" r="6" fill="#ef4444"/>
        <circle cx="220" cy="114" r="6" fill="#10b981"/>
        <circle cx="240" cy="118" r="6" fill="#ef4444"/>
        <text x="220" y="210" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="22" fill="#fff3b0">WILD</text>
      </g>
      <text x="180" y="318" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="24" letter-spacing="2" fill="#fde68a">CORINGA REAL</text>
    </svg>
  `),
  dragaozinhoYo: encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <defs>
        <radialGradient id="bg3" cx="50%" cy="42%" r="72%">
          <stop offset="0%" stop-color="#991b1b"/>
          <stop offset="55%" stop-color="#22090c"/>
          <stop offset="100%" stop-color="#080507"/>
        </radialGradient>
        <radialGradient id="orb3" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="45%" stop-color="#f97316"/>
          <stop offset="100%" stop-color="#991b1b"/>
        </radialGradient>
      </defs>
      <rect width="360" height="360" fill="url(#bg3)"/>
      <circle cx="102" cy="128" r="34" fill="url(#orb3)" stroke="#fde68a" stroke-width="4"/>
      <text x="102" y="138" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="22" fill="#1c0a04">5×</text>
      <circle cx="262" cy="134" r="30" fill="url(#orb3)" stroke="#fde68a" stroke-width="4"/>
      <text x="262" y="143" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="20" fill="#1c0a04">8×</text>
      <circle cx="180" cy="182" r="76" fill="#f59e0b" stroke="#fff3b0" stroke-width="6"/>
      <path d="M126 154 L148 118 L180 132 L212 118 L234 154 L224 204 L180 232 L136 204 Z" fill="#dc2626" stroke="#fff3b0" stroke-width="4"/>
      <circle cx="158" cy="170" r="10" fill="#fff3b0"/>
      <circle cx="202" cy="170" r="10" fill="#fff3b0"/>
      <circle cx="158" cy="170" r="5" fill="#1c0d0d"/>
      <circle cx="202" cy="170" r="5" fill="#1c0d0d"/>
      <text x="180" y="318" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="22" letter-spacing="1.5" fill="#fde68a">DRAGÃOZINHO YO</text>
    </svg>
  `),
  gracaCoelho: encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
      <defs>
        <radialGradient id="bg4" cx="50%" cy="38%" r="72%">
          <stop offset="0%" stop-color="#831843"/>
          <stop offset="55%" stop-color="#1f0a19"/>
          <stop offset="100%" stop-color="#09060b"/>
        </radialGradient>
        <linearGradient id="car4" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="55%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
      </defs>
      <rect width="360" height="360" fill="url(#bg4)"/>
      <circle cx="180" cy="168" r="110" fill="none" stroke="#fde68a" stroke-width="4" opacity="0.5"/>
      <!-- Golden ears -->
      <ellipse cx="144" cy="108" rx="22" ry="52" transform="rotate(-12 144 108)" fill="#fff8eb" stroke="#f4c14e" stroke-width="5"/>
      <ellipse cx="216" cy="108" rx="22" ry="52" transform="rotate(12 216 108)" fill="#fff8eb" stroke="#f4c14e" stroke-width="5"/>
      <ellipse cx="144" cy="112" rx="11" ry="34" transform="rotate(-12 144 112)" fill="#fb7185"/>
      <ellipse cx="216" cy="112" rx="11" ry="34" transform="rotate(12 216 112)" fill="#fb7185"/>
      <circle cx="180" cy="190" r="64" fill="#fff8eb" stroke="#f4c14e" stroke-width="5"/>
      <circle cx="158" cy="182" r="8" fill="#1e1b24"/>
      <circle cx="202" cy="182" r="8" fill="#1e1b24"/>
      <polygon points="180,196 171,206 189,206" fill="#fb7185"/>
      <!-- Golden Carrot -->
      <g transform="translate(248 210) rotate(24)">
        <polygon points="0,0 24,0 12,56" fill="url(#car4)" stroke="#78350f" stroke-width="3"/>
        <path d="M12 0 L2 -16 M12 0 L12 -20 M12 0 L22 -16" stroke="#10b981" stroke-width="5" stroke-linecap="round"/>
      </g>
      <text x="180" y="318" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="21" letter-spacing="1.2" fill="#fde68a">GRAÇA DO COELHO</text>
    </svg>
  `),
};

export const UNIFIED_SLOT_CONFIGS: Record<UnifiedSlotConfig['id'], UnifiedSlotConfig> = {
  'imperio-wild': {
    id: 'imperio-wild',
    title: 'Império do Wild 3-4-3',
    subtitle: 'Multiplicadora na base sempre que o Wild entra',
    gridShape: '3-4-3',
    colHeights: [3, 4, 3],
    bonusRule: 'wild_base_multiplier',
    accentHex: '#F4C14E',
    secondaryHex: '#DC2626',
    ruleSummary:
      'Grade escalonada 3-4-3 com Wild central. Sempre que um símbolo Wild participa de uma combinação, a multiplicadora na base (2×, 3×, 5× ou 10×) multiplica todo o ganho da rodada!',
    symbols: [
      { id: 'moeda', label: 'Moeda', mult: 3, weight: 30, color: '#F59E0B', accent: '#FEF08A' },
      { id: 'lingote', label: 'Lingote', mult: 6, weight: 24, color: '#EAB308', accent: '#FFF3B0' },
      { id: 'rubi', label: 'Rubi', mult: 12, weight: 16, color: '#EF4444', accent: '#FECACA' },
      { id: 'coroa', label: 'Coroa', mult: 24, weight: 10, color: '#FACC15', accent: '#FEF9C3' },
      { id: 'wild', label: 'Wild', mult: 50, weight: 9, color: '#DC2626', accent: '#FDE68A', isWild: true },
    ],
  },
  'dragaozinho-yo': {
    id: 'dragaozinho-yo',
    title: 'Dragãozinho Yo',
    subtitle: 'Grade 3×3 · Orbes de fogo + Re-spin no centro',
    gridShape: '3x3',
    colHeights: [3, 3, 3],
    bonusRule: 'dragon_center_respin',
    accentHex: '#F97316',
    secondaryHex: '#DC2626',
    ruleSummary:
      'Grade 3×3 rápida! Orbes de Fogo liberam multiplicadores aleatórios (2× a 10×). Sempre que o Dragãozinho aparecer na casa central, um Re-Spin grátis garantido é ativado!',
    symbols: [
      { id: 'jade', label: 'Jade', mult: 3, weight: 28, color: '#10B981', accent: '#A7F3D0' },
      { id: 'lanterna', label: 'Lanterna', mult: 6, weight: 22, color: '#EF4444', accent: '#FDE047' },
      { id: 'orbe', label: 'Orbe Fogo', mult: 10, weight: 16, color: '#F97316', accent: '#FEF08A', isBonus: true },
      { id: 'coroa', label: 'Coroa', mult: 20, weight: 10, color: '#EAB308', accent: '#FFF8D6' },
      { id: 'dragaozinho', label: 'Dragão Yo', mult: 40, weight: 10, color: '#DC2626', accent: '#FDE68A', isWild: true },
    ],
  },
  'graca-coelho': {
    id: 'graca-coelho',
    title: 'Graça do Coelho',
    subtitle: 'Grade 5×3 · Cenouras Douradas + Símbolo Expansivo',
    gridShape: '5x3',
    colHeights: [3, 3, 3, 3, 3],
    bonusRule: 'rabbit_golden_carrots',
    accentHex: '#EC4899',
    secondaryHex: '#F4C14E',
    ruleSummary:
      'Grade 5×3 oriental! Colete 5 Cenouras Douradas para liberar 5 Giros Extras grátis com rolos expansivos de Coelho/Wild dourados.',
    symbols: [
      { id: 'jade', label: 'Jade', mult: 2.5, weight: 26, color: '#10B981', accent: '#A7F3D0' },
      { id: 'lanterna', label: 'Lanterna', mult: 5, weight: 22, color: '#EF4444', accent: '#FDE68A' },
      { id: 'leque', label: 'Leque', mult: 10, weight: 16, color: '#F4C14E', accent: '#FFF3B0' },
      { id: 'cenoura', label: 'Cenoura', mult: 14, weight: 14, color: '#F59E0B', accent: '#FEF08A', isBonus: true },
      { id: 'coelho', label: 'Coelho Wild', mult: 32, weight: 8, color: '#EC4899', accent: '#FFF8EB', isWild: true },
    ],
  },
};

export function getTotalCells(config: UnifiedSlotConfig): number {
  return config.colHeights.reduce((sum, h) => sum + h, 0);
}

export function pickUnifiedSymbol(config: UnifiedSlotConfig, boostWild = false): UnifiedSymbolId {
  const weighted = config.symbols.map((s) => ({
    ...s,
    w: boostWild && s.isWild ? s.weight * 1.9 : s.weight,
  }));
  const total = weighted.reduce((acc, s) => acc + s.w, 0);
  let r = Math.random() * total;
  for (const s of weighted) {
    r -= s.w;
    if (r <= 0) return s.id;
  }
  return config.symbols[0].id;
}

export function getSymbolDef(config: UnifiedSlotConfig, id: UnifiedSymbolId): UnifiedSymbolDef {
  return config.symbols.find((s) => s.id === id) ?? config.symbols[0];
}

export function getGridPaylines(config: UnifiedSlotConfig): number[][] {
  if (config.gridShape === '3x3') {
    return [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
  }

  if (config.gridShape === '3-4-3') {
    // Column-major indices: Col0=[0,1,2], Col1=[3,4,5,6], Col2=[7,8,9]
    return [
      [0, 3, 7],
      [0, 4, 7],
      [1, 4, 8],
      [1, 5, 8],
      [2, 5, 9],
      [2, 6, 9],
      [0, 4, 8],
      [2, 5, 7],
    ];
  }

  // 5x3 (row-major 0..14): 5 cols x 3 rows
  return [
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14],
    [0, 6, 12, 8, 4],
    [10, 6, 2, 8, 14],
  ];
}

export function evaluateUnifiedSpin(
  config: UnifiedSlotConfig,
  rawGrid: UnifiedSymbolId[],
  bet: number,
  options?: { inFreeSpins?: boolean; isRespin?: boolean },
): UnifiedSpinResult {
  const grid = [...rawGrid];
  const expandedCols: number[] = [];

  // Rabbit's Grace Free Spins: expanding symbol fills full column if Coelho Wild lands
  if (config.bonusRule === 'rabbit_golden_carrots' && options?.inFreeSpins) {
    for (let col = 0; col < 5; col++) {
      const colIdxs = [col, col + 5, col + 10];
      if (colIdxs.some((i) => grid[i] === 'coelho')) {
        colIdxs.forEach((i) => {
          grid[i] = 'coelho';
        });
        expandedCols.push(col);
      }
    }
  }

  const lines = getGridPaylines(config);
  const winSet = new Set<number>();
  let winningLinesCount = 0;
  let totalLineMult = 0;
  let wildParticipated = false;

  for (const line of lines) {
    if (config.gridShape === '5x3') {
      // Pay left-to-right 3, 4, or 5 matching (with Coelho Wild)
      const vals = line.map((i) => grid[i]);
      const target = vals.find((v) => !getSymbolDef(config, v).isWild) ?? vals[0];
      let matchLen = 0;
      let lineHasWild = false;
      for (const v of vals) {
        const def = getSymbolDef(config, v);
        if (v === target || def.isWild) {
          matchLen++;
          if (def.isWild) lineHasWild = true;
        } else {
          break;
        }
      }
      if (matchLen >= 3) {
        const scale = matchLen === 5 ? 1 : matchLen === 4 ? 0.55 : 0.25;
        totalLineMult += getSymbolDef(config, target).mult * scale;
        winningLinesCount++;
        if (lineHasWild) wildParticipated = true;
        for (let k = 0; k < matchLen; k++) winSet.add(line[k]);
      }
    } else {
      const vals = line.map((i) => grid[i]);
      const nonWild = vals.filter((v) => !getSymbolDef(config, v).isWild);
      let matchedId: UnifiedSymbolId | null = null;
      if (nonWild.length === 0) {
        matchedId = vals[0];
      } else if (nonWild.every((v) => v === nonWild[0])) {
        matchedId = nonWild[0];
      }
      if (matchedId) {
        const hasWild = vals.some((v) => getSymbolDef(config, v).isWild);
        if (hasWild) wildParticipated = true;
        totalLineMult += getSymbolDef(config, matchedId).mult;
        winningLinesCount++;
        line.forEach((i) => winSet.add(i));
      }
    }
  }

  const divisor = config.gridShape === '3-4-3' ? 8 : 5;
  const basePayout = Number(((bet / divisor) * totalLineMult).toFixed(2));
  let appliedMultiplier = 1;
  let bonusLabel: string | null = null;
  let triggerDragonRespin = false;
  const orbMultipliers: number[] = [];

  if (config.bonusRule === 'wild_base_multiplier' && basePayout > 0 && wildParticipated) {
    const tiers = [2, 3, 5, 10];
    const roll = Math.random();
    appliedMultiplier = roll < 0.08 ? 10 : roll < 0.25 ? 5 : roll < 0.55 ? 3 : tiers[0];
    bonusLabel = `Wild Multiplicador ${appliedMultiplier}×!`;
  }

  if (config.bonusRule === 'dragon_center_respin') {
    const orbCount = grid.filter((id) => id === 'orbe').length;
    if (orbCount > 0) {
      for (let i = 0; i < orbCount; i++) {
        const r = Math.random();
        orbMultipliers.push(r < 0.12 ? 10 : r < 0.35 ? 5 : r < 0.65 ? 3 : 2);
      }
      const orbMult = Math.min(10, orbMultipliers.reduce((a, b) => a + b, 0));
      if (basePayout > 0) {
        appliedMultiplier = Math.max(appliedMultiplier, orbMult);
        bonusLabel = `Orbes de Fogo ${appliedMultiplier}×!`;
      }
    }
    if (grid[4] === 'dragaozinho' && !options?.isRespin) {
      triggerDragonRespin = true;
      bonusLabel = 'Dragão no Centro · Re-Spin Grátis!';
    }
  }

  const carrotsCollected =
    config.bonusRule === 'rabbit_golden_carrots'
      ? grid.filter((id) => id === 'cenoura').length
      : 0;

  if (expandedCols.length > 0 && basePayout > 0) {
    appliedMultiplier = Math.max(appliedMultiplier, expandedCols.length + 1);
    bonusLabel = `Coelho Expansivo ${appliedMultiplier}×!`;
  }

  const finalPayout = Number((basePayout * appliedMultiplier).toFixed(2));
  return {
    grid,
    winIndices: Array.from(winSet),
    winningLinesCount,
    basePayout,
    appliedMultiplier,
    finalPayout,
    wildParticipated,
    triggerDragonRespin,
    orbMultipliers,
    carrotsCollected,
    expandedCols,
    bonusLabel,
  };
}
