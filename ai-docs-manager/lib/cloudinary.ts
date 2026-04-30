import { v2 as cloudinary } from "cloudinary";
if (
  !process.env.CLOUD_NAME ||
  !process.env.CLOUD_KEY ||
  !process.env.CLOUD_SECRET
) {
  throw new Error("Cloudinary env variables missing ❌");
}

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET,
});

export function getResourceType(mimeType: string): "image" | "video" | "raw" {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (
    mimeType === "application/pdf" ||
    mimeType === "application/msword" ||
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimeType === "text/plain"
  ) return "raw";

  return "raw";
}
export const uploadToCloudinary = async (
  file: Buffer,
  mimeType: string,
  folder = "documents"
): Promise<{
  secure_url: string;
  public_id: string;
  resource_type: string;
}> => {
  const resourceType = getResourceType(mimeType);

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          resource_type: resourceType,
          access_mode: "public",
        },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error("Upload failed ❌"));

          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
            resource_type: resourceType,
          });
        }
      )
      .end(file);
  });
};
export const deleteFromCloudinary = async (publicId: string) => {
  const types = ["raw", "image", "video"] as const;

  for (const type of types) {
    try {
      const res = await cloudinary.uploader.destroy(publicId, {
        resource_type: type,
      });

      if (res.result === "ok") {
        return res;
      }
    } catch {}
  }

  throw new Error("Cloudinary delete failed");
};
export default cloudinary;