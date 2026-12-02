import { create } from 'zustand';
import { demoProject } from '../model/demo';
import { isStudFuse, portDef, portsOf } from '../model/catalogue';
import { attachedTerminalFuses, nodeSize, portPositions, rotatedOrigin, studPosition } from '../ui/schematic/layout';
import { makeCable, makeComponent, migrateProject, validateProject } from '../model/project';
import type { Cable, CableParams, Component, ComponentParams, ComponentType, Project, RulebookSettings, VesselInfo } from '../model/types';

const STORAGE_KEY = 'marine-electrical-designer/project';
const HISTORY_LIMIT = 100;

export type ViewId = 'schematic' | 'loads' | 'cables' | 'checks' | 'wiring' | 'settings';

export interface Selection {
  componentIds: string[];
  cableIds: string[];
}

interface State {
  project: Project;
  past: Project[];
  future: Project[];
  view: ViewId;
  selection: Selection;
  dirty: boolean;
  /** Incremented whenever the schematic should zoom to the selection. */
  focusToken: number;
  focusOn: (sel: Selection) => void;
  /** In-memory clipboard of copied components and the cables between them */
  clipboard?: { components: Component[]; cables: Cable[] };
  copySelection: () => number;
  /** Paste the clipboard, offset from the originals; returns the number of components pasted */
  paste: () => number;
  duplicateSelection: () => number;
  /** Rotate the selected components a quarter turn about their own centres; returns how many turned */
  rotateSelection: (direction?: 1 | -1) => number;
  /** Add another battery of the same spec and bank, wired in parallel with the given one */
  addParallelBattery: (id: string) => Component | undefined;
  /** Bolt an MRBF fuse onto the battery's positive stud */
  addTerminalFuse: (id: string, type?: 'terminal-fuse' | 'terminal-fuse-block') => Component | undefined;
  setView: (view: ViewId) => void;
  select: (sel: Selection) => void;
  /** Replace the project with history recorded. */
  commit: (mutate: (draft: Project) => void) => void;
  /** Move components without flooding history (called on drag end). */
  moveComponents: (positions: { id: string; x: number; y: number }[]) => void;
  addComponent: (type: ComponentType, x: number, y: number, params?: Partial<ComponentParams>) => Component;
  updateComponent: (id: string, params: Partial<ComponentParams>) => void;
  updateComponentRef: (id: string, ref: string) => void;
  removeComponents: (ids: string[]) => void;
  addCable: (from: Cable['from'], to: Cable['to'], overrides?: Partial<CableParams>) => Cable | undefined;
  updateCable: (id: string, params: Partial<CableParams>) => void;
  removeCables: (ids: string[]) => void;
  updateRulebook: (rb: Partial<RulebookSettings>) => void;
  updateVessel: (v: Partial<VesselInfo>) => void;
  renameProject: (name: string) => void;
  setChecklist: (id: string, entry: { done?: boolean; note?: string }) => void;
  loadProject: (project: Project) => void;
  newFromDemo: () => void;
  undo: () => void;
  redo: () => void;
  markSaved: () => void;
}

function loadInitial(): Project {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!validateProject(parsed)) return migrateProject(parsed as Project);
    }
  } catch {
    /* fall through to demo */
  }
  return demoProject();
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

