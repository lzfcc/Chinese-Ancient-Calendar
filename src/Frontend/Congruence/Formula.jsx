import MathJax from "../Mathjax";
import { convertLatex } from "../utils";

// 连分数的公式。以公式为 key：每次换新节点，MathJax 改写过的旧节点不会残留（frontend-audit C2）
export default function Formula({ terms }) {
  if (!(terms || []).length) return null;
  const latex = convertLatex(terms);
  return <MathJax key={latex} rawLatex={latex} />;
}
