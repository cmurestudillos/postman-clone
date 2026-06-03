import { useState, useEffect } from "react";
import prettyBytes from "pretty-bytes";
import type { AxiosResponse } from "axios";
import type { Text } from "@codemirror/state";
import ResponseTabGroup from "../../Tab-Groups/ResponseTabGroup";
import { isXml, formatXml } from "../../../utils/xmlFormat";

const STATUS_TEXTS: Record<number, string> = {
  100: "Continue",
  101: "Switching Protocols",
  200: "OK",
  201: "Created",
  202: "Accepted",
  204: "No Content",
  206: "Partial Content",
  301: "Moved Permanently",
  302: "Found",
  304: "Not Modified",
  307: "Temporary Redirect",
  308: "Permanent Redirect",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  408: "Request Timeout",
  409: "Conflict",
  410: "Gone",
  413: "Payload Too Large",
  415: "Unsupported Media",
  422: "Unprocessable Entity",
  429: "Too Many Requests",
  500: "Internal Server Error",
  501: "Not Implemented",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
};

const statusBadgeClass = (code: number): string => {
  if (code < 200)
    return "bg-gray-100  dark:bg-gray-700  text-gray-600  dark:text-gray-300  border-gray-200  dark:border-gray-600";
  if (code < 300)
    return "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800";
  if (code < 400)
    return "bg-blue-100  dark:bg-blue-900/40  text-blue-700  dark:text-blue-400  border-blue-200  dark:border-blue-800";
  if (code < 500)
    return "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800";
  return "bg-red-100   dark:bg-red-900/40   text-red-700   dark:text-red-400   border-red-200   dark:border-red-800";
};

interface ResponsePanelProps {
  response: AxiosResponse | null;
  loading: boolean;
}

export default function Response({ response, loading }: ResponsePanelProps) {
  const [doc, setDoc]       = useState<string | Text>("{}");
  const [copied, setCopied] = useState(false);
  const [editorLang, setEditorLang] = useState<'json' | 'xml'>('json');

  useEffect(() => {
    if (response === null) return;
    const ct = String(response.headers?.["content-type"] ?? "");
    const raw = typeof response.data === "string" ? response.data : "";
    if (isXml(raw, ct)) {
      setEditorLang("xml");
      setDoc(formatXml(raw));
    } else {
      setEditorLang("json");
      setDoc(JSON.stringify(response.data, null, 2));
    }
  }, [response, loading]);

  const hasResponse = response !== null;
  let status = 0,
    time: number | null = null,
    size = "";

  if (hasResponse) {
    status = response.status;
    if ("data" in response && "headers" in response) {
      size = prettyBytes(
        JSON.stringify(response.data).length +
          JSON.stringify(response.headers).length,
      );
    }
    if (response.customData) time = response.customData.time;
  }

  const handleCopy = async () => {
    const text = typeof doc === "string" ? doc : doc.toString();
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xl font-semibold text-gray-700 dark:text-slate-200">
          Respuesta
        </span>

        {hasResponse && !loading && (
          <button
            onClick={handleCopy}
            title="Copiar body de la respuesta"
            className={`flex items-center gap-1.5 px-3 py-1 text-sm rounded-md border transition-all ${
              copied
                ? "text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-700"
                : "text-gray-500 dark:text-slate-400 border-gray-300 dark:border-slate-600 hover:text-orange-600 hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20"
            }`}
          >
            {copied ? (
              <>
                <span>✓</span>
                <span>Copiado</span>
              </>
            ) : (
              <>
                <span>⎘</span>
                <span>Copiar</span>
              </>
            )}
          </button>
        )}
      </div>

      {hasResponse && (
        <div className="flex items-center gap-4 mt-2 mb-1">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border ${statusBadgeClass(status)}`}
          >
            <span className="font-bold">{status}</span>
            {STATUS_TEXTS[status] && (
              <span className="font-normal opacity-80">
                {STATUS_TEXTS[status]}
              </span>
            )}
          </span>
          {time !== null && (
            <span className="text-sm text-gray-500 dark:text-slate-400 flex items-center gap-1">
              <span className="text-gray-400 dark:text-slate-500">Time</span>
              <span
                className={
                  time > 1000
                    ? "text-amber-600 dark:text-amber-400 font-medium"
                    : ""
                }
              >
                {time} ms
              </span>
            </span>
          )}
          {size && (
            <span className="text-sm text-gray-500 dark:text-slate-400 flex items-center gap-1">
              <span className="text-gray-400 dark:text-slate-500">⬡</span>
              {size}
            </span>
          )}
        </div>
      )}

      <ResponseTabGroup
        doc={doc}
        setDoc={setDoc}
        response={response}
        loading={loading}
        editorLang={editorLang}
      />
    </div>
  );
}
