import React from "react";
import { NameList } from "engine/params.js";
import MultiSelectMenu from "./MultiSelectMenu";
import MyWorker from "workers/worker_ancient.mjs?worker";

const TableRowNameMap = {
  MonthPrint: " ",
  NewmAvgScPrint: "經朔",
  NewmAvgDeciPrint: " ",
  NewmScPrint: "定朔",
  NewmNowlineDeciPrint: "注曆",
  NewmAcrDeciPrint: "交食",
  NewmDeci3Print: "三次",
  NewmDeci2Print: "二次",
  NewmDeci1Print: "線性",
  NewmEquaPrint: "赤道",
  NewmEclpPrint: "黃道",
  SyzygyScPrint: "望",
  SyzygyNowlineDeciPrint: "注曆",
  SyzygyDeciPrint: " ",
  TermUpNamePrint: "節氣",
  TermUpScPrint: "平氣",
  TermUpDeciPrint: " ",
  TermUpAcrScPrint: "定氣",
  TermUpAcrDeciPrint: " ",
  TermUpNowDeciPrint: "迭代",
  TermUpEquaPrint: "赤道",
  TermUpEclpPrint: "黃道",
  TermDownNamePrint: "節氣",
  TermDownScPrint: "恆氣",
  TermDownDeciPrint: " ",
  TermDownAcrScPrint: "定氣",
  TermDownAcrDeciPrint: " ",
  TermDownNowDeciPrint: "迭代",
  TermDownEquaPrint: "赤道",
  TermDownEclpPrint: "黃道"
};

export default class Newm extends React.Component {
  constructor(props) {
    super(props);
    this.handleRetrieve = this.handleRetrieve.bind(this);
    this.state = {
      calendars: [],
      YearStart: "",
      YearEnd: "",
      output: "",
      showTableList: false,
      loading: false,
      error: "",
    };
  }

  // 提示显示在页面上而不是 alert()：内嵌浏览器、部分手机浏览器会屏蔽弹窗
  showError(error) {
    this.setState({ error, loading: false });
  }

  componentDidMount() {
    this.worker = new MyWorker();
    this.worker.addEventListener("message", ({ data }) => {
      if (data && data.error) {
        this.setState({ output: [] });
        this.showError(`計算出錯：${data.error}`);
        return;
      }
      if (data instanceof Blob) {
        // 约定：存为文件时 web worker 发送 Blob 对象
        this.setState({ output: [] });
        var fileName = `calendar_${this._getFileName()}.md`;
        var a = document.createElement("a");
        a.download = fileName;
        a.href = URL.createObjectURL(data);
        a.click();
        URL.revokeObjectURL(a.href);
        a = null;
      } else {
        // 约定：页面展示时 web worker 发送 Object 对象
        this.setState({ output: data });
      }
      this.setState({ loading: false });
    });
  }

  componentWillUnmount() {
    this.worker.terminate();
  }

  _getFileName() {
    let calString = `${this.state.calendars}_${this.state.YearStart}`;
    if (this.state.YearEnd) {
      calString += `_${this.state.YearEnd}`;
    }
    calString += "_";
    const date = new Date();
    let dateString = date.getFullYear().toString();
    [
      date.getMonth() + 1,
      date.getDate(),
      date.getHours(),
      date.getMinutes(),
    ].forEach((num) => {
      dateString = dateString + num.toString().padStart(2, "0");
    });
    return calString + dateString;
  }

  renderCalendar() {
    return (
      <span>
        <MultiSelectMenu
          Calendars={NameList}
          onSelect={(selected) => {
            this.setState({ calendars: selected });
          }}
        />
      </span>
    );
  }

  renderInput() {
    return (
      <span className="year-select">
        <input
          value={this.state.YearStart}
          onChange={(e) => {
            this.setState({ YearStart: e.currentTarget.value });
          }}
        />
        {/* {this.state.mode === '1' ? ( */}
        <span className="year-end">
          <span>—</span>
          <input
            value={this.state.YearEnd}
            onChange={(e) => {
              this.setState({ YearEnd: e.currentTarget.value });
            }}
          />
          <span>年</span>
        </span>
        {/* ) : null} */}
      </span>
    );
  }

