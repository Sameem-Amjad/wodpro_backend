import ENV from "../../constants/ENV.js";

export const getVideoThumbnailURL = (videoUrl) => {
  const urlObj = new URL(videoUrl);
  const videoKey = decodeURIComponent(urlObj.pathname).slice(1); // remove leading '/'
  const folderPath = videoKey.substring(0, videoKey.lastIndexOf("/") + 1);
  const thumbnailKey = `${folderPath}thumbnail.png`;

  return `https://${ENV.AWS.BucketName}.s3.amazonaws.com/${thumbnailKey}`;
};

export function addVideoThumbnails(doc) {
  const workoutVideo = doc.videos?.workout || null;
  const instrumentVideo = doc.videos?.instrument || null;

  return {
    ...doc,
    thumbnails: {
      workout: workoutVideo ? getVideoThumbnailURL(workoutVideo) : null,
      instrument: instrumentVideo
        ? getVideoThumbnailURL(instrumentVideo)
        : null,
    },
  };
}

export function addSingleVideoThumbnail(doc) {
  const videoUrl =
    doc.videoUrl || doc.videos?.workout || doc.workoutVideo || null;
  if (!videoUrl) return doc;
  const thumbnailUrl = getVideoThumbnailURL(videoUrl);
  return {
    ...doc,
    thumbnail: thumbnailUrl,
  };
}
