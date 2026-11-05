import { defineMarkdocConfig, component } from "@astrojs/markdoc/config";
import Markdoc from "@markdoc/markdoc";
import shiki from "@astrojs/markdoc/shiki";
import { transformerNotationDiff } from "@shikijs/transformers";
import {
  symbolAutoLinks,
  symbolAutoLinkTransformer,
  inlayHintTransformer,
} from "./scripts/markdoc-symbol-links.mjs";

export default defineMarkdocConfig({
  extends: [
    shiki({
      theme: "catppuccin-mocha",
      wrap: true,
      transformers: [
        transformerNotationDiff(),
        symbolAutoLinkTransformer(),
        inlayHintTransformer(),
      ],
    }),
    symbolAutoLinks(),
  ],
  nodes: {
    // Markdoc's list doesn't wait for its items, so a code block in a list item,
    // which Shiki highlights asynchronously, would leave the list with no children.
    // It stays synchronous otherwise, because Astro collects a page's headings
    // for its table of contents with a synchronous transform.
    list: {
      ...Markdoc.nodes.list,
      transform(node, config) {
        const name = node.attributes.ordered ? "ol" : "ul";
        const attributes = node.transformAttributes(config);
        const children = node.transformChildren(config);
        return children instanceof Promise
          ? children.then((items) => new Markdoc.Tag(name, attributes, items))
          : new Markdoc.Tag(name, attributes, children);
      },
    },
  },
  tags: {
    apiitem: {
      render: component("./src/components/ApiItem.astro"),
      attributes: {
        heading: { type: String, required: true },
        source: { type: String, required: false },
      },
    },
    aside: {
      render: component("@astrojs/starlight/components", "Aside"),
      attributes: {
        type: { type: String },
      },
    },
    cardgrid: {
      render: component("@astrojs/starlight/components", "CardGrid"),
    },
    linkcard: {
      render: component("@astrojs/starlight/components", "LinkCard"),
      attributes: {
        title: { type: String },
        href: { type: String },
        description: { type: String, required: false },
      },
    },
    steps: {
      render: component("@astrojs/starlight/components", "Steps"),
    },
    tabs: {
      render: component("@astrojs/starlight/components", "Tabs"),
    },
    tabitem: {
      render: component("@astrojs/starlight/components", "TabItem"),
      attributes: {
        label: { type: String, required: true },
      },
    },
    filetree: {
      render: component("@astrojs/starlight/components", "FileTree"),
    },
  },
});
