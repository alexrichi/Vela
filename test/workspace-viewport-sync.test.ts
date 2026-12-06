// @vitest-environment jsdom
// The viewport link on a live workspace: a propagated range must keep each follower's
// own right margin (in bars), which the data-bounded range never carries.
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';

// This jsdom build ships no `CSS` global; the style injector only needs `escape`.
(globalThis as { CSS?: unknown }).CSS ??= { escape: (v: string) => v };
// jsdom has no ResizeObserver and no Web Animations — the chrome uses both decoratively.
(globalThis as { ResizeObserver?: unknown }).ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
};

import { VelaWorkspace } from '../src/workspace/VelaWorkspace';

beforeAll(() => {
    Element.prototype.animate ??= (() => ({ cancel() {}, finish() {}, addEventListener() {} })) as unknown as Element['animate'];
});

const live: VelaWorkspace[] = [];
afterEach(() => {
    for (const ws of live.splice(0)) ws.destroy();
});

function mountWorkspace(opts: Record<string, unknown>): VelaWorkspace {
    const host = document.createElement('div');
    document.body.append(host);
    const ws = new VelaWorkspace(host, opts as never);
    live.push(ws);
    return ws;
}

describe('viewport link', () => {
    it('keeps each follower\'s own right margin when a range propagates', () => {
        const ws = mountWorkspace({ layout: '2h' });
        const c1 = ws.cell('c1')!;
        const c2 = ws.cell('c2')!;
        const range = { from: 1_700_000_000_000, to: 1_700_003_600_000 };
        // No data in the jsdom harness: feed the active range and keep the follower empty
        // so the epsilon check cannot skip the propagation.
        c1.chart.getVisibleRange = () => range;
        c2.chart.getVisibleRange = () => null;
        const set = vi.spyOn(c2.chart, 'setVisibleRange');

        ws.sync.set('viewport', true);

        expect(set).toHaveBeenCalledWith(range, { rightMargin: true });
    });
});
