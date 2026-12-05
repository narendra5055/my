import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { BottleSize, BottleStyle, FontStyle, OrderStatus } from '../../src/shared/pricing.ts';

export interface OrderQuoteDocument extends Document {
  referenceCode: string;
  businessName: string;
  contactName: string;
  phone: string;
  city: string;
  bottleSize: BottleSize;
  bottleStyle: BottleStyle;
  templateName: string;
  brandText: string;
  tagline: string;
  bgColor: string;
  textColor: string;
  fontStyle: FontStyle;
  includeQr: boolean;
  logoData: string | null;
  logoScale: number;
  quantity: number;
  estimatedPricePerBottleINR: number;
  totalEstimatedINR: number;
  status: OrderStatus;
  createdAt: Date;
}

const OrderQuoteSchema = new Schema<OrderQuoteDocument>(
  {
    referenceCode: { type: String, required: true, trim: true, index: true },
    businessName: { type: String, required: true, trim: true, maxlength: 100 },
    contactName: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    city: { type: String, required: true, trim: true, maxlength: 60 },
    bottleSize: {
      type: String,
      required: true,
      enum: ['250ml', '500ml', '1L'],
    },
    bottleStyle: {
      type: String,
      required: true,
      enum: ['Clear PET', 'Matte Black', 'Premium Glass'],
    },
    templateName: { type: String, required: true, trim: true, maxlength: 60 },
    brandText: { type: String, required: true, trim: true, maxlength: 60 },
    tagline: { type: String, default: '', trim: true, maxlength: 80 },
    bgColor: { type: String, required: true, trim: true },
    textColor: { type: String, required: true, trim: true },
    fontStyle: {
      type: String,
      required: true,
      enum: ['serif', 'sans', 'display'],
    },
    includeQr: { type: Boolean, default: false },
    logoData: { type: String, default: null },
    logoScale: { type: Number, default: 1 },
    quantity: { type: Number, required: true, min: 500 },
    estimatedPricePerBottleINR: { type: Number, required: true, min: 1 },
    totalEstimatedINR: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['Pending', 'Proof Sent', 'In Production', 'Delivered'],
      default: 'Pending',
    },
    createdAt: { type: Date, default: Date.now },
  },
  {
    versionKey: false,
  }
);

export const OrderQuoteModel: Model<OrderQuoteDocument> =
  (mongoose.models.OrderQuote as Model<OrderQuoteDocument>) ||
  mongoose.model<OrderQuoteDocument>('OrderQuote', OrderQuoteSchema);

export interface AdminConfigDocument extends Document {
  key: string;
  passwordHash: string;
  updatedAt: Date;
}

const AdminConfigSchema = new Schema<AdminConfigDocument>(
  {
    key: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export const AdminConfigModel: Model<AdminConfigDocument> =
  (mongoose.models.AdminConfig as Model<AdminConfigDocument>) ||
  mongoose.model<AdminConfigDocument>('AdminConfig', AdminConfigSchema);
