import multer from 'multer';
import path from 'path';
import fs from 'fs';

const pastaUploads = path.resolve('uploads');
if (!fs.existsSync(pastaUploads)) {
  fs.mkdirSync(pastaUploads, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, pastaUploads);
  },
  filename: (_req, file, cb) => {
    const sufixo = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${sufixo}${ext}`);
  },
});

export const uploadFoto = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // máximo 5MB
  fileFilter: (_req, file, cb) => {
    const tiposAceitos = ['image/jpeg', 'image/jpg', 'image/png'];
    if (tiposAceitos.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Formato de imagem inválido. Envie apenas JPG ou PNG.'));
    }
  },
});