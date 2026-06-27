# Rules for Coding Agents in `vercel-workflows-playground`

Welcome! This file contains workspace-specific rules and context to guide development in the `vercel-workflows-playground` repository.

## 1. Project Overview & Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`) with custom CSS variables inside `globals.css`.
- **Workflow Engine**: `@workflow/next` and `workflow` packages for orchestrating multi-step, durable AI workflows.
- **AI Integration**: `@ai-sdk/google` (Gemini), `@ai-sdk/openai` (GPT), `@ai-sdk/deepseek` (DeepSeek), and the unified `ai` package (Vercel AI SDK).

## 2. Coding Guidelines for Vercel Workflows
- **Workflow Definitions**:
  - Always mark workflows with the `"use workflow"` directive at the top of the function.
  - Always mark workflow steps with the `"use step"` directive.
  - Workflows must be durable and state-safe. Avoid external side-effects outside of step functions.
- **Workflow State & Streaming**:
  - The workflow updates status in real-time by writing to a writable stream (`getWritable<string>()` from `workflow`).
  - Use `writeProgress(stepName, status, message, data)` to report execution steps (e.g. `vision`, `validation`).
- **Keys Management**:
  - The application reads API keys (DeepSeek, Gemini, OpenAI) either from environment variables (`DEEPSEEK_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`) or from request payloads passed from client-side `localStorage`. Ensure fallback options are gracefully handled.

## 3. UI/UX & Frontend Guidelines
- **Modern Design**: The page uses a modern, premium dark aesthetic (dark mode, glassmorphism, radial gradients, lucide-react icons, animated status steppers).
- **Responsive Layout**: Maintain responsive grid layouts (`grid-cols-1 lg:grid-cols-12`) so that inputs and validation results scale well on all screens.
- **Accessibility**: Ensure form elements have clear labels, accessible icons, and tab targets.

## 4. Workflow API Routes
- **Validation Starter**: `/api/validate` (accepts POST request with images, copy text, guidelines, and optional API keys, returns `runId`).
- **Status Stream / Poll**: `/api/runs/[id]` (supports Server-Sent Events / Event Stream to stream progression chunk-by-chunk, and falls back to polling).

## 5. Environment & Commands
- **Package Manager**: `pnpm` is preferred.
- **Development Server**: `pnpm dev` or `npm run dev`.
- **Build Verification**: Run `pnpm build` to verify TypeScript types and build success after making structural changes.
