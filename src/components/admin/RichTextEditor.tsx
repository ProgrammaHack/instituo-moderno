import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import {
  Bold, Italic, List, ListOrdered, Link as LinkIcon, Image as ImageIcon,
  Heading2, Heading3, Quote, Undo, Redo,
  AlignLeft, AlignCenter, AlignRight, AlignJustify, Palette, X,
} from "lucide-react";
import { useRef, useState } from "react";

const PRESET_COLORS = [
  "#0f1b3d", "#163b67", "#c9a84c", "#111827", "#374151", "#6b7280",
  "#dc2626", "#ea580c", "#ca8a04", "#16a34a", "#0891b2", "#7c3aed",
];

export function RichTextEditor({
  value,
  onChange,
  onPickImage,
}: {
  value: string;
  onChange: (html: string) => void;
  onPickImage?: () => Promise<string | null>;
}) {
  const [colorOpen, setColorOpen] = useState(false);
  const colorRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false, autolink: true }),
      Image,
      TextStyle,
      Color,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none min-h-[300px] focus:outline-none px-4 py-3",
      },
    },
  });
  if (!editor) return null;

  const Btn = ({ on, active, title, children }: any) => (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={on}
      title={title}
      className={`p-2 rounded hover:bg-muted ${active ? "bg-muted text-brand" : "text-foreground/70"}`}
    >
      {children}
    </button>
  );

  const currentColor = editor.getAttributes("textStyle").color || "#0f1b3d";

  return (
    <div className="border border-input rounded-md bg-background">
      <div className="flex flex-wrap items-center gap-1 border-b border-input px-2 py-1.5">
        <Btn title="Grassetto" on={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")}><Bold className="h-3.5 w-3.5" /></Btn>
        <Btn title="Corsivo" on={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")}><Italic className="h-3.5 w-3.5" /></Btn>
        <Btn title="Titolo 2" on={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })}><Heading2 className="h-3.5 w-3.5" /></Btn>
        <Btn title="Titolo 3" on={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })}><Heading3 className="h-3.5 w-3.5" /></Btn>

        <span className="w-px h-5 bg-border mx-1" />

        <Btn title="Elenco puntato" on={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")}><List className="h-3.5 w-3.5" /></Btn>
        <Btn title="Elenco numerato" on={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")}><ListOrdered className="h-3.5 w-3.5" /></Btn>
        <Btn title="Citazione" on={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")}><Quote className="h-3.5 w-3.5" /></Btn>

        <span className="w-px h-5 bg-border mx-1" />

        <Btn
          title="Inserisci/modifica link"
          on={() => {
            const prev = editor.getAttributes("link").href as string | undefined;
            const url = window.prompt("URL link (lascia vuoto per rimuovere):", prev ?? "https://");
            if (url === null) return;
            if (url.trim() === "") {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              return;
            }
            // If nothing is selected, insert the URL as clickable text
            const { from, to } = editor.state.selection;
            if (from === to) {
              editor.chain().focus().insertContent(`<a href="${url}">${url}</a>`).run();
            } else {
              editor.chain().focus().extendMarkRange("link").setLink({ href: url, target: "_blank" }).run();
            }
          }}
          active={editor.isActive("link")}
        >
          <LinkIcon className="h-3.5 w-3.5" />
        </Btn>

        <Btn
          title="Inserisci immagine"
          on={async () => {
            let url: string | null = null;
            if (onPickImage) url = await onPickImage();
            else url = window.prompt("URL immagine:");
            if (url) editor.chain().focus().setImage({ src: url }).run();
          }}
        >
          <ImageIcon className="h-3.5 w-3.5" />
        </Btn>

        <span className="w-px h-5 bg-border mx-1" />

        <Btn title="Allinea a sinistra" on={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })}><AlignLeft className="h-3.5 w-3.5" /></Btn>
        <Btn title="Centra" on={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })}><AlignCenter className="h-3.5 w-3.5" /></Btn>
        <Btn title="Allinea a destra" on={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })}><AlignRight className="h-3.5 w-3.5" /></Btn>
        <Btn title="Giustifica" on={() => editor.chain().focus().setTextAlign("justify").run()} active={editor.isActive({ textAlign: "justify" })}><AlignJustify className="h-3.5 w-3.5" /></Btn>

        <span className="w-px h-5 bg-border mx-1" />

        <div className="relative">
          <Btn title="Colore testo" on={() => setColorOpen((v) => !v)} active={colorOpen}>
            <div className="flex items-center gap-1">
              <Palette className="h-3.5 w-3.5" />
              <span className="h-2 w-3 border border-border" style={{ background: currentColor }} />
            </div>
          </Btn>
          {colorOpen && (
            <div className="absolute z-30 top-full mt-1 left-0 bg-background border border-border shadow-lg p-2 w-56">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Colore testo</span>
                <button type="button" onClick={() => setColorOpen(false)} className="text-muted-foreground hover:text-foreground"><X className="h-3 w-3" /></button>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => { editor.chain().focus().setColor(c).run(); setColorOpen(false); }}
                    className="h-6 w-6 border border-border hover:scale-110 transition-transform"
                    style={{ background: c }}
                    title={c}
                  />
                ))}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <input
                  ref={colorRef}
                  type="color"
                  defaultValue={currentColor}
                  onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
                  className="h-7 w-10 border border-border bg-transparent p-0"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { editor.chain().focus().unsetColor().run(); setColorOpen(false); }}
                  className="text-xs text-muted-foreground hover:text-foreground ml-auto"
                >
                  Rimuovi colore
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="ml-auto flex">
          <Btn title="Annulla" on={() => editor.chain().focus().undo().run()}><Undo className="h-3.5 w-3.5" /></Btn>
          <Btn title="Ripeti" on={() => editor.chain().focus().redo().run()}><Redo className="h-3.5 w-3.5" /></Btn>
        </div>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
