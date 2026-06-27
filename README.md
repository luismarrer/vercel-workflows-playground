# Vercel Workflows Playground

Welcome to the **Vercel Workflows Playground**! This repository demonstrates how to build, run, and stream durable, multi-step AI workflows in Next.js 16 (using App Router and React 19) powered by the `@workflow/next` engine and the Vercel AI SDK.

---

## 🌟 Core Demo: Instagram Brand Alignment & QA Validator

The central feature of this playground is a **three-level brand guidelines auditor** for Instagram posts. It evaluates both post copy and uploaded images for compliance, brand voice, and visual style.

### How the Workflow Runs Under the Hood

The workflow orchestrates four durable, state-safe steps:

```mermaid
graph TD
    A[Start Workflow] --> B[Step 1: Get Guidelines]
    B --> C[Step 2: Vision Analysis & Prompt Construction]
    C --> D[Step 3: Guideline Evaluation & Scoring]
    D --> E[Step 4: Parse & Format Results]
    E --> F[Return Validation Report]
    
    subgraph AI Models
        C -.->|Gemini 2.5 Flash / GPT-4o-mini| G[Image Analysis]
        D -.->|DeepSeek V3 / Gemini 2.5 Flash / GPT-4o-mini| H[Guideline Compliance Evaluation]
    end
```

