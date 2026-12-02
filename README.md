# 数字员工对话页

四位数字员工的桌面对话界面设计预览，包含对应 Logo、七种预设状态、超长对话、固定最小高度输入框与 BorderBeam 边缘动效。

左下角 DEV 按钮用于切换员工和状态，选择后立即生效。消息与输入框共用最大 1440px 的居中列。

本仓库为静态交互设计稿，回复、额度与文稿均为样例；没有接入真实模型、上传、登录或计费接口。

## 本地查看

直接用静态服务器打开 index.html。

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

## 构建输入框动效

```sh
npm ci
npm run build
```

React 组件位于 beam.jsx，使用 border-beam 1.4.1。仓库已包含可直接部署的 beam.bundle.js。其余脚本使用浏览器原生 JavaScript。

员工 Logo 由用户提供；结果图只保留用户截图中的 Logo 展示区域。第三方许可证见 THIRD_PARTY_NOTICES.txt。
