import { act } from 'react';

export async function waitForReact<T>(check: () => T): Promise<T> {
  // Firefox under Vitest 5 can be slow on first paint of large grids.
  const deadline = performance.now() + 5000;
  while (true) {
    try {
      return check();
    } catch (error) {
      if (performance.now() >= deadline) throw error;
    }
    // Let imports, transitions and observers run inside act, then check the committed DOM.
    await act(async () => {
      await new Promise(requestAnimationFrame);
    });
  }
}
