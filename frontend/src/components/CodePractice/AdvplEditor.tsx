import { useEffect, useRef } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { advplStreamLanguage } from './advplLanguage';

interface AdvplEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  theme: 'light' | 'dark';
  ariaLabel: string;
}

const lightHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#7E22CE', fontWeight: '600' },
  { tag: tags.typeName, color: '#0369A1', fontWeight: '600' },
  { tag: tags.meta, color: '#0F766E', fontWeight: '600' },
  { tag: tags.string, color: '#15803D' },
  { tag: tags.comment, color: '#64748B', fontStyle: 'italic' },
  { tag: tags.atom, color: '#BE185D', fontWeight: '600' },
  { tag: tags.number, color: '#B45309' },
]);

const darkHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#C084FC', fontWeight: '600' },
  { tag: tags.typeName, color: '#38BDF8', fontWeight: '600' },
  { tag: tags.meta, color: '#2DD4BF', fontWeight: '600' },
  { tag: tags.string, color: '#86EFAC' },
  { tag: tags.comment, color: '#7C8EA6', fontStyle: 'italic' },
  { tag: tags.atom, color: '#F472B6', fontWeight: '600' },
  { tag: tags.number, color: '#FBBF24' },
]);

/**
 * Editor CodeMirror 6 carregado via React.lazy para manter o bundle inicial enxuto.
 */
export default function AdvplEditor({ value, onChange, theme, ariaLabel }: AdvplEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) {
      return;
    }

    const baseTheme = EditorView.theme(
      {
        '&': {
          backgroundColor: 'var(--bg-code)',
          color: 'var(--text-primary)',
          fontSize: '0.88rem',
        },
        '.cm-content': {
          fontFamily: '"JetBrains Mono", "Cascadia Code", "Fira Code", "Consolas", monospace',
          padding: '14px 0',
          minHeight: '300px',
        },
        '.cm-gutters': {
          backgroundColor: 'var(--bg-subtle)',
          color: 'var(--text-muted)',
          borderRight: '1px solid var(--border-default)',
        },
        '.cm-activeLineGutter': {
          backgroundColor: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
        },
        '&.cm-focused': {
          outline: '3px solid var(--focus-ring)',
          outlineOffset: '-2px',
        },
      },
      { dark: theme === 'dark' },
    );

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        advplStreamLanguage,
        syntaxHighlighting(theme === 'dark' ? darkHighlight : lightHighlight),
        baseTheme,
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: container });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [theme, ariaLabel]);

  // Sincroniza resets externos ou mudança de tópico sem recriar o editor inteiro
  useEffect(() => {
    const view = viewRef.current;
    if (!view) {
      return;
    }
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== value) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
      });
    }
  }, [value]);

  return <div ref={hostRef} />;
}
