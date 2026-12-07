/// <reference types="vite/client" />

declare module 'monaco-editor/esm/vs/editor/edcore.main' {
  import * as Monaco from 'monaco-editor';
  export = Monaco;
}

declare module 'monaco-editor/esm/vs/basic-languages/cpp/cpp.contribution' {}