export const useProject = create<State>((set, get) => ({
  project: loadInitial(),
  past: [],
  future: [],
  view: 'schematic',
  selection: { componentIds: [], cableIds: [] },
  dirty: false,
  focusToken: 0,
  clipboard: undefined,
  copySelection: () => {
    const { project, selection } = get();
    const ids = new Set(selection.componentIds);
    const components = project.components.filter((c) => ids.has(c.id));
    if (!components.length) return 0;
    const cables = project.cables.filter((w) => ids.has(w.from.component) && ids.has(w.to.component));
    set({ clipboard: clone({ components, cables }) });
    return components.length;
  },
  paste: () => {
    const { clipboard } = get();
    if (!clipboard?.components.length) return 0;
    const idMap = new Map<string, string>();
    const newComponents: Component[] = [];
    const newCables: Cable[] = [];
    const bankMap = new Map<string, string>();
    get().commit((d) => {
      for (const c of clipboard.components) {
        const copy = makeComponent({ ...d, components: [...d.components, ...newComponents] }, c.type, c.x + 40, c.y + 40, clone(c.params));
        copy.rotation = c.rotation;
        // Pasted batteries form their own bank (together, if several of one bank were copied),
        // not an extension of the bank they were copied from.
        if (c.type === 'battery') {
          const from = c.params.bankId ?? c.id;
          if (!bankMap.has(from)) bankMap.set(from, copy.ref);
          copy.params.bankId = bankMap.get(from);
        }
        idMap.set(c.id, copy.id);
        newComponents.push(copy);
      }
      d.components.push(...newComponents);
      for (const w of clipboard.cables) {
        const { tag: _tag, ...params } = clone(w.params);
        void _tag;
        const cable = makeCable({ ...d, cables: [...d.cables, ...newCables] }, { component: idMap.get(w.from.component)!, port: w.from.port }, { component: idMap.get(w.to.component)!, port: w.to.port }, params);
        newCables.push(cable);
      }
      d.cables.push(...newCables);
    });
    // Pasting again should land further along, not on top of the last paste.
    set({
      clipboard: { components: clipboard.components.map((c) => ({ ...c, x: c.x + 40, y: c.y + 40 })), cables: clipboard.cables },
      selection: { componentIds: newComponents.map((c) => c.id), cableIds: newCables.map((w) => w.id) },
    });
    return newComponents.length;
  },
  rotateSelection: (direction = 1) => {
    const { selection, project } = get();
    const ids = new Set(selection.componentIds);
    if (!project.components.some((c) => ids.has(c.id))) return 0;
    get().commit((d) => {
      const turn = (c: Component) => {
        const rotation = ((((c.rotation ?? 0) + 90 * direction) % 360) + 360) % 360 as 0 | 90 | 180 | 270;
        Object.assign(c, rotatedOrigin(c, rotation));
        c.rotation = rotation;
      };
      for (const c of d.components) {
        if (!ids.has(c.id)) continue;
        turn(c);
        // A fuse bolted to the battery stud turns with the battery and stays on the terminal.
        if (c.type === 'battery') {
          for (const f of attachedTerminalFuses(d, c.id)) {
            if (!ids.has(f.id)) turn(f);
            Object.assign(f, studPosition(c, f));
          }
        }
      }
    });
    return ids.size;
  },
  duplicateSelection: () => {
    if (!get().copySelection()) return 0;
    return get().paste();
  },
  addTerminalFuse: (id, type = 'terminal-fuse') => {
    const { project } = get();
    const bat = project.components.find((c) => c.id === id);
    if (!bat || bat.type !== 'battery') return undefined;
    const fuse = makeComponent(project, type, 0, 0, {});
    Object.assign(fuse, studPosition(bat, fuse));
    const cable = makeCable({ ...project, components: [...project.components, fuse] }, { component: bat.id, port: 'pos' }, { component: fuse.id, port: 'in' }, { lengthM: 0, colour: 'red', notes: 'Stud mounted' });
    get().commit((d) => {
      d.components.push(fuse);
      d.cables.push(cable);
    });
    set({ selection: { componentIds: [fuse.id], cableIds: [] } });
    return fuse;
  },
  addParallelBattery: (id) => {
    const { project } = get();
    const src = project.components.find((c) => c.id === id);
    if (!src || src.type !== 'battery') return undefined;
    const bankId = src.params.bankId ?? src.id;
    const siblings = project.components.filter((c) => c.type === 'battery' && (c.params.bankId ?? c.id) === bankId);
    // Place the new battery to the right of the right-most battery of the bank.
    const rightMost = siblings.reduce((a, b) => (b.x > a.x ? b : a), src);
    const { width } = nodeSize(rightMost);
    const copy = makeComponent(project, 'battery', rightMost.x + width + 60, rightMost.y, { ...clone(src.params), bankId, parallelCount: 1 });
    const cables: Cable[] = [];
    const after = { ...project, components: [...project.components, copy] };
    const posCable = makeCable(after, { component: rightMost.id, port: 'pos' }, { component: copy.id, port: 'pos' }, { lengthM: 0.3, colour: 'red' });
    const negCable = makeCable({ ...after, cables: [...after.cables, posCable] }, { component: rightMost.id, port: 'neg' }, { component: copy.id, port: 'neg' }, { lengthM: 0.3, colour: 'black' });
    cables.push(posCable, negCable);
    get().commit((d) => {
      const original = d.components.find((c) => c.id === id);
      if (original && !original.params.bankId) original.params.bankId = bankId;
      d.components.push(copy);
      d.cables.push(...cables);
    });
    set({ selection: { componentIds: [copy.id], cableIds: [] } });
    return copy;
  },
  focusOn: (selection) => set({ selection, view: 'schematic', focusToken: get().focusToken + 1 }),
  setView: (view) => set({ view }),
  select: (selection) => set({ selection }),
  commit: (mutate) => {
    const { project, past } = get();
    const draft = clone(project);
    mutate(draft);
    draft.updatedAt = new Date().toISOString();
    set({ project: draft, past: [...past.slice(-HISTORY_LIMIT), project], future: [], dirty: true });
  },
  moveComponents: (positions) => {
    const { project, past } = get();
    const draft = clone(project);
    const moved = new Set(positions.map((p) => p.id));
    for (const p of positions) {
      const c = draft.components.find((x) => x.id === p.id);
      if (!c) continue;
      const dx = p.x - c.x;
      const dy = p.y - c.y;
      c.x = p.x;
      c.y = p.y;
      // A fuse bolted to the battery terminal moves with the battery.
      if (c.type === 'battery') {
        for (const f of attachedTerminalFuses(draft, c.id)) {
          if (moved.has(f.id)) continue;
          f.x += dx;
          f.y += dy;
        }
      }
    }
    // A terminal fuse dropped with its stud on a battery positive bolts on: it snaps to the terminal and is joined to it.
    for (const fuse of draft.components.filter((c) => moved.has(c.id) && isStudFuse(c.type))) {
      const wired = draft.cables.some((w) => (w.from.component === fuse.id && w.from.port === 'in') || (w.to.component === fuse.id && w.to.port === 'in'));
      const stud = portPositions(fuse).find((pt) => pt.id === 'in');
      if (wired || !stud) continue;
      const battery = draft.components.find((b) => {
        const pos = b.type === 'battery' ? portPositions(b).find((pt) => pt.id === 'pos') : undefined;
        return pos && Math.hypot(b.x + pos.x - (fuse.x + stud.x), b.y + pos.y - (fuse.y + stud.y)) <= 18;
      });
      if (!battery) continue;
      Object.assign(fuse, studPosition(battery, fuse));
      draft.cables.push(makeCable(draft, { component: battery.id, port: 'pos' }, { component: fuse.id, port: 'in' }, { lengthM: 0, colour: 'red', notes: 'Stud mounted' }));
    }
    set({ project: draft, past: [...past.slice(-HISTORY_LIMIT), project], future: [], dirty: true });
  },
  addComponent: (type, x, y, params) => {
    const c = makeComponent(get().project, type, x, y, params);
    get().commit((d) => {
      d.components.push(c);
    });
    return c;
  },
  updateComponent: (id, params) =>
    get().commit((d) => {
      const c = d.components.find((x) => x.id === id);
      if (!c) return;
      c.params = { ...c.params, ...params };
      // A setting can change which terminals exist; a cable cannot stay on one that has gone.
      const ports = new Set(portsOf(c).map((x) => x.id));
      d.cables = d.cables.filter((w) => (w.from.component !== id || ports.has(w.from.port)) && (w.to.component !== id || ports.has(w.to.port)));
    }),
  updateComponentRef: (id, ref) =>
    get().commit((d) => {
      const c = d.components.find((x) => x.id === id);
      if (c) c.ref = ref;
    }),
  removeComponents: (ids) => {
    const set_ = new Set(ids);
    get().commit((d) => {
      d.components = d.components.filter((c) => !set_.has(c.id));
      d.cables = d.cables.filter((w) => !set_.has(w.from.component) && !set_.has(w.to.component));
    });
    set({ selection: { componentIds: [], cableIds: [] } });
  },
  addCable: (from, to, overrides) => {
    const { project } = get();
    if (from.component === to.component && from.port === to.port) return undefined;
    const exists = project.cables.some(
      (w) =>
        (w.from.component === from.component && w.from.port === from.port && w.to.component === to.component && w.to.port === to.port) ||
        (w.from.component === to.component && w.from.port === to.port && w.to.component === from.component && w.to.port === from.port),
    );
    if (exists) return undefined;
    const a = project.components.find((c) => c.id === from.component);
    const b = project.components.find((c) => c.id === to.component);
    const kinds = [a && portDef(a, from.port)?.kind, b && portDef(b, to.port)?.kind];
    const isAc = kinds.some((k) => k && k.startsWith('ac-'));
    const cable = makeCable(project, from, to, { ...(isAc ? { insulationTemp: project.rulebook.defaultInsulationAc ?? 70 } : {}), ...overrides });
    get().commit((d) => {
      d.cables.push(cable);
    });
    return cable;
  },
  updateCable: (id, params) =>
    get().commit((d) => {
      const w = d.cables.find((x) => x.id === id);
      if (w) w.params = { ...w.params, ...params };
    }),
  removeCables: (ids) => {
    const set_ = new Set(ids);
    get().commit((d) => {
      d.cables = d.cables.filter((w) => !set_.has(w.id));
    });
    set({ selection: { componentIds: [], cableIds: [] } });
  },
  updateRulebook: (rb) =>
    get().commit((d) => {
      d.rulebook = { ...d.rulebook, ...rb };
    }),
  updateVessel: (v) =>
    get().commit((d) => {
      d.vessel = { ...d.vessel, ...v };
    }),
  setChecklist: (id, entry) =>
    get().commit((d) => {
      d.checklist = { ...(d.checklist ?? {}), [id]: { ...(d.checklist?.[id] ?? {}), ...entry } };
    }),
  renameProject: (name) =>
    get().commit((d) => {
      d.name = name;
    }),
  loadProject: (project) => set({ project: migrateProject(project), past: [], future: [], selection: { componentIds: [], cableIds: [] }, dirty: false, view: 'schematic' }),
  newFromDemo: () => get().loadProject(demoProject()),
  undo: () => {
    const { past, project, future } = get();
    if (!past.length) return;
    const prev = past[past.length - 1];
    set({ project: prev, past: past.slice(0, -1), future: [project, ...future], dirty: true });
  },
  redo: () => {
    const { past, project, future } = get();
    if (!future.length) return;
    const next = future[0];
    set({ project: next, past: [...past, project], future: future.slice(1), dirty: true });
  },
  markSaved: () => set({ dirty: false }),
}));

// Autosave to localStorage, debounced.
let timer: number | undefined;
useProject.subscribe((state, prev) => {
  if (state.project === prev.project) return;
  if (timer) window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.project));
    } catch {
      /* storage may be unavailable */
    }
  }, 400);
});

export function exportProjectJson(project: Project): string {
  return JSON.stringify(project, null, 2);
}
