import React from "react";
import { Alert, Button } from "@mui/material";
import {
  getModelServiceIssueMessage,
  ModelServiceIssue,
} from "../utils/model-service";

interface ModelServiceAlertProps {
  issue: ModelServiceIssue | null;
  loading: boolean;
  hasModels: boolean;
  onRetry?: () => void;
}

const ModelServiceAlert: React.FC<ModelServiceAlertProps> = ({
  issue,
  loading,
  hasModels,
  onRetry,
}) => {
  if (!issue && hasModels) {
    return null;
  }

  const checkingWithoutModels = loading && !hasModels;
  const severity = checkingWithoutModels
    ? "info"
    : issue === "api"
      ? "error"
      : "warning";
  const message = checkingWithoutModels
    ? "Checking for available Ollama models..."
    : issue
      ? getModelServiceIssueMessage(issue)
      : "No Ollama models are installed. Pull a model, then retry.";

  return (
    <Alert
      action={
        onRetry && !loading ? (
          <Button color="inherit" onClick={onRetry} size="small" type="button">
            Retry
          </Button>
        ) : undefined
      }
      severity={severity}
      sx={{ my: 1 }}
      variant="outlined"
    >
      {message}
    </Alert>
  );
};

export default ModelServiceAlert;
