export type Gender = 'male' | 'female';

export type Layer = {
  name: string;               // folder name
  files: { file: string; w: number }[]; // filename + weight (rarity)
};

export const LAYER_ORDER: string[] = ['background', 'skin', 'eyes', 'hair', 'accessory'];

export const TRAITS: Record<Gender, Record<string, Layer>> = {
  male: {
    background: { name: 'background', files: [
      { file: 'bg_blue.png', w: 30 }, { file: 'bg_purple.png', w: 20 }, { file: 'bg_gold.png', w: 5 }
    ]},
    skin: { name: 'skin', files: [
      { file: 'skin_1.png', w: 30 }, { file: 'skin_2.png', w: 30 }, { file: 'skin_3.png', w: 20 }
    ]},
    eyes: { name: 'eyes', files: [
      { file: 'eyes_normal.png', w: 45 }, { file: 'eyes_smile.png', w: 35 }, { file: 'eyes_laser.png', w: 5 }
    ]},
    hair: { name: 'hair', files: [
      { file: 'hair_short.png', w: 40 }, { file: 'hair_buzz.png', w: 30 }, { file: 'hair_mohawk.png', w: 10 }
    ]},
    accessory: { name: 'accessory', files: [
      { file: 'none.png', w: 60 }, { file: 'glasses_round.png', w: 20 }, { file: 'earring.png', w: 10 }
    ]},
  },
  female: {
    background: { name: 'background', files: [
      { file: 'bg_pink.png', w: 30 }, { file: 'bg_teal.png', w: 20 }, { file: 'bg_gold.png', w: 5 }
    ]},
    skin: { name: 'skin', files: [
      { file: 'skin_1.png', w: 30 }, { file: 'skin_2.png', w: 30 }, { file: 'skin_3.png', w: 20 }
    ]},
    eyes: { name: 'eyes', files: [
      { file: 'eyes_normal.png', w: 45 }, { file: 'eyes_smile.png', w: 35 }, { file: 'eyes_stars.png', w: 5 }
    ]},
    hair: { name: 'hair', files: [
      { file: 'hair_long.png', w: 40 }, { file: 'hair_bob.png', w: 30 }, { file: 'hair_bangs.png', w: 15 }
    ]},
    accessory: { name: 'accessory', files: [
      { file: 'none.png', w: 60 }, { file: 'glasses_cat.png', w: 15 }, { file: 'earring.png', w: 10 }
    ]},
  },
};