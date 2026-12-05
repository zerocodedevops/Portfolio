declare module 'pdfmake/build/pdfmake.js' {
  const pdfMake: {
    addVirtualFileSystem(fonts: Record<string, string>): void;
    createPdf(document: { content: { text: string; fontSize?: number; bold?: boolean; margin?: number[] }[] }): {
      getBlob(callback: (blob: Blob) => void): void;
    };
  };
  export default pdfMake;
}
declare module 'pdfmake/build/vfs_fonts.js' {
  const fonts: Record<string, string>;
  export default fonts;
}
