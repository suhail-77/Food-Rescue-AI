import cookedMealsImg from '../assets/images/food/cooked-meals.jpg'
import bakeryBreadImg from '../assets/images/food/bakery-bread.jpg'
import freshProduceImg from '../assets/images/food/fresh-produce.png'
import packagedDryGoodsImg from '../assets/images/food/packaged-dry-goods.jpg'
import applesImg from '../assets/images/food/apples.jpg'
import lentilsPantryImg from '../assets/images/food/lentils-pantry.jpg'
import heroVolunteersImg from '../assets/images/hero/hero-volunteers.png'
import communityKitchenImg from '../assets/images/volunteers/community-kitchen.png'
import handoverBoxesImg from '../assets/images/volunteers/handover-boxes.png'

export const DONATION_CATEGORIES = [
  {
    name: 'Cooked Meals',
    description: 'Prepared hot or chilled meals ready for immediate distribution.',
    image: cookedMealsImg,
    alt: 'Freshly prepared cooked rice and side dishes in a serving bowl',
  },
  {
    name: 'Bakery & Bread',
    description: 'Artisan loaves, rolls, and day-fresh baked goods from local bakeries.',
    image: bakeryBreadImg,
    alt: 'Freshly baked artisan sourdough bread loaf',
  },
  {
    name: 'Fresh Produce',
    description: 'Seasonal fruits, vegetables, and farm-fresh harvest crates.',
    image: freshProduceImg,
    alt: 'Wooden crates filled with fresh surplus vegetables and produce',
  },
  {
    name: 'Packaged Dry Goods',
    description: 'Sealed grains, lentils, rice, pasta, and shelf-stable pantry items.',
    image: packagedDryGoodsImg,
    alt: 'Organized dry goods including bulk grains, legumes, and rice',
  },
]

export const CATEGORY_IMAGE_MAP = {
  'Cooked Meals': cookedMealsImg,
  'Bakery & Bread': bakeryBreadImg,
  'Fresh Produce': freshProduceImg,
  'Packaged Dry Goods': packagedDryGoodsImg,
  'Dry Goods': packagedDryGoodsImg,
}

const ITEM_KEYWORD_MATCHERS = [
  { keywords: ['apple', 'apples', 'orchard'], image: applesImg },
  { keywords: ['lentil', 'lentils', 'dal', 'legume', 'bean', 'beans'], image: lentilsPantryImg },
  { keywords: ['bread', 'loaf', 'loaves', 'bakery', 'sourdough', 'pastry', 'croissant', 'bun', 'roll'], image: bakeryBreadImg },
  { keywords: ['rice bowl', 'cooked', 'meal', 'meals', 'curry', 'stew', 'soup', 'biryani', 'dinner', 'lunch'], image: cookedMealsImg },
  { keywords: ['pantry', 'dry', 'packaged', 'pasta', 'flour', 'cereal', 'canned', 'grain'], image: packagedDryGoodsImg },
  { keywords: ['pepper', 'produce', 'vegetable', 'vegetables', 'tomato', 'greens', 'salad', 'carrot'], image: freshProduceImg },
]

export const PLATFORM_IMAGES = {
  heroVolunteers: {
    src: heroVolunteersImg,
    alt: 'Community volunteers sorting and packing rescued surplus food',
  },
  communityKitchen: {
    src: communityKitchenImg,
    alt: 'Community kitchen team preparing surplus ingredients into warm meals',
  },
  handoverBoxes: {
    src: handoverBoxesImg,
    alt: 'Volunteer handing over packed food rescue boxes to an NGO partner',
  },
}

export function getCategoryFallbackImage(category) {
  return CATEGORY_IMAGE_MAP[category] || freshProduceImg
}

export function getDonationImage(donation) {
  if (donation && typeof donation.imageUrl === 'string' && donation.imageUrl.trim()) {
    return donation.imageUrl.trim()
  }
  const itemText = String(donation?.foodItem || '').toLowerCase()
  for (const matcher of ITEM_KEYWORD_MATCHERS) {
    if (matcher.keywords.some((kw) => itemText.includes(kw))) {
      return matcher.image
    }
  }
  return getCategoryFallbackImage(donation?.category)
}
