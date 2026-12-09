import { useTranslation } from "./i18n";
import commonMessages from "./common-messages";

// 计算状态与错误提示，显示在页面上（不用 alert()：内嵌浏览器和部分手机浏览器会屏蔽弹窗）。
export function Status({ loading, error, onCancel }) {
  const { t } = useTranslation(commonMessages);
  return (
    <>
      {loading ? (
        <p className="form-status" role="status">
          {t("computing")}
          {onCancel ? (
            <button type="button" className="link-button" onClick={onCancel}>
              {t("cancel")}
            </button>
          ) : null}
        </p>
      ) : null}
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}
