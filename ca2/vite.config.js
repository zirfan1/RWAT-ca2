import { defineConfig } from 'vite';

// `base: './'` makes the built asset paths relative, so the app works whether
// it is served from a domain root or from a GitHub Pages project sub-path.
export default defineConfig({
    base: './',
});
