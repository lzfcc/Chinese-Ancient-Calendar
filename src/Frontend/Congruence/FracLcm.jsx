import React from "react"
import PrecisionBadge from "Frontend/PrecisionBadge";
import { FracLcm1 } from "engine/congruence.js";
export default class a extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      FracLcmIn: "13,145;114,7;14,57;9,13;8,10",
    }
    this.handle = this.handle.bind(this)
  }

  input() {
    return (
      <span className="year-select width5">
        <input
          value={this.state.FracLcmIn}
          onChange={e => {
            this.setState({ FracLcmIn: e.currentTarget.value });
          }}
        />
      </span>
    );
  }

  handle() {
    try {
      // 以字符串传入，由计算函数用高精度处理；先转 Number 会让大整数失去精度
      const arr = this.state.FracLcmIn.split(/;|,|，|。|；|｜| /).filter(Boolean)
      if (arr.length % 2 !== 0) {
        alert("請成對輸入分子、分母");
        return;
      }
      const { lcmFracPrint } = FracLcm1(arr);
      this.setState({ output: lcmFracPrint });
    } catch (e) {
      alert(e.message);
    }
  }

  result() {
    if (!this.state.output) {
      return null;
    }
    return (
      <div className="ans">
        <p>求多組分數的最小公倍數 lcm，依次輸入各組分子、分母（整數分母用 1 表示）</p>
        <p>{this.state.output}</p>
      </div>
    );
  }

  render() {
    return (
      <div>
        <h3>分數最小公倍數</h3>
        {this.input()}
        <button onClick={this.handle} className="button4-6">
          try
        </button><PrecisionBadge kind=".64" />
        {this.result()}
      </div>
    );
  }
}
