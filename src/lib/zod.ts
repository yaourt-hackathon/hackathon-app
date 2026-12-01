import { z } from 'zod';

// Zod compile ses schémas objet avec `new Function`, après avoir sondé si
// eval est permis. La CSP des pages l'interdit (src/start.ts), et la sonde,
// même rattrapée, compte comme une violation dans le navigateur. Sans JIT, la
// sonde ne part pas. Le réglage doit précéder le premier `z.object` : d'où ce
// module, seul point d'import de Zod (règle dans eslint.config.mjs).
z.config({ jitless: true });

export { z };
