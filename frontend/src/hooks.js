import { useCallback, useEffect, useState } from "react";
import { api } from "./api/client.js";

export function useResource(path, revision = 0) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((value) => value + 1), []);
  useEffect(() => {
    let cancelled = false;
    setState((previous) => ({ ...previous, loading: true, error: "" }));
    api(path).then((data) => { if (!cancelled) setState({ data, loading: false, error: "" }); })
      .catch((error) => { if (!cancelled) setState({ data: null, loading: false, error: error.message }); });
    return () => { cancelled = true; };
  }, [path, version, revision]);
  return { ...state, reload };
}

export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (action) => {
    setError(""); setBusy(true);
    try { await action(); } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  };
  return { busy, error, run };
}
