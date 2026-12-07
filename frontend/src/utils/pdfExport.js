import { jsPDF } from 'jspdf';
import { formatDate } from './formatters';

function htmlToReadableLines(html = '') {
  const temp = document.createElement('div');
  temp.innerHTML = html;

  const lines = [];
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent;
      if (text && text.trim()) {
        lines.push({ type: 'text', text: text.trim() });
      }
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const tag = node.tagName.toLowerCase();

    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      const text = node.innerText.trim();
      if (text) lines.push({ type: tag, text });
      return;
    }

    if (tag === 'li') {
      const parentTag = node.parentElement?.tagName.toLowerCase();
      const idx = Array.from(node.parentElement?.children || []).indexOf(node) + 1;
      const prefix = parentTag === 'ol' ? `${idx}. ` : '• ';
      const text = node.innerText.trim();
      if (text) lines.push({ type: 'li', text: `${prefix}${text}` });
      return;
    }

    if (tag === 'p' || tag === 'div' || tag === 'blockquote') {
      const text = node.innerText.trim();
      if (text) lines.push({ type: 'p', text });
      return;
    }

    Array.from(node.childNodes).forEach(walk);
  };

  Array.from(temp.childNodes).forEach(walk);
  if (lines.length === 0 && temp.innerText.trim()) {
    lines.push({ type: 'p', text: temp.innerText.trim() });
  }
  return lines;
}

export function downloadNoteAsPdf(note) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 52;
    }
  };

  // Header accent bar
  doc.setFillColor(124, 58, 237);
  doc.rect(0, 0, pageWidth, 8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(124, 58, 237);
  doc.text('NOTENEST • SMART NOTES ORGANIZER', margin, y);
  y += 24;

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(24, 24, 38);
  const titleLines = doc.splitTextToSize(note.title || 'Untitled Note', maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 24 + 6;

  // Metadata line
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  const metaParts = [
    note.subject_name ? `Subject: ${note.subject_name}` : 'Subject: Uncategorized',
    `Created: ${formatDate(note.created_at)}`,
    `Updated: ${formatDate(note.updated_at)}`
  ];
  doc.text(metaParts.join('   •   '), margin, y);
  y += 16;

  if (note.tags?.length) {
    doc.setTextColor(109, 40, 217);
    doc.text(`Tags: ${note.tags.map((t) => `#${t.name}`).join(', ')}`, margin, y);
    y += 16;
  }

  doc.setDrawColor(221, 214, 254);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;

  // Content blocks
  const blocks = htmlToReadableLines(note.content || note.plain_text || '');
  for (const block of blocks) {
    if (block.type === 'h1' || block.type === 'h2' || block.type === 'h3') {
      const size = block.type === 'h1' ? 15 : block.type === 'h2' ? 13 : 12;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(size);
      doc.setTextColor(30, 27, 75);
      const wrapped = doc.splitTextToSize(block.text, maxWidth);
      ensureSpace(wrapped.length * (size + 5) + 8);
      doc.text(wrapped, margin, y);
      y += wrapped.length * (size + 5) + 6;
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      const indent = block.type === 'li' ? 12 : 0;
      const wrapped = doc.splitTextToSize(block.text, maxWidth - indent);
      ensureSpace(wrapped.length * 16 + 6);
      doc.text(wrapped, margin + indent, y);
      y += wrapped.length * 16 + 8;
    }
  }

  const safeFilename = (note.title || 'notenest-note')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  doc.save(`${safeFilename || 'note'}.pdf`);
}

export function downloadExportBundle(exportData, format = 'json') {
  if (format === 'markdown') {
    const md = exportData.notes
      .map((n) => {
        const tags = n.tags?.length ? `Tags: ${n.tags.map((t) => `#${t.name}`).join(' ')}` : '';
        return `# ${n.title}\n\n- Subject: ${n.subject_name || 'Uncategorized'}\n- Created: ${formatDate(
          n.created_at
        )}\n- Updated: ${formatDate(n.updated_at)}\n${tags ? `- ${tags}\n` : ''}\n${
          n.plain_text || ''
        }\n\n---\n`;
      })
      .join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notenest-notes-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `notenest-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
