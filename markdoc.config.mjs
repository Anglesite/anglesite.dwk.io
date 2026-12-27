import { defineMarkdocConfig, nodes } from "@astrojs/markdoc/config";

export default defineMarkdocConfig({
  nodes: {
    // Markdoc puts an <article> around each file's content. Our pages have
    // their own, and one inside the other confuses screen readers.
    document: { ...nodes.document, render: null },
  },
});
