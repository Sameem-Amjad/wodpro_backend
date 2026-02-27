import winston from 'winston';
import ENV from '../constants/ENV.js';
import path from 'path';
import fs from 'fs';
import pkg from 'winston-s3-transport';
import { v4 as uuidv4 } from 'uuid';
import { format as formatDate } from 'date-fns';
const { S3StreamTransport } = pkg;


const logDir = path.resolve("logs");
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

const generateBucketPath = (group) => {
  const date = new Date();
  const timestamp = formatDate(date, "yyyyMMdd-HHmmss");
  const uuid = uuidv4().substring(0, 8);
  return `logs/${group}/${timestamp}-${uuid}.log`;
};



const s3ErrorTransport = new S3StreamTransport({
  s3ClientConfig: {
    region: ENV.AWS.Region,
    credentials: {
      accessKeyId: ENV.AWS.Key,
      secretAccessKey: ENV.AWS.Secret,
    }
  },
  s3TransportConfig: {
    bucket: ENV.AWS.LogsBucketName,
    generateBucketPath: () => generateBucketPath("error"),
  },
  level: 'error',
  bufferSize: 0, // No buffering for errors
  flushInterval: 0,
});

const s3CombinedTransport = new S3StreamTransport({
  s3ClientConfig: {
    region: ENV.AWS.Region,
    credentials: {
      accessKeyId: ENV.AWS.Key,
      secretAccessKey: ENV.AWS.Secret,
    }
  },
  s3TransportConfig: {
    bucket: ENV.AWS.LogsBucketName,
    generateBucketPath: (level) => {
      const date = new Date();
      const dateStr = formatDate(date, "yyyy/MM/dd");
      const timeStr = formatDate(date, "HH");
      return `logs/${level}/${dateStr}/${timeStr}.log`;
    },
  },
  bufferSize: 1024 * 1024, // 1MB buffer
  flushInterval: 60000,
});


// Critical crash transport (immediate upload, no buffering)
const s3CrashTransport = new S3StreamTransport({
  s3ClientConfig: {
    region: ENV.AWS.Region,
    credentials: {
      accessKeyId: ENV.AWS.Key,
      secretAccessKey: ENV.AWS.Secret,
    }
  },
  s3TransportConfig: {
    bucket: ENV.AWS.LogsBucketName,
    generateBucketPath: () => generateBucketPath("crash"),
  },
  level: 'error',
  bufferSize: 0, // IMMEDIATE upload
  flushInterval: 0,
});


const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
    winston.format.printf((info) => {
      return JSON.stringify({
        ...info,
        processId: process.pid,
        nodeVersion: process.version,
        platform: process.platform,
        memoryUsage: process.memoryUsage(),
        uptime: process.uptime()
      });
    })
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.printf(({ timestamp, level, message }) => {
        const msg = typeof message === 'object' ? JSON.stringify(message) : message;
        return `[${timestamp}] ${level.toUpperCase()}: ${msg}`;
      })
    }),

    new winston.transports.File({
      filename: path.join(logDir, "error.log"),
      level: "error",
      flags: 'a',
    }),
    new winston.transports.File({
      filename: path.join(logDir, "combined.log"),
      flags: 'a',
    }),

    s3ErrorTransport,
    s3CombinedTransport,
    s3CrashTransport
  ],
});

export default logger;