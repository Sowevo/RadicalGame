# 偏旁汉字收集游戏（uni-app）

## 运行前准备

1. 放入字库原始文本：
   - 路径：`data/common_8105.txt`
   - 格式：每行一个汉字或连续汉字均可

2. 安装依赖（需要 cnchar 与 cnchar-radical）：
   - `npm i cnchar cnchar-radical`

## 生成字库

```bash
node scripts/build-radicals.js
```

可选：通过环境变量控制 Top 数量（范围 50~100）：

```bash
TOP_N=80 node scripts/build-radicals.js
```

生成结果：
- `data/radicals.json`
- `data/radicals_top.json`

## 运行项目（HBuilderX）

使用 HBuilderX 打开项目根目录后运行：

- 运行 → 运行到浏览器（H5）
- 运行 → 运行到手机/模拟器（App）

## 脚本工具

查看单个汉字的偏旁信息：

```bash
node scripts/check-radical.js 汉
```

## 关键逻辑说明

- 游戏进度存储：`uni.setStorageSync`
- 清空进度只有两种情况：
  1. 点击“重新开始”
  2. 选择新的偏旁
- 刷新或重启 App 会自动恢复当前局进度
- 已收集列表按“新输入在前”展示
- 支持多人模式（1-4 人轮流记录颜色）

## 目录结构

```
pages/
  index/        # 偏旁选择页
  game/         # 游戏页
data/
  common_8105.txt
  radicals_top.json
  radicalNameMap.js
utils/
  storage.js
  validate.js
scripts/
  build-radicals.js
```
