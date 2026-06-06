# Capacity Planning Visualizer

A local browser tool for explaining capacity planning concepts in a system design video: QPS, storage growth, and network bandwidth.

Built with Vite, React, and TypeScript.

## What It Shows

- QPS and compute pressure from DAU, requests per user, peak factor, and read/write split.
- Storage growth from uploads, metadata, retention, replication, indexing, and cache working set.
- Network bandwidth from QPS, payload size, ingress, egress, and CDN offload.
- A cheat sheet with quick interview math anchors.

## Run Locally

### Prerequisites

- Node.js 20 or newer
- npm, which is included with Node.js

### Install Dependencies

```bash
npm install
```

### Start the Development Server

```bash
npm run dev
```

Then open the local URL printed by Vite, usually `http://localhost:5173/`.

If you want to bind the server to your local machine explicitly, run:

```bash
npm run dev -- --host 127.0.0.1
```

## Build

```bash
npm run build
```

The production files are generated in `dist/`.

## Preview the Production Build

```bash
npm run preview
```

Then open the local preview URL printed by Vite.

## Available Scripts

- `npm run dev` starts the Vite development server.
- `npm run build` type-checks the app and creates a production build.
- `npm run preview` serves the production build locally.
- `npm run lint` runs ESLint.
