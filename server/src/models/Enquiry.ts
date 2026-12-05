import { Schema, model, type InferSchemaType } from 'mongoose';
import { FORMATS, INTENTS, ONLINE_FORMATS, PREFERRED_TIMES } from '../validators/enquiry.js';

export const ENQUIRY_STATUSES = ['new', 'contacted', 'enrolled', 'closed'] as const;

const enquirySchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    phone: { type: String, required: true, maxlength: 16 },
    email: { type: String, maxlength: 120 },
    format: { type: String, enum: FORMATS, required: true },
    onlineFormat: { type: String, enum: ONLINE_FORMATS },
    program: { type: String, maxlength: 80 },
    preferredTime: { type: String, enum: PREFERRED_TIMES },
    startDate: { type: String },
    intent: { type: String, enum: INTENTS, default: 'enquiry' },
    message: { type: String, maxlength: 1500 },
    consent: { type: Boolean, required: true },
    source: { type: String, maxlength: 200 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'new' },
    /** Salted SHA-256 of the client IP, for abuse analysis without storing the IP itself. */
    ipHash: { type: String },
  },
  { timestamps: true, versionKey: false },
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ phone: 1, format: 1, createdAt: -1 });

export type EnquiryDoc = InferSchemaType<typeof enquirySchema>;
export const Enquiry = model('Enquiry', enquirySchema);
