export interface PostTypePreset {
  id: "single_image" | "carousel" | "reel";
  name: string;
}

export const POST_TYPE_PRESETS: PostTypePreset[] = [
  {
    id: "single_image",
    name: "Imagen Única"
  },
  {
    id: "carousel",
    name: "Carrusel"
  },
  {
    id: "reel",
    name: "Reel / Video"
  }
];

