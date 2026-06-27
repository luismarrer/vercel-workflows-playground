import fs from "fs";
import path from "path";
import MainValidator from "@/components/MainValidator";
import { InitialGuidelines } from "@/hooks/useValidationWorkflow";

export default function Home() {
  const generalPath = path.join(process.cwd(), "src/guidelines/general.md");
  const instagramPath = path.join(process.cwd(), "src/guidelines/instagram.md");
  const singleImagePath = path.join(process.cwd(), "src/guidelines/single_image.md");
  const carouselPath = path.join(process.cwd(), "src/guidelines/carousel.md");
  const reelPath = path.join(process.cwd(), "src/guidelines/reel.md");

  const general = fs.readFileSync(generalPath, "utf8");
  const instagram = fs.readFileSync(instagramPath, "utf8");
  const singleImage = fs.readFileSync(singleImagePath, "utf8");
  const carousel = fs.readFileSync(carouselPath, "utf8");
  const reel = fs.readFileSync(reelPath, "utf8");

  const initialGuidelines: InitialGuidelines = {
    general,
    instagram,
    presets: {
      single_image: singleImage,
      carousel,
      reel
    }
  };

  return <MainValidator initialGuidelines={initialGuidelines} />;
}
