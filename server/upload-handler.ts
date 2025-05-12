import { Request, Response, NextFunction } from 'express';
import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { db } from './db';
import { transactions } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Ensure upload directory exists
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  console.log('Created uploads directory:', UPLOAD_DIR);
}

// Create upload directory for receipts
const RECEIPTS_DIR = path.join(UPLOAD_DIR, 'receipts');
if (!fs.existsSync(RECEIPTS_DIR)) {
  fs.mkdirSync(RECEIPTS_DIR, { recursive: true });
  console.log('Created receipts directory:', RECEIPTS_DIR);
}

// Configure multer storage for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, RECEIPTS_DIR);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with original extension
    const uniqueId = uuidv4();
    const fileExt = path.extname(file.originalname);
    cb(null, `${uniqueId}${fileExt}`);
  }
});

// Configure multer upload limits and file filters
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 MB
  },
  fileFilter: (req, file, cb) => {
    // Only allow images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Middleware for receipt upload
export const handleReceiptUpload = (req: Request, res: Response, next: NextFunction) => {
  const uploadMiddleware = upload.single('receipt');
  
  uploadMiddleware(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }
      
      // Get transaction ID from request body
      const transactionId = req.body.transactionId;
      if (!transactionId) {
        // Delete the uploaded file if no transaction ID
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'Transaction ID is required' });
      }
      
      // Generate a relative URL path for the receipt
      const receiptImageUrl = `/uploads/receipts/${path.basename(req.file.path)}`;
      
      // Update transaction in database
      await db.update(transactions)
        .set({ receiptImageUrl })
        .where(eq(transactions.id, parseInt(transactionId)));
      
      // Return success response with receipt URL
      res.status(200).json({
        message: 'Receipt uploaded successfully',
        receiptImageUrl,
        fileName: req.file.filename
      });
    } catch (error) {
      // Delete the uploaded file if an error occurs
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      
      console.error('Error in receipt upload:', error);
      res.status(500).json({ error: 'Failed to process receipt upload' });
    }
  });
};

// Serve static files from uploads directory
export const serveUploads = (app: any) => {
  console.log('Setting up static file serving for uploads directory');
  app.use('/uploads', (req: Request, res: Response, next: NextFunction) => {
    // Add cache control headers
    res.setHeader('Cache-Control', 'public, max-age=86400'); // 24 hours
    next();
  }, express.static(UPLOAD_DIR));
};