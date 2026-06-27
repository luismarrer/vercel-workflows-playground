export interface WorkflowInput {
  images: string[];
  text: string;
  guidelines: {
    general: string;
    instagram: string;
    postType: string;
    postTypeSelected: "single_image" | "carousel" | "reel";
  };
  apiKeys: {
    openai?: string;
    gemini?: string;
    deepseek?: string;
  };
}
