const biome =
  "biome check --diagnostic-level=error --max-diagnostics=200 --write --no-errors-on-unmatched";

export default {
  "*.{ts,tsx,js,jsx,mjs,css,json}": (files) => {
    const targets = files.filter((file) => !file.includes("/public/"));
    if (targets.length === 0) return [];
    return [
      `${biome} ${targets.map((file) => JSON.stringify(file)).join(" ")}`,
    ];
  },
};
