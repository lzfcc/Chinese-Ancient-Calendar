import Newm_DE from "./Newm_DE";
import Eph from "./Eph";
import Position from "./Position";
import { TabText } from "../ui/i18n";

function ModernTools() {
  return (
    <>
      <section>
        <Newm_DE />
      </section>
      <section className="modulo">
        <Position />
      </section>
      <section>
        <Eph />
      </section>
    </>
  );
}

// 本 tab 的命名空间：文字与说明在 src/app/locales/<语言>/modern.yaml
export default function Modern() {
  return (
    <TabText namespace="modern">
      <ModernTools />
    </TabText>
  );
}
