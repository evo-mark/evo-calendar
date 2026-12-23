// Build entry: pulls in the stylesheet, then re-exports the public API.
// Kept separate from index.ts so the published type declarations don't contain a CSS import.
import './styles/index.css';

export * from './index';
