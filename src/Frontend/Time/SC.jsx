import React from "react"
import { YearScConvert } from "engine/time.js";
export default class a extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      a: "辛丑"
    }
    this.handle = this.handle.bind(this)
  }

  input() {
    return (
      <span className="year-select width2">
        <span>年干支</span>
        <input
          value={this.state.a}
          onChange={e => {
            this.setState({ a: e.currentTarget.value });
          }}
        />
      </span>
    );
  }

  handle() {
    // 干支须天干、地支阴阳相配（如辛丑），否则计算函数会列出一串虚构的年份
    const Gan = "甲乙丙丁戊己庚辛壬癸";
    const Zhi = "子丑寅卯辰巳午未申酉戌亥";
    const Sc = String(this.state.a || "").trim();
    if (
      Sc.length !== 2 ||
      !Gan.includes(Sc[0]) ||
      !Zhi.includes(Sc[1]) ||
      Gan.indexOf(Sc[0]) % 2 !== Zhi.indexOf(Sc[1]) % 2
    ) {
      alert("請輸入有效的干支，如「辛丑」");
      return;
    }
    try {
      const Print = YearScConvert(this.state.a);
      this.setState({ output: Print });
    } catch (e) {
      alert(e.message);
    }
  }

  result() {
    if (!this.state.output) {
      return null;
    }
    return (
      <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
        <p>{this.state.output}</p>
      </div>
    );
  }

  render() {
    return (
      <div>
        {this.input()}
        <button onClick={this.handle} className="button4-6">
          SC2year
        </button>
        {this.result()}
      </div>
    );
  }
}
