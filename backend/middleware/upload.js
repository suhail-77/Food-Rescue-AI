import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedImageTypes = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "image/webp",
    "image/gif",
  ];
  if (allowedImageTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error("Only image files are allowed");
    err.statusCode = 400;
    cb(err, false);
  }
};
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export default upload;
