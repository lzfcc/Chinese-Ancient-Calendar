// 公式排版。MathJax 只在第一次显示公式时从 CDN 载入（author-review R21），不再在每个页面全局载入。
// 载入失败时保留原始 LaTeX 文字。
import { memo, useEffect, useRef } from "react";

const MATHJAX_URL =
  "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-mml-chtml.js";

let loading = null;
const loadMathJax = () => {
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      // 不在载入时排版整页，只排版传入的节点
      window.MathJax = { startup: { typeset: false } };
      const script = document.createElement("script");
      script.id = "MathJax-script";
      script.async = true;
      script.src = MATHJAX_URL;
      script.onload = () =>
        window.MathJax.startup.promise.then(resolve, reject);
      script.onerror = () => {
        loading = null;
        script.remove();
        reject(new Error("MathJax failed to load"));
      };
      document.head.appendChild(script);
    });
  }
  return loading;
};

function Latex({ rawLatex }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    loadMathJax()
      .then(() => window.MathJax.typesetPromise([node]))
      .catch((err) => console.error(`Typeset failed: ${err.message}`));
  }, [rawLatex]);

  return <span ref={ref}>{rawLatex}</span>;
}

export default memo(Latex);
