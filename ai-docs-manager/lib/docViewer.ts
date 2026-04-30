export function getViewerUrl(fileUrl: string, mimeType: string): string {
  const encodedUrl = encodeURIComponent(fileUrl);

  switch (true) {
    case mimeType === "application/pdf":
      return `https://docs.google.com/gview?url=${encodedUrl}&embedded=true`;

    // Google viewer for docx
    case mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    case mimeType === "application/msword":
      return `https://docs.google.com/gview?url=${encodedUrl}&embedded=true`;

    case mimeType.startsWith("image/"):
      return fileUrl;

    default:
      return `https://docs.google.com/gview?url=${encodedUrl}&embedded=true`;
  }
}