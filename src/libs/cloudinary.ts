import { v2 as cloudinary } from "cloudinary";
cloudinary.config({ cloud_name: process.env.CLOUD_NAME, api_key: process.env.API_KEY, api_secret: process.env.API_SECRET, secure: true });
export default new (class CloudinaryConfig {
  async destination(image: string): Promise<string> {
    const result = await cloudinary.uploader.upload(image, { folder: "tegs-store" });
    return result.secure_url;
  }
})();
