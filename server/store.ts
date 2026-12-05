import crypto from 'node:crypto';
import mongoose from 'mongoose';
import {
  calculateQuotePricing,
  type OrderStatus,
  type QuoteSubmissionPayload,
  type StoredOrderQuote,
} from '../src/shared/pricing.ts';
import { AdminConfigModel, OrderQuoteModel } from './models/OrderQuote.ts';

let mongoConnected = false;
let claimedPasswordHashMemory: string | null = null;

// Seeded hospitality inquiries used only when MONGODB_URI is not configured
const memoryQuotes: StoredOrderQuote[] = [
  {
    _id: 'seed-vlr-101',
    referenceCode: 'VLR-2026-1041',
    businessName: 'The Velvet Roast Cafe',
    contactName: 'Rhea Deshmukh',
    phone: '+91 98204 71290',
    city: 'Mumbai',
    bottleSize: '500ml',
    bottleStyle: 'Premium Glass',
    templateName: 'Minimalist Luxury',
    brandText: 'The Velvet Roast Cafe',
    tagline: 'Bandra West · Artisanal Roastery',
    bgColor: '#FAF8F3',
    textColor: '#0C1322',
    fontStyle: 'serif',
    includeQr: true,
    logoData: null,
    logoScale: 1,
    quantity: 1000,
    estimatedPricePerBottleINR: 52,
    totalEstimatedINR: 52000,
    status: 'Proof Sent',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  },
  {
    _id: 'seed-vlr-102',
    referenceCode: 'VLR-2026-1042',
    businessName: 'Noir Courtyard Kitchen',
    contactName: 'Vikramaditya Kapoor',
    phone: '+91 98110 34901',
    city: 'New Delhi',
    bottleSize: '1L',
    bottleStyle: 'Matte Black',
    templateName: 'Modern Bold',
    brandText: 'NOIR COURTYARD',
    tagline: 'Mehrauli · Fine Dining',
    bgColor: '#0C1322',
    textColor: '#F5EFE3',
    fontStyle: 'display',
    includeQr: true,
    logoData: null,
    logoScale: 1,
    quantity: 2500,
    estimatedPricePerBottleINR: 34,
    totalEstimatedINR: 85000,
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
];

export async function initDatabase(): Promise<{ connected: boolean; mode: 'mongodb' | 'memory' }> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.info('[Vellora] MONGODB_URI is not set. Running with in-memory quote storage.');
    mongoConnected = false;
    return { connected: false, mode: 'memory' };
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoConnected = true;
    console.info('[Vellora] Connected to MongoDB.');
    return { connected: true, mode: 'mongodb' };
  } catch (err) {
    mongoConnected = false;
    const message = err instanceof Error ? err.message : 'Unknown connection error';
    console.error(`[Vellora] MongoDB connection failed (${message}). Falling back to in-memory store.`);
    return { connected: false, mode: 'memory' };
  }
}

export function getStorageMode(): 'mongodb' | 'memory' {
  return mongoConnected && mongoose.connection.readyState === 1 ? 'mongodb' : 'memory';
}

function generateReferenceCode(): string {
  const num = crypto.randomInt(1000, 9999);
  return `VLR-${new Date().getFullYear()}-${num}`;
}

export async function createOrderQuote(payload: QuoteSubmissionPayload): Promise<StoredOrderQuote> {
  const pricing = calculateQuotePricing({
    bottleSize: payload.bottleSize,
    bottleStyle: payload.bottleStyle,
    quantity: payload.quantity,
  });

  const referenceCode = generateReferenceCode();

  if (getStorageMode() === 'mongodb') {
    const doc = await OrderQuoteModel.create({
      referenceCode,
      ...payload,
      estimatedPricePerBottleINR: pricing.unitPriceINR,
      totalEstimatedINR: pricing.totalINR,
      status: 'Pending',
    });

    return {
      _id: String(doc._id),
      referenceCode: doc.referenceCode,
      businessName: doc.businessName,
      contactName: doc.contactName,
      phone: doc.phone,
      city: doc.city,
      bottleSize: doc.bottleSize,
      bottleStyle: doc.bottleStyle,
      templateName: doc.templateName,
      brandText: doc.brandText,
      tagline: doc.tagline,
      bgColor: doc.bgColor,
      textColor: doc.textColor,
      fontStyle: doc.fontStyle,
      includeQr: doc.includeQr,
      logoData: doc.logoData,
      logoScale: doc.logoScale,
      quantity: doc.quantity,
      estimatedPricePerBottleINR: doc.estimatedPricePerBottleINR,
      totalEstimatedINR: doc.totalEstimatedINR,
      status: doc.status,
      createdAt: doc.createdAt.toISOString(),
    };
  }

  const record: StoredOrderQuote = {
    _id: crypto.randomUUID(),
    referenceCode,
    ...payload,
    estimatedPricePerBottleINR: pricing.unitPriceINR,
    totalEstimatedINR: pricing.totalINR,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };

  memoryQuotes.unshift(record);
  return record;
}

