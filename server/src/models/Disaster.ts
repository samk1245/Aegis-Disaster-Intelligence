import mongoose, { Document, Schema } from 'mongoose';

export type DisasterType = 
  | 'flood' 
  | 'wildfire' 
  | 'earthquake' 
  | 'cyclone' 
  | 'landslide' 
  | 'severe_weather';

export type SeverityLevel = 'critical' | 'high' | 'moderate' | 'low';

export type IncidentStatus = 
  | 'active' 
  | 'evacuating' 
  | 'contained' 
  | 'monitoring' 
  | 'resolved';

export type TriageStatus = 'verified' | 'unverified' | 'triaged' | 'in_progress';

export interface IDisaster extends Document {
  title: string;
  type: DisasterType;
  severity: SeverityLevel;
  status: IncidentStatus;
  triageStatus: TriageStatus;
  location: {
    name: string;
    region: string;
    country: string;
    coordinates: [number, number]; // [lat, lng]
    radiusKm: number;
    elevationMeters?: number;
  };
  geoPoint?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat] for GeoJSON
  };
  impact: {
    affectedPopulation: number;
    displacedCount: number;
    casualties: number;
    injured: number;
    infrastructureRisk: 'extreme' | 'high' | 'moderate' | 'low';
  };
  telemetry: {
    windSpeedKph?: number;
    gustKph?: number;
    magnitude?: number;
    depthKm?: number;
    waterLevelMeters?: number;
    containmentPercentage?: number;
    airQualityIndex?: number;
    rainfallMm?: number;
    temperatureC?: number;
    humidity?: number;
  };
  description: string;
  aiSummary: string;
  threatScore: number; // 0 - 100
  evacuationZones: string[];
  recommendations: string[];
  reportedAt: Date;
  updatedAt: Date;
  source: string;
  verifiedByAgency: string;
  externalId?: string;
  feedProvider?: 'seed' | 'manual' | 'usgs' | 'gdacs' | 'noaa';
}

const DisasterSchema = new Schema<IDisaster>(
  {
    title: { type: String, required: true, trim: true, index: true },
    type: { 
      type: String, 
      required: true, 
      enum: ['flood', 'wildfire', 'earthquake', 'cyclone', 'landslide', 'severe_weather'],
      index: true 
    },
    severity: { 
      type: String, 
      required: true, 
      enum: ['critical', 'high', 'moderate', 'low'],
      index: true 
    },
    status: { 
      type: String, 
      required: true, 
      enum: ['active', 'evacuating', 'contained', 'monitoring', 'resolved'],
      default: 'active',
      index: true 
    },
    triageStatus: { 
      type: String, 
      enum: ['verified', 'unverified', 'triaged', 'in_progress'],
      default: 'verified' 
    },
    location: {
      name: { type: String, required: true },
      region: { type: String, required: true },
      country: { type: String, required: true },
      coordinates: { type: [Number], required: true }, // [lat, lng]
      radiusKm: { type: Number, default: 25 },
      elevationMeters: { type: Number }
    },
    geoPoint: {
      type: {
        type: String,
        enum: ['Point']
      },
      coordinates: {
        type: [Number], // [lng, lat]
        default: undefined
      }
    },
    impact: {
      affectedPopulation: { type: Number, default: 0 },
      displacedCount: { type: Number, default: 0 },
      casualties: { type: Number, default: 0 },
      injured: { type: Number, default: 0 },
      infrastructureRisk: { 
        type: String, 
        enum: ['extreme', 'high', 'moderate', 'low'],
        default: 'moderate' 
      }
    },
    telemetry: {
      windSpeedKph: Number,
      gustKph: Number,
      magnitude: Number,
      depthKm: Number,
      waterLevelMeters: Number,
      containmentPercentage: Number,
      airQualityIndex: Number,
      rainfallMm: Number,
      temperatureC: Number,
      humidity: Number
    },
    description: { type: String, default: '' },
    aiSummary: { type: String, default: '' },
    threatScore: { type: Number, min: 0, max: 100, default: 50, index: true },
    evacuationZones: [{ type: String }],
    recommendations: [{ type: String }],
    reportedAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    source: { type: String, default: 'AGEIS Sensor Network' },
    verifiedByAgency: { type: String, default: 'Disaster Management Authority' },
    externalId: { type: String, trim: true },
    feedProvider: {
      type: String,
      enum: ['seed', 'manual', 'usgs', 'gdacs', 'noaa'],
      default: 'manual'
    }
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

// Populate GeoJSON point from coordinates [lat, lng] -> [lng, lat]
DisasterSchema.pre('save', function (next) {
  if (this.location && this.location.coordinates && this.location.coordinates.length === 2) {
    this.geoPoint = {
      type: 'Point',
      coordinates: [this.location.coordinates[1], this.location.coordinates[0]] // [lng, lat]
    };
  }
  next();
});

DisasterSchema.index({ geoPoint: '2dsphere' });
DisasterSchema.index({ type: 1, severity: 1, status: 1 });
DisasterSchema.index({ externalId: 1 }, { unique: true, sparse: true });

export const Disaster = mongoose.model<IDisaster>('Disaster', DisasterSchema);
