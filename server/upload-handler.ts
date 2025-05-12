import { Request, Response, NextFunction } from 'express';
import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { db } from './db';
import { transactions } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Configure multer memory storage for file uploads (temporary)
const storage = multer.memoryStorage();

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

// Function to create a base64 data URL from file buffer
const createDataUrl = (file: Express.Multer.File): string => {
  return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
};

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
        return res.status(400).json({ error: 'Transaction ID is required' });
      }
      
      // Create a unique receipt identifier
      const receiptId = uuidv4();
      
      // Store the file data as a data URL (Base64 encoded)
      // For a production app, this would be replaced with a bucket storage API call
      const dataUrl = createDataUrl(req.file);
      
      // In a real implementation, you would use something like:
      // const bucketUrl = await bucketStorage.uploadFile(req.file.buffer, {
      //   fileName: `${receiptId}${path.extname(req.file.originalname)}`,
      //   contentType: req.file.mimetype,
      //   folder: 'receipts'
      // });
      
      // Update transaction with receipt image URL
      // For now, we're using a data URL as placeholder for bucket URL
      const receiptImageUrl = dataUrl;
      
      // Update transaction in database
      await db.update(transactions)
        .set({ receiptImageUrl })
        .where(eq(transactions.id, parseInt(transactionId)));
      
      // Return success response
      res.status(200).json({
        message: 'Receipt uploaded successfully',
        receiptImageUrl,
        receiptId
      });
    } catch (error) {
      console.error('Error in receipt upload:', error);
      res.status(500).json({ error: 'Failed to process receipt upload' });
    }
  });
};

// Since we're using data URLs for now, we don't need to serve static files
// In a production app with bucket storage, this wouldn't be necessary
export const serveUploads = (app: any) => {
  // This function is now a placeholder for future configuration
  // No static file serving needed for data URLs
  console.log('Receipt upload handler configured for data URLs (bucket storage simulation)');
};