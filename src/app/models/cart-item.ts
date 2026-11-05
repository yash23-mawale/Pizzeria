export interface SelectedIngredient {
  id: number;
  tname: string;
  price: number;
}

export interface CartItem {
  id: string | number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  type: 'veg' | 'nonveg' | 'custom';
  ingredients?: any[];
  isCustom?: boolean;
  totalPrice?: number;
  customIngredients?: SelectedIngredient[];
}

