import mongoose, { Document, Schema } from 'mongoose';

export type ResourceCategory = 
  | 'hospital' 
  | 'shelter' 
  | 'fire_station' 
  | 'police' 
  | 'relief_center' 
  | 'airdrop_hub';

export type ResourceStatus = 'operational' | 'near_capacity' | 'full' | 'offline';

export interface IResource extends Document {
  name: string;
  category: ResourceCategory;
  location: {
    name: string;
    address: string;
    coordinates: [number, number]; // [lat, lng]
    distanceKm: number;
  };
  geoPoint?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  status: ResourceStatus;
  capacity: {
    current: number;
    max: number;
  };
  contact: {
    phone: string;
    emergencyHotline: string;
    coordinator: string;
  };
  services: string[];
  supplyStock: {
    medical: 'adequate' | 'critical' | 'depleted';
    rations: 'adequate' | 'critical' | 'depleted';
    water: 'adequate' | 'critical' | 'depleted';
  };
  updatedAt: Date;
}

const ResourceSchema = new Schema<IResource>(
  {
    name: { type: String, required: true, trim: true, index: true },
    category: {
      type: String,
      required: true,
      enum: ['hospital', 'shelter', 'fire_station', 'police', 'relief_center', 'airdrop_hub'],
      index: true
    },
    location: {
      name: { type: String, default: '' },
      address: { type: String, required: true },
      coordinates: { type: [Number], required: true }, // [lat, lng]
      distanceKm: { type: Number, default: 0 }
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
    status: {
      type: String,
      required: true,
      enum: ['operational', 'near_capacity', 'full', 'offline'],
      default: 'operational',
      index: true
    },
    capacity: {
      current: { type: Number, default: 0 },
      max: { type: Number, required: true, default: 100 }
    },
    contact: {
      phone: { type: String, default: '' },
      emergencyHotline: { type: String, required: true },
      coordinator: { type: String, default: '' }
    },
    services: [{ type: String }],
    supplyStock: {
      medical: { type: String, enum: ['adequate', 'critical', 'depleted'], default: 'adequate' },
      rations: { type: String, enum: ['adequate', 'critical', 'depleted'], default: 'adequate' },
      water: { type: String, enum: ['adequate', 'critical', 'depleted'], default: 'adequate' }
    },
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

ResourceSchema.pre('save', function (next) {
  if (this.location && this.location.coordinates && this.location.coordinates.length === 2) {
    this.geoPoint = {
      type: 'Point',
      coordinates: [this.location.coordinates[1], this.location.coordinates[0]]
    };
  }
  next();
});

ResourceSchema.index({ geoPoint: '2dsphere' });
ResourceSchema.index({ category: 1, status: 1 });

export const Resource = mongoose.model<IResource>('Resource', ResourceSchema);
