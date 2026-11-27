import mongoose, { Document, Schema } from 'mongoose';

export type ReportStatus = 'unverified' | 'verified' | 'resolved' | 'rejected';

export interface ICommunityReport extends Document {
  title: string;
  incidentType: string;
  description: string;
  location: {
    name: string;
    address?: string;
    coordinates: [number, number]; // [lat, lng]
  };
  geoPoint?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  imageUrl?: string;
  reporterName?: string;
  reporterContact?: string;
  status: ReportStatus;
  urgency: 'critical' | 'high' | 'medium' | 'low';
  verifiedBy?: string;
  verificationNotes?: string;
  associatedDisasterId?: mongoose.Types.ObjectId;
  reportedAt: Date;
  updatedAt: Date;
}

const CommunityReportSchema = new Schema<ICommunityReport>(
  {
    title: { type: String, required: true, trim: true },
    incidentType: {
      type: String,
      required: true,
      enum: ['flood', 'wildfire', 'earthquake', 'cyclone', 'landslide', 'severe_weather', 'other'],
      index: true
    },
    description: { type: String, required: true },
    location: {
      name: { type: String, required: true },
      address: { type: String, default: '' },
      coordinates: { type: [Number], required: true } // [lat, lng]
    },
    geoPoint: {
      type: {
        type: String,
        enum: ['Point']
      },
      coordinates: {
        type: [Number],
        default: undefined
      }
    },
    imageUrl: { type: String, default: '' },
    reporterName: { type: String, default: 'Anonymous Citizen' },
    reporterContact: { type: String, default: '' },
    status: {
      type: String,
      enum: ['unverified', 'verified', 'resolved', 'rejected'],
      default: 'unverified',
      index: true
    },
    urgency: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low'],
      default: 'medium'
    },
    verifiedBy: { type: String, default: '' },
    verificationNotes: { type: String, default: '' },
    associatedDisasterId: { type: Schema.Types.ObjectId, ref: 'Disaster' },
    reportedAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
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

CommunityReportSchema.pre('save', function (next) {
  if (this.location && this.location.coordinates && this.location.coordinates.length === 2) {
    this.geoPoint = {
      type: 'Point',
      coordinates: [this.location.coordinates[1], this.location.coordinates[0]]
    };
  }
  next();
});

CommunityReportSchema.index({ geoPoint: '2dsphere' });
CommunityReportSchema.index({ status: 1, incidentType: 1, reportedAt: -1 });

export const CommunityReport = mongoose.model<ICommunityReport>('CommunityReport', CommunityReportSchema);
