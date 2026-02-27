import ENV from "../../constants/ENV.js";
import { getAllSeasons } from "../../modules/season/services/season.services.js";
import { getActiveSeasonFromDB, getAllSeasonsFromDB } from "../../repositories/season/season.repository.js";
import { generateSignedUrl } from "../../utils/s3/index.js";

export const buildFilePath = ({
  type,
  challengeId,
  userId,
  seasonId,
  wodId,
  teamId,
  fileName,
  isInstrumentVideo = false,
}) => {
  const year = new Date().getFullYear();
  const timestamp = Date.now();
  const prefix = isInstrumentVideo ? "instrument_" : "";

  if (type === "challenge") {
    return `${year}/challenges/${challengeId}/${userId}/${timestamp}_${prefix}${fileName}`;
  } else if (type === "wod") {
    const userOrTeam = userId || teamId;
    return `${year}/wods/${seasonId}/${wodId}/${userOrTeam}/${timestamp}_${prefix}${fileName}`;
  } else if (type === "instruction") {
    return `${year}/instructions/${timestamp}/${timestamp}_${fileName}`;
  } else if (type === "image") {
    return `${year}/images/${timestamp}_${fileName}`;
  }
};

export const generateUploadUrl = async (params) => {
  const { ...baseParams } = params;
  baseParams.isInstrumentVideo =
    baseParams.type === "wod" || baseParams.type === "challenge" ? true : false;

  const mainPath = buildFilePath({ ...baseParams, isInstrumentVideo: false });
  const mainSignedUrl = await generateSignedUrl(mainPath);
  const mainFileUrl = `https://${ENV.AWS.BucketName}.s3.${ENV.AWS.Region}.amazonaws.com/${mainPath}`;

  if (baseParams.type === "instruction") {
    return {
      uploadUrl: mainSignedUrl,
      fileUrl: mainFileUrl,
    };
  }

  const response = {
    workout: {
      uploadUrl: mainSignedUrl,
      fileUrl: mainFileUrl,
    },
  };

  if (baseParams.isInstrumentVideo) {
    const instrumentPath = buildFilePath({
      ...baseParams,
      isInstrumentVideo: true,
    });
    const instrumentSignedUrl = await generateSignedUrl(instrumentPath);
    const instrumentFileUrl = `https://${ENV.AWS.BucketName}.s3.${ENV.AWS.Region}.amazonaws.com/${instrumentPath}`;

    response.instrument = {
      uploadUrl: instrumentSignedUrl,
      fileUrl: instrumentFileUrl,
    };
  }

  return response;
};


export const getSeasons = async () => {
  let seasons = await getAllSeasonsFromDB();
  return seasons.map((season) => ({
    id: season.id,
    name: season.name,
    startDate: season.startDate,
    endDate: season.endDate,
  }));
};