  handleRetrieve() {
    const isAuto = (this.isAuto && this.isAuto.checked) || false;
    const isDetail = (this.isDetail && this.isDetail.checked) || false;
    this.setState({ error: "" });
    if (this.state.calendars.length === 0 && isAuto === false) {
      return this.showError("請選擇曆法，或勾選「自動選擇當年曆法」。");
    }
    // 只接受整数年份；parseInt 会把 "1281x" 当作 1281
    const parseYear = (text) =>
      /^\s*-?\d+\s*$/.test(text) ? parseInt(text, 10) : NaN;
    let YearStart = parseYear(this.state.YearStart);
    let YearEnd = parseYear(this.state.YearEnd);
    if (this.state.YearStart.length === 0 && this.state.YearEnd.length === 0) {
      // 两框都空：按今年计算
      const year = new Date().getFullYear();
      YearStart = year;
      YearEnd = year;
      this.setState({ YearStart: String(year), YearEnd: String(year) });
    }
    if (isAuto) {
      if (
        YearStart < -721 ||
        YearStart > 1913 ||
        YearEnd < -721 ||
        YearEnd > 1913
      ) {
        return this.showError("自動選擇曆法時，年份範圍爲 -721 至 1913。");
      }
    } else {
      if (
        YearStart < -3807 ||
        YearStart > 9999 ||
        YearEnd < -3807 ||
        YearEnd > 9999
      ) {
        // -3808爲景初曆上元
        return this.showError("年份範圍爲 -3807 至 9999。");
      }
    }
    if (Number.isNaN(YearStart) && Number.isNaN(YearEnd)) {
      return this.showError("年份須爲整數，公元前用負數表示（0 爲公元前 1 年）。");
    }
    if (Number.isNaN(YearEnd)) {
      if (this.state.YearEnd.length === 0) {
        YearEnd = YearStart;
        this.setState({ YearEnd: String(YearEnd) });
      } else {
        return this.showError("終止年須爲整數。");
      }
    } else if (Number.isNaN(YearStart)) {
      if (this.state.YearStart.length === 0) {
        YearStart = YearEnd;
        this.setState({ YearStart: String(YearStart) });
      } else {
        return this.showError("起始年須爲整數。");
      }
    }
    if (YearStart > YearEnd) {
      [YearStart, YearEnd] = [YearEnd, YearStart];
      this.setState({ YearStart: String(YearStart), YearEnd: String(YearEnd) });
    }
    const callWorker = (eventName) => {
      this.setState({ loading: true });
      // 只发送 worker 需要的字段。setState 是异步的，不能依赖 this.state 中的年份
      this.worker.postMessage({
        eventName,
        YearStart,
        YearEnd,
        isAuto,
        isDetail,
        calendars: this.state.calendars,
      });
    };
    if (this.downloadRef && this.downloadRef.checked) {
      callWorker("Print");
      return;
    }
    // 自动模式下每年至少一部曆法，也要计入，否则全范围查询会一次渲染数千张表
    const calendarCount = this.state.calendars.length + (isAuto ? 1 : 0);
    if (calendarCount * (YearEnd - YearStart) > 200) {
      return this.showError(
        "內容過多，爲避免瀏覽器卡頓，請勾選「保存爲.md文件」後再計算。"
      );
    }
    callWorker("Newm");
    this.setState({
      showTableList: true,
    });
  }

  // renderLoading() {
  //   return this.state.loading ? (
  //     <div className="loading-view">
  //       <p className="loading-text">计算中，请稍候...</p>
  //     </div>
  //   ) : null;
  // }

  renderDownload() {
    return (
      <span>
        <input
          type="checkbox"
          name="download-file"
          id="newm-download"
          ref={(ref) => {
            this.downloadRef = ref;
          }}
        />
        <label htmlFor="newm-download">保存爲.md文件</label>
      </span>
    );
  }

  renderAutoCal() {
    return (
      <span>
        <input
          type="checkbox"
          name="isAuto"
          id="newm-auto"
          ref={(ref) => {
            this.isAuto = ref;
          }}
        />
        <label htmlFor="newm-auto">自動選擇當年曆法</label>
      </span>
    );
  }
  renderDetail() {
    return (
      <span style={{ marginLeft: '10px' }}>
        <input
          type="checkbox"
          name="isDetail"
          id="newm-detail"
          ref={(ref) => {
            this.isDetail = ref;
          }}
        />
        <label htmlFor="newm-detail">詳細信息</label>
      </span>
    );
  }
  renderTableList() {
    // Only display the section if showTableList is true
    if (!this.state.showTableList) {
      return null;
    }

    // Helper function to render YearInfo as JSX
    const renderYearInfo = (yearInfo) => {
      // Check if yearInfo is an array and not null or undefined
      if (Array.isArray(yearInfo)) {
        // Initialize an array to hold all spans and line breaks
        const elements = [];

        // Process each object in the array
        yearInfo.forEach((obj, objIndex) => {
          if (obj) { // Make sure the object is not null or undefined
            // Process each key-value pair in the object
            Object.entries(obj).forEach(([key, value], keyIndex) => {
              // Add the span for the key-value pair
              elements.push(
                <span key={`${key}-${objIndex}-${keyIndex}`} className={key}>
                  {value}
                </span>
              );
              // Add a space after the span (except after the last key-value pair)
              if (keyIndex < Object.entries(obj).length - 1) {
                elements.push(' ');
              }
            });
          }
        });
        // Return the array of spans and line breaks
        return elements;
      }
      // If yearInfo is not an array or is null/undefined, return an empty fragment
      return <></>;
    }
    // renderMonthInfo函數由ChatGPT-4生成
    const renderMonthInfo = (data) => {
      const isDetail = (this.isDetail && this.isDetail.checked) || false;
      if (isDetail === true) {
        return (
          <table style={{ border: 'none', textAlign: 'right' }}>
            <thead><tr><td></td><td>經朔 距冬至</td><td>入轉</td><td>入交</td><td>經望 距冬至</td><td>入轉</td><td>入交</td></tr></thead>
            <tbody>
              {data.map((row, rowIndex) => (
                <tr key={`row-${rowIndex}`}>
                  {row.map((cell, cellIndex) => (
                    <td key={`cell-${rowIndex}-${cellIndex}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      } else {
        return null;
      }

    };
    const renderEcliInfo = (data) => {
      if ((data || []).length) {
        return (
          <table style={{ border: 'none', textAlign: 'right' }}>
            <thead><tr><td></td><td>食分</td><td>日出入</td><td>初虧</td><td>食甚</td><td>復圓</td><td>日出入</td><td>食甚日或月黃經</td><td>黃緯</td><td>赤經</td><td>赤緯</td></tr></thead>
            <tbody>
              {data.map((row, rowIndex) => (
                <tr key={`row-${rowIndex}`}>
                  {row.map((cell, cellIndex) => (
                    <td key={`cell-${rowIndex}-${cellIndex}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      } else {
        return null;
      }
    };

    return (
      <section className="main-render">
        {(this.state.output || []).map((CalData, index) => {
          return CalData.map((calInfo, index2) => {
            return (
              <div key={`cal-${index}-${index2}`} className="single-cal">
                <h3>{calInfo.Era}</h3>
                <p>
                  {renderYearInfo(calInfo.YearInfo)}
                </p>
                {renderEcliInfo(calInfo.EcliInfo)}
                {renderMonthInfo(calInfo.MonthInfo)}
                <table>
                  <tbody>
                    <tr>{this.RenderTableContent(calInfo)}</tr>
                  </tbody>
                </table>
              </div>
            );
          });
        })}
      </section>
    );
  }

  // GPT。後端輸入「10+」，變成「10<span>+</span>」
  RenderTableContent(calInfo) {
    // Helper function to wrap symbols with a span
    const wrapSymbolsWithSpan = (text) => {
      // Define the symbols to wrap and their corresponding class names
      const symbols = {
        '+': 'NewmPlus',
        '-': 'SyzygySub',
        "●": 'eclipse-symbol',
        "◐": 'eclipse-symbol',
        "◔": 'eclipse-symbol'
      };
      // Split the text into parts by symbols and keep the separators (symbols)
      const parts = text.split(/(\+|\-|●|◐|◔)/g);
      // Transform parts into an array of strings or JSX elements
      return parts.map((part, index) => {
        // If the part is a symbol, return a JSX span element
        if (symbols[part]) {
          return <span key={index} className={symbols[part]}>{part}</span>;
        }
        // Otherwise, return the string as is
        return part;
      });
    }
    return Object.entries(calInfo).map(([key, value], rowIdx) => {
      if (Array.isArray(value) && value.length > 0 && TableRowNameMap[key]) {
        return (
          <tr key={rowIdx} className={key}>
            <th>{TableRowNameMap[key]}</th>
            {value.map((x, index) => (
              <td key={`${key}-${index}`}>
                {wrapSymbolsWithSpan(x)}
              </td>
            ))}
          </tr>
        );
      }
      return null;
    });
  }

  render() {
    return (
      <>
        <div className="one-row">
          <div>
            {this.renderCalendar()}
            {this.renderAutoCal()}
            {this.renderDetail()}
          </div>
          <div>
            {this.renderInput()}
            <button
              onClick={this.handleRetrieve}
              className="button1"
              disabled={this.state.loading}
            >
              天霝〻地霝〻
            </button>
            {this.renderDownload()}
          </div>
          {this.state.loading ? <p className="form-status">計算中……</p> : null}
          {this.state.error ? (
            <p className="form-error" role="alert">
              {this.state.error}
            </p>
          ) : null}
        </div>
        {this.renderTableList()}
      </>
    );
  }
}
