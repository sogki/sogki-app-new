import { useRef, useState, useCallback } from 'react';
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Code,
  Link2,
  ImagePlus,
  Eye,
  Edit3,
  Loader2,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { adminApi } from '../../lib/adminApi';
import { useAdminToast } from '../../context/AdminToastContext';
import { AdminInput, AdminLabel } from '../admin/AdminField';
import AdminButton from '../admin/AdminButton';

type BlogEditorProps = {
  value: string;
  onChange: (value: string) => void;
  blogId?: string;
  placeholder?: string;
  minHeight?: string;
  /** When true, skip the built-in preview toggle (parent shows preview). */
  hidePreviewToggle?: boolean;
};

export function BlogEditor({
  value,
  onChange,
  blogId,
  placeholder = 'Write your post in Markdown. Use the toolbar to format, or type markdown directly. Images stay exactly where you place them.',
  minHeight = '400px',
  hidePreviewToggle = false,
}: BlogEditorProps) {
  const { toast } = useAdminToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('link');
  const [altOpen, setAltOpen] = useState(false);
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null);
  const [altText, setAltText] = useState('Image');

  const insertAtCursor = useCallback(
    (before: string, after = '') => {
      const ta = textareaRef.current;
      if (!ta) return;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const sel = value.substring(start, end);
      const newText = value.substring(0, start) + before + sel + after + value.substring(end);
      onChange(newText);
      requestAnimationFrame(() => {
        ta.focus();
        const pos = start + before.length + sel.length + after.length;
        ta.setSelectionRange(pos, pos);
      });
    },
    [value, onChange]
  );

  const wrapSelection = useCallback(
    (before: string, after?: string) => {
      insertAtCursor(before, after ?? before);
    },
    [insertAtCursor]
  );

  const finishImageInsert = () => {
    if (!pendingImageUrl) return;
    insertAtCursor(`\n![${altText.trim() || 'Image'}](${pendingImageUrl})\n`);
    setPendingImageUrl(null);
    setAltText('Image');
    setAltOpen(false);
  };

  const handleImageUpload = useCallback(async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/gif,image/webp';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      setUploading(true);
      try {
        const url = await adminApi.uploadBlogImage(file, blogId);
        setPendingImageUrl(url);
        setAltText(file.name.replace(/\.[^.]+$/, '') || 'Image');
        setAltOpen(true);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Upload failed');
      } finally {
        setUploading(false);
      }
    };
    input.click();
  }, [blogId, toast]);

  const handlePaste = useCallback(
    async (e: React.ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const file = Array.from(items).find((i) => i.kind === 'file' && i.type.startsWith('image/'));
      if (!file) return;
      e.preventDefault();
      const f = file.getAsFile();
      if (!f) return;
      setUploading(true);
      try {
        const url = await adminApi.uploadBlogImage(f, blogId);
        insertAtCursor(`\n![](${url})\n`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Upload failed');
      } finally {
        setUploading(false);
      }
    },
    [blogId, insertAtCursor, toast]
  );

  return (
    <div className="overflow-hidden border border-mist/30 bg-void">
      <div className="flex flex-wrap items-center gap-1 border-b border-mist/20 bg-panel p-2">
        <ToolbarButton onClick={() => wrapSelection('**', '**')} icon={Bold} title="Bold" />
        <ToolbarButton onClick={() => wrapSelection('*', '*')} icon={Italic} title="Italic" />
        <div className="mx-1 h-5 w-px bg-mist/30" />
        <ToolbarButton onClick={() => wrapSelection('\n# ', '')} icon={Heading1} title="Heading 1" />
        <ToolbarButton onClick={() => wrapSelection('\n## ', '')} icon={Heading2} title="Heading 2" />
        <ToolbarButton onClick={() => wrapSelection('\n### ', '')} icon={Heading3} title="Heading 3" />
        <div className="mx-1 h-5 w-px bg-mist/30" />
        <ToolbarButton onClick={() => wrapSelection('\n> ', '')} icon={Quote} title="Blockquote" />
        <ToolbarButton onClick={() => wrapSelection('`', '`')} icon={Code} title="Inline code" />
        <ToolbarButton
          onClick={() => {
            setLinkUrl('');
            setLinkText('link');
            setLinkOpen(true);
          }}
          icon={Link2}
          title="Link"
        />
        <div className="mx-1 h-5 w-px bg-mist/30" />
        <ToolbarButton
          onClick={() => void handleImageUpload()}
          icon={uploading ? Loader2 : ImagePlus}
          title="Insert image"
          disabled={uploading}
          spin={uploading}
        />
        {!hidePreviewToggle ? (
          <>
            <div className="flex-1" />
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-colors ${
                showPreview
                  ? 'border border-mist bg-[#7c3aed] text-ink'
                  : 'border border-transparent text-white/60 hover:border-mist/30 hover:text-ink'
              }`}
            >
              {showPreview ? <Edit3 size={14} /> : <Eye size={14} />}
              {showPreview ? 'Edit' : 'Preview'}
            </button>
          </>
        ) : null}
      </div>

      {linkOpen ? (
        <div className="space-y-2 border-b border-mist/20 bg-panel p-3">
          <AdminLabel htmlFor="md-link-url">URL</AdminLabel>
          <AdminInput
            id="md-link-url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://"
          />
          <AdminLabel htmlFor="md-link-text">Link text</AdminLabel>
          <AdminInput
            id="md-link-text"
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
          />
          <div className="flex gap-2">
            <AdminButton
              size="sm"
              variant="primary"
              onClick={() => {
                if (linkUrl.trim()) {
                  insertAtCursor(`[${linkText.trim() || 'link'}](${linkUrl.trim()})`);
                }
                setLinkOpen(false);
              }}
            >
              Insert
            </AdminButton>
            <AdminButton size="sm" variant="ghost" onClick={() => setLinkOpen(false)}>
              Cancel
            </AdminButton>
          </div>
        </div>
      ) : null}

      {altOpen ? (
        <div className="space-y-2 border-b border-mist/20 bg-panel p-3">
          <AdminLabel htmlFor="md-alt">Image alt text</AdminLabel>
          <AdminInput
            id="md-alt"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
          />
          <div className="flex gap-2">
            <AdminButton size="sm" variant="primary" onClick={finishImageInsert}>
              Insert image
            </AdminButton>
            <AdminButton
              size="sm"
              variant="ghost"
              onClick={() => {
                setAltOpen(false);
                setPendingImageUrl(null);
              }}
            >
              Cancel
            </AdminButton>
          </div>
        </div>
      ) : null}

      <div className="flex" style={{ minHeight }}>
        <div
          className={`flex-1 ${!hidePreviewToggle && showPreview ? 'hidden md:block md:w-1/2' : 'w-full'}`}
          style={{ minHeight }}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onPaste={(e) => void handlePaste(e)}
            placeholder={placeholder}
            className="h-full min-h-[360px] w-full resize-none bg-transparent p-4 font-mono text-sm leading-relaxed text-ink placeholder:text-white/35 focus:outline-none"
            spellCheck={false}
          />
        </div>
        {!hidePreviewToggle && showPreview ? (
          <div
            className="flex-1 overflow-y-auto border-l border-mist/20 bg-[#090812] p-4"
            style={{ minHeight }}
          >
            {value ? (
              <div className="prose prose-invert prose-sm blog-content max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-white/45">Nothing to preview yet.</p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ToolbarButton({
  onClick,
  icon: Icon,
  title,
  disabled,
  spin,
}: {
  onClick: () => void;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  disabled?: boolean;
  spin?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="border border-transparent p-2 text-mist hover:border-mist/30 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Icon size={16} className={spin ? 'animate-spin' : ''} />
    </button>
  );
}
