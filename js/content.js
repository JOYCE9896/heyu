// Everything the factory needs to fill in lives in this file.
// Leave a value as null and the site shows it as "to be added".
export const CONFIG = {
  tourUrl: 'tour/Factory.html', // the finished 3D walk-through
  email: null,              // e.g. 'sales@…'
  whatsapp: null,           // e.g. '+86 …'
  address: null, port: null,
  minimum: null, sampleDays: null, leadTime: null, monthly: null, people: null,
};
// Brand names appear only once the brand has agreed in writing.
export const BRANDS = [
  { name: 'Brand name', made: null, market: null, since: null, cut: 'bodysuit', seed: 3, print: 'daisy', base: '#eab9a6', trim: '#f6ebe2', ink: '#fff9f3', ink2: '#8a9f74', stitch: '#fff1e6' },
  { name: 'Brand name', made: null, market: null, since: null, cut: 'dungarees', seed: 8, print: 'star', base: '#6d95a3', trim: '#f1e8d8', ink: '#f4ead6', ink2: '#f0cf98', stitch: '#d8e6e8' },
  { name: 'Brand name', made: null, market: null, since: null, cut: 'dress', seed: 5, print: 'gingham', base: '#f7eee6', trim: '#fffaf5', ink: '#dda093', ink2: '#ffffff', stitch: '#ffffff' },
  { name: 'Brand name', made: null, market: null, since: null, cut: 'romper', seed: 21, print: 'stripe', base: '#efd9a8', trim: '#fbf3e2', ink: '#fbf5ea', ink2: '#ffffff', stitch: '#fffaf0' },
  { name: 'Brand name', made: null, market: null, since: null, cut: 'kimono', seed: 13, print: 'cloud', base: '#a7a2c6', trim: '#efe9f2', ink: '#f6f2f8', ink2: '#eccfc8', stitch: '#ece8f4' },
];
// quad: four corners of the room on the still image (0..1 from bottom left), pin: where its label sits.
// machines: [English, Chinese, count]. Write the real number from the factory's own list, e.g. ['Lockstitch machine', '平缝机', 60].
export const ROOMS = [
  { id: 'cut', view: 'C01', en: 'Cutting', zh: '裁剪', zoom: 2.5, quad: [[0.263, 0.529], [0.442, 0.802], [0.381, 0.851], [0.192, 0.611]], machines: [['Spreading machine', '铺布机'], ['Automatic cutter', '自动裁床']] },
  { id: 'sew', view: 'S01', en: 'Sewing', zh: '缝纫', zoom: 2.5, quad: [[0.700, 0.628], [0.760, 0.728], [0.558, 0.872], [0.497, 0.780]], machines: [['Lockstitch machine', '平缝机'], ['Overlock machine', '包缝机']] },
  { id: 'btn', view: 'S06', en: 'Buttons and snaps', zh: '钉扣', zoom: 4.0, quad: [[0.494, 0.782], [0.558, 0.872], [0.486, 0.918], [0.419, 0.824]], machines: [['Button sewing machine', '钉扣机'], ['Snap press', '压扣机']] },
  { id: 'press', view: 'P01', en: 'Pressing', zh: '后整熨烫', zoom: 4.2, quad: [[0.450, 0.631], [0.503, 0.749], [0.451, 0.817], [0.383, 0.700]], machines: [['Steam ironing table', '蒸汽熨台']] },
  { id: 'pack', view: 'B02', en: 'Packing', zh: '装箱', zoom: 2.6, quad: [[0.635, 0.487], [0.697, 0.611], [0.506, 0.764], [0.450, 0.628]], machines: [['Checking table', '抽检台'], ['Scale', '台秤'], ['Needle detector', '检针机']] },
  { id: 'sample', view: 'F01', en: 'Sampling', zh: '打样', zoom: 3.5, quad: [[0.783, 0.536], [0.851, 0.698], [0.760, 0.730], [0.700, 0.628]], machines: [['Fusing machine', '粘衬机']] },
];
export const STEPS = [
  ['carder', 17.5, 'Carding', '梳棉', 'Loose cotton is combed until every fibre lies the same way.', '把松散的棉花梳顺，每根纤维朝同一个方向。'],
  ['spinner', 22.5, 'Spinning', '纺纱', 'The soft rope is drawn thin and twisted into yarn.', '把松软的棉条拉细、加捻，变成纱线。'],
  ['knit', 27.5, 'Knitting', '织布', 'Hundreds of needles turn yarn into jersey.', '几百根针一起，把纱线织成针织布。'],
  ['needles', 32.5, 'Loop by loop', '一圈一圈', 'Each needle rises, takes the yarn and pulls it through.', '每根针升起、勾住纱线，再穿过去。'],
  ['dyer', 37.5, 'Dyeing', '染色', 'White cloth goes in and comes out blush.', '白布进去，出来就是温柔的粉。'],
  ['printer', 42.5, 'Printing', '印花', 'Small flowers, pressed on by a turning screen.', '圆网滚过去，小花就印在布上。'],
  ['cutter', 47.5, 'Cutting', '裁剪', 'Many layers are cut in one pass, along one line.', '很多层布叠在一起，沿着一条线一次裁好。'],
  ['embroid', 52.5, 'Embroidery', '刺绣', 'A sleepy rabbit, one stitch at a time.', '一针一针，绣出一只打瞌睡的小兔子。'],
  ['sewer', 57.5, 'Sewing', '缝合', 'Two needles close the seam so it lies flat on skin.', '双针把缝份压平，贴着皮肤也不硌。'],
  ['button', 62.5, 'Buttons', '钉扣', 'Small parts matter most on clothes for small people.', '越小的孩子，越要当心小部件。'],
  ['steam', 66.25, 'Pressing', '熨平', 'Steam lifts out the creases.', '蒸汽一过，褶皱就平了。'],
  ['close', 72.5, 'Finished', '成衣', 'One romper, ready to be packed.', '一件小衣服做好了，可以装箱了。'],
];
export const CAPS = [[17.9, 20.8, 0], [22.9, 25.8, 1], [27.9, 30.8, 2], [37.9, 40.8, 4], [42.9, 45.8, 5], [47.9, 50.8, 6], [52.9, 55.8, 7], [57.9, 60.8, 8], [62.9, 65.4, 9], [66.7, 69.6, 10]];
export const T = {
  en: {
    title: 'Heyu, children’s clothing manufacturer', name: 'Heyu', lang: '中文', langLabel: '切换到中文',
    nav: ['Home', 'Film', 'Factory', 'Brands', 'Contact'],
    hold: 'Press and hold to open', holdKey: 'Press and hold, or hold the space bar', loading: 'Loading',  skip: 'Skip to the site',
    h1: 'We make clothes for small people.', lead: 'Heyu is a garment factory that works only on children’s wear. You bring the brand. We do the making.',
    watch: 'Watch the film', walk: 'See the factory', filmHint: 'Drag the cloth, or scroll', close: 'Close',
    fh: 'Our factory, with the roof off.', fp: 'Pick a room to look inside.', fsoon: 'The walk-through is still being built. It will open from here.', fgo: 'Walk the factory', fguide: 'Guided walk from the gate', fin: 'Walk into this room', fsize: 'The 3D walk-through loads about 70 MB. Wi-Fi is best.', tourname: 'Inside the Heyu factory', leave: 'Back to the site', back: 'Back to the whole factory', tba: 'to be added', count: 'Machines in this room',
    bh: 'Sewn here. Sold under their names.', bp: 'Pull on any of these. Tap one to see what we made for that brand.', bnote: 'Names go up once each brand agrees.', made: 'What we made', market: 'Sold in', since: 'Working together since',
    ch: 'What would you like made?', what: 'Garment', whats: ['Rompers', 'Bodysuits', 'Sleepwear', 'Sets', 'Outerwear', 'Something else'], qty: 'Pieces per style', where: 'Where you sell', wheres: ['EU', 'UK', 'US', 'Elsewhere'], when: 'When you need it', whenph: 'For example, March 2027', more: 'Anything else', moreph: 'Fabric, sizes, a link to your brand', send: 'Write the email', copy: 'Copy this brief', copied: 'Copied', mailnote: 'Opens a draft in your email app. Our address is still to be added.', mailok: 'Opens a draft in your email app.',
    facts: [['Smallest order', 'minimum'], ['Samples ready in', 'sampleDays'], ['Bulk order takes', 'leadTime'], ['Ships from', 'port']], nogl: 'This page needs a browser with WebGL 2.', of: 'of',
  },
  zh: {
    title: '和钰服装，专做小孩衣服', name: '和钰服装', lang: 'EN', langLabel: 'Switch to English',
    nav: ['首页', '短片', '工厂', '品牌', '联系'],
    hold: '按住，让它开', holdKey: '按住鼠标或空格键', loading: '正在打开', skip: '直接进入网站',
    h1: '我们专给\u200b小朋友\u200b做衣服。', lead: '和钰是一家只做童装的工厂。你带着品牌来，衣服交给我们做。',
    watch: '看短片', walk: '看工厂', filmHint: '拖动这匹布，或者滚动', close: '关闭',
    fh: '掀开屋顶，\n看看我们的工厂。', fp: '点一个车间，凑近看看。', fsoon: '3D 漫游还在做，做好后从这里进去。', fgo: '自己逛工厂', fguide: '从大门跟着走', fin: '走进这个车间', fsize: '3D 漫游要载入约 70 MB，建议连 Wi-Fi。', tourname: '和钰工厂 3D 漫游', leave: '回到网站', back: '回到整个工厂', tba: '待补', count: '这个车间的机器',
    bh: '在这里缝好，\n挂上他们的名字。', bp: '衣服可以用手拉。点一件，看我们给这个品牌做过什么。', bnote: '品牌同意公开后，名字才会放上来。', made: '做过的款', market: '销售地区', since: '合作开始于',
    ch: '你想做什么衣服？', what: '款式', whats: ['连体衣', '包屁衣', '睡衣', '套装', '外套', '其他'], qty: '每款件数', where: '在哪里卖', wheres: ['欧盟', '英国', '美国', '其他'], when: '什么时候要', whenph: '例如 2027 年 3 月', more: '其他要求', moreph: '面料、尺码、品牌网址', send: '写成邮件', copy: '复制这份需求', copied: '已复制', mailnote: '会在你的邮箱软件里打开草稿。我们的邮箱地址待补。', mailok: '会在你的邮箱软件里打开草稿。',
    facts: [['最小起订量', 'minimum'], ['打样需要', 'sampleDays'], ['大货需要', 'leadTime'], ['发货港口', 'port']], nogl: '请换一个支持 WebGL 2 的浏览器打开。', of: '/',
  },
};
