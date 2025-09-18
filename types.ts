export interface Base64File {
  base64: string;
  mimeType: string;
}

export interface GeneratedPrompts {
  imageIndex: number;
  prompts: string[];
}
