import { BadRequestException, Injectable } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { randomUUID } from 'crypto';
import { diskStorage } from 'multer';
import { extname } from 'path';

type SupportedExtension = 'jpg' | 'jpeg' | 'png' | 'pdf';

export const fileUploadInterceptor = (options: {
  fieldName?: string;
  destination?: string;
  maxCount?: number;
  supportedExt?: SupportedExtension[];
}) => {
  const {
    fieldName = 'file',
    destination = '',
    maxCount = 1,
    supportedExt = ['jpg', 'jpeg', 'png'],
  } = options;

  @Injectable()
  class FileUploadInterceptor extends FilesInterceptor(fieldName, maxCount, {
    storage: diskStorage({
      destination: `./uploads/${destination}`,
      filename: (req, file, cb) => {
        cb(null, `${randomUUID()}${extname(file.originalname)}`);
      },
    }),
    fileFilter: (req, file, callback) => {
      const extension = extname(file.originalname)
        .slice(1)
        .toLowerCase() as SupportedExtension;

      if (!supportedExt.includes(extension)) {
        return callback(
          new BadRequestException(
            `Only ${supportedExt.join(', ')} files are allowed.`,
          ),
          false,
        );
      }

      callback(null, true);
    },
  }) {}

  return FileUploadInterceptor;
};