export async function listOrderQuotes(): Promise<StoredOrderQuote[]> {
  if (getStorageMode() === 'mongodb') {
    const docs = await OrderQuoteModel.find().sort({ createdAt: -1 }).limit(200).lean();
    return docs.map((doc) => ({
      _id: String(doc._id),
      referenceCode: doc.referenceCode,
      businessName: doc.businessName,
      contactName: doc.contactName,
      phone: doc.phone,
      city: doc.city,
      bottleSize: doc.bottleSize,
      bottleStyle: doc.bottleStyle,
      templateName: doc.templateName,
      brandText: doc.brandText,
      tagline: doc.tagline,
      bgColor: doc.bgColor,
      textColor: doc.textColor,
      fontStyle: doc.fontStyle,
      includeQr: Boolean(doc.includeQr),
      logoData: doc.logoData ?? null,
      logoScale: doc.logoScale ?? 1,
      quantity: doc.quantity,
      estimatedPricePerBottleINR: doc.estimatedPricePerBottleINR,
      totalEstimatedINR: doc.totalEstimatedINR,
      status: doc.status,
      createdAt: new Date(doc.createdAt).toISOString(),
    }));
  }

  return [...memoryQuotes];
}

export async function updateOrderQuoteStatus(
  id: string,
  status: OrderStatus
): Promise<StoredOrderQuote | null> {
  if (getStorageMode() === 'mongodb') {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }
    const updated = await OrderQuoteModel.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    ).lean();
    if (!updated) return null;
    return {
      _id: String(updated._id),
      referenceCode: updated.referenceCode,
      businessName: updated.businessName,
      contactName: updated.contactName,
      phone: updated.phone,
      city: updated.city,
      bottleSize: updated.bottleSize,
      bottleStyle: updated.bottleStyle,
      templateName: updated.templateName,
      brandText: updated.brandText,
      tagline: updated.tagline,
      bgColor: updated.bgColor,
      textColor: updated.textColor,
      fontStyle: updated.fontStyle,
      includeQr: Boolean(updated.includeQr),
      logoData: updated.logoData ?? null,
      logoScale: updated.logoScale ?? 1,
      quantity: updated.quantity,
      estimatedPricePerBottleINR: updated.estimatedPricePerBottleINR,
      totalEstimatedINR: updated.totalEstimatedINR,
      status: updated.status,
      createdAt: new Date(updated.createdAt).toISOString(),
    };
  }

  const target = memoryQuotes.find((q) => q._id === id);
  if (!target) return null;
  target.status = status;
  return { ...target };
}

export async function getClaimedAdminHash(): Promise<string | null> {
  if (getStorageMode() === 'mongodb') {
    const doc = await AdminConfigModel.findOne({ key: 'admin_passcode' }).lean();
    return doc?.passwordHash ?? null;
  }
  return claimedPasswordHashMemory;
}

export async function saveClaimedAdminHash(passwordHash: string): Promise<boolean> {
  if (getStorageMode() === 'mongodb') {
    try {
      await AdminConfigModel.create({
        key: 'admin_passcode',
        passwordHash,
      });
      return true;
    } catch {
      return false;
    }
  }
  if (claimedPasswordHashMemory) {
    return false;
  }
  claimedPasswordHashMemory = passwordHash;
  return true;
}
