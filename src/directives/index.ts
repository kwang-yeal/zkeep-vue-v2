import type { App } from 'vue';
import { setupInfiniteDirective } from './infinite';
import { setupScrollbarDirective } from './scrollbar';

export function setupGlobalDirectives(app: App) {
    setupInfiniteDirective(app)
    setupScrollbarDirective(app)
}
