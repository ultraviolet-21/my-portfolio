import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

function loadMermaid() {
  return import('mermaid').then(({ default: mermaid }) => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'default',
    });
    return mermaid;
  });
}

let mermaidPromise: ReturnType<typeof loadMermaid> | undefined;
let diagramRenderSequence = 0;

function getMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = loadMermaid();
  }
  return mermaidPromise;
}

function MermaidDiagram({ chart }: { chart: string }) {
  const [result, setResult] = useState<{ chart: string; svg?: string; error?: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const renderId = `social-media-diagram-${++diagramRenderSequence}`;

    getMermaid()
      .then((mermaid) => mermaid.render(renderId, chart))
      .then(({ svg }) => {
        if (!cancelled) {
          setResult({ chart, svg });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setResult({
            chart,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chart]);

  if (result?.chart !== chart) {
    return <p className="my-4 text-gray-700">Rendering diagram…</p>;
  }

  if (result.error) {
    return <p role="alert" className="my-4 text-red-700">Could not render diagram: {result.error}</p>;
  }

  return (
    <div
      role="img"
      aria-label="System design diagram"
      className="my-6 overflow-x-auto rounded-lg bg-white p-4 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
      dangerouslySetInnerHTML={{ __html: result.svg ?? '' }}
    />
  );
}

const markdownComponents: Components = {
  pre({ children }) {
    return <>{children}</>;
  },
  code({ className, children }) {
    if (className?.split(/\s+/).includes('language-mermaid')) {
      return <MermaidDiagram chart={String(children).replace(/\n$/, '')} />;
    }

    const code = <code className={className}>{children}</code>;
    return className ? <pre>{code}</pre> : code;
  },
};

export default function SocialMediaDesign() {
  const [content, setContent] = useState<string | null>(null);
  const [contentError, setContentError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    import('../src/blog/Social Media.md?raw')
      .then(({ default: markdown }) => {
        if (!cancelled) {
          setContent(markdown);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setContentError(error instanceof Error ? error.message : String(error));
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link to="/resources" className="text-blue-500 hover:text-blue-700 underline">
        ← Back to resources
      </Link>
      <h1 className="text-4xl font-bold mt-4 mb-8 text-gray-900">Social Media Platform</h1>
      <article
        className="text-left text-gray-900 leading-relaxed
          [&_p]:mb-4 [&_p:last-child]:mb-0
          [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-gray-500 [&_h1]:mt-6 [&_h1]:mb-4
          [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-gray-500 [&_h2]:mt-6 [&_h2]:mb-4
          [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-gray-500 [&_h3]:mt-4 [&_h3]:mb-6
          [&_a]:text-blue-500 [&_a]:underline [&_a]:hover:text-blue-700
          [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4
          [&_li]:mb-1
          [&_code]:bg-slate-800 [&_code]:px-1 [&_code]:rounded [&_code]:text-sm
          [&_pre]:bg-slate-900 [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:overflow-x-auto [&_pre]:mb-4
          [&_blockquote]:border-l-4 [&_blockquote]:border-slate-700 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:mb-4"
      >
        {contentError ? (
          <p role="alert" className="text-red-700">Could not load this system design: {contentError}</p>
        ) : content === null ? (
          <p className="text-gray-700">Loading system design…</p>
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {content}
          </ReactMarkdown>
        )}
      </article>
    </div>
  );
}
