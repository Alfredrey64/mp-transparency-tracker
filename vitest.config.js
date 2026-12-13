import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Only the data scripts: the website has its own tests and dependencies (frontend/package.json), and other copies of the repository under .claude/ have theirs.
    include: ["pipeline/**/*.test.js"],
  },
});
