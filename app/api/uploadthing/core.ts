import { createUploadthing, type FileRouter } from "uploadthing/next";
 
const f = createUploadthing();
 
export const ourFileRouter = {
  // Image Uploader
  imageUploader: f({ image: { maxFileSize: "4MB" } })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Upload complete:", file.url);
    }),

  // Audio Uploader
  audioUploader: f({ audio: { maxFileSize: "32MB" } })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Audio uploaded:", file.url);
    }),
} satisfies FileRouter;
 
export type OurFileRouter = typeof ourFileRouter;