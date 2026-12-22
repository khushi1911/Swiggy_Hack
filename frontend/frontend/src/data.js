export const BRAND = 'CampusCrave';

export const ZONES = [
  { id: 1, name: 'Main Gate', hint: 'Under the clock arch', walk: '6 min' },
  { id: 2, name: 'Library Lawn', hint: 'Bench row by the stairs', walk: '2 min' },
  { id: 3, name: 'Hostel Block C', hint: 'Ground floor lobby', walk: '1 min' },
];
export const SLOTS = [
  { id: 1, name: 'Snack break', time: '5:30 – 6:00 PM' },
  { id: 2, name: 'Evening drop', time: '7:30 – 8:00 PM' },
  { id: 3, name: 'Night owl', time: '10:30 – 11:00 PM' },
];

export const CUISINES = [
  { name: 'South Indian', art: 'dosa' }, { name: 'Biryani', art: 'biryani' },
  { name: 'Chinese', art: 'noodles' }, { name: 'Pizza', art: 'pizza' },
  { name: 'Burgers', art: 'burger' }, { name: 'Chai & Snacks', art: 'chai' },
  { name: 'Healthy', art: 'salad' },
];

export const RESTAURANTS = [
  { id: 1, name: 'Dosa Junction', cuisine: 'South Indian', art: 'dosa', tone: '#FFEED6', rating: 4.6, mins: 25, forTwo: 180, veg: true, desc: 'Crisp dosas, soft idlis, filter coffee', open: true },
  { id: 2, name: 'Biryani Adda', cuisine: 'Biryani', art: 'biryani', tone: '#FDE3D3', rating: 4.4, mins: 35, forTwo: 320, veg: false, desc: 'Dum biryani by the handi', open: true },
  { id: 3, name: 'Wok This Way', cuisine: 'Chinese', art: 'noodles', tone: '#E3F1EC', rating: 4.2, mins: 30, forTwo: 260, veg: false, desc: 'Hakka noodles and steamed momos', open: true },
  { id: 4, name: 'Slice Society', cuisine: 'Pizza', art: 'pizza', tone: '#FFF2C9', rating: 4.3, mins: 40, forTwo: 400, veg: true, desc: 'Thin crust, all-vegetarian kitchen', open: true },
  { id: 5, name: 'The Bun Lab', cuisine: 'Burgers', art: 'burger', tone: '#FBE7DC', rating: 4.1, mins: 25, forTwo: 280, veg: false, desc: 'Smash burgers and peri-peri fries', open: true },
  { id: 6, name: 'Tapri Stories', cuisine: 'Chai & Snacks', art: 'chai', tone: '#F3E6DA', rating: 4.7, mins: 15, forTwo: 120, veg: true, desc: 'Cutting chai, bun maska, maggi', open: true },
  { id: 7, name: 'Green Bowl Co.', cuisine: 'Healthy', art: 'salad', tone: '#E4F3DC', rating: 4.5, mins: 20, forTwo: 300, veg: true, desc: 'Salads, wraps and fruit bowls', open: true },
];

let id = 100;
const item = (rid, name, price, category, veg, art, desc, best) => ({ id: ++id, rid, name, price, category, veg, art, desc, best: !!best, available: true });
export const MENU = [
  item(1, 'Masala Dosa', 80, 'Dosas', true, 'dosa', 'Potato masala, two chutneys, sambar', true),
  item(1, 'Ghee Roast Dosa', 110, 'Dosas', true, 'dosa', 'Paper-thin and crackling'),
  item(1, 'Idli Vada Plate', 70, 'Tiffin', true, 'idli', 'Two idlis, one vada', true),
  item(1, 'Curd Rice', 75, 'Meals', true, 'thali', 'Tempered with mustard and curry leaf'),
  item(1, 'Filter Coffee', 35, 'Drinks', true, 'chai', 'Strong, in a steel tumbler'),
  item(2, 'Chicken Dum Biryani', 180, 'Biryani', false, 'biryani', 'Raita and salan included', true),
  item(2, 'Paneer Biryani', 160, 'Biryani', true, 'biryani', 'Charred paneer, saffron rice'),
  item(2, 'Egg Biryani', 140, 'Biryani', false, 'biryani', 'Two boiled eggs'),
  item(2, 'Chicken 65', 150, 'Starters', false, 'momos', 'Fried with curry leaves'),
  item(2, 'Double ka Meetha', 70, 'Dessert', true, 'dessert', 'Warm bread pudding'),
  item(3, 'Veg Hakka Noodles', 110, 'Noodles', true, 'noodles', 'Wok-tossed, lots of crunch', true),
  item(3, 'Chicken Noodles', 140, 'Noodles', false, 'noodles', 'Smoky and peppery'),
  item(3, 'Veg Momos', 90, 'Momos', true, 'momos', 'Eight pieces, red chutney', true),
  item(3, 'Chilli Paneer', 150, 'Starters', true, 'salad', 'Dry, with peppers'),
  item(4, 'Margherita', 199, 'Pizza', true, 'pizza', 'Tomato, mozzarella, basil', true),
  item(4, 'Farmhouse', 259, 'Pizza', true, 'pizza', 'Onion, capsicum, mushroom, corn'),
  item(4, 'Garlic Bread', 99, 'Sides', true, 'fries', 'With cheese dip'),
  item(5, 'Aloo Tikki Smash', 99, 'Burgers', true, 'burger', 'Crisp patty, mint mayo'),
  item(5, 'Chicken Smash', 169, 'Burgers', false, 'burger', 'Double patty, house sauce', true),
  item(5, 'Peri Peri Fries', 89, 'Sides', true, 'fries', 'Shaken with spice mix', true),
  item(6, 'Cutting Chai', 20, 'Chai', true, 'chai', 'Ginger and cardamom', true),
  item(6, 'Bun Maska', 45, 'Snacks', true, 'burger', 'Soft bun, salted butter'),
  item(6, 'Cheese Maggi', 70, 'Snacks', true, 'noodles', 'The 11 PM classic', true),
  item(7, 'Sprout Salad', 120, 'Bowls', true, 'salad', 'Lemon and black salt', true),
  item(7, 'Paneer Wrap', 140, 'Wraps', true, 'roll', 'Whole wheat, mint yoghurt'),
  item(7, 'Fruit Bowl', 100, 'Bowls', true, 'dessert', 'Whatever is in season'),
];

export const CLASSMATES = ['Aarav', 'Diya', 'Kabir', 'Meera', 'Rohan', 'Sana', 'Vikram', 'Ananya', 'Ishaan', 'Priya'];

/* Mirrors calculate_delivery_fee() in backend/app/api/routes/orders.py */
export const feeFor = (n) => (n >= 10 ? 0 : n >= 5 ? 10 : 25);
export const MIN_ORDERS = 10;

export const STATUSES = ['placed', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered'];
export const STATUS_LABEL = { placed: 'Order placed', accepted: 'Restaurant accepted', preparing: 'Being prepared', ready: 'Packed and ready', picked_up: 'On the way', delivered: 'Delivered to drop-zone' };

/* Sample history so the analytics screens have something to show */
export const HISTORY = {
  dishes: { 101: 214, 106: 188, 121: 241, 111: 132, 115: 97, 113: 156, 119: 104, 103: 88, 123: 143, 120: 91 },
  restaurants: { 1: [412, 58300], 2: [298, 71200], 3: [266, 39800], 4: [141, 36900], 5: [189, 33100], 6: [521, 27400], 7: [104, 15600] },
  hours: [['11a', 34], ['12p', 92], ['1p', 148], ['2p', 71], ['3p', 39], ['4p', 58], ['5p', 121], ['6p', 104], ['7p', 133], ['8p', 186], ['9p', 112], ['10p', 139], ['11p', 77]],
  slots: { 1: 402, 2: 913, 3: 616 },
};
