// UnoCSS generates the stylesheet at /__unocss/__uno.css but nothing on
// the page imports it — so grid/flex utilities never reached the DOM
// (flex only "worked" because Tachyons ships the same .flex rule). This
// client plugin pulls in the generated utilities on mount.
import 'uno.css';

export default defineNuxtPlugin(() => {});
