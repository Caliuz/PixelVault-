import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Request, Response, NextFunction } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pastaUploads = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(pastaUploads)) {
  fs.mkdirSync(pastaUploads, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, pastaUploads);
  },
  filename: (_req, file, cb) => {
    const sufixo = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `${sufixo}${ext}`);
  },
});

const uploader = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const tiposAceitos = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (tiposAceitos.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Formato de imagem inválido. Envie apenas JPG, PNG ou WEBP.'));
    }
  },
});

export const uploadFoto = {
  single(campo: string) {
    return (req: Request, res: Response, next: NextFunction) => {
      uploader.single(campo)(req, res, (err: any) => {
        if (err) {
          res.status(400).json({ erro: err.message || 'Erro no envio da imagem.' });
          return;
        }
        next();
      });
    };
  },
};