import express from 'express';
import multer  from 'multer';
import path    from 'path';
import fs      from 'fs';
import { Product } from '../models/index.js';
import { auth }    from '../middleware/auth.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (_, __, cb) => {
    const dir = 'uploads/products';
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_, file, cb) =>
    cb(null, `${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/', auth, async (req, res) => {
  try {
    const { search, supplier } = req.query;
    const filter = {};
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
    ];
    if (supplier) filter.supplier = supplier;
    const products = await Product.find(filter)
      .populate('supplier', 'name code')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const p = await Product.findById(req.params.id).populate('supplier', 'name code');
    if (!p) return res.status(404).json({ message: 'Không tìm thấy' });
    res.json(p);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const data = {
      name:        req.body.name,
      code:        req.body.code || undefined,
      color:       req.body.color       || '',
      size:        req.body.size        || '',
      description: req.body.description || '',
      importPrice: Number(req.body.importPrice) || 0,
      sellPrice:   Number(req.body.sellPrice)   || 0,
      stock:       Number(req.body.stock)       || 0,
      supplier:    req.body.supplier || null,
    };
    if (!data.code) {
      data.code = `SP${String((await Product.countDocuments()) + 1).padStart(4, '0')}`;
    }
    if (req.file) data.imageUrl = `/uploads/products/${req.file.filename}`;

    const product = await Product.create(data);
    res.status(201).json(await Product.findById(product._id).populate('supplier', 'name code'));
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', auth, upload.single('image'), async (req, res) => {
  try {
    const data = {
      name:        req.body.name,
      color:       req.body.color       || '',
      size:        req.body.size        || '',
      description: req.body.description || '',
      importPrice: Number(req.body.importPrice) || 0,
      sellPrice:   Number(req.body.sellPrice)   || 0,
      stock:       Number(req.body.stock)       || 0,
      supplier:    req.body.supplier || null,
    };
    if (req.file) data.imageUrl = `/uploads/products/${req.file.filename}`;

    const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true })
      .populate('supplier', 'name code');
    if (!product) return res.status(404).json({ message: 'Không tìm thấy' });
    res.json(product);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Đã xóa' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

export default router;
