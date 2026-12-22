// 글 아래에 보일 핵심 용어를 직접 고른 목록입니다. 여기 없는 글은 term-links.mjs의 점수로 고릅니다.
// 본문에 우연히 나온 낱말이 핵심 용어 자리를 차지하는 글만 적습니다. 백과에 없는 이름을 적으면 빌드가 멈춥니다.
const list=`
scope | MVP | Core Loop | Scope Creep | Win Condition | Prototype
prd | PRD | Spec | Acceptance Criteria | User Story | Markdown
aitool | Claude Code | Codex CLI | Cursor IDE | LLM | Agent
harness | Harness | Agent | Tool Use / Function Calling | MCP | Human-in-the-loop
context | Context Window | AGENTS.md / CLAUDE.md | Context Engineering | System Prompt | Constraint
request | Prompt | Constraint | Output Format | Few-shot Prompting | Prompt Engineering
prototype | Prototype | MVP | AI Prototyping | Playtest | Iteration
slice | Plan Mode | Commit | Iteration | MoSCoW | Diff Review
showing | Vision Model | Wireframe | Mockup | Design Mode | Canvases
playcheck | Acceptance Criteria | Test Case | Manual Test | Regression | Playtest
diffcheck | Diff Review | git diff | Overengineering | Regression | Agent Review
debug | DevTools | Console | Repro | Breakpoint | Network Tab
stuck | Repro | Checkpoint / Rewind | Context Window | Hallucination | /clear
git | Git | Commit | Checkpoint / Rewind | Branch | GitHub
safecheck | Personal Information | API Key Leak | Secret Management | Data Minimization | Parental Consent
handoff | README | Changelog | Commit | /export | Context Window
introgenre | Core Loop | Platformer | Tower Defense | Roguelike | Turn-based
loop | Core Loop | Win Condition | Lose Condition | Reward Loop | Difficulty Curve
platformer | Platformer | Level Design | Checkpoint | Coyote Time | Tilemap
racing | Racing Game | Checkpoint | Friction | Camera Follow | Delta Time
rhythm | Rhythm Game | Audio Latency | Input Buffer | AudioContext | BGM
shooter | Shooter | Projectile | Cooldown | Hitbox / Hurtbox | Object Pool
roguelike | Roguelike | RNG | Loot Table | Procedural Generation | Seed
defense | Tower Defense | Wave | Spawn | Pathfinding | Game Balance
strategy | Strategy Game | Turn-based | FSM | Game Balance | Tilemap
puzzle | Puzzle Game | Hint System | Clue | Win Condition | Difficulty Curve
topdown | Top-down | Vector | Camera Follow | Tilemap | CharacterBody2D
iso | Isometric | Orthographic | Y-Sort | Tilemap | Coordinate System
follow | Camera Follow | Camera Bounds | Interpolation | Dead Zone | Cinemachine
depth | Y-Sort | Z-Buffer | Sorting Layer | setDepth() | Sprite
billboard | Billboard | Sprite | Camera | Alpha Clipping | LOD
pointer | Pointer Event | Touch Target | Multi-touch | setPointerCapture() | touch-action
jump | Coyote Time | Input Buffer | Variable Jump Height | Double Jump | Gravity
body | Rigid Body | Collider | Kinematic Body | Static Body | Gravity
collision | Trigger | Collider | Collision Layer / Mask | Hitbox / Hurtbox | AABB
joint | Joint | Rigid Body | Restitution | Ragdoll | Physics Material
state | FSM | Enum | Animation State Machine | Behavior Tree | Time Scale
sceneflow | Scene | SceneManager | scene.launch() | Game Over | Save / Load
astar | A* | Pathfinding | NavMesh | Tilemap | BFS / DFS
wave | Wave | Spawn | Difficulty Curve | Game Balance | Object Pool
seed | Seed | Procedural Generation | RNG | Perlin Noise | Chunk
feedback | Game Feel | Game Juice | Screen Shake | Hit Stop | Reduced Motion
scoring | Score | High Score | Combo | Leaderboard | Collectible
pool | Object Pool | Garbage Collection Spike | Scratch Clone | Instantiate() | Frame Drop
raster | Raster | PNG | JPEG | WebP / AVIF | Alpha Channel
svg | SVG | Vector Graphics | Raster | PNG | Lottie
pixel | Pixel Art | Aseprite | image-rendering | Texture Filtering | Sprite Sheet
mesh | Mesh | Material | Vertex | PBR | Normal Map
uv | UV | UV Unwrapping | Texture | UV Seam | Normal Map
blender | Blender | Modifier Stack | Apply Transform | Decimate | GLB
glb | GLB | glTF | GLTFLoader | Draco | Meshopt
station | Three.js | GLTFLoader | Scene Graph | GLB | AnimationMixer
imageai | Image Generation | Alpha Channel | Inpainting | Reference Image | Nano Banana
tripo | Retopology | Auto-rigging | GLB | Mesh | AI-Generated Content Copyright
meshy | Retopology | GLB | Texture | CC BY | AI-Generated Content Copyright
higgsfield | Image-to-Video | Text-to-Video | Resolution | Reference Image | AI-Generated Content Copyright
sprites | Sprite Sheet | Sprite | Frame-by-frame Animation | Texture Atlas | Pivot / Anchor Point
rig | Rigging | Bone | Skinning | Skeleton / Armature | IK
easing | Easing | Tween | CSS Transition | @keyframes | GSAP
particles | Particle System | VFX | Trail | Blend Mode | Object Pool
stateanim | Animation State Machine | Animation Clip | Blend Tree | Crossfade | Root Motion
audio | SFX | BGM | Autoplay Policy | AudioContext | Audio Sprite
kenney | CC0 | Attribution | Sprite Sheet | SFX | License
freesound | CC0 | CC BY | CC BY-NC | Attribution | SFX
hangulfont | Font License | SIL OFL | Subset Font | Font Loading | Unicode
canvas | Canvas 2D | DPR | requestAnimationFrame | Blend Mode | ResizeObserver
webgl | WebGL | GPU | GLSL | WebGLRenderer | webglcontextlost
webgpu | WebGPU | WGSL | WebGL | GPU | Shader
shader | Shader | Fragment Shader | Vertex Shader | Uniform | Shader Graph
unity | Unity | Prefab | MonoBehaviour | C# | Build Target
godot | Godot | Node | Scene Tree | GDScript | Event / Signal
unreal | Unreal Engine | Global Illumination | Ray Tracing | Control Rig | Build Target
unitycli | Unity | CLI | Build Target | Build Profiles | CI / CD
entry | 엔트리 | 신호 보내기 | 엔트리 리스트 | 대답 블록 | 엔트리 함수
scratch | Scratch | Broadcast | Scratch Clone | Costume | Scratch Stage
makecodearcade | MakeCode Arcade | Scratch | JavaScript | Sprite | Tilemap
gdevelop | Game Engine | DOM Event | Variable | Sprite | Tilemap
construct | Game Engine | Sprite | Tilemap | Web App | License
phaser | Phaser | Scene | Arcade Physics | Sprite | Tilemap
excalibur | Game Engine | TypeScript | Scene | Collider | Phaser
pixi | PixiJS | WebGL | WebGPU | Sprite | Phaser
konva | Canvas 2D | Drag and Drop | Pointer Event | Vector Graphics | Web App
kaplay | Component | Scene | Collider | Phaser | JavaScript
three | Three.js | Scene Graph | WebGLRenderer | Camera | Material
babylon | Inspector | WebGL | WebGPU | Scene | GLB
playcanvas | Hierarchy | WebGL | Component | GLB | Three.js
reactthreefiber | React Three Fiber | Three.js | React | UI Component | Scene Graph
defold | Lua | Game Engine | Build Target | Scene | Sprite
cocos | Game Engine | TypeScript | Prefab | Build Target | Node
renpy | Visual Novel | Dialogue System | Branching / Ending | Save / Load | Python
pygame | Python | Game Loop | Sprite | FPS | if __name__ == "__main__"
twine | Branching / Ending | Dialogue System | Variable | HTML | if / else
arcade | Arcade Physics | AABB | Collider | setBounce() | setImmovable()
matter | Matter.js | Rigid Body | Restitution | Friction | Tunneling
box2d | Physics Engine | Rigid Body | Fixed Timestep | Collider | Joint
rapier | Rigid Body | Deterministic Physics | WebAssembly | Collider | Raycast
webui | HTML | CSS | DOM | JavaScript | DOM Event
responsive | Responsive Design | Media Query | Viewport | Touch Target | Orientation
motionpref | Reduced Motion | matchMedia() | Three Flashes | Accessibility | CSS Animation
tailwind | Tailwind CSS | Utility-first CSS | @theme | @layer | CSS Variables
react | React | UI Component | State | Props | Re-render
vue | Vue | Reactivity | Composition API | Directive | Template Syntax
svelte | Svelte | Reactivity | UI Component | Compiler | State
angular | TypeScript | UI Component | Dependency Injection | Template Syntax | Directive
htmx | HTML | Attribute | AJAX | CDN | SSR
shadcn | shadcn/ui | Radix UI | Tailwind CSS | dialog | Accessibility
zustand | Zustand | Global State | State | Re-render | React
motion | Motion | GSAP | CSS Transition | Reduced Motion | Spring Animation
astro | Astro | Islands Architecture | SSG | Hydration | MPA
nextjs | Next.js | App Router | React Server Components | SSR | Server Actions
nuxt | Vue | SSR | File-based Routing | SSG | Hydration
sveltekit | Svelte | SSR | File-based Routing | SSG | Vite
vitest | Vitest | Unit Test | Test Suite | Mock | Watch Mode
playwright | Playwright | E2E Test | Locator | Auto-waiting | Trace Viewer
sentry | Sentry | Source Map | Breadcrumbs | Error Rate | Data Masking
vite | Vite | Dev Server | HMR | Build | import.meta.env
typescript | TypeScript | Type Annotation | tsconfig.json | any | Type Check
rust | Rust | WebAssembly | Compiler | Result Type | Tauri
appbuilder | Lovable | Bolt | v0 | Replit | AI Prototyping
tauri | Tauri | WebView | Rust | Installer | Code Signing
electron | Electron | Auto Update | Code Signing | Installer | Native API
pwa | PWA | Service Worker | Web App Manifest | Offline-first | Push Notification
capacitor | Capacitor | WebView | Hybrid App | Native API | APK / AAB
ionic | Capacitor | Hybrid App | Component Library | Safe Area | WebView
flutter | Flutter | Cross-platform | Native App | APK / AAB | Native API
flame | Flutter | Game Loop | Component | Sprite | Collider
reactnative | React Native | Expo | Native App | Cross-platform | React
expo | Expo | React Native | OTA Update | APK / AAB | Push Notification
kmp | Kotlin Multiplatform | Kotlin | Cross-platform | Native App | Jetpack Compose
maui | C# | Cross-platform | Native App | Native API | APK / AAB
swiftui | SwiftUI | Swift | Native App | TestFlight | State
jetpack | Jetpack Compose | Kotlin | Native App | State | APK / AAB
winui | C# | Native App | MSIX | Native API | Code Signing
local | localStorage | IndexedDB | sessionStorage | Storage Quota | Auto-save
serverapi | API | HTTP | Endpoint | JSON | Server-side Validation
baas | BaaS | Authentication | Database | RLS | Security Rules
sync | WebSocket | Server-Sent Events | Polling | Presence | State Synchronization
supabase | Supabase | RLS | Table Editor | Supabase Auth | Supabase Realtime
firebase | Firebase | Cloud Firestore | Security Rules | Firebase Auth | onSnapshot
appwrite | BaaS | Authentication | Database | Object Storage | Docker
pocketbase | SQLite | BaaS | Realtime Subscription | Authentication | VPS
convex | BaaS | Realtime Subscription | TypeScript | Query | Database
appsscript | Google Apps Script | doGet / doPost | Web App Deployment | LockService | Apps Script Quotas
d1 | Cloudflare D1 | Workers KV | SQL | D1 Prepared Statement | Worker Binding
api | LLM | API Key | Token | Structured Output | RAG
hono | Hono | Cloudflare Workers | Middleware | Route Handler | Zod
fastapi | FastAPI | Python | Swagger UI | Endpoint | Schema Validation
express | Express | Node.js | Middleware | Route Handler | Error Handling Middleware
fastify | Node.js | JSON Schema | Route Handler | Express | Schema Validation
nestjs | TypeScript | Dependency Injection | Controller | Module | Express
django | Python | ORM | MVC | Migration | Authentication
colyseus | Colyseus | Room | State Synchronization | allowReconnection() | Authoritative Server
nakama | Authoritative Server | Matchmaking | Leaderboard | Lobby | Docker
durableobjects | Durable Objects | WebSocket Hibernation API | Durable Object Alarm | Durable Object SQLite Storage | Worker Binding
socketio | Socket.IO | Room | Acknowledgement | Reconnection | Polling
deploy | Cloudflare Pages | Deploy | Preview Deployment | Build Command | _headers
workersstatic | Workers Static Assets | Cloudflare Workers | wrangler.jsonc | _headers | Static Hosting
netlify | Netlify | Preview Deployment | Atomic Deployment | netlify.toml | Redirect / Rewrite
githubpages | GitHub Pages | Static Hosting | GitHub Actions | Repository | Relative / Absolute Path
itch | Web App | HTML | iframe | Static Hosting | Fullscreen API
r2 | Cloudflare R2 | Object Storage | Egress Fee | R2 Public Bucket | Presigned URL
vercel | Vercel | Preview Deployment | Next.js | Framework Preset | Spend Limit
firebasehosting | Firebase Hosting | Static Hosting | Preview Deployment | Firebase CLI | firebase.json
amplify | AWS | Static Hosting | Preview Deployment | Build Command | CI / CD
azurestatic | Azure | Static Hosting | Preview Deployment | GitHub Actions | Serverless
faas | FaaS | Serverless | Cold Start | Cloudflare Workers | AWS Lambda
cloudflareworkers | Cloudflare Workers | Wrangler | Worker Binding | Edge Network | Cron Trigger
lambda | AWS Lambda | Serverless | Cold Start | Concurrency | IAM
paas | PaaS | Deploy | Autoscaling | Environment Variable | Container
saas | SaaS | Seat | Data Processing Entrustment | Terms of Service | PaaS
cloudrun | Container | Scale to Zero | Cold Start | Google Cloud | Port Mapping
render | PaaS | Cold Start | Health Check | Deploy | Environment Variable
flyio | PaaS | Container | Region | Dockerfile | Virtual Machine
railway | PaaS | Pay-as-you-go | Spend Limit | Environment Variable | Dockerfile
iaas | IaaS | Virtual Machine | SSH | Linux | Region
lightsail | VPS | AWS | Linux | SSH | Bandwidth
ec2 | AWS | Virtual Machine | SSH | IAM | Pay-as-you-go
ncpserver | VPS | Region | Virtual Machine | SSH | Linux
digitalocean | VPS | Virtual Machine | SSH | Linux | Pay-as-you-go
`
export const termPicks=Object.fromEntries(list.trim().split('\n').map(row=>{const [id,...names]=row.split(' | ');return [id,names]}))
