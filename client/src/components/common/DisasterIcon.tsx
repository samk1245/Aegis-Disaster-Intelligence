import React from 'react';
import {
  Activity,
  AlertTriangle,
  Anchor,
  Box,
  CloudLightning,
  Flame,
  HeartPulse,
  Mountain,
  Plane,
  Shield,
  ShieldCheck,
  Waves,
  Wind,
} from 'lucide-react';
import { DisasterType, ResourceCategory } from '../../types/disaster';

export const DisasterTypeIcon: React.FC<{ type: DisasterType; className?: string }> = ({
  type,
  className = 'w-3.5 h-3.5',
}) => {
  switch (type) {
    case 'flood':
      return <Waves className={className} />;
    case 'cyclone':
      return <Wind className={className} />;
    case 'wildfire':
      return <Flame className={className} />;
    case 'earthquake':
      return <Activity className={className} />;
    case 'landslide':
      return <Mountain className={className} />;
    case 'severe_weather':
      return <CloudLightning className={className} />;
    default:
      return <AlertTriangle className={className} />;
  }
};

export const ResourceCategoryIcon: React.FC<{
  category: ResourceCategory;
  className?: string;
}> = ({ category, className = 'w-3.5 h-3.5' }) => {
  switch (category) {
    case 'hospital':
      return <HeartPulse className={className} />;
    case 'shelter':
      return <Shield className={className} />;
    case 'fire_station':
      return <Anchor className={className} />;
    case 'police':
      return <ShieldCheck className={className} />;
    case 'relief_center':
      return <Box className={className} />;
    case 'airdrop_hub':
      return <Plane className={className} />;
  }
};
