import React from "react"
import { ExhauDenom } from "engine/congruence.js";
export default class Exhau extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      a: 0.5305949,
      b: 0.53059491,
      c: 10,
    };
    this.handle = this.handle.bind(this)
  }

  input() {
    return (
      <span className="year-select width3">
        <span>日法 ∈ (</span>
        <input
          value={this.state.a}
          onChange={e => {
            this.setState({ a: e.currentTarget.value });
          }}
        />
        <span>,</span>
        <input
          value={this.state.b}
          onChange={e => {
            this.setState({ b: e.currentTarget.value });
          }}
        />
        <span>) 結尾</span>
        <input
          value={this.state.c}
          onChange={e => {
            this.setState({ c: e.currentTarget.value });
          }}
        />
      </span>
    );
  }

  handle() {
    try {
      const Print = ExhauDenom(this.state.a, this.state.b, this.state.c);
      // 无匹配时函数返回空字符串，原来结果区直接不显示，像是没点到
      this.setState({ output: Print || "沒有符合條件的日法" });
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
        <p>{this.state.output}</p>
      </div>
    );
  }

  render() {
    return (
      <div>
        <h3>第一步、窮舉日法</h3>
        {this.input()}
        <button onClick={this.handle} className="button4-7">
          暴力
        </button>
        {this.result()}
      </div>
    );
  }
}
