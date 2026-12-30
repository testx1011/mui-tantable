/// <reference types="vite/client" />
import { expect, it } from 'vitest';

// pnpm exec vitest run --mode perf src/__tests__/virtualization.perf.test.tsx
for (const count of [10_000, 50_000, 100_000]) {
  it.runIf(import.meta.env.MODE === 'perf')(
    `virtualizes ${count} rows`,
    async () => {
      const { createRoot } = await import('react-dom/client');
      const { TanTable } = await import('../components/TanTable');
      const data = Array.from({ length: count }, (_, index) => ({
        id: index + 1,
        name: `Usuario ${index + 1}`,
        email: `usuario${index + 1}@example.com`,
      }));
      const host = document.body.appendChild(document.createElement('div'));
      const root = createRoot(host);

      async function measure(id: number, start: number) {
        while (performance.now() - start < 20_000) {
          await new Promise(requestAnimationFrame);
          const viewport = host.querySelector<HTMLElement>('.MuiTableContainer-root');
          const rows = host.querySelectorAll('tbody tr');
          expect(rows.length).toBeLessThan(40);
          const row = [...rows].find((tr) => tr.children[1]?.textContent === `Usuario ${id}`);
          if (!viewport || !row) continue;
          const bounds = viewport.getBoundingClientRect();
          const rect = row.getBoundingClientRect();
          if (rect.height && rect.top >= bounds.top && rect.bottom <= bounds.bottom + 1) {
            return { viewport, ms: Math.round(performance.now() - start), rows: rows.length };
          }
        }
        throw new Error(`Row ${id} did not become visible`);
      }

      try {
        const start = performance.now();
        root.render(
          <TanTable
            data={data}
            columns={[
              { accessorKey: 'id', header: 'ID' },
              { accessorKey: 'name', header: 'Nombre' },
              { accessorKey: 'email', header: 'Correo' },
            ]}
            height={400}
            enableVirtualization
            enablePagination={false}
            showToolbar={false}
          />,
        );
        const mount = await measure(1, start);
        const { viewport } = mount;
        const scrollStart = performance.now();
        viewport.scrollTop = viewport.scrollHeight;
        const end = await measure(count, scrollStart);
        expect(viewport.scrollTop).toBeGreaterThan(0);
        console.log(
          `${count}: mount ${mount.ms} ms, scroll ${end.ms} ms, tbody rows ${mount.rows} → ${end.rows}`,
        );
      } finally {
        root.unmount();
        host.remove();
      }
    },
    60_000,
  );
}
