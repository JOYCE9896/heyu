// Opens the 3D walk-through (tour/Factory.html) in a frame. The walk-through's own files are never edited:
// when the site is in English, the labels are translated from out here as they appear.
const D = `
第一人称三维漫游|First-person walk through the factory
空间导览|Map
和钰服装 / 第一人称|Heyu / First person
缝纫车间|Sewing room
沿走廊进打样间|Corridor to the sample room
逐排走访|Walk the lines
鼠标控制视线|Look around with the mouse
跟随鼠标|Mouse look
操作帮助|Help
全屏 F|Full screen (F)
暂停或继续|Pause or continue
结束行走|End the walk
打开导览|Open the map
降低视高|Lower the view
升高视高|Raise the view
回到缝纫大间|Back to the sewing room
隐藏界面 H|Hide controls (H)
显示界面|Show controls
开门|Open the door
关门|Close the door
门|Door
已拉开|Open
向两边拖动门扇|Drag the doors apart
向中间拖动门扇|Drag the doors together
向左拖动门扇|Drag the door left
向右拖动门扇|Drag the door right
双扇外开|Double door
点按开关|Tap to open or close
松手停住|Let go to stop
向外开|Push to open
向内关|Pull to close
请先退开一步，给门扇留出空间|Step back to give the door room
按现场影像推定布局|Layout worked out from footage of the site
现场分区|Room plan
关闭|Close
方向标为当前位置 · 点击区域可选目的地|The arrow shows where you are. Pick an area to go there.
从厂门进院 · 回看两侧|In through the gate, then a look back
方向标为当前位置|The arrow shows where you are
点击区域可选目的地|Pick an area to go there
从厂门进院|In through the gate
回看两侧|Looking back
检针室与人台|Needle room and body forms
裁床到办公室|Cutting table to office
左坡到钉扣|Left ramp to buttons
成品区办公室|Finished goods office
钉扣区转角|Button room corner
走进打样间|Into the sample room
逐排看缝纫|Walk the sewing lines
走访装箱|Walk through packing
走遍全厂|Walk the whole factory
近景定位|Close views
裁床右侧|Beside the cutting table
绘图仪工位|Plotter desk
左窗制度牌|Notices, left window
成品办公室|Goods office
封箱台|Box sealing table
回看左坡|Back to the left ramp
自动行走|Auto walk
院门到打样|Gate to sample room
走廊入口|Corridor entrance
打样内门|Sample room door
回望厂门|Back to the gate
蓝门车位|Blue door parking
卷帘门|Roller shutter
树旁玻璃门|Glass door by the tree
院内右门|Right door, yard
裁剪平开门|Cutting room door
整烫移门|Pressing room door
右窗告示|Notices, right window
缝纫左坡|Left ramp, sewing
回望院门|Back to the yard door
院落近看|Around the yard
院内车辆|Vans in the yard
托盘地牛|Pallet truck
院树三轮|Tree and tricycle
打样间|Sample room
两列针车|Two rows of machines
打样平车|Sample lockstitch
包缝机|Overlock machine
平缝机|Lockstitch machine
送扣机|Button feeder
压扣机组|Snap presses
冲头模座|Punch and die
分色台|Shade sorting table
上滑可看更多近景。展开下方车间可选步行或定位。|Scroll for more close views. Open a room below to walk or jump there.
漫游操作|How to get around
推拉门|Doors
院内正面左侧是整烫门，右门进入走廊，左侧通往包装区，直走到尽头上坡。向右拉开金属内门就进入打样间。按住门扇或把手左右拖动，松开即停。绿坡上的裁剪门沿合页向外打开。走近后点门扇、点开关门按钮或按 E。自动导览会开门。|Across the yard, the left door leads to pressing and the right door to the corridor. Packing is on the corridor’s left, and the ramp at the end goes up to the sample room. Drag a door to slide it, or walk up to it and press E. Guided walks open doors for you.
自由走动|Walking
拖动转头，WASD 移动，Shift 加速，方向键也可以走动和转身。点「跟随鼠标」后直接转头，Esc 释放。触屏用左侧摇杆移动，右手滑动看四周。|Drag to look, WASD to move, Shift to go faster. Arrow keys walk and turn. With Mouse look on, just move the mouse, and press Esc to let go. On a phone, use the left stick to walk and swipe on the right to look.
选择路线|Guided walks
按 M 展开空间导览。「现场分区」按 5234 中 00:24 的墙图重绘，可点区域筛选观察点。选择「从厂门进院」可走进院子并回看门两侧。选择「逐排看缝纫」、「走访装箱」或「走遍全厂」可沿实际通道步行。空格暂停，按移动键立即接管。双击可通行的地面会自动走到那里。|Press M for the map and pick a walk or a room. Space pauses, and any movement key takes over. Double-click the floor to walk to that spot.
观察细节|Looking closely
按 V 依次近看院里的车、树和大门。按 [ 或 ] 切换入口、车辆和机器近景，滚轮调整视角，右下角调视高。H 隐藏界面，F 全屏，R 回到缝纫大间。|Press [ or ] to step through close views, and V for the yard. Scroll to zoom. Set your eye height at the bottom right. H hides the controls, F is full screen, R goes back to the sewing room.
NVIDIA 模型署名与许可|NVIDIA model credits
车辆模型署名与许可|Vehicle model credits
院内材质|Yard materials
第 24 版|
时间标记指原素材中相应细节的位置。门位和间距按影像估算，布料是静态网格。|Positions and distances are estimated from footage of the site.
正在载入厂区|Loading the factory
正在载入|Loading
重新载入|Load again
三维模型没有载入。请用 Chrome 打开，并把网页和「模型」文件夹放在一起。|The 3D model did not load. Check your connection and load again.
走廊外|Corridor side
打样内|Sample room side
走廊侧|Corridor side
品检台旁|Beside the inspection table
检针机内侧|Inside of the needle detector
玻璃折角|Glass corner
品检人台|Inspection body form
检针区正面|Front of the needle room
缝纫与钉扣|Sewing and buttons
打样与粘衬|Sampling and fusing
裁剪车间|Cutting room
整烫车间|Pressing room
装箱与成品|Packing and finished goods
成品包装|Finished goods packing
检针室|Needle room
厂门与院落|Gate and yard
钉扣间|Button room
成品区|Finished goods
打样间外走廊|Corridor by the sample room
送检台|Needle check table
装箱与品检|Packing and inspection
裁剪|Cutting
洗涤间|Wash room
制版办公室|Pattern office
铺布区|Fabric spreading
裁床进料|Cutter infeed
分码与出料|Size sorting
车尾与后窗|Rear of the van
充电位车头|Van at the charger
树皮与修剪口|Tree bark
树根与雪堆|Tree roots and snow
金字与石材|Gold lettering on stone
大门全景|The gate
左侧摇杆走动|Left stick to walk
滑动画面转头|Swipe to look
WASD 行走|WASD to walk
拖动转头|Drag to look
M 空间导览|M for the map
已到达，可以自由走动|You’re here. Walk anywhere you like.
已到达|Arrived
这里没有可通行的路线|There’s no way through here
视频|Video
请从旁边过道接近工位|Use the aisle beside it to get closer
进门看粘合机|Fusing machine from the door
Esc 释放|Esc to let go
当前浏览器可按住鼠标拖动转头|Hold and drag to look around
请双击附近可行走的地面|Double-click the floor nearby
地面选点|Spot on the floor
走过去|Walk there
定位|Jump
装箱|Packing
检针|Needle check
整烫|Pressing
缝纫|Sewing
打样|Sampling
院落|Yard
办公室|Office
钉扣|Buttons
厂门|Gate
走廊|Corridor
回到列表|Back to the list
返回步行图|Back to the map
按 IMG_5234 00:24 墙图重绘，空白处原图未标用途。点区域选工位。|Redrawn from the plan on the factory wall. Pick an area.
厂区分布 / 视频中的墙图|Factory plan
银灰玻璃门|Silver glass door
画面暂时中断，正在恢复当前位置。|The picture stopped. Bringing you back to the same spot.
画面已恢复，点继续即可接着走|The picture is back. Press continue to keep walking.
画面已恢复|The picture is back
院内正面|Front of the yard
两处入口|two entrances
正门|Main gate
和钰服装|Heyu
门柱金字与伸缩门|Gate post and folding gate
院内公示栏|Notice board
进院|Into the yard
三面厂房|buildings on three sides
西侧|West side
裁剪车间外|outside the cutting room
裁剪中门|Cutting room door
直上绿坡|up the green ramp
北侧|North side
后整入口|finishing entrance
东侧|East side
办公室外|outside the office
树下石桌与空调外机|Stone table under the tree
蓝色托盘与地牛|Blue pallets and pallet truck
西墙充电位与车头|Charging bay, west wall
树下三轮与外机|Tricycle under the tree
后整门前|Outside finishing
两辆车|two vans
整烫双扇移门|Pressing room sliding doors
正对入口|facing the entrance
绿坡下|foot of the green ramp
整烫入口|Pressing entrance
看门轨和拉手|door track and handle
树旁|By the tree
西侧白车|White van, west side
从后门看车尾|from behind
公示栏转角|Notice board corner
蓝门与充电位|blue door and charger
门房后侧|Behind the gatehouse
卷帘门与水槽|shutter and sink
红山墙下的侧窗|Side window under the red gable
平房一排|Row of low buildings
从院里回看|from the yard
后整车间|Finishing room
主通道|main aisle
验布灯箱与熨烫台|Fabric light box and ironing table
悬吊蒸汽熨斗|Hanging steam iron
周转筐与成衣|Bins of finished garments
后整间|Finishing room
回看入口|back to the entrance
尾部|far end
跨间移门|Sliding door between rooms
装箱主通道|Packing aisle
面向成品区|facing finished goods
分色复核台|Shade checking table
装袋与封箱|Bagging and box sealing
窗边理货|Sorting by the window
装箱间|Packing room
向后整回望|back to finishing
检针室正面|front of the needle room
检针机|Needle detector
样卡|test card
抽检台|Spot check table
面料小样|fabric swatches
品检台|Inspection table
量体样架|measuring form
窗边袋装衣片与周转筐|bagged pieces and bins
走廊右侧|Corridor, right side
台秤和成品区|scale and finished goods
走廊中段|Middle of the corridor
左通包装与品检|packing and inspection on the left
内窗分色台|sorting table by the inner window
整烫左坡|Left ramp from pressing
缝纫间最左端|far left of sewing
走廊尽头|End of the corridor
上坡拉开打样内门|up the ramp to the sample room
玻璃隔断|Glass partition
风险告知与消防制度|safety and fire notices
岗位告知牌|Work station notice
从右院门看走廊全长|Full corridor from the yard door
从坡下回看走廊与院门|Corridor and yard door from the ramp
整烫间|Pressing room
对着包装门看两边的告示|notices beside the packing door
左侧玻璃|Left glass
应急预案和管理制度|emergency plan and rules
消防栓|Fire hydrant
卷盘与水带|reel and hose
白色四叶吊扇|white ceiling fan
常开的福字双扇门|double door, kept open
办公室旁的关闭双门|closed doors by the office
两具灭火器|two fire extinguishers
包装区|Packing area
窗边饮水机|water cooler by the window
折盖、胶带枪和袋装衣片|flaps, tape gun and bagged pieces
箱内衣领与尺码签|collars and size labels in the box
从窗边看理货与复核|sorting and checking from the window
成品包装区|Finished goods packing
玻璃转角与检针室入口|glass corner and needle room door
检针室内|Inside the needle room
接料台与传送带背面|outfeed table and conveyor
回看包装通道|back to the packing aisle
包装侧|Packing side
检针室开门处|needle room doorway
软体人台和布面接缝|soft body form and its seams
从工作台看饮水机|water cooler from the table
沿窗通道|aisle by the windows
粘合机|Fusing machine
进料口|infeed
柜机|Air conditioner
窗边回风口|by the window
蓝箱与周转筐|Blue boxes and bins
蓝色高机与导辊|Tall blue machine and rollers
热压机|Heat press
双层压板|double plates
回看移门|back to the sliding door
打样两列|Two sample rows
后窗过道|aisle by the back window
第一列|First row
紫边包缝台|overlock table
第二列|Second row
美机平缝机|lockstitch machine
由料架向窗边|from the rack to the window
后窗长台|Long table, back window
立刀|straight knife cutter
窗边接水槽与双阀|sink by the window
缝制大间|Sewing room
纵向机列与隔断|rows of machines
左侧主通道|Left main aisle
贴墙长台与安全线|wall table and safety line
窗边|By the window
桃色线锥与包缝机|peach thread cones and overlock
横向通道与长台|Cross aisle and long table
玻璃移门与空调|glass sliding door
工作台与转运车|work table and trolley
配件台和线架|parts table and thread rack
窗边料台|table by the window
回望缝纫长排|back to the sewing lines
外窗排|Window row
平缝机和线架|lockstitch and thread rack
包缝机和过料台|overlock and pass table
平缝机驱动端与线锥|lockstitch and thread cones
双轮设备|twin-wheel machine
送扣盘与控制屏|button bowl and control screen
压扣机与两侧工作台|snap press and tables
内排|Inner row
平缝机与线架|lockstitch and thread rack
中排|Middle row
包缝机与挂卡|overlock and job card
白衣片与周转长台|white pieces on the long table
玻璃隔断与白面抽屉桌|glass partition and drawer table
蓝白衣片推车|trolley of blue and white pieces
双轮料斗与冲头|twin hopper and punch
旧机头与张力器|older machine and tensioner
四线包缝机|four-thread overlock
平缝机压脚与针板|presser foot and needle plate
压头与模座|punch and die
送料轨道侧视|feed track from the side
左坡上端|Top of the left ramp
左进钉扣，右侧是缝纫机列|buttons on the left, sewing on the right
从钉扣间回看|Back from the button room
隔断旁的整烫入口|pressing entrance
缝纫入口|Sewing entrance
消火栓和水带卷盘|fire hydrant and hose reel
窗边木桌的抽屉与拉手|wooden table by the window
缝纫间|Sewing room
长台旁的饮水机|water cooler by the long table
南端|South end
铺布间|spreading room
铺布机|Spreading machine
放卷|unrolling fabric
待铺衣片|Fabric waiting to be spread
斜视|from an angle
铺布台下|Under the spreading table
布卷|fabric rolls
北向|facing north
窗边周转车|Trolley by the window
窗侧|Window side
周转架|rack
走轨与控制箱|track and control box
进料|Infeed
铺膜辊|film roller
机头|Cutting head
裁切导轨|guide rail
刀架|Knife carriage
真空裁床|vacuum cutting table
样布|Sample cloth
夹口|clamp
分码架|Size rack
棉带|cotton tape
分色|Shade sorting
货架|shelves
落料|cut pieces out
出料台|Outfeed table
面板|control panel
回看|Looking back
周转车|Trolley
深蓝布捆|navy bundles
裁剪办公室|Cutting office
玻璃门旁的饮水机|water cooler by the glass door
玻璃办公室|glass office
从门外看绘图仪|plotter from the door
电脑与唛架绘图仪|computer and marker plotter
走纸轮、墨车与笔架|paper feed and pen carriage
从货架看回裁床|cutting table from the shelves
内侧洗涤间|wash room
山水画下的工位|desk under the painting
值班屏与门厅|Duty screen and hall
打印机与资料柜|Printer and file cabinet
显示器与工作单|screen and work orders
茶壶边的文件|Papers by the teapot
窗边座位和绿植|Seat and plants by the window
回看样衣桌|Back to the sample table
从窗边看监控墙和入口|Screens and entrance from the window
从两组桌之间看门与样衣柜|Door and sample cabinet between the desks
文件柜|File cabinet
三层出纸架和浅抽屉|paper trays and drawers
针式打印机与凹拉手|dot matrix printer
椅背上的薄外套|Jacket on a chair
样衣架|Sample rail
领口、门襟与袖口|collars, plackets and cuffs
挂架旁的蝴蝶兰|Orchid by the rail
监控屏一侧|Beside the screens
座垫和扶手|seat and armrest
样衣柜与缝边布样|Sample cabinet and seam swatches`;
const norm = s => s.replace(/[\s\u3000\u00a0]+/g, ' ').trim(), M = new Map(D.trim().split('\n').map(l => { const i = l.indexOf('|'); return [norm(l.slice(0, i)), l.slice(i + 1)]; })), zh = /[\u4e00-\u9fff]/;
export const missing = new Set();
const cap = s => s && s[0].toUpperCase() + s.slice(1);
export function en(raw) {
  if (!zh.test(raw)) return raw; const gap = /^[\s\u3000]/.test(raw) ? ' ' : '', end = /[\s\u3000]$/.test(raw) ? ' ' : '', t = word(raw); return t === raw ? raw : gap + t + end;
}
function word(raw) {
  const s = norm(raw); if (M.has(s)) return cap(M.get(s)); let m;
  if (m = s.match(/^(\d+) ?处$/)) return m[1] + ' views';
  if (m = s.match(/^正在载入(.+)$/)) return 'Loading ' + en(m[1]).toLowerCase();
  if (/^视频/.test(s)) return '';
  if (m = s.match(/^([\d/ ]+|[A-Z]\d\d )(.*)$/)) return m[1].trim() + ' ' + en(m[2]);
  const a = s.split(/ ?· ?/); if (a.length > 1) { const b = a.map(x => zh.test(x) ? M.has(x) ? M.get(x) : (missing.add(s), x) : /^\d{4}$/.test(x) ? '' : x).filter(Boolean); return cap(b.join(', ')); }
  missing.add(s); return raw;
}
function translate(w) {
  const d = w.document, node = n => { if (n.nodeType === 3) { if (/^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName)) return; const t = en(n.data); if (t !== n.data) n.data = t; } else if (n.nodeType === 1) { for (const a of ['title', 'aria-label']) if (n.hasAttribute(a)) { const v = n.getAttribute(a), t = en(v); if (t !== v) n.setAttribute(a, t); } n.childNodes.forEach(node); } };
  const C = w.CanvasRenderingContext2D.prototype; for (const f of ['fillText', 'strokeText', 'measureText']) { const o = C[f]; C[f] = function (s, ...a) { return o.call(this, en(String(s)), ...a); }; }
  d.documentElement.lang = 'en'; d.title = 'Heyu factory walk-through'; node(d.body);
  new w.MutationObserver(l => { for (const m of l) m.type === 'childList' ? m.addedNodes.forEach(node) : m.type === 'attributes' ? node(m.target) : node(m.target); }).observe(d.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['title', 'aria-label'] });
}
// The walk-through file is left as it was made. This hides its captions, codes and long lists from outside,
// and leaves a joystick, a small map, and a few icon buttons.
const CSS = `#where,#direct,#corridor24,#lock,.foot,#pos,#msg,#target,#metres,#walkinfo .line,#slide22 small,#map .head small,#scheme,#legend,#near16,#paths,.list>small,#routes button:not(#courtyard31):not(#plantTour),.pin.off{display:none!important}
header{justify-content:flex-end}.toolbar{gap:2px;padding:5px}.toolbar button,.toolbar .icon{width:42px;min-height:42px;padding:0}#guide{font-size:0;gap:0}#guide svg{display:block!important}
#mini i{display:none}#stick{display:flex}.bottom{justify-content:flex-end}#walkinfo{padding:5px;gap:2px}#walkinfo .icon{width:42px;min-height:42px}#slide22{min-width:0;padding:12px 26px}
#map{width:min(620px,94vw)}#map .split{display:flex;flex-direction:column;height:min(calc(89dvh - 78px),660px)}#diagram{display:block!important;flex:1;min-height:0;height:auto!important;margin:14px 14px 0}
#map .list{display:block!important;flex:none;height:auto;padding:0 14px 14px}#routes,#routes #courtyard31{letter-spacing:0}#routes{grid-template-columns:1fr 1fr;margin:12px 0 0;max-height:none}#routes button#courtyard31,#routes button#plantTour{grid-column:auto;height:46px;min-height:46px;font-size:14px;white-space:normal;line-height:1.2;padding:4px 10px}
.pin{min-height:38px;padding:2px 13px;font-size:13px}#help{width:min(400px,92vw)}#help .body{padding:8px 22px 20px}#help .body p{margin:.7em 0;line-height:1.6}#help .credit{margin-top:1.4em!important;font-size:11px}
@media(max-width:1110px){#walkinfo{top:26px}}@media(max-width:760px),(pointer:coarse){#walkinfo{top:76px}}@media(max-width:745px){#map .split{height:min(calc(100dvh - 230px),500px)}.pin{font-size:11px;padding:2px 7px;min-height:32px}}@media(max-height:500px){#map{width:min(470px,56vw);max-height:none;height:calc(100dvh - 16px)}#map .head{padding:5px 14px}.pin{font-size:10px;padding:0 5px;min-height:24px}#map .split{height:calc(100% - 47px);flex-direction:row}#diagram{margin:8px 0 8px 8px}#map .list{align-self:center;width:142px;padding:0 10px}#routes{grid-template-columns:1fr}}`;
// room on the map -> where you land when you tap it
const LAND = { 装箱: 'B02', 整烫: 'P01', 缝纫: 'S01', 打样: 'F01', 裁剪: 'C01', 院落: 'Y04', 办公室: 'O01' };
const HOW = { zh: ['拖动画面转头', '左下角摇杆走动，也可以用键盘 W A S D', '点门就能打开'], en: ['Drag to look around', 'Walk with the joystick, or W A S D on a keyboard', 'Tap a door to open it'] };
function simplify(d, lang) {
  const map = d.querySelector('#map');
  const C = d.defaultView.CanvasRenderingContext2D.prototype, fill = C.fillText; C.fillText = function (t, ...r) { if (t !== '走廊' && t !== en('走廊')) fill.call(this, t, ...r); };
  for (const p of d.querySelectorAll('.pin')) { const jump = d.querySelector(`.row[data-id="${LAND[p.textContent]}"] .jump`); if (!jump) { p.className = "pin off"; continue; } p.onclick = () => { map.close(); jump.click(); }; }
  d.querySelector('#courtyard31').textContent = lang === 'zh' ? '从大门跟着走' : 'Guided walk from the gate';
  d.querySelector('#plantTour').textContent = lang === 'zh' ? '走遍全厂' : 'Walk the whole factory';
  const door = d.querySelector('#slide22 strong'), plain = () => { const shut = /关|close/i.test(door.textContent), t = lang === 'zh' ? shut ? '关门' : '开门' : shut ? 'Close door' : 'Open door'; if (door.textContent !== t) door.textContent = t; }; // drop the door's name
  plain(); new d.defaultView.MutationObserver(plain).observe(door, { childList: true, characterData: true, subtree: true });
  const body = d.querySelector('#help .body'), links = [...body.querySelectorAll('a')], credit = d.createElement('p'); credit.className = 'credit'; // the model licences ask for these links to stay
  links.forEach((a, i) => credit.append(i ? '　' : '', a)); body.replaceChildren(...HOW[lang === 'zh' ? 'zh' : 'en'].map(t => { const p = d.createElement('p'); p.textContent = t; return p; }), credit);
}
let timer;
export function openTour(dlg, url, hash, lang) {
  dlg.querySelector('iframe')?.remove(); const f = document.createElement('iframe'); f.title = lang === 'zh' ? '工厂 3D 漫游' : '3D factory walk-through'; f.allow = 'fullscreen; pointer-lock'; f.src = `${url}#${hash}`; dlg.append(f); dlg.showModal();
  clearInterval(timer); timer = setInterval(() => { // same site, so the page can be reached as soon as its markup is there
    let d; try { d = f.contentDocument; } catch { return clearInterval(timer); } if (!d || f.contentWindow.location.href === 'about:blank' || !d.querySelector('#curtain') || d.readyState === 'loading') return;
    clearInterval(timer); const s = d.createElement('style'); s.textContent = CSS; d.head.append(s); simplify(d, lang); if (lang !== 'zh') translate(f.contentWindow); f.contentWindow.focus();
  }, 40);
}
export function closeTour(dlg) { clearInterval(timer); dlg.querySelector('iframe')?.remove(); } // dropping the frame frees its memory
