import { render } from 'pele';

const fontFamily =
  'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const fontFamilyMono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export function remarkPele() {
  return (tree, file) => {
    let diagramIndex = 0;

    function transform(node) {
      if (node.type === 'code' && node.lang?.toLowerCase() === 'mermaid') {
        diagramIndex += 1;
        const line = node.position?.start.line;
        const location = `${file.path || 'markdown'}${line ? `:${line}` : ''}`;

        try {
          const svg = render(node.value, {
            idPrefix: `diagram-${line || diagramIndex}`,
            fontFamily,
            fontFamilyMono,
            maxWidth: 720,
            directionBreakpoint: 800,
          }).svg;

          return {
            type: 'html',
            value: `<div class="mermaid-diagram">${svg}</div>`,
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          throw new Error(
            `Could not render Mermaid diagram at ${location}: ${message}`,
            { cause: error }
          );
        }
      }

      if (node.children) node.children = node.children.map(transform);
      return node;
    }

    tree.children = tree.children.map(transform);
  };
}
