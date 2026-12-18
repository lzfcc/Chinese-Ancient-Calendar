// 公式排版。MathJax 只在第一次显示公式时载入（author-review R21），不再在每个页面全局载入。
// 由本站提供（构建时从 node_modules/mathjax 复制，见 vite.config.js 的 mathjaxFiles），不走 jsDelivr。
// 载入失败时保留原始 LaTeX 文字。
/* global __MATHJAX_URL__ */
import { memo, useEffect, useRef } from "react";

const MATHJAX_URL = __MATHJAX_URL__;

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
