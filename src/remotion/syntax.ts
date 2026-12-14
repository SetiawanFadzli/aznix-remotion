import Prism from "prismjs";

// Import commonly used language grammars
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-python";
import "prismjs/components/prism-json";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-css";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-go";
import "prismjs/components/prism-rust";

export interface HighlightedToken {
  type: string;
  content: string;
}

export function tokenizeCode(code: string, language: string): (string | HighlightedToken)[] {
  const grammar = Prism.languages[language] || Prism.languages.javascript;
  const rawTokens = Prism.tokenize(code, grammar);

  const flatTokens: (string | HighlightedToken)[] = [];

  function flatten(tokens: (string | Prism.Token)[]) {
    for (const token of tokens) {
      if (typeof token === "string") {
        flatTokens.push(token);
      } else if (typeof token.content === "string") {
        flatTokens.push({
          type: token.type,
          content: token.content,
        });
      } else if (Array.isArray(token.content)) {
        // Nested tokens (e.g. template strings, JSX)
        flatten(token.content as (string | Prism.Token)[]);
      } else {
        flatTokens.push({
          type: token.type,
          content: String(token.content),
        });
      }
    }
  }

  flatten(rawTokens);
  return flatTokens;
}
