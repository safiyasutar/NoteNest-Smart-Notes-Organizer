import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Heading1,
  Heading2,
  Heading3,
  Pilcrow,
  Quote
} from 'lucide-react';
import { countWords, estimateReadingTime, stripHtml } from '../../utils/formatters';

export default function RichTextEditor({ value, onChange, placeholder = 'Start writing your study notes...' }) {
  const editorRef = useRef(null);
  const lastHtmlRef = useRef(value || '');
  const [activeFormats, setActiveFormats] = useState({});

  useEffect(() => {
    if (editorRef.current && value !== lastHtmlRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
      lastHtmlRef.current = value || '';
    }
  }, [value]);

  const updateActiveFormats = () => {
    try {
      const block = document.queryCommandValue('formatBlock')?.toLowerCase() || '';
      setActiveFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        ul: document.queryCommandState('insertUnorderedList'),
        ol: document.queryCommandState('insertOrderedList'),
        left: document.queryCommandState('justifyLeft'),
        center: document.queryCommandState('justifyCenter'),
        right: document.queryCommandState('justifyRight'),
        justify: document.queryCommandState('justifyFull'),
        block
      });
    } catch {
      // Ignore queryCommandState errors when editor isn't focused
    }
  };

  useEffect(() => {
    const handleSel = () => {
      if (document.activeElement === editorRef.current) {
        updateActiveFormats();
      }
    };
    document.addEventListener('selectionchange', handleSel);
    return () => document.removeEventListener('selectionchange', handleSel);
  }, []);

  const exec = (command, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    const html = editorRef.current?.innerHTML || '';
    lastHtmlRef.current = html;
    onChange?.(html);
    updateActiveFormats();
  };

  const handleInput = () => {
    const html = editorRef.current?.innerHTML || '';
    lastHtmlRef.current = html;
    onChange?.(html);
    updateActiveFormats();
  };

  const plainText = stripHtml(value || '');
  const words = countWords(plainText);
  const readingMinutes = estimateReadingTime(words);

  const ToolbarBtn = ({ active, onClick, title, children }) => (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      title={title}
      className={`rounded-lg p-2 transition ${
        active
          ? 'bg-lavender-600 text-white shadow-sm'
          : 'text-slate-600 hover:bg-lavender-100 hover:text-lavender-800 dark:text-slate-300 dark:hover:bg-lavender-900/50 dark:hover:text-lavender-200'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-lavender-200/80 bg-white/90 shadow-soft-card dark:border-lavender-800/50 dark:bg-[#161024]/90">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-lavender-200/70 bg-lavender-50/70 px-3 py-2 dark:border-lavender-800/40 dark:bg-[#1e1630]/80">
        <div className="flex items-center gap-0.5 pr-2 border-r border-lavender-200/70 dark:border-lavender-800/50">
          <ToolbarBtn active={activeFormats.bold} onClick={() => exec('bold')} title="Bold (Ctrl+B)">
            <Bold className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn active={activeFormats.italic} onClick={() => exec('italic')} title="Italic (Ctrl+I)">
            <Italic className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn active={activeFormats.underline} onClick={() => exec('underline')} title="Underline (Ctrl+U)">
            <Underline className="h-4 w-4" />
          </ToolbarBtn>
        </div>

        <div className="flex items-center gap-0.5 px-2 border-r border-lavender-200/70 dark:border-lavender-800/50">
          <ToolbarBtn active={activeFormats.block === 'h1'} onClick={() => exec('formatBlock', 'h1')} title="Heading 1">
            <Heading1 className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn active={activeFormats.block === 'h2'} onClick={() => exec('formatBlock', 'h2')} title="Heading 2">
            <Heading2 className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn active={activeFormats.block === 'h3'} onClick={() => exec('formatBlock', 'h3')} title="Heading 3">
            <Heading3 className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn active={activeFormats.block === 'p'} onClick={() => exec('formatBlock', 'p')} title="Paragraph">
            <Pilcrow className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn active={activeFormats.block === 'blockquote'} onClick={() => exec('formatBlock', 'blockquote')} title="Quote">
            <Quote className="h-4 w-4" />
          </ToolbarBtn>
        </div>

        <div className="flex items-center gap-0.5 px-2 border-r border-lavender-200/70 dark:border-lavender-800/50">
          <ToolbarBtn active={activeFormats.ul} onClick={() => exec('insertUnorderedList')} title="Bullet List">
            <List className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn active={activeFormats.ol} onClick={() => exec('insertOrderedList')} title="Numbered List">
            <ListOrdered className="h-4 w-4" />
          </ToolbarBtn>
        </div>

        <div className="flex items-center gap-0.5 pl-1">
          <ToolbarBtn active={activeFormats.left} onClick={() => exec('justifyLeft')} title="Align Left">
            <AlignLeft className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn active={activeFormats.center} onClick={() => exec('justifyCenter')} title="Align Center">
            <AlignCenter className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn active={activeFormats.right} onClick={() => exec('justifyRight')} title="Align Right">
            <AlignRight className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn active={activeFormats.justify} onClick={() => exec('justifyFull')} title="Justify">
            <AlignJustify className="h-4 w-4" />
          </ToolbarBtn>
        </div>
      </div>

      {/* Editable surface */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onKeyUp={updateActiveFormats}
        onMouseUp={updateActiveFormats}
        data-placeholder={placeholder}
        className="note-editor-content min-h-[380px] p-5 text-[15px] leading-relaxed text-slate-800 outline-none dark:text-slate-100"
      />

      {/* Footer counters */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-lavender-200/70 bg-lavender-50/50 px-4 py-2 text-xs text-slate-500 dark:border-lavender-800/40 dark:bg-[#1a1328]/70 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <span>{words} {words === 1 ? 'word' : 'words'}</span>
          <span>{plainText.length} characters</span>
        </div>
        <span>~{readingMinutes} min read</span>
      </div>
    </div>
  );
}
