// @vitest-environment jsdom
// Per-pane hover clusters (src/renderers/native/chrome/PaneControls.ts): the clusters follow the
// theme tokens, and a collapsed pane's standalone expand chip drops the pill and ring until hover.
import { describe, it, expect, afterEach } from 'vitest';
import { PaneControls, type PaneControlView, type PaneControlsDeps } from '../src/renderers/native/chrome/PaneControls';
import { DARK_THEME } from '../src/core/theme';

const SURFACE = 'var(--vela-surface-elev)';
const RING = 'inset 0 0 0 1px var(--vela-border)';

const pane = (over: Partial<PaneControlView> = {}): PaneControlView => ({
    id: 'price',
    kind: 'price',
    collapsed: false,
    maximized: false,
    top: 0,
    height: 300,
    index: 0,
    count: 2,
    ...over,
});

function makeControls(panes: PaneControlView[]): { controls: PaneControls; plot: HTMLElement } {
    const plot = document.createElement('div');
    document.body.append(plot);
    const deps: PaneControlsDeps = {
        panes: () => panes,
        rightAxis: () => 60,
        onMove: () => {},
        onToggleCollapse: () => {},
        onToggleMaximize: () => {},
    };
    return { controls: new PaneControls(plot, DARK_THEME, deps), plot };
}

const clustersOf = (plot: HTMLElement): HTMLElement[] => [...plot.firstElementChild!.children] as HTMLElement[];

afterEach(() => {
    document.body.replaceChildren();
});

describe('PaneControls — themed clusters', () => {
    it('uses the theme surface and border ring by default and on hover', () => {
        const { controls, plot } = makeControls([pane(), pane({ id: 'study', kind: 'study', index: 1 })]);
        const [price, study] = clustersOf(plot);
        for (const cluster of [price!, study!]) {
            expect(cluster.style.background).toBe(SURFACE);
            expect(cluster.style.boxShadow).toBe(RING);
        }
        controls.setHoverPane('price');
        expect(price!.style.display).toBe('flex');
        expect(price!.style.background).toBe(SURFACE);
        expect(price!.style.boxShadow).toBe(RING);
        controls.destroy();
    });

    it('drops the pill and ring for a collapsed pane solo chip until hovered', () => {
        const { controls, plot } = makeControls([pane(), pane({ id: 'study', kind: 'study', collapsed: true, height: 26, index: 1 })]);
        const study = clustersOf(plot)[1]!;
        expect(study.style.display).toBe('flex');
        expect(study.style.background).toBe('transparent');
        expect(study.style.boxShadow).toBe('none');

        controls.setHoverPane('study');
        expect(study.style.background).toBe(SURFACE);
        expect(study.style.boxShadow).toBe(RING);

        controls.setHoverPane(null);
        expect(study.style.display).toBe('flex');
        expect(study.style.background).toBe('transparent');
        expect(study.style.boxShadow).toBe('none');
        controls.destroy();
    });
});
