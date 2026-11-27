import mongoose, { Document, Schema } from 'mongoose';

export interface IRiskMetric extends Document {
  region: string;
  country: string;
  coordinates: [number, number]; // [lat, lng]
  geoPoint?: {
    type: 'Point';
    coordinates: [number, number];
  };
  compositeRiskScore: number; // 0 - 100
  category: 'Critical' | 'High' | 'Moderate' | 'Low';
  primaryHazard: 'flood' | 'wildfire' | 'earthquake' | 'cyclone' | 'landslide' | 'severe_weather';
  factors: {
    environmental: number; // 0 - 100
    populationDensity: number; // 0 - 100
    infrastructureVulnerability: number; // 0 - 100
    earlyWarningCoverage: number; // 0 - 100
  };
  trend: 'increasing' | 'stable' | 'decreasing';
  alertCount: number;
  updatedAt: Date;
}

const RiskMetricSchema = new Schema<IRiskMetric>(
  {
    region: { type: String, required: true, trim: true },
    country: { type: String, required: true },
    coordinates: { type: [Number], required: true },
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
    compositeRiskScore: { type: Number, required: true, min: 0, max: 100, index: true },
    category: {
      type: String,
      required: true,
      enum: ['Critical', 'High', 'Moderate', 'Low'],
      index: true
    },
    primaryHazard: {
      type: String,
      required: true,
      enum: ['flood', 'wildfire', 'earthquake', 'cyclone', 'landslide', 'severe_weather']
    },
    factors: {
      environmental: { type: Number, default: 50 },
      populationDensity: { type: Number, default: 50 },
      infrastructureVulnerability: { type: Number, default: 50 },
      earlyWarningCoverage: { type: Number, default: 50 }
    },
    trend: {
      type: String,
      enum: ['increasing', 'stable', 'decreasing'],
      default: 'stable'
    },
    alertCount: { type: Number, default: 0 },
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

RiskMetricSchema.pre('save', function (next) {
  if (this.coordinates && this.coordinates.length === 2) {
    this.geoPoint = {
      type: 'Point',
      coordinates: [this.coordinates[1], this.coordinates[0]]
    };
  }
  next();
});

RiskMetricSchema.index({ geoPoint: '2dsphere' });
RiskMetricSchema.index({ category: 1, compositeRiskScore: -1 });

export const RiskMetric = mongoose.model<IRiskMetric>('RiskMetric', RiskMetricSchema);
