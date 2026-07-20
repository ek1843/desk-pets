import { useEffect, useRef } from 'react';
import { sanitizeRichText } from '../../utils/sanitize';

interface Props {
  value: string;
  onChange: (html: string) => void;
  ariaLabel: string;
  /** Changing this key forces the editor to reset its DOM to `value`
   * (e.g. when switching which record is being edited). */
  resetKey?: string | number;
}

interface ToolbarButton {
  label: string;
  icon: string;
  command: string;
  arg?: string;
}

const TOOLBAR_BUTTONS: ToolbarButton[] = [
  { label: 'Bold', icon: 'B', command: 'bold' },
  { label: 'Italic', icon: 'I', command: 'italic' },
  { label: 'Underline', icon: 'U', command: 'underline' },
  { label: 'Bulleted list', icon: '\u2022 List', command: 'insertUnorderedList' },
  { label: 'Numbered list', icon: '1. List', command: 'insertOrderedList' },
];

export default function RichTextEditor({ value, onChange, ariaLabel, resetKey }: Props) {
  const editorRef = useRef<HTMLDivElement>(null);

  // Only sync DOM <- prop on mount or when resetKey changes, never on every
  // keystroke, or the caret would jump to the start on each render.
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = sanitizeRichText(value || '<p></p>');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  function emitChange() {
    if (editorRef.current) {
      onChange(sanitizeRichText(editorRef.current.innerHTML));
    }
  }

  function runCommand(command: string, arg?: string) {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    emitChange();
  }

  function handleLink() {
    const url = window.prompt('Enter a URL for this link (e.g. https://example.com):');
    if (!url) return;
    editorRef.current?.focus();
    document.execCommand('createLink', false, url);
    emitChange();
  }

  return (
    <div className="border border-[var(--color-sky-200)] rounded-xl overflow-hidden bg-white">
      <div
        role="toolbar"
        aria-label={`${ariaLabel} formatting toolbar`}
        className="flex flex-wrap gap-1 p-2 bg-[var(--color-cloud-50)] border-b border-[var(--color-sky-100)]"
      >
        {TOOLBAR_BUTTONS.map((btn) => (
          <button
            key={btn.command}
            type="button"
            aria-label={btn.label}
            title={btn.label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand(btn.command, btn.arg)}
            className="min-w-8 h-8 px-2 rounded-md text-sm font-semibold text-[var(--color-ink-800)] hover:bg-[var(--color-sky-100)] border border-transparent hover:border-[var(--color-sky-200)]"
          >
            {btn.icon}
          </button>
        ))}
        <button
          type="button"
          aria-label="Insert link"
          title="Insert link"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleLink}
          className="h-8 px-2 rounded-md text-sm font-semibold text-[var(--color-ink-800)] hover:bg-[var(--color-sky-100)] border border-transparent hover:border-[var(--color-sky-200)]"
        >
          Link
        </button>
      </div>
      <div
        ref={editorRef}
        role="textbox"
        aria-multiline="true"
        aria-label={ariaLabel}
        contentEditable
        onInput={emitChange}
        onBlur={emitChange}
        className="rich-content min-h-28 p-3 text-sm leading-relaxed focus:outline-none"
        suppressContentEditableWarning
      />
    </div>
  );
}
