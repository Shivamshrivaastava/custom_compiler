# ⚙️ Custom JavaScript Compiler (React + Node.js + MongoDB)

A full‑stack project that lets you **compile JSX**, **server‑render React components (SSR)**, and **run DSA JavaScript code**.  
Frontend: **React + Vite + Tailwind**. Backend: **Node.js + Express + MongoDB**.

---

## 🚀 Features

### Frontend (React + Vite + Tailwind)
- CodeMirror JSX editor with One Dark theme
- Props JSON editor
- Actions:
  - **Compile JSX** → shows transpiled JS
  - **Render SSR** → shows static HTML from backend
  - **Run Live** → runs the compiled JS **interactively in the browser** (hooks/events work)
- Copy / Clear / Reset
- Toast notifications
- Persists code & props in LocalStorage

### Backend (Node + Express + MongoDB)
- `/api/react/compile` → Babel (@babel/preset-env, @babel/preset-react runtime=automatic)
- `/api/react/ssr` → SSR via `react-dom/server` in a **vm** sandbox with a **safe require** for React modules
- `/api/dsa/run` → runs arbitrary JS with input helpers in an isolated child Node process; timeouts & output capture
- MongoDB logging through `Run` model (`react-compile`, `react-ssr`, `dsa-run`)
- Windows-safe handling for competitive‑style `/dev/stdin` inputs (optional patch shown)

---

## 🧱 Folder Structure

```
custom-compiler/
├── backend/
│   ├── server.js
│   ├── routes/
│   │   ├── react.js
│   │   └── Dsa.routes.js
│   ├── services/
│   │   ├── babelCompiler.js
│   │   ├── reactRunner.js
│   │   └── dsaRunner.js
│   ├── models/
│   │   └── Run.js
│   ├── utils/
│   │   ├── tempFS.js
│   │   └── safe.js
│   ├── package.json
│   └── .env
└── frontend/
    ├── src/
    │   ├── pages/ReactCompiler.tsx
    │   ├── pages/DSARunner.tsx
    │   ├── components/LoadingSpinner.tsx
    │   ├── dist/api.ts
    │   └── main.tsx
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.ts
    └── index.html
```

---

## ⚙️ Backend Setup

### 1) Install deps
```bash
cd backend
npm install
```

### 2) .env
```
MONGO_URI=mongodb://127.0.0.1:27017/custom-compiler
PORT=4000
```

### 3) Start
```bash
npm start
# or
node server.js
```

> Ensure MongoDB is running locally or point `MONGO_URI` to your cluster.

---

## 💻 Frontend Setup

### 1) Install deps
```bash
cd frontend
npm install
```

### 2) Configure API base URL
`frontend/src/dist/api.ts`
```ts
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000/api",
  headers: { "Content-Type": "application/json" },
});

export default api;
```

### 3) Run
```bash
npm run dev
```
Open: **http://localhost:5173**

---

## 🔗 API Endpoints

### 1) Compile JSX
**POST** `/api/react/compile`
```json
{
  "code": "export default function App(){return <h1>Hello</h1>}"
}
```
**Response**
```json
{
  "id": "mongo-id",
  "compiled": "/* transpiled JS */",
  "map": null,
  "durationMs": 85
}
```

### 2) React SSR
**POST** `/api/react/ssr`
```json
{
  "code": "export default function App({name}){return <h1>Hello {name}</h1>}",
  "props": { "name": "Shivam" }
}
```
**Response**
```json
{
  "id": "mongo-id",
  "html": "<div data-reactroot=\"\"><h1>Hello Shivam</h1></div>",
  "compiled": "/* transpiled JS */",
  "durationMs": 120
}
```

> Requires a **default export** or valid renderable element. The sandbox defines a **safe `require`** that only allows `react`, `react-dom/server`, and `react/jsx-runtime` modules.

### 3) DSA Run (with custom input)
**POST** `/api/dsa/run`
```json
{
  "code": "const n=Number(next());let s=0;for(let i=0;i<n;i++){s+=Number(next())}console.log(s)",
  "input": "5\n10\n20\n30\n40\n50\n",
  "timeoutMs": 3000
}
```
**Response**
```json
{
  "id": "mongo-id",
  "ok": true,
  "stdout": "150\n",
  "stderr": "",
  "durationMs": 65
}
```

