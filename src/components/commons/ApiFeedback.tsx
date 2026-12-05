import { getApiErrorMessage } from '@/libs/apis';
export function ApiFeedback({ pending, error, retry }: { pending?: boolean; error?: unknown; retry?: () => void }) {
  if (pending) return <p role="status">불러오고 있어요.</p>;
  if (!error) return null;
  return <div role="alert"><p>{getApiErrorMessage(error)}</p>{retry && <button type="button" onClick={retry}>다시 시도</button>}</div>;
}
