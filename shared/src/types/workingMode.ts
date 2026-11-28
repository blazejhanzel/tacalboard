export type WorkingMode = "serverless" | "self-hosted";

declare global {
  interface Window {
    __WORKING_MODE__?: WorkingMode;
  }
}
