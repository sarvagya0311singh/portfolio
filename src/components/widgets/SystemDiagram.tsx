import type { CSSProperties } from 'react';
import type { DiagramEdge, DiagramNode } from '@/types/content';

interface Props {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  label: string;
}

/**
 * A small system diagram drawn from data: boxes for services, labelled
 * two-way connectors between them.
 *
 * - Wide container (@2xl): main-row nodes run left to right; a row-1 node hangs
 *   below the main-row node it names in `under`, joined by a vertical connector.
 * - Narrow container: one vertical flow, each edge drawn as a connector before
 *   the node it reaches (naming the source when it isn't the box above).
 *
 * It is a figure for sighted readers; the same facts are listed in text as an
 * ordered list for assistive tech.
 */
export function SystemDiagram({ nodes, edges, label }: Props) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const main = nodes.filter((n) => (n.row ?? 0) === 0);
  const col = (id: string) => main.findIndex((n) => n.id === id) * 2 + 1;
  const cols = main
    .map((_, i) => (i === 0 ? 'minmax(0,1fr)' : 'minmax(6.5rem,8rem) minmax(0,1fr)'))
    .join(' ');

  return (
    <figure className="@container my-8" aria-label={label}>
      {/* Wide: a real diagram. */}
      <div
        aria-hidden="true"
        className="hidden items-stretch @2xl:grid"
        style={{ gridTemplateColumns: cols } as CSSProperties}
      >
        {main.map((n) => (
          <div key={n.id} style={{ gridColumn: col(n.id), gridRow: 1 }}>
            <NodeBox node={n} />
          </div>
        ))}
        {edges.map((e) => {
          const to = byId.get(e.to);
          if (!to) return null;
          if ((to.row ?? 0) === 0) {
            const c = Math.min(col(e.from), col(e.to)) + 1;
            return (
              <div
                key={`${e.from}-${e.to}`}
                className="self-center px-2"
                style={{ gridColumn: c, gridRow: 1 }}
              >
                <HConnector label={e.label} />
              </div>
            );
          }
          const c = col(to.under ?? e.from);
          return (
            <div
              key={`${e.from}-${e.to}`}
              style={{ gridColumn: `${c - 1 < 1 ? c : c - 1} / ${c + 2}`, gridRow: 2 }}
            >
              <VConnector label={e.label} />
            </div>
          );
        })}
        {nodes
          .filter((n) => n.row === 1)
          .map((n) => {
            const c = col(n.under ?? '');
            return (
              <div
                key={n.id}
                style={{ gridColumn: `${c - 1 < 1 ? c : c - 1} / ${c + 2}`, gridRow: 3 }}
              >
                <NodeBox node={n} wide />
              </div>
            );
          })}
      </div>

      {/* Narrow: one vertical flow. */}
      <div aria-hidden="true" className="@2xl:hidden">
        {main[0] && <NodeBox node={main[0]} />}
        {edges.map((e, i) => {
          const from = byId.get(e.from);
          const to = byId.get(e.to);
          if (!from || !to) return null;
          const prevTo = i === 0 ? main[0]?.id : edges[i - 1]!.to;
          return (
            <div key={`${e.from}-${e.to}`}>
              <VConnector label={prevTo === e.from ? e.label : `${e.label} · from ${from.label}`} />
              <NodeBox node={to} />
            </div>
          );
        })}
      </div>

      {/* Text equivalent. */}
      <ol className="sr-only">
        {edges.map((e) => (
          <li key={`${e.from}-${e.to}`}>
            {byId.get(e.from)?.label} connects to {byId.get(e.to)?.label} over {e.label}.
          </li>
        ))}
      </ol>
    </figure>
  );
}

function NodeBox({ node, wide = false }: { node: DiagramNode; wide?: boolean }) {
  return (
    <div className="flex h-full flex-col rounded-xl border-2 border-hairline-strong bg-surface p-4">
      {node.host && <p className="font-mono text-[0.6875rem] text-accent">{node.host}</p>}
      <p className="display mt-1.5 text-[1.5rem] leading-none text-fg">{node.label}</p>
      <p className={`mt-2 text-sm leading-snug text-secondary ${wide ? 'max-w-[46ch]' : ''}`}>
        {node.detail}
      </p>
    </div>
  );
}

/** Two-way arrow with its label above. */
function HConnector({ label }: { label: string }) {
  return (
    <div className="text-center">
      <p className="mb-1.5 text-xs font-semibold leading-tight text-secondary">{label}</p>
      <div className="relative h-3">
        <span className="absolute inset-x-1 top-1/2 h-[2px] -translate-y-1/2 bg-[color-mix(in_srgb,var(--fg)_55%,transparent)]" />
        <span className="absolute left-0.5 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[color-mix(in_srgb,var(--fg)_55%,transparent)]" />
        <span className="absolute right-0.5 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border-r-2 border-t-2 border-[color-mix(in_srgb,var(--fg)_55%,transparent)]" />
      </div>
    </div>
  );
}

/** Vertical two-way arrow with its label beside it. */
function VConnector({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-2">
      <div className="relative h-14 w-3 shrink-0">
        <span className="absolute inset-y-1 left-1/2 w-[2px] -translate-x-1/2 bg-[color-mix(in_srgb,var(--fg)_55%,transparent)]" />
        <span className="absolute left-1/2 top-0.5 h-2 w-2 -translate-x-1/2 rotate-45 border-l-2 border-t-2 border-[color-mix(in_srgb,var(--fg)_55%,transparent)]" />
        <span className="absolute bottom-0.5 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-[color-mix(in_srgb,var(--fg)_55%,transparent)]" />
      </div>
      <p className="max-w-[30ch] text-xs font-semibold leading-tight text-secondary">{label}</p>
    </div>
  );
}
