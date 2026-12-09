import Newm_DE from "./Newm_DE";
import Eph from "./Eph";
import Position from "./Position";

export default function Modern() {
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
