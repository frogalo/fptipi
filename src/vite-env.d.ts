/// <reference types="vite/client" />

declare module '*.pdf' {
  const src: string;
  export default src;
}

declare global {
  interface Window {
    MathJax?: any;
  }
}

export {};
