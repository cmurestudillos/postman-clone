import { useState, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import type { AxiosResponse } from "axios";
import type { Text } from "@codemirror/state";
import type { KeyValuePair } from "../../../utils/helpers";
import type { Collection, SavedRequest } from "../../../types/collection";
import type { HistoryEntry } from "../../../types/history";
import type { EnvVariable } from "../../../types/environment";
import type { AuthConfig } from "../../../types/auth";
import type { BodyType } from "../../../types/body";
import { convertKeyValueToObject } from "../../../utils/helpers";
import {
  interpolate,
  hasVariables,
  unresolvedVars,
} from "../../../utils/interpolate";
import { buildAuthHeaders, buildAuthQuery } from "../../../utils/authHelpers";
import { defaultAuth } from "../../../types/auth";
import UrlEditor from "../../Panes/RequestUrl/UrlEditor";
import RequestTabGroup from "../../Tab-Groups/RequestTabGroup";
import SaveRequestModal from "../../Collections/SaveRequestModal";

const initKeyPair = (): KeyValuePair[] => [
  { id: uuidv4(), keyItem: "", valueItem: "" },
];

interface RequestPanelProps {
  initialRequest?: SavedRequest | null;
  isActive?: boolean;
  setResponse: (response: AxiosResponse | null) => void;
  setLoading: (loading: boolean) => void;
  collections: Collection[];
  activeEnvVariables: EnvVariable[];
  onSaveRequest: (
    name: string,
    collectionName: string,
    req: SavedRequest,
    description: string,
  ) => void;
  onRequestComplete: (entry: Omit<HistoryEntry, "id" | "timestamp">) => void;
  onInfoChange?: (method: string, url: string) => void;
}

export default function Request({
  initialRequest,
  isActive = false,
  setResponse,
  setLoading,
  collections,
  activeEnvVariables,
  onSaveRequest,
  onRequestComplete,
  onInfoChange,
}: RequestPanelProps) {
  const [url, setUrl] = useState(
    initialRequest?.url ?? "https://jsonplaceholder.typicode.com/todos/1",
  );
  const [reqMethod, setReqMethod] = useState(initialRequest?.method ?? "GET");
  const [queryParams, setQueryParams] = useState<KeyValuePair[]>(
    initialRequest?.queryParams?.length
      ? initialRequest.queryParams
      : initKeyPair(),
  );
  const [headers, setHeaders] = useState<KeyValuePair[]>(
    initialRequest?.headers?.length ? initialRequest.headers : initKeyPair(),
  );
  const [auth, setAuth] = useState<AuthConfig>(
    initialRequest?.auth ?? defaultAuth(),
  );
  const [timeoutSecs, setTimeoutSecs] = useState<number>(
    initialRequest?.timeoutSecs ?? 30,
  );

  const [bodyType, setBodyType] = useState<BodyType>(
    initialRequest?.bodyType ?? "raw",
  );
  const [initialBodyStr] = useState(initialRequest?.body ?? "{\n\t\n}");
  const [body, setBody] = useState<string | Text>(initialBodyStr);
  const [formData, setFormData] = useState<KeyValuePair[]>(
    initialRequest?.formData?.length ? initialRequest.formData : initKeyPair(),
  );

  const [showModal, setShowModal] = useState(false);

  const handleSetUrl = (newUrl: string) => {
    setUrl(newUrl);
    onInfoChange?.(reqMethod, newUrl);
  };
  const handleSetReqMethod = (newMethod: string) => {
    setReqMethod(newMethod);
    onInfoChange?.(newMethod, url);
  };

  const resolvedUrl = interpolate(url, activeEnvVariables);
  const showUrlPreview = hasVariables(url) && resolvedUrl !== url;

  // Variables {{var}} usadas en la petición pero no definidas en el entorno activo
  const missingVars = [
    ...new Set([
      ...unresolvedVars(url, activeEnvVariables),
      ...headers.flatMap((h) => [
        ...unresolvedVars(h.keyItem, activeEnvVariables),
        ...unresolvedVars(h.valueItem, activeEnvVariables),
      ]),
      ...queryParams.flatMap((p) => [
        ...unresolvedVars(p.keyItem, activeEnvVariables),
        ...unresolvedVars(p.valueItem, activeEnvVariables),
      ]),
    ]),
  ];

  const resolve = (text: string) => interpolate(text, activeEnvVariables);
  const resolveKV = (pairs: KeyValuePair[]) =>
    pairs.map((p) => ({
      ...p,
      keyItem: resolve(p.keyItem),
      valueItem: resolve(p.valueItem),
    }));

  // Ref siempre actualizado → el listener no necesita re-registrarse al cambiar el estado
  const doSendRef = useRef<() => Promise<void>>(async () => {});

  doSendRef.current = async () => {
    setLoading(true);

    const resolvedAuth: AuthConfig = {
      ...auth,
      bearerToken: resolve(auth.bearerToken ?? ""),
      basicUsername: resolve(auth.basicUsername ?? ""),
      basicPassword: resolve(auth.basicPassword ?? ""),
      apiKeyName: resolve(auth.apiKeyName ?? ""),
      apiKeyValue: resolve(auth.apiKeyValue ?? ""),
    };

    const authHeaders = buildAuthHeaders(resolvedAuth);
    const authQuery = buildAuthQuery(resolvedAuth);
    const userHeaders = convertKeyValueToObject(resolveKV(headers));
    const userQuery = convertKeyValueToObject(resolveKV(queryParams));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let data: any;
    const rawBody = body.toString();

    if (bodyType === "raw") {
      try {
        data = JSON.parse(resolve(rawBody));
      } catch {
        alert("El JSON del body no es válido.");
      }
    } else if (bodyType === "urlencoded") {
      const params = new URLSearchParams();
      resolveKV(formData).forEach(({ keyItem, valueItem }) => {
        if (keyItem) params.append(keyItem, valueItem);
      });
      data = params;
    } else {
      const fd = new FormData();
      resolveKV(formData).forEach(({ keyItem, valueItem }) => {
        if (keyItem) fd.append(keyItem, valueItem);
      });
      data = fd;
    }

    let finalResponse: AxiosResponse | null = null;
    try {
      finalResponse = await axios({
        url: resolvedUrl,
        method: reqMethod,
        params: { ...userQuery, ...authQuery },
        headers: { ...userHeaders, ...authHeaders },
        data,
        timeout: timeoutSecs > 0 ? timeoutSecs * 1000 : 0,
      });
      setResponse(finalResponse);
    } catch (err) {
      finalResponse = err as AxiosResponse;
      setResponse(finalResponse);
    }

    onRequestComplete({
      method: reqMethod,
      url,
      status: finalResponse?.status ?? null,
      duration: finalResponse?.customData?.time ?? null,
      headers,
      queryParams,
      body: bodyType === "raw" ? rawBody : "",
      bodyType,
      formData: bodyType !== "raw" ? formData : undefined,
      auth,
      timeoutSecs,
    });

    setLoading(false);
  };

  // Ctrl+Enter / Cmd+Enter → Enviar (solo en la pestaña activa)
  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        doSendRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isActive]);

  const handleSave = (
    requestName: string,
    collectionName: string,
    description: string,
  ) => {
    const req: SavedRequest = {
      id: uuidv4(),
      name: requestName,
      method: reqMethod,
      url,
      headers,
      queryParams,
      body: bodyType === "raw" ? body.toString() : "",
      bodyType,
      formData: bodyType !== "raw" ? formData : undefined,
      auth,
      timeoutSecs,
      description: description || undefined,
    };
    onSaveRequest(requestName, collectionName, req, description);
  };

  return (
    <>
      {showModal && (
        <SaveRequestModal
          collections={collections}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      )}

      <div className="flex items-center justify-between mb-3">
        <span className="text-xl font-semibold text-gray-700 dark:text-slate-200">
          Petición
        </span>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1"
            title={
              timeoutSecs === 0
                ? "Sin timeout"
                : `Timeout: ${timeoutSecs}s (0 = sin límite)`
            }
          >
            <span className="text-gray-400 dark:text-slate-500 text-sm">
              Timeout
            </span>
            <input
              type="number"
              min="0"
              max="600"
              step="5"
              value={timeoutSecs}
              onChange={(e) =>
                setTimeoutSecs(Math.max(0, Number(e.target.value)))
              }
              className="w-14 px-2 py-1 text-xs text-center border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 dark:text-slate-100 focus:outline-orange-500"
            />
            <span className="text-xs text-gray-400 dark:text-slate-500">s</span>
          </div>
          <button
            className="px-4 py-1.5 text-sm rounded-md text-orange-600 border border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20"
            onClick={() => setShowModal(true)}
          >
            Guardar
          </button>
        </div>
      </div>

      <UrlEditor
        url={url}
        setUrl={handleSetUrl}
        reqMethod={reqMethod}
        setReqMethod={handleSetReqMethod}
        onInputSend={() => doSendRef.current()}
      />

      {showUrlPreview && (
        <p className="text-xs text-gray-400 dark:text-slate-500 mt-1.5 truncate pl-1">
          <span className="text-orange-400 font-medium">→ </span>
          {resolvedUrl}
        </p>
      )}

      {missingVars.length > 0 && (
        <div className="flex items-center gap-1.5 mt-1 mb-1 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-md px-2.5 py-1">
          <span>
            Variable{missingVars.length > 1 ? "s" : ""} sin definir:{" "}
            <code className="font-mono font-semibold">
              {missingVars.map((v) => `{{${v}}}`).join(", ")}
            </code>
          </span>
        </div>
      )}

      <RequestTabGroup
        queryParams={queryParams}
        setQueryParams={setQueryParams}
        headers={headers}
        setHeaders={setHeaders}
        body={initialBodyStr}
        setBody={setBody}
        bodyType={bodyType}
        setBodyType={setBodyType}
        formData={formData}
        setFormData={setFormData}
        auth={auth}
        setAuth={setAuth}
      />
    </>
  );
}