**Input helpers available to user code:**
- `readInput()` → full input string
- `readLines()` → array of lines
- `next()` → line iterator

> If user code uses `fs.readFileSync('/dev/stdin')` (Linux style), add the optional **mock `/dev/stdin`** patch shown in the docs for Windows support.

---

## 🧪 Quick Test Snippets

### React (SSR)
**Code**
```jsx
export default function Welcome({ name }) {
  return <h1>Hello, {name}!</h1>;
}
```
**Props**
```json
{ "name": "Shivam" }
```

### React (Run Live, interactive)
```jsx
import { useState } from "react";
export default function Counter({ start = 0 }) {
  const [count, setCount] = useState(start);
  return (
    <div>
      <h1>React Counter</h1>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(count - 1)}>-</button>
    </div>
  );
}
```
Use **Compile JSX** then **Run Live** in the UI.

### DSA (no input)
```js
let arr = [10, 20, 30, 40, 50];
let rev = [];
for (let i = arr.length - 1; i >= 0; i--) rev.push(arr[i]);
console.log(rev.join(" "));
```

---

## 🧩 Backend Implementation Notes

### Babel
`@babel/preset-react` with `runtime: "automatic"` to avoid explicit React imports in user code.  
`@babel/preset-env` with `modules: "commonjs"`; we then force `module.exports`:
```js
// after compile we append:
;module.exports = exports.default || module.exports.default || module.exports;
```

### SSR Sandbox
- Uses `vm.createContext()`
- Injects a **safe `require`** that only resolves:
  - `react`
  - `react-dom/server`
  - `react/jsx-runtime`
  - `react/jsx-dev-runtime`
- No access to `process`, `fs`, or network

### DSA Runner
- Writes user code to a temp `.js` file
- Spawns a child node process
- Kills on timeout
- Captures stdout/stderr
- Optional: create `.tmp/dev/stdin` file to emulate Linux `/dev/stdin` on Windows

---

## 🛠️ Troubleshooting

**`ReferenceError: require is not defined` (SSR)**  
Ensure sandbox injects a safe `require` and Babel uses `runtime: "automatic"`.

**`ValidationError: mode ... not a valid enum`**  
`Run` model must include `react-compile`, `react-ssr`, `dsa-run` in enum.

**Windows: `ENOENT: no such file or directory, open 'D:\dev\stdin'`**  
User code used `/dev/stdin`. Either use input helpers (`next()`, `readLines()`) or enable the mock `/dev/stdin` patch.

**`TypeError: The "path" argument must be of type string ... Received undefined`**  
If `tempFS.makeTempFile()` is async (because of dynamic `uuid` import), always `await makeTempFile()` where called.

---

## 🧾 Example CURL

**Compile JSX**
```bash
curl -X POST http://localhost:4000/api/react/compile   -H "Content-Type: application/json"   -d '{"code":"export default function A(){return <h1>Hi</h1>}"}'
```

**SSR**
```bash
curl -X POST http://localhost:4000/api/react/ssr   -H "Content-Type: application/json"   -d '{"code":"export default function A({n}){return <h1>Hi {n}</h1>}","props":{"n":"Shivam"}}'
```

**DSA Run**
```bash
curl -X POST http://localhost:4000/api/dsa/run   -H "Content-Type: application/json"   -d '{"code":"console.log(2+3);"}'
```

---

## 📦 Dependencies

### Backend
- express, mongoose
- react, react-dom, react-dom/server
- @babel/core, @babel/preset-env, @babel/preset-react

### Frontend
- react, react-dom, vite
- @uiw/react-codemirror, @codemirror/lang-javascript, @codemirror/theme-one-dark
- tailwindcss, postcss, autoprefixer
- axios, react-hot-toast, lucide-react

---

## 🧰 Scripts (suggested)

**backend/package.json**
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "node server.js"
  }
}
```

**frontend/package.json**
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

**root package.json (optional)**
```json
{
  "scripts": {
    "start": "concurrently \"npm run dev --prefix backend\" \"npm run dev --prefix frontend\""
  }
}
```

---

## 🏁 License
MIT © 2025 Shivam Shrivastava
