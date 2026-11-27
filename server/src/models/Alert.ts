import mongoose, { Document, Schema } from 'mongoose';

export type AlertSeverity = 'critical' | 'warning' | 'advisory' | 'info';

export interface IAlert extends Document {
  headline: string;
  severity: AlertSeverity;
  targetArea: string;
  disasterType: string;
  instructions: string[];
  broadcastTime: Date;
  expiresAt: Date;
  active: boolean;
  issuedBy: string;
}

const AlertSchema = new Schema<IAlert>(
  {
    headline: { type: String, required: true, trim: true },
    severity: {
      type: String,
      required: true,
      enum: ['critical', 'warning', 'advisory', 'info'],
      default: 'warning',
      index: true
    },
    targetArea: { type: String, required: true },
    disasterType: {
      type: String,
      required: true,
      enum: ['flood', 'wildfire', 'earthquake', 'cyclone', 'landslide', 'severe_weather']
    },
    instructions: [{ type: String, required: true }],
    broadcastTime: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    active: { type: Boolean, default: true, index: true },
    issuedBy: { type: String, required: true }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id ? ret._id.toString() : ret.id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

AlertSchema.index({ active: 1, severity: 1, expiresAt: 1 });

export const Alert = mongoose.model<IAlert>('Alert', AlertSchema);
