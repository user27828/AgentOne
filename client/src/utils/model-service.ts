export type ModelServiceIssue = "api" | "ollama";

export type ModelListResult =
  | { models: string[]; issue: null }
  | { models: null; issue: ModelServiceIssue };

export const getModelServiceIssueMessage = (
  issue: ModelServiceIssue,
): string =>
  issue === "api"
    ? "AgentOne API server is unavailable. Check that it is running, then retry."
    : "Ollama is unavailable. Start Ollama, then retry.";

export const getRequestFailureMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (!(error instanceof Error)) {
    return fallback;
  }

  if (/failed to fetch|fetch failed|networkerror|load failed/i.test(error.message)) {
    return getModelServiceIssueMessage("api");
  }

  if (/ollama/i.test(error.message)) {
    return getModelServiceIssueMessage("ollama");
  }

  return error.message || fallback;
};
