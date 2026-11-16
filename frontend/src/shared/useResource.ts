import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/knowledge';

export type Resource<T> = {
  state: { status: 'loading' } | { status: 'error'; error: ApiError } | { status: 'ready'; data: T };
  retry: () => void;
};
export function useResource<T>(load: (signal: AbortSignal) => Promise<T>): Resource<T> {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ load: typeof load; attempt: number; state: Resource<T>['state'] }>(
    { load, attempt, state: { status: 'loading' } });
  useEffect(() => {
    const controller = new AbortController();
    setResult({ load, attempt, state: { status: 'loading' } });
    void load(controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({ load, attempt, state: { status: 'ready', data } });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ load, attempt, state: { status: 'error',
        error: error instanceof ApiError ? error : new ApiError('unavailable') } });
    });
    return () => controller.abort();
  }, [load, attempt]);
  const retry = useCallback(() => setAttempt(value => value + 1), []);
  return { state: result.load === load && result.attempt === attempt ? result.state : { status: 'loading' }, retry };
}
