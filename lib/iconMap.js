import {
  Wheat,
  Leaf,
  Sun,
  Trees,
  Sprout,
  Award,
  Users,
  TrendingUp,
  Heart,
  Truck,
  Package,
  CheckCircle,
  ShieldCheck,
  MapPin,
  Flower2,
} from 'lucide-react';

export const ICON_MAP = {
  Wheat,
  Leaf,
  Sun,
  Trees,
  Sprout,
  Flower2,
  Award,
  Users,
  TrendingUp,
  Heart,
  Truck,
  Package,
  CheckCircle,
  ShieldCheck,
  MapPin,
};

export const SHOWCASE_ICON_OPTIONS = [
  { value: 'Wheat', label: 'Espiga / Trigo' },
  { value: 'Leaf', label: 'Hoja / Maíz' },
  { value: 'Sun', label: 'Sol / Girasol' },
  { value: 'Trees', label: 'Cultivo / Soja' },
  { value: 'Sprout', label: 'Brote / Semilla' },
  { value: 'Flower2', label: 'Flor / Pastura' },
  { value: 'Award', label: 'Sello de Calidad' },
  { value: 'ShieldCheck', label: 'Certificación' },
];

export function getIconComponent(name, fallback = Sprout) {
  return ICON_MAP[name] || fallback;
}
