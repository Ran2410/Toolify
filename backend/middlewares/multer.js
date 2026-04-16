import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const imageFileFilter = (req, file, cb) => {
  if (file.mimetype?.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Hanya file gambar yang diperbolehkan"), false);
  }
};

const createDiskStorage = (destinationPath) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, destinationPath);
    },
    filename: (req, file, cb) => {
      const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, uniqueName + ext);
    },
  });

const uploadItemsPath = path.join(__dirname, "../uploads/items");
ensureDir(uploadItemsPath);

const uploadItem = multer({
  storage: createDiskStorage(uploadItemsPath),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

const uploadReturnsPath = path.join(__dirname, "../uploads/returns");
ensureDir(uploadReturnsPath);

const uploadReturn = multer({
  storage: createDiskStorage(uploadReturnsPath),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

  const uploadUsersPath = path.join(__dirname, "../uploads/users");
ensureDir(uploadUsersPath);

const uploadUser = multer({
  storage: createDiskStorage(uploadUsersPath),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

export { uploadReturn, uploadUser, uploadItem as default };