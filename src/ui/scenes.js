// Order doubles as the sequence in the full-screen gallery.
export const paintings = {
  pipa: { title: '琵琶飞天', alt: '飞天怀抱琵琶，朱红与青绿飘带绕身而过。', tone: '#0b2a27', focus: 0.62 },
  ensemble: { title: '双飞合韵', alt: '两位飞天在青碧流云间相向起舞。', tone: '#092d30' },
  blossoms: { title: '飞天散花', alt: '朱砂色天幕下，飞天向云间洒下花瓣。', tone: '#3e201c' },
  flute: { title: '月下横笛', alt: '青衣飞天在石青色夜空中吹奏横笛。', tone: '#12253c' },
  drum: { title: '金霞鼓乐', alt: '琥珀色祥云环绕，飞天击鼓，披帛翻飞。', tone: '#372717' },
  lotus: {
    title: '飞天献莲',
    alt: '飞天捧起一朵粉色莲花，青金色披帛随风展开。',
    tone: '#102b2a',
    focus: 0.61,
  },
  dawn: { title: '云开日出', alt: '朱日从云海中升起，飞鸟掠过远山。', tone: '#0b302d' },
  gate: { title: '云阙初开', alt: '叠云之上，朱柱金檐的楼阁露出轮廓。', tone: '#142e31' },
  river: { title: '山月照川', alt: '银月映入蜿蜒的江水，舟行青山间。', tone: '#152a3f' },
  deer: { title: '灵鹿回眸', alt: '白鹿立于山石之上，在彩云中回望。', tone: '#112d21' },
  rosette: { title: '莲华藻井', alt: '层层莲瓣绕着宝珠，织成彩绘藻井。', tone: '#362033' },
  cranes: { title: '双鹤归云', alt: '两只丹顶鹤越过金色的云海。', tone: '#172e31' },
  chart: { title: '星图观象', alt: '星宿连成金色天图，流云下隐约可见楼台。', tone: '#121f3c' },
  lantern: { title: '云中灯影', alt: '一盏宫灯映亮夜色中的梅枝。', tone: '#0b2635' },
  goose: { title: '鸿雁传书', alt: '鸿雁衔着书卷飞越大漠与流云。', tone: '#1a3030' },
};

export const studyScenes = ['dawn', 'gate', 'river', 'deer', 'rosette'];

const routes = {
  '/': 'pipa',
  '/masters': 'ensemble',
  '/masters/zhang': 'blossoms',
  '/masters/liu': 'flute',
  '/masters/tu': 'drum',
  '/library': 'lotus',
  '/method': 'chart',
};

export function sceneFor(path, step = 0, result) {
  if (path === '/study') {
    if (result === 'emergency') return null;
    return result ? 'cranes' : studyScenes[step];
  }
  return Object.prototype.hasOwnProperty.call(routes, path) ? routes[path] : null;
}
