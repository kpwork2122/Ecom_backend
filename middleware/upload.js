import multer from "multer";
import path from "path";

// Storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // folder where images will be stored
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    
    // file name = productName + timestamp + extension
    cb(null, req.body.name.replace(/\s+/g, "_") + "_" + Date.now() + ext);
  }
});

const upload = multer({ storage });

export default upload;