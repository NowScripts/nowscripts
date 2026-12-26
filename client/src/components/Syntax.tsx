import { PrismLight as SyntaxHighlighter, resolvePrismLanguage } from "./markdown/prismSetup";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";

type SyntaxProps = {
  children: any;
  language?: string;
};

export default function Syntax({ children, language = "javascript" }: SyntaxProps) {
  return (
    <div
      style={{
        margin: "20px 0",
        fontSize: "13.55px",
        lineHeight: "22px",
      }}
    >
      <SyntaxHighlighter 
        language={resolvePrismLanguage(language)} 
        style={oneLight}
        customStyle={{
          fontFamily: "'Fira Code', 'Consolas', 'Monaco', 'Courier New', monospace",
          overflowX: "auto"
        }}
        wrapLongLines={false}
      >
        {children[0] ?? ""}
      </SyntaxHighlighter>
    </div>
  );
}
