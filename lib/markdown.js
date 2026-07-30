// Minimal markdown -> HTML. Intentionally dependency-free to keep the project self-contained.
// Escapes HTML first so user/AI text can never inject markup, then applies a small rule set.

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function renderMarkdown(raw) {
  let text = escapeHtml(raw || "");

  // fenced code blocks ```lang\ncode\n```
  text = text.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre class="code-block mono"><code>${code.trim()}</code></pre>`;
  });

  // inline code `code`
  text = text.replace(/`([^`\n]+)`/g, '<code class="mono inline-code">$1</code>');

  // bold **text**
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  // italic *text*
  text = text.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>");

  // links [text](url)
  text = text.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" style="color: var(--accent-2); text-decoration: underline;">$1</a>'
  );

  // line breaks
  text = text.replace(/\n/g, "<br/>");

  return text;
}
