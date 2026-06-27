# CachyOS Optimizations & Local AI Workspace

A technical documentation website for setting up and optimizing **CachyOS** with **Ollama** and **Nous Research Hermes Agent**. Built as a lightweight, zero-dependency static site.

---

## What's Inside

### Interactive System Configurator
Select your GPU vendor (NVIDIA/AMD/Intel/CPU-only), processor instruction set (x86-64-v3 or v4), and primary workload — the configurator generates a tailored shell script with the correct Ollama package, systemd overrides, and driver configurations. Performance metrics (latency reduction, throughput boost) update in real time.

### OS Architecture Breakdown
Explains why CachyOS outperforms generic Linux distributions for local AI workloads:
- **x86-64-v3/v4 target compilation** — packages built with `-O3`, AVX2/AVX-512, and FMA flags
- **BORE CPU scheduler** — optimized interactive process priority for responsive desktops under heavy inference loads
- **ZRAM with ZSTD** — transparent RAM compression to prevent disk swap stalls when models exceed physical memory
- **Under 1.5 GB boot overhead** — minimal kernel packaging leaves more RAM/VRAM for model parameters

### Gaming Benchmarks
Side-by-side FPS comparison table (CachyOS vs Windows 11) across Cyberpunk 2077, Baldur's Gate 3, Elden Ring, and CS2, with an inline SVG performance graph.

### Advanced Performance Tuning
Documented system-level optimizations:
- Custom kernel parameters (`vm.swappiness`, `vm.vfs_cache_pressure`, `net.core.default_qdisc`)
- I/O scheduler selection (mq-deadline, kyber, BFQ)
- Package cache management with `paccache`
- Timeshift snapshot scheduling

### Windows VM Setup (QEMU/KVM)
Step-by-step guide for running Windows 10/11 inside Virt-Manager on CachyOS:
1. Installing `qemu-full`, `libvirt`, `virt-manager`, and `virtio-win`
2. Enabling `libvirtd` and configuring user group permissions
3. Creating a VM with VirtIO disk bus, VirtIO NIC, UEFI OVMF firmware, and virtual TPM 2.0
4. Loading VirtIO storage drivers during Windows installation

### Custom Agent Skills
Documentation for extending the Hermes Agent with custom automation skills — file structure, trigger patterns, and action scripts.

### Troubleshooting FAQ
Expandable accordion covering common issues:
- Ollama running on CPU instead of GPU
- `HSA_OVERRIDE_GFX_VERSION` for AMD consumer GPUs
- Flash Attention and parallel inference configuration
- Windows VM: missing storage drives, network adapters, TPM requirements, and libvirt permission errors

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Structure | Semantic HTML5 |
| Styling | Vanilla CSS (custom properties, grid, flexbox) |
| Logic | Vanilla JavaScript (no frameworks, no build step) |
| Fonts | [Inter](https://fonts.google.com/specimen/Inter) + [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) |
| Icons | Inline SVG (no icon library dependencies) |

Zero external JS dependencies. No bundler. No Node.js required.

---

## Running Locally

Any static file server works. The simplest option:

```bash
# Python (built into most Linux distros)
python3 -m http.server 8080

# Then open http://localhost:8080
```

Or use any alternative:

```bash
# Node.js
npx serve .

# PHP
php -S localhost:8080
```

---

## File Structure

```
.
├── index.html          # Main page — all sections and content
├── styles.css          # Design system — variables, grid layouts, animations
├── app.js              # Configurator logic, syntax highlighter, FAQ accordion
└── assets/
    └── fps_benchmark_graph.svg   # Gaming performance comparison chart
```

---

## Features

- **Dark/Light theme toggle** with `localStorage` persistence
- **Dynamic shell syntax highlighting** — comments, commands, packages, strings, and variables are color-coded in the configurator console
- **Scroll spy sidebar** — active section tracking as you scroll
- **Clipboard copy** with visual feedback on code blocks and the configurator script
- **Responsive layout** — sidebar collapses on smaller screens, grids reflow to single columns
- **SEO optimized** — proper meta tags, semantic heading hierarchy, descriptive title

---

## Contributing

Pull requests welcome. If you find an error in the documentation, a broken layout, or want to add a new section, feel free to open an issue or PR.

---

## License

This project is open source. See the original guide repository for license details:  
[a-collection-of-tweaks-and-notes-from-my-cachyos-journey](https://github.com/NishantJLU/a-collection-of-tweaks-and-notes-from-my-cachyos-journey)
