# Sunset Brawl AI Kit (`日落之前：荒岛大乱斗` 开源 AI 训练与评测套件)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

100% 纯自研、零商业素材、零 Three.js/DOM 依赖的确定性无头仿真核心与强化学习训练套件，对应有亦工坊作品 **《日落之前：荒岛大乱斗》**。

你可以直接拉取本仓库训练自己的多职业神经网络模型，在本地跑通与线上游戏 **1:1 完全一致** 的 18 局确定性基准赛，然后：
1. **上传至游戏内「AI 模型工坊」**，冲击 **5 号「AI 模型战力榜」**，让全服玩家在 3D 擂台与你的模型单挑、围观 4 模型 3D 混战，并支持全服一键本地复跑验真防刷分；
2. **开启「实时联机模型对战」**，不公开私有权重、直接用网页端本地 30Hz 推理驱动角色加入联机房，与全服玩家或对手的本地模型实时 3D 互殴！

---

## 快速上手（3 分钟训出你的第一个模型）

```bash
git clone https://github.com/BingoWon/sunset-brawl-ai-kit.git
cd sunset-brawl-ai-kit
pnpm install

# 1. 运行单元测试（验证 v1/v2 策略解析、量化与确定性仿真）
pnpm test

# 2. 用官方 Gen 7 基准模型试跑 18 局确定性评测
pnpm bench baseline/gen7_champion.json

# 3. 训练一个自定义 2 层 MLP（64 -> 64 -> 32 -> 15, gelu），自动导出紧凑 int16_b64 JSON
pnpm train -- --name "MyBrawlerV1" --author "YourName" --hidden 64,32 --activation gelu --generations 40 --pop 16 --out ./my_model.json

# 4. 校验体积与格式（须 <= 240 KiB），并查看 5 号榜战力分
pnpm validate ./my_model.json
pnpm bench ./my_model.json
```

拿到 `./my_model.json` 后，打开游戏大厅右下角 **「AI 模型工坊」**：
- **冲 5 号「AI 模型战力榜」**：切到「训练、评测与上传」拖入 `./my_model.json` → 跑完 18 局确定性评测 → 一键上架全服工坊！
- **隐私模型实时联机对战**：切到「实时联机模型对战」加载本地 `./my_model.json`（无需上传）→ 开启 AI 接管 → 进公开房或建 6 位码好友房直接实时开打！

---

## 策略协议规范（`sunset-brawl-mlp-v2`）

为保证全服玩家浏览器安全（**零 `eval`、零任意 JS 执行、100% 防 XSS**），上传至工坊的模型必须是纯数值张量 JSON：

| 字段 | 要求 | 说明 |
|---|---|---|
| `format` | `"sunset-brawl-mlp-v2"` | 协议版本标识（同时向后兼容 `v1` 单层格式） |
| `obsDim` | `64` | 固定 64 维归一化观测向量（详见 `src/sim/BrawlSimCore.ts` `encodeObservation`） |
| `hiddenDims` | `number[]`（1–3 层，每层 `16..128`） | 支持自定义多层 MLP，单网络参数总量上限 `16,384` |
| `actDim` | `15` | 固定 15 维动作输出（移动/瞄准/跳/闪避/普攻/Q/E/无人机/举摔/捡枪/嘲讽） |
| `activation` | `"tanh" \| "relu" \| "gelu"` | 隐藏层激活函数 |
| `encoding` | `"f32" \| "int16_b64"` | 推荐 `int16_b64`（体积缩小约 4×，单文件须 ≤ `240 KiB`） |
| `shared` / `classes` | 权重数组或 Base64 字符串 | 可传 `shared`（全 6 职业共享一个大脑）或 `classes`（为 6 个职业分别定制权重） |

### 使用 PyTorch / PPO / SAC 训练并导出

查看 [scripts/pytorch_export_example.py](./scripts/pytorch_export_example.py)，权重按与 `torch.nn.Linear` 完全一致的行优先 `(out_dim, in_dim)` + `bias (out_dim,)` 展平即可直接导出 `int16_b64` 格式，并用 `pnpm validate` 与 `pnpm bench` 立即验证。

---

## 64 维观测与 15 维动作速查

- **观测向量 `obs[0..63]`**（完整定义见 `src/sim/BrawlSimCore.ts`）：
  - `0..13`：相对安全区中心位置、安全边缘距离、外环塌陷预警、速度 XYZ、着地、击飞值%、命数、是否持王冠、是否无人机
  - `14..23`：普攻 / Q / E / 闪避就绪态、超级武器、金钟罩、冰冻、暴雪、剩余时间比、存活外环数
  - `24..29`：6 职业 One-Hot（`keyboard, sonic, plunger, frost, hammer, mech`）
  - `30..37`：最近存活对手相对坐标、距离、击飞值%、持冠、距海边距离、冰冻、护盾
  - `38..43`：黄金王冠与最近空投相对位置及状态
  - `44..47`：大摆锤威胁、最近 TNT 距离、Boss 状态与距离
  - `48..59`：多图/开放世界特征（是否陆地图、安全圈半径、跷跷板倾角、传送带漂移、冰面、大炮位置、可举摔、天灾状态）
  - `60..63`：当前 60 把武器射程与阶数、15 面盾牌耐久比、附近神武升级紧迫度
- **动作向量 `logits[0..14]`**（完整解码见 `src/sim/NeuralPolicy.ts`）：
  - `0..1`：`tanh` 移动方向 `(moveX, moveZ)`
  - `2..3`：`tanh` 归一化瞄准方向 `(aimX, aimZ)`
  - `4` 跳跃 / 二段跳，`5` 闪避反拍，`6` 普攻，`7` Q 技能，`8` E 大招
  - `9..11` 无人机陷阱选择（香蕉/定时炸弹/变声迷雾），`12` 无人机投放（`< -1.1` 触发挑衅）
  - `13` 举起对手甩海，`14` 拾取地面神武/盾牌

---

## 版权边界声明

本仓库采用 **MIT License** 开源，仅包含 100% 自研仿真逻辑、数值配置、神经策略引擎与训练评测工具，**不包含**主游戏中的任何商业授权 3D 模型（`.glb`）与音频资源。
