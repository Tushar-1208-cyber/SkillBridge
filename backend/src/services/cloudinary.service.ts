import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import logger from '../utils/logger';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

let useCloudinary = false;

if (cloudName && apiKey && apiSecret) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
  useCloudinary = true;
  logger.info('Cloudinary API Configured successfully.');
} else {
  logger.warn('Cloudinary config missing. UploadService will store uploads locally in /public/uploads.');
}

export const cloudinaryService = {
  uploadAvatar: async (file: Express.Multer.File): Promise<string> => {
    if (useCloudinary) {
      try {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'skillbridge/avatars',
          transformation: [{ width: 250, height: 250, crop: 'thumb', gravity: 'face' }],
        });
        // Remove temp file
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
        return result.secure_url;
      } catch (error) {
        logger.error(`Cloudinary upload failed: ${error.message}, falling back to local storage.`);
      }
    }

    // Local file fallback
    const targetDir = path.join(__dirname, '..', '..', 'public', 'uploads');
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const fileExt = path.extname(file.originalname) || '.png';
    const fileName = `avatar-${Date.now()}-${Math.random().toString(36).substring(7)}${fileExt}`;
    const targetPath = path.join(targetDir, fileName);

    fs.renameSync(file.path, targetPath);
    
    // Return relative URL path
    return `/uploads/${fileName}`;
  },
};

export default cloudinaryService;
