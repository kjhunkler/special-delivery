// Everything the courier can carry. Labels are only for assistive
// technology, the game itself always shows a picture. Recipients are cast
// names. A bulk good is also ordered by the cartload.
const good = (label, value, to, bulk = "") => ({
  label,
  value,
  to: to.split(" "),
  bulk: bulk ? bulk.split(" ") : [],
});

export const goods = {
  letter: good(
    "Letter",
    4,
    "Pearl Sorrel Clay Indigo Barley Flint Juniper Rowan Tor",
  ),
  bread: good("Bread", 5, "Pip Pearl Moss Copper Lark Hazel", "Moss Saffron"),
  flowers: good("Flowers", 5, "Pearl Indigo Mina Lark Dew"),
  cloth: good("Cloth", 7, "Indigo Marigold Lark Fern"),
  pot: good("Clay pot", 6, "Marigold Brioche Dew Pearl", "Saffron Clover"),
  horseshoe: good("Horseshoe", 7, "Colt Flint Barley"),
  potion: good("Potion", 8, "Moss Copper Clover Rusty Rowan"),
  wheat: good("Wheat", 5, "Brioche Hazel Colt", "Saffron Hazel"),
  milk: good("Milk", 6, "Brioche Pip Mina Posy", "Saffron Moss"),
  egg: good("Eggs", 6, "Brioche Pearl Quill Posy"),
  wool: good("Wool", 7, "Indigo Saffron Pearl", "Saffron Clay"),
  mushroom: good("Mushrooms", 8, "Sorrel Brioche Clay"),
  carrot: good("Carrots", 5, "Colt Mina Pip Moss", "Saffron Colt"),
  pumpkin: good("Pumpkin", 6, "Brioche Posy Sorrel Rusty", "Saffron Rusty"),
  apple: good("Apples", 5, "Pip Posy Mina Colt Quill", "Saffron Moss"),
  hay: good("Hay", 5, "Clover Fern Rusty", "Clover Fern"),
  wood: good("Firewood", 9, "Copper Brioche Rowan Reed", "Copper Saffron"),
  berry: good("Berries", 9, "Brioche Pip Posy Rowan Iris"),
  gem: good("Gemstone", 12, "Copper Sorrel Saffron Tor Luma", "Copper Saffron"),
  cheese: good("Cheese", 10, "Brioche Pearl Quill Tor", "Saffron Moss"),
  honey: good("Honey", 8, "Brioche Sorrel Lark Quill"),
};
export const goodIds = Object.keys(goods);

// The task each resident works at, and what comes of it.
export const makers = {
  Quill: "letter",
  Brioche: "bread",
  Marigold: "flowers",
  Saffron: "cloth",
  Clay: "pot",
  Copper: "horseshoe",
  Sorrel: "potion",
  Barley: "wheat",
  Clover: "milk",
  Hazel: "egg",
  Fern: "wool",
  Rusty: "mushroom",
  Poppy: "carrot",
  Russet: "pumpkin",
  Juniper: "apple",
  Colt: "hay",
  Dew: "honey",
  Bram: "wood",
  Willow: "berry",
  Garnet: "gem",
  Edel: "cheese",
  Reed: "wood",
  Iris: "potion",
  Luma: "flowers",
};

export const bagSize = 3;
export const cartSize = 6;
