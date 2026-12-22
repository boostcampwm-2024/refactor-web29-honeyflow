import { defaultKeymap } from "@codemirror/commands";
import { languages } from "@codemirror/language-data";
import { oneDark } from "@codemirror/theme-one-dark";
import { keymap } from "@codemirror/view";
import {
  codeBlockComponent,
  codeBlockConfig,
} from "@milkdown/kit/component/code-block";
import { Editor, rootCtx } from "@milkdown/kit/core";
import type { Ctx } from "@milkdown/kit/ctx";
import { block } from "@milkdown/kit/plugin/block";
import { cursor } from "@milkdown/kit/plugin/cursor";
import { commonmark } from "@milkdown/kit/preset/commonmark";
import { gfm } from "@milkdown/kit/preset/gfm";
import { collab } from "@milkdown/plugin-collab";
import { useEditor } from "@milkdown/react";
import { nord } from "@milkdown/theme-nord";
import {
  type ReactPluginViewComponent,
  usePluginViewFactory,
} from "@prosemirror-adapter/react";
import { basicSetup } from "codemirror";

import { placeholder, placeholderCtx } from "@/lib/milkdown-plugin-placeholder";

const icon = (paths: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const codeBlockLabels = {
  expandIcon: icon('<path d="m6 9 6 6 6-6"/>'),
  searchIcon: icon('<path d="m21 21-4.3-4.3"/><circle cx="11" cy="11" r="8"/>'),
  clearSearchIcon: icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
  copyIcon: icon(
    '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'
  ),
  copyText: "복사",
  searchPlaceholder: "언어 검색",
  noResultText: "검색 결과가 없어요",
  noLanguageText: "언어 선택",
};

type useMilkdownEditorProps = {
  placeholderValue?: string;
  BlockView: ReactPluginViewComponent;
};

export default function useMilkdownEditor({
  placeholderValue = "제목을 입력하세요",
  BlockView,
}: useMilkdownEditorProps) {
  const pluginViewFactory = usePluginViewFactory();

  return useEditor((root) => {
    return Editor.make()
      .config((ctx: Ctx) => {
        ctx.set(rootCtx, root);
        ctx.set(placeholderCtx, placeholderValue);
        ctx.set(block.key, {
          view: pluginViewFactory({
            component: BlockView,
          }),
        });
        ctx.update(codeBlockConfig.key, (defaultConfig) => ({
          ...defaultConfig,
          ...codeBlockLabels,
          languages,
          extensions: [basicSetup, oneDark, keymap.of(defaultKeymap)],
        }));
      })
      .config(nord)
      .use(commonmark)
      .use(gfm)
      .use(placeholder)
      .use(codeBlockComponent)
      .use(block)
      .use(cursor)
      .use(collab);
  }, []);
}
