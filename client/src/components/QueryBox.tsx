/**
 * Chat query box
 */
import React from "react";
import { size } from "lodash";
import {
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  TextField,
  Tooltip,
} from "@mui/material";
import { Cancel as CancelIcon, Send as SendIcon } from "@mui/icons-material";
import ModelServiceAlert from "./ModelServiceAlert";
import { ModelServiceIssue } from "../utils/model-service";

interface QueryBoxProps {
  query: string;
  queryFieldRef?: any;
  handleQuery: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | string,
  ) => void;
  handleSend: (event: React.SyntheticEvent) => void | Promise<void>;
  handleCancel: () => void;
  models: string[];
  modelsLoading: boolean;
  modelServiceIssue: ModelServiceIssue | null;
  onRetryModels: () => void;
  selectedModel: string;
  stream: boolean;
  handleStreamChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  loading: boolean;
  sending: boolean;
}

/**
 * Query box and settings component
 * @param {string} param0.query - User query string
 * @param {React.Ref} param0.queryFieldRef - Query textfield ref
 * @param {function} param0.handleQuery - Callback
 * @param {function} param0.handleSend - Callback
 * @param {function} param0.handleCancel - Callback
 * @param {array} param0.models - Primary component-stored model list
 * @param {boolean} param0.loading
 * @param {sending} param0.sending
 * @returns {JSX.Element}
 * @component
 */
const QueryBox: React.FC<QueryBoxProps> = ({
  query,
  queryFieldRef,
  handleQuery,
  handleSend,
  handleCancel,
  models,
  modelsLoading,
  modelServiceIssue,
  onRetryModels,
  loading,
  sending,
}) => {
  /**
   * Handle the "Enter" button as submit
   * @param {object} event
   */
  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing ||
      event.nativeEvent.keyCode === 229
    ) {
      return;
    }

    event.preventDefault();
    handleSend(event); // Prevent the default "Enter" behavior to avoid newline in TextField
  };

  return (
    <Card>
      <CardContent
        sx={{
          padding: "0 auto",
          ":last-child": { pb: 2 },
        }}
      >
        <form onSubmit={(e) => e.preventDefault()}>
          <TextField
            multiline
            maxRows={5}
            value={query}
            onChange={handleQuery}
            onKeyDown={handleKeyPress}
            placeholder={!sending ? "Enter a query" : "(Waiting for response...)"}
            fullWidth
            disabled={loading || sending || !size(models)}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <Tooltip title="Send query.  Press enter or click this button to send. Shift+Enter for newlines.">
                      <IconButton
                        component="label"
                        role={undefined}
                        onClick={handleSend}
                        disabled={loading || sending || !size(models)}
                      >
                        <SendIcon
                          color={sending || !size(models) ? "inherit" : "primary"}
                        />
                      </IconButton>
                    </Tooltip>
                    &nbsp;&nbsp;
                    <Tooltip title="Cancel processing query">
                      <IconButton
                        component="label"
                        role={undefined}
                        onClick={handleCancel}
                        disabled={!sending}
                      >
                        <CancelIcon color={sending ? "error" : "inherit"} />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              },
            }}
            inputRef={queryFieldRef as any}
          />
          <ModelServiceAlert
            hasModels={Boolean(size(models))}
            issue={modelServiceIssue}
            loading={modelsLoading}
            onRetry={onRetryModels}
          />
        </form>
      </CardContent>
    </Card>
  );
};

export default QueryBox;
