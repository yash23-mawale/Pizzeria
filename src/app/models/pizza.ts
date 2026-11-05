export interface Pizza {
  id: string;
  type: 'veg' | 'nonveg';
  price: number | string;
  name: string;
  image: string;
  description: string;
  ingredients: string[];
  topping: string[];
}

