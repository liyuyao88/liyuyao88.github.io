// The reel is 30 fps. Store the cut frame so chapter links land on the first frame.
const film = {
  file: 'assets/media/showreel.mp4',
  stream: 'assets/media/reel10/index.m3u8',
  runtime: '03:10',
  fps: 30,
  shots: [
    {
      id: 'westminster', frame: 66, type: 'ai',
      title: ['晨曦中的西敏寺', 'Westminster at Dawn'],
      category: ['AI 写实场景生成', 'AI environment generation'],
      tool: 'Astra 6.3',
      description: [
        '从伦敦街区推进到教堂内部。以建筑尺度和构件重复规律控制场景生成，近看石柱、拱顶与彩窗，远看教堂和街区的空间关系。',
        'The sequence moves from the streets of Westminster into the abbey. Architectural scale and repeating elements guide the generation of the district, down to the stone columns, vaults and stained glass.'
      ],
      cover: 'abbey',
      stills: [
        ['abbey', '西敏寺与周边街区', 'The abbey and the surrounding district'],
        ['nave', '中殿的柱列与拱顶', 'Columns and vaults in the nave'],
        ['rose', '玫瑰窗与室内光影', 'Light through the rose window'],
        ['north-portal', '北门外立面与玫瑰窗', 'The north portal and rose window'],
        ['thames', '泰晤士河畔的威斯敏斯特宫', 'Palace of Westminster from the Thames']
      ]
    },
    {
      id: 'berlin', frame: 1872, type: 'ai',
      title: ['柏林街景', 'Berlin Streets'],
      category: ['基于规则的城市生成', 'Rule-based city generation'],
      tool: 'Astra 6.2',
      description: [
        '用规则组织道路、沿街建筑、行道树和车辆。沿人行视角穿过街区，检查连续街景中的建筑比例、立面变化和路口衔接。',
        'Rules place the streets, building frontages, trees and vehicles. A continuous street-level pass reveals how building scale, façade variation and intersections hold up in motion.'
      ],
      cover: 'berlin-corner',
      stills: [
        ['berlin-corner', '玻璃转角与建筑立面', 'Glazed corner and street façades'],
        ['berlin', '行人视角下的街道尺度', 'Street proportions at eye level']
      ]
    },
    {
      id: 'campus', frame: 2635, type: 'ai',
      title: ['校园运动场', 'School Playground'],
      category: ['实拍参考图重建', 'Photo-based reconstruction'],
      tool: 'Astra 6  /  UE5',
      description: [
        '根据实拍参考图在 Blender 中搭建球场和器械区，先用白模确认尺度，再细化球架、吊环和地面材质，最后在 UE5 中检查光照与整体效果。',
        'I laid out the court and equipment in Blender from photographic references. A blockout established scale before I detailed the hoop, rings and ground materials, then checked the lighting in UE5.'
      ],
      cover: 'campus',
      stills: [
        ['campus-process', '制作分解 · 参考图、白模、材质与 UE5 成片', 'Breakdown · Reference, blockout, materials and UE5'],
        ['campus', '球场地面与篮架', 'Court surface and basketball hoop'],
        ['campus-rings', '运动器械与场地布局', 'Gym equipment and site layout']
      ]
    },
    {
      id: 'courtyard', frame: 3045, type: 'ai',
      title: ['雨后庭院', 'Courtyard After Rain'],
      category: ['实拍参考图重建', 'Photo-based reconstruction'],
      tool: 'Astra 6  /  UE5',
      description: [
        '以中央水池定位主楼和两侧建筑，再拆分屋檐、窗框与墙面构件。通过砖墙、石板和积水的反射差异，表现雨后的庭院。',
        'The central pool anchors the buildings on both sides of the courtyard. I broke down the eaves, windows and walls into components, then balanced reflections across wet stone, brick and standing water.'
      ],
      cover: 'yard',
      stills: [
        ['yard-process', '制作分解 · 布局、建筑构件与表面材质', 'Breakdown · Layout, architectural components and surfaces'],
        ['yard', '水池与雨后铺装', 'Pool and wet paving'],
        ['yard-brick', '砖墙、窗框与倒影', 'Brickwork, window frames and reflections']
      ]
    },
    {
      id: 'containers', frame: 3275, type: 'pcg',
      title: ['集装箱叠放生成器', 'Container Generator'],
      category: ['程序化建模', 'Procedural modeling'],
      tool: 'Houdini  /  HDA',
      description: [
        '把集装箱的叠放、悬挑和支撑关系做成可调参数。先用体块测试布局，再生成楼梯、露台和结构细节。视频中展示了参数变化、节点网络和构件拆分。',
        'A Houdini digital asset controls stacking, overhangs and structural supports. I test each layout with simple volumes before generating stairs, terraces and details. The reel shows parameter changes and the component networks.'
      ],
      cover: 'container-title',
      stills: [
        ['container-title', '集装箱叠放算法 · 参数与生成规则', 'Container stacking · Parameters and rules'],
        ['container', '集装箱组合与结构细节', 'Assembled container structure'],
        ['container-rules', '参数测试 · 叠放与支撑', 'Parameter test · Stacking and supports'],
        ['container-nodes', '构件拆分与 Houdini 节点网络', 'Components and Houdini node network']
      ]
    },
    {
      id: 'landscape', frame: 4646, type: 'pcg',
      title: ['地形与植被工具', 'Terrain & Vegetation'],
      category: ['地形遮罩与路径生成', 'Terrain masks and paths'],
      tool: 'Houdini  /  UE5',
      description: [
        '在 Houdini 中用高度场和遮罩划分地形区域。在 UE5 中沿曲线调整草地上的小路，再切换到角色视角，检查道路宽度和两侧植被的分布。',
        'I use height fields and masks in Houdini to define terrain regions. In UE5 I adjust a path through the grass with a spline, then switch to a third-person view to check the width of the trail and the foliage along its edges.'
      ],
      cover: 'terrain',
      stills: [
        ['terrain', '角色视角下的地形与植被', 'Vegetation at character scale'],
        ['terrain-mask', 'Houdini 高度场遮罩', 'Height field mask in Houdini'],
        ['terrain-path', 'UE5 中的小路与植被分布', 'The trail and surrounding vegetation in UE5']
      ]
    }
  ],
  // Project index and image slug for each alternative cover.
  covers: [[0, 'rose'], [1, 'berlin-corner'], [2, 'campus'], [3, 'yard']]
}