1. **Get Guidelines** ([getGuidelinesStep](file:///Users/luis/Dev/vercel-workflows-playground/src/workflows/instagram-validator/steps/validation-flow.ts#L19-L22)): Loads the brand guidelines matching the selected post format (Single Image, Carousel, or Reel).
2. **Build Prompt & Analyze Visuals** ([buildPromptStep](file:///Users/luis/Dev/vercel-workflows-playground/src/workflows/instagram-validator/steps/validation-flow.ts#L25-L96)): Uses a multimodal vision model (Gemini or OpenAI) to perform visual analysis of any uploaded images (composition, visible OCR text, branding, aesthetic).
3. **Execute Brand Validation** ([validateStep](file:///Users/luis/Dev/vercel-workflows-playground/src/workflows/instagram-validator/steps/validation-flow.ts#L99-L171)): Evaluates the text caption and visual analysis against the three levels of brand guidelines using Gemini, DeepSeek, or OpenAI, generating a JSON validation report.
4. **Format & Return Response** ([getResponseStep](file:///Users/luis/Dev/vercel-workflows-playground/src/workflows/instagram-validator/steps/validation-flow.ts#L174-L200)): Cleans and parses the LLM output into a structured report containing score, pass/fail status, suggestions, and feedback.

---

## 🛠️ Project Tech Stack

- **Framework**: [Next.js 16 (App Router)](file:///Users/luis/Dev/vercel-workflows-playground/package.json#L19) and [React 19](file:///Users/luis/Dev/vercel-workflows-playground/package.json#L20)
- **Workflow Engine**: `@workflow/next` and `workflow` packages for durable, state-safe server orchestration.
- **AI Integrations**: Vercel AI SDK (`ai`), `@ai-sdk/google` (Gemini), `@ai-sdk/openai` (OpenAI), and `@ai-sdk/deepseek` (DeepSeek).
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`) with custom dark-mode, glassmorphism, and radial gradient aesthetics defined in [globals.css](file:///Users/luis/Dev/vercel-workflows-playground/src/app/globals.css).

---

## 📂 Project Structure

```
vercel-workflows-playground/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── api/                  # Backend API routes
│   │   │   ├── config/           # Detects server-side API keys status
│   │   │   ├── runs/[runId]/     # Status stream / polling endpoint
│   │   │   └── validate/         # Validation workflow initiator
│   │   ├── globals.css           # Global CSS variables & Tailwind v4
│   │   ├── layout.tsx            # Main layout wrapper
│   │   └── page.tsx              # Application homepage (loads presets)
│   ├── components/               # UI components
│   │   ├── GuidelinesEditor.tsx  # Interactive brand guideline markdown editor
│   │   ├── ImageSelector.tsx     # Base64 image uploader and previewer
│   │   ├── MainValidator.tsx     # Main dashboard interface
│   │   ├── ProgressStepper.tsx   # Animated progress/status stepper
│   │   ├── ReportView.tsx        # High-fidelity scorecard report viewer
│   │   └── SettingsModal.tsx     # API Key configurations (stored in LocalStorage)
│   ├── constants/                # Global configurations
│   ├── guidelines/               # Brand guideline preset markdown files
│   │   ├── general.md            # Level 1: General guidelines
│   │   ├── instagram.md          # Level 2: Instagram-specific guidelines
│   │   ├── single_image.md       # Level 3: Single-image preset
│   │   ├── carousel.md           # Level 3: Carousel preset
│   │   └── reel.md               # Level 3: Reel preset
│   ├── hooks/
│   │   └── useValidationWorkflow.ts # Core client hooks for SSE streaming/polling
│   ├── types/                    # Shared TypeScript interfaces
│   └── workflows/                # Durable workflow definitions
│       └── instagram-validator/
│           ├── index.ts          # Main workflow entry point
│           ├── types.ts          # Workflow input/output schemas
│           └── steps/            # Step definitions ("use step")
│               ├── image-analysis.ts
│               ├── progress.ts
│               └── validation-flow.ts
├── package.json                  # Scripts & dependencies
└── tsconfig.json                 # TypeScript compiler options
```

---

## ⚡ Getting Started

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure API Keys
The application will read API keys from environment variables or securely fall back to keys passed from the client-side `localStorage` via the Settings UI.

Create a `.env` file in the root directory:
```env
# Google Gemini (Default and recommended for Vision/Analysis)
GEMINI_API_KEY=your_gemini_api_key

# DeepSeek (Supported for main compliance reasoning)
DEEPSEEK_API_KEY=your_deepseek_api_key

# OpenAI (Supported fallback)
OPENAI_API_KEY=your_openai_api_key

# Optional Vercel AI Gateway Configs
AI_GATEWAY_API_KEY=your_gateway_key
```

### 3. Run Development Server
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to interact with the dashboard.

### 4. Build and Verify Types
```bash
pnpm build
```

---

## 📡 API Endpoints

### `POST` `/api/validate`
Initiates a brand validation run.
* **Payload**:
  ```json
  {
    "images": ["data:image/jpeg;base64,..."],
    "text": "Check out our brand new release!",
    "guidelines": {
      "general": "General guidelines copy...",
      "instagram": "Instagram guidelines copy...",
      "postType": "Post-specific guidelines...",
      "postTypeSelected": "single_image"
    },
    "apiKeys": {
      "gemini": "optional_client_key",
      "deepseek": "optional_client_key",
      "openai": "optional_client_key"
    }
  }
  ```
* **Response**:
  ```json
  {
    "message": "Validation workflow started successfully",
    "runId": "workflow-run-uuid"
  }
  ```

### `GET` `/api/runs/[runId]`
Provides real-time updates of the workflow's status.
* **Streaming**: When invoked with the header `Accept: text/event-stream`, this endpoint initiates a Server-Sent Events (SSE) stream returning chunk-by-chunk step progression logs.
* **Polling**: When called without the stream header, returns a JSON representation of the current status:
  ```json
  {
    "runId": "workflow-run-uuid",
    "status": "completed",
    "returnValue": {
      "imageAnalysis": "Visual analysis text...",
      "validation": "{\"status\":\"pass\",\"score\":90,...}"
    }
  }
  ```

### `GET` `/api/config`
Exposes which LLM provider keys are configured on the server environment. Returns a boolean map:
```json
{
  "serverKeys": {
    "deepseek": true,
    "gemini": true,
    "openai": false
  }
}
```

---

## 📝 Vercel Workflow Coding Rules

When contributing or extending workflows in this project, adhere strictly to the following framework rules:

1. **Workflow Definitions**:
   - Always mark the main workflow entry function with the `"use workflow"` directive at the very top of the function block.
   - Workflows must be completely state-safe and durable. Avoid side-effects inside the workflow function itself.
2. **Step Isolation**:
   - Always mark individual step functions with the `"use step"` directive.
   - Ensure all asynchronous calls, external fetches, database queries, and AI generation tasks are wrapped inside a step function to preserve execution state during retries or page reloads.
3. **Live Streaming Progress**:
   - Workflows report execution steps using the writable stream ([getWritable](file:///Users/luis/Dev/vercel-workflows-playground/src/workflows/instagram-validator/steps/progress.ts#L11)).
   - Report progress details via the helper [writeProgress](file:///Users/luis/Dev/vercel-workflows-playground/src/workflows/instagram-validator/steps/progress.ts#L3-L18):
     ```typescript
     await writeProgress("step-id", "running" | "completed" | "failed", "Human-readable progress message");
     ```
