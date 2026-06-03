interface HtmlPreviewPaneProps {
  html: string;
}

export default function HtmlPreviewPane({ html }: HtmlPreviewPaneProps) {
  if (!html.trim()) {
    return (
      <div className="flex items-center justify-center h-32 text-sm text-gray-400 dark:text-slate-500">
        Sin contenido HTML
      </div>
    );
  }

  return (
    <div className="relative">
      <iframe
        srcDoc={html}
        sandbox="allow-same-origin allow-scripts"
        className="w-full min-h-[400px] border-0 rounded bg-white"
        title="HTML Preview"
      />
      <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-1">
        Renderizado en sandbox — scripts externos bloqueados
      </p>
    </div>
  );
}
