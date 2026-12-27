// Loads the pinned UMD build of Papa Parse (mholt/PapaParse, MIT, v5.7.2)
// and re-exports it so app.js can use it as an ES module.
const src = await (await fetch(new URL('./papaparse.min.js', import.meta.url))).text();
new Function(src)();
export const Papa = globalThis.Papa;
