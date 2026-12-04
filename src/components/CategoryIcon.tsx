import React from 'react';
import {
  House,
  Television,
  IdentificationCard,
  ShieldCheck,
  Receipt,
  FirstAid,
  ShoppingBag,
  Car,
  Sparkle,
} from 'phosphor-react-native';
import { CategoryId } from '../types/models';

interface CategoryIconProps {
  category: CategoryId;
  size?: number;
  color: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  size = 22,
  color,
}) => {
  switch (category) {
    case 'bills':
      return <House size={size} color={color} weight="duotone" />;
    case 'subscriptions':
      return <Television size={size} color={color} weight="duotone" />;
    case 'documents':
      return <IdentificationCard size={size} color={color} weight="duotone" />;
    case 'insurance':
      return <ShieldCheck size={size} color={color} weight="duotone" />;
    case 'warranties':
      return <Receipt size={size} color={color} weight="duotone" />;
    case 'health':
      return <FirstAid size={size} color={color} weight="duotone" />;
    case 'groceries':
      return <ShoppingBag size={size} color={color} weight="duotone" />;
    case 'vehicle':
      return <Car size={size} color={color} weight="duotone" />;
    case 'other':
    default:
      return <Sparkle size={size} color={color} weight="duotone" />;
  }
};
