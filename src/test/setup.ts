import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';

// jsdom no implementa scroll.
window.scrollTo = () => {};