const workHistory = [
  {
    since:'2026.08', until:'',
    name:['Inspool','Inspool'], role:['AIGC 技术美术','AIGC Technical Artist'],
    copy:[
      '开发 AI 场景生成工具链，把 PCG 规则封装为 Agent Skills。用 Deadline 批量调度 Codex CLI，交付组装好的 Blender 与 UE5 场景，供世界模型团队采集数据。',
      'I develop tools for AI scene generation, turn PCG rules into agent skills, and batch Codex CLI jobs with Deadline. I deliver assembled Blender and UE5 scenes for the world model team to capture data.'
    ]
  },
  {
    since:'2025.06', until:'2026.01',
    name:['voltRide LLC','voltRide LLC'], role:['创始人兼负责人','Founder & Operator'],
    copy:['负责亚美尼亚新能源汽车贸易公司的运营。','I founded and ran an electric vehicle trading business in Armenia.']
  },
  {
    since:'2024.12', until:'2025.03',
    name:['北京墨极影像（More）','More VFX'], role:['技术指导 · TD','Technical Director'],
    copy:[
      '维护 Houdini 与 Deadline 工具，解决 USD 流程中的程序化生成问题。参与《流浪地球3》《刺杀小说家2》。',
      'I maintained Houdini and Deadline tools and resolved procedural generation issues in USD workflows. Projects included The Wandering Earth 3 and A Writer’s Odyssey 2.'
    ]
  },
  {
    since:'2024.05', until:'2024.12',
    name:['融创中国','Sunac China'], role:['TA & TD','Technical Artist & TD'],
    copy:[
      '搭建 Houdini USD 资产制作流程，开发古典城市程序化生成系统，以及材质、灯光、毛发、布料和特效工具。',
      'I built a Houdini USD asset pipeline, developed a procedural system for historical city environments, and created tools for shading, lighting, hair, cloth and FX.'
    ]
  },
  {
    since:'2022.08', until:'2024.03',
    name:['完美世界','Perfect World'], role:['技术美术 · TA','Technical Artist'],
    copy:[
      '为《完美新世界》把 Stable Diffusion 接入 Houdini PDG，通过 TOPs 与 HQueue 批量调度图像生成任务。开发与 Unity 联动的场景排布和贴图烘焙工具。',
      'I integrated Stable Diffusion with Houdini PDG for Perfect New World, scheduling image generation jobs through TOPs and HQueue. I also built scene layout and texture baking tools for Unity.'
    ]
  },
  {
    since:'2020.07', until:'2022.04',
    name:['北京威驰克国际数码科技','北京威驰克国际数码科技'], role:['技术指导 · TD','Technical Director'],
    copy:[
      '负责 Houdini 制作流程与工具开发，覆盖特效、灯光、毛发和渲染。参与《长津湖》系列、《我和我的父辈》《金刚川》《深海》《龙马精神》等项目。',
      'I built Houdini production tools for FX, lighting, hair and rendering. Selected films include The Battle at Lake Changjin, My Country, My Parents, The Sacrifice, Deep Sea and Ride On.'
    ]
  },
  {
    since:'2016.04', until:'2019.12',
    name:['追光动画','Light Chaser Animation'], role:['Houdini 特效师','Houdini FX Artist'],
    copy:[
      '制作电影特效，搭建近百个 Houdini 数字资产，用 VEX 和 Python 优化运行速度。参与《新神榜：哪吒重生》《白蛇：缘起》《猫与桃花源》。',
      'I created film effects, built nearly 100 Houdini digital assets and optimized them with VEX and Python. Credits include New Gods: Nezha Reborn, White Snake and Cats and Peachtopia.'
    ]
  }
]
