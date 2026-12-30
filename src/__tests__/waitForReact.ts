import { act } from 'react';

export async function waitForReact<T>(check: () => T): Promise<T> {
  const deadline = performance.now() + 1000;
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
