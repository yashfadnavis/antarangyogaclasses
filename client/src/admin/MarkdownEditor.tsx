import { useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import { Bold, Italic, Heading2, Heading3, List, ListOrdered, Quote, Link2, ImagePlus } from 'lucide-react';
import { uploadImage, ApiError } from './api';
import styles from './admin.module.css';

/** Strips anything executable from the preview (the server sanitises the saved HTML independently). */
function safePreview(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  doc.querySelectorAll('script, iframe, object, embed, style, form').forEach((n) => n.remove());
  doc.querySelectorAll('*').forEach((el) => {
    for (const a of [...el.attributes]) {
      if (/^on/i.test(a.name) || (/^(href|src)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name);
    }
  });
  return doc.body.firstElementChild?.innerHTML ?? '';
}

type Props = { id: string; label: string; value: string; onChange: (v: string) => void; hint?: string; error?: string; rows?: number };

export default function MarkdownEditor({ id, label, value, onChange, hint, error, rows = 18 }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const preview = useMemo(() => (tab === 'preview' ? safePreview(marked.parse(value, { async: false }) as string) : ''), [tab, value]);

  /** Wraps the selection, or inserts a line prefix, then restores focus and selection. */
  function apply(kind: 'wrap' | 'line', before: string, after = '', placeholder = 'text') {
    const ta = ref.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e } = ta;
    const selected = value.slice(s, e) || placeholder;
    let next: string;
    let cursorStart: number;
    let cursorEnd: number;
    if (kind === 'wrap') {
      next = value.slice(0, s) + before + selected + after + value.slice(e);
      cursorStart = s + before.length;
      cursorEnd = cursorStart + selected.length;
    } else {
      const lineStart = value.lastIndexOf('\n', s - 1) + 1;
      const block = value.slice(lineStart, e) || placeholder;
      const prefixed = block
        .split('\n')
        .map((l, i) => (before === '1. ' ? `${i + 1}. ` : before) + l.replace(/^(#{1,4} |> |- |\d+\. )/, ''))
        .join('\n');
      next = value.slice(0, lineStart) + prefixed + value.slice(e);
      cursorStart = lineStart;
      cursorEnd = lineStart + prefixed.length;
    }
    onChange(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(cursorStart, cursorEnd);
    });
  }

  function insertLink() {
    const url = window.prompt('Link address (https://… or /page)');
    if (url) apply('wrap', '[', `](${url.trim()})`, 'link text');
  }

  async function insertImage(file: File) {
    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadImage(file);
      const alt = window.prompt('Describe the image for people who cannot see it (alt text)') ?? '';
      apply('wrap', `\n\n![${alt.replace(/[[\]]/g, '')}](${url})\n\n`, '', '');
    } catch (e) {
      setUploadError(e instanceof ApiError ? e.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  const tool = (labelText: string, icon: React.ReactNode, onClick: () => void) => (
    <button type="button" className={styles.tool} onClick={onClick} title={labelText} aria-label={labelText} disabled={tab !== 'write'}>
      {icon}
    </button>
  );

  return (
    <div className={styles.field} data-invalid={Boolean(error) || undefined}>
      <span id={`${id}-label`}>{label}</span>
      {hint ? <small className={styles.hint}>{hint}</small> : null}
      <div className={styles.editor}>
        <div className={styles.editorBar}>
          <div role="tablist" aria-labelledby={`${id}-label`} className={styles.tabs}>
            <button type="button" role="tab" aria-selected={tab === 'write'} onClick={() => setTab('write')}>Write</button>
            <button type="button" role="tab" aria-selected={tab === 'preview'} onClick={() => setTab('preview')}>Preview</button>
          </div>
          <div className={styles.tools} role="toolbar" aria-label="Formatting">
            {tool('Bold', <Bold />, () => apply('wrap', '**', '**'))}
            {tool('Italic', <Italic />, () => apply('wrap', '_', '_'))}
            {tool('Heading', <Heading2 />, () => apply('line', '## ', '', 'Heading'))}
            {tool('Subheading', <Heading3 />, () => apply('line', '### ', '', 'Subheading'))}
            {tool('Bulleted list', <List />, () => apply('line', '- ', '', 'List item'))}
            {tool('Numbered list', <ListOrdered />, () => apply('line', '1. ', '', 'List item'))}
            {tool('Quote', <Quote />, () => apply('line', '> ', '', 'Quote'))}
            {tool('Link', <Link2 />, insertLink)}
            {tool(uploading ? 'Uploading…' : 'Insert image', <ImagePlus />, () => fileRef.current?.click())}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => e.target.files?.[0] && insertImage(e.target.files[0])} />
          </div>
        </div>
        {tab === 'write' ? (
          <textarea
            id={id}
            ref={ref}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-labelledby={`${id}-label`}
            aria-invalid={Boolean(error) || undefined}
            spellCheck
            className={styles.mdArea}
            placeholder={'Start writing…\n\n## A heading\n\nA paragraph with **bold** and _italic_ text.\n\n- A list item'}
          />
        ) : (
          <div className={`rich-text ${styles.preview}`} dangerouslySetInnerHTML={{ __html: preview || '<p><em>Nothing to preview yet.</em></p>' }} />
        )}
      </div>
      {uploadError ? <p className={styles.error} role="alert">{uploadError}</p> : null}
      {error ? <p className={styles.error}>{error}</p> : null}
    </div>
  );
}
