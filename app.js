document.addEventListener("DOMContentLoaded", () => {
  // --- 1. Theme Toggle ---
  const themeToggleBtn = document.getElementById("theme-toggle");
  const storedTheme = localStorage.getItem("theme") || "light";

  if (storedTheme === "light") {
    document.body.setAttribute("data-theme", "light");
  } else {
    document.body.removeAttribute("data-theme");
  }

  themeToggleBtn.addEventListener("click", () => {
    const currentTheme = document.body.getAttribute("data-theme");
    if (currentTheme === "light") {
      document.body.removeAttribute("data-theme");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
    }
  });

  // --- Toast Notification Manager ---
  const toastContainer = document.getElementById("toast-container");
  const showToast = (message) => {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" class="toast-icon"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
      <span class="toast-message">${message}</span>
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  };

  // --- 2. Generic Clipboard Utility ---
  const genericCopyBtns = document.querySelectorAll(".code-box .copy-btn");
  genericCopyBtns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const codeBlock = btn.closest(".code-box").querySelector("code");
      const textToCopy = codeBlock.textContent.trim();
      const originalText = btn.textContent;

      try {
        await navigator.clipboard.writeText(textToCopy);
        btn.textContent = "Copied!";
        btn.style.color = "var(--accent-green)";
        showToast("📋 Code snippet copied to clipboard!");
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.color = "";
        }, 1800);
      } catch (err) {
        console.error("Failed to copy text: ", err);
      }
    });
  });

  // --- 3. Dynamic Shell Syntax Highlighter ---
  const highlightShell = (code) => {
    // Escape HTML first to prevent injection and rendering bugs
    let html = code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const strings = [];
    const comments = [];

    // Extract strings first to prevent matching keywords or commands inside them
    html = html.replace(/("[^"\\]*(?:\\.[^"\\]*)*")/g, (match) => {
      strings.push(match);
      return `___STR_${strings.length - 1}___`;
    });

    // Extract comments to prevent matching keywords inside comments
    html = html.replace(/(#[^\n]*)/g, (match) => {
      comments.push(match);
      return `___COM_${comments.length - 1}___`;
    });

    // Highlight package managers
    html = html.replace(/\b(pacman|paccache)\b/g, '<span class="syntax-pkg">$1</span>');

    // Highlight system commands
    html = html.replace(/\b(sudo|systemctl|usermod|curl|tee|mkdir|export|newgrp|ollama)\b/g, '<span class="syntax-cmd">$1</span>');

    // Highlight environment variables
    html = html.replace(/(\$[A-Z_a-z0-9]+)/g, '<span class="syntax-var">$1</span>');

    // Restore comments wrapped in formatting tags
    html = html.replace(/___COM_(\d+)___/g, (match, index) => {
      return `<span class="syntax-comment">${comments[parseInt(index)]}</span>`;
    });

    // Restore strings wrapped in formatting tags
    html = html.replace(/___STR_(\d+)___/g, (match, index) => {
      return `<span class="syntax-string">${strings[parseInt(index)]}</span>`;
    });

    return html;
  };

  // --- 4. Interactive System Configurator ---
  const gpuInputs = document.querySelectorAll('input[name="gpu"]');
  const cpuInputs = document.querySelectorAll('input[name="cpu"]');
  const workloadInputs = document.querySelectorAll('input[name="workload"]');
  
  const metricLatency = document.getElementById("metric-latency");
  const metricPerf = document.getElementById("metric-perf");
  const configCode = document.getElementById("config-code");
  const configNotes = document.getElementById("config-notes");
  const configCopyBtn = document.getElementById("config-copy-btn");

  const updateConfigurator = () => {
    const gpu = document.querySelector('input[name="gpu"]:checked').value;
    const cpu = document.querySelector('input[name="cpu"]:checked').value;
    const workload = document.querySelector('input[name="workload"]:checked').value;

    let latencyBoost = -10;
    let throughputBoost = 8;
    let explanationText = "";
    let scriptOutput = "";

    // 1. Calculate Metrics
    if (cpu === "v4") {
      latencyBoost -= 5;
      throughputBoost += 8;
    }
    if (gpu === "nvidia") {
      latencyBoost -= 8;
      throughputBoost += 15;
    } else if (gpu === "amd") {
      latencyBoost -= 6;
      throughputBoost += 12;
    } else if (gpu === "intel") {
      latencyBoost -= 3;
      throughputBoost += 4;
    }

    if (workload === "ai") {
      throughputBoost += 5;
    } else if (workload === "gaming") {
      latencyBoost -= 3;
    }

    metricLatency.textContent = `${latencyBoost}%`;
    metricPerf.textContent = `+${throughputBoost}%`;

    // 2. Generate script text
    scriptOutput += `#!/usr/bin/env bash\n# Custom optimization profile: CPU=x86-64-${cpu.toUpperCase()} | GPU=${gpu.toUpperCase()} | Task=${workload.toUpperCase()}\n\n`;
    scriptOutput += `# 1. Perform optimized system update\nsudo pacman -Syu --noconfirm\n\n`;

    let ollamaPkg = "ollama";
    if (gpu === "nvidia") {
      ollamaPkg = "ollama-cuda";
      explanationText = "Configures NVIDIA CUDA libraries directly, offloading matrix weights to VRAM channels. Core GPU acceleration is active.";
    } else if (gpu === "amd") {
      ollamaPkg = "ollama-rocm";
      explanationText = "Configures AMD ROCm compute runtimes. Note: Consumer GPUs may require environmental overrides.";
    } else if (gpu === "intel") {
      ollamaPkg = "ollama-vulkan";
      explanationText = "Configures Vulkan API libraries for Intel Graphics. Enables VA-API video layers.";
    } else {
      explanationText = "Executes LLM tensor operations on CPU instructions using optimized AVX compiler flags.";
    }

    scriptOutput += `# 2. Install dependencies and specific Ollama build\n`;
    scriptOutput += `sudo pacman -S --needed --noconfirm base-devel git curl ripgrep ${ollamaPkg}\n\n`;
    scriptOutput += `# 3. Configure hardware access group arrays\nsudo usermod -aG video,render $USER\n\n`;

    if (gpu === "amd") {
      scriptOutput += `# 4. Generate systemd environmental overrides for ROCm\n`;
      scriptOutput += `sudo mkdir -p /etc/systemd/system/ollama.service.d/\n`;
      scriptOutput += `echo -e "[Service]\\nEnvironment=\\"HSA_OVERRIDE_GFX_VERSION=10.3.0\\"" | sudo tee /etc/systemd/system/ollama.service.d/override.conf\n`;
      scriptOutput += `sudo systemctl daemon-reload\n\n`;
    } else if (workload === "ai" && gpu === "nvidia") {
      scriptOutput += `# 4. Configure systemd concurrency and Flash Attention overrides\n`;
      scriptOutput += `sudo mkdir -p /etc/systemd/system/ollama.service.d/\n`;
      scriptOutput += `echo -e "[Service]\\nEnvironment=\\"OLLAMA_FLASH_ATTENTION=1\\"\\nEnvironment=\\"OLLAMA_NUM_PARALLEL=2\\"" | sudo tee /etc/systemd/system/ollama.service.d/override.conf\n`;
      scriptOutput += `sudo systemctl daemon-reload\n\n`;
    }

    scriptOutput += `# 5. Activate Ollama runtime service\n`;
    scriptOutput += `sudo systemctl enable --now ollama.service\n\n`;

    if (workload === "gaming") {
      scriptOutput += `# 6. Install low-latency gaming engine layers\n`;
      scriptOutput += `sudo pacman -S --needed --noconfirm proton-cachyos gamemode mangohud\n\n`;
    }

    scriptOutput += `# 7. Fetch local model and install Nous Hermes Agent\n`;
    scriptOutput += `ollama pull hermes3:8b\n`;
    scriptOutput += `curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash\n`;
    scriptOutput += `export PATH="$HOME/.local/bin:$PATH"\n`;

    // Write syntax-highlighted code output
    configCode.innerHTML = highlightShell(scriptOutput);
    configNotes.innerHTML = `<strong>Optimization Notice:</strong> ${explanationText} Compiled targeting <code>x86-64-${cpu}</code> optimizations.`;
  };

  // Wire up listeners
  [gpuInputs, cpuInputs, workloadInputs].forEach((inputGroup) => {
    inputGroup.forEach((input) => {
      input.addEventListener("change", updateConfigurator);
    });
  });

  updateConfigurator();

  // Copy Configurator Script
  configCopyBtn.addEventListener("click", async () => {
    // configCode.textContent maps raw code text without html tags
    const textToCopy = configCode.textContent.trim();
    const originalText = configCopyBtn.textContent;

    try {
      await navigator.clipboard.writeText(textToCopy);
      configCopyBtn.textContent = "Copied!";
      configCopyBtn.style.color = "var(--accent-green)";
      showToast("📋 Configuration setup script copied to clipboard!");
      
      setTimeout(() => {
        configCopyBtn.textContent = originalText;
        configCopyBtn.style.color = "";
      }, 1800);
    } catch (err) {
      console.error("Failed to copy configurator script: ", err);
    }
  });

  // Download Configurator Script
  const configDownloadBtn = document.getElementById("config-download-btn");
  configDownloadBtn.addEventListener("click", () => {
    const textToDownload = configCode.textContent.trim();
    const blob = new Blob([textToDownload], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cachy-setup.sh";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  // --- 5. FAQ Accordion ---
  const faqBlocks = document.querySelectorAll(".faq-block");

  faqBlocks.forEach((block) => {
    const trigger = block.querySelector(".faq-trigger");
    const body = block.querySelector(".faq-body");

    trigger.addEventListener("click", () => {
      const isActive = block.classList.contains("active");

      faqBlocks.forEach((b) => {
        b.classList.remove("active");
        b.querySelector(".faq-body").style.maxHeight = null;
      });

      if (!isActive) {
        block.classList.add("active");
        body.style.maxHeight = body.scrollHeight + "px";
      } else {
        block.classList.remove("active");
        body.style.maxHeight = null;
      }
    });
  });

  // --- 6. VRAM & Context Calculator ---
  const vramModelSelect = document.getElementById("vram-model");
  const vramCustomInput = document.getElementById("vram-custom-size");
  const vramQuantSelect = document.getElementById("vram-quant");
  const vramContextSlider = document.getElementById("vram-context");
  const vramContextVal = document.getElementById("vram-context-value");

  const vramWeightsVal = document.getElementById("calc-weights-val");
  const vramCacheVal = document.getElementById("calc-cache-val");
  const vramTotalVal = document.getElementById("calc-total-val");
  const vramRecommendation = document.getElementById("calc-recommendation");
  const vramProgressBar = document.getElementById("calc-progress-bar");

  const updateVramCalculator = () => {
    let params = parseFloat(vramModelSelect.value);
    if (params === 0) {
      vramCustomInput.style.display = "inline-block";
      params = parseFloat(vramCustomInput.value) || 0;
    } else {
      vramCustomInput.style.display = "none";
    }

    const bpw = parseFloat(vramQuantSelect.value);
    const context = parseInt(vramContextSlider.value);
    vramContextVal.textContent = `${context.toLocaleString()} tokens`;

    // 1. Calculate weights memory: Params * bits per weight / 8 bytes/bit. Plus 15% activation/system overhead.
    const weightVram = (params * bpw) / 8 * 1.15;

    // 2. Calculate KV Cache:
    // Dynamic approximation based on layer architecture:
    let layers = 32;
    let kvHeads = 8;
    let headDim = 128;
    if (params > 30) {
      layers = 80;
    } else if (params > 10) {
      layers = 48;
    }
    
    // FP16 KV Cache precision (2 bytes per element)
    const kvCacheVram = (2 * layers * kvHeads * headDim * context * 2) / 1e9;
    const totalVram = weightVram + kvCacheVram;

    vramWeightsVal.textContent = `${weightVram.toFixed(2)} GB`;
    vramCacheVal.textContent = `${kvCacheVram.toFixed(2)} GB`;
    vramTotalVal.textContent = `${totalVram.toFixed(2)} GB`;

    // Recommendations & ProgressBar (against a flagship 24GB VRAM GPU)
    const percent = Math.min((totalVram / 24) * 100, 100);
    vramProgressBar.style.width = `${percent}%`;
    
    if (totalVram > 24) {
      vramProgressBar.style.backgroundColor = "#ef4444"; // Red for overflow
    } else if (totalVram > 16) {
      vramProgressBar.style.backgroundColor = "#f59e0b"; // Orange/Yellow
    } else {
      vramProgressBar.style.backgroundColor = "var(--accent-green)"; // Green
    }

    // Update visual segments bar (maxCapacity = 24GB baseline)
    const maxCapacity = 24.0;
    let wPct = (weightVram / maxCapacity) * 100;
    let cPct = (kvCacheVram / maxCapacity) * 100;
    let fPct = 100 - wPct - cPct;

    if (totalVram > maxCapacity) {
      const scaledTotal = weightVram + kvCacheVram;
      wPct = (weightVram / scaledTotal) * 100;
      cPct = (kvCacheVram / scaledTotal) * 100;
      fPct = 0;
    }

    document.getElementById("diagram-weights").style.width = `${wPct}%`;
    document.getElementById("diagram-cache").style.width = `${cPct}%`;
    document.getElementById("diagram-free").style.width = `${fPct}%`;

    document.getElementById("lbl-diag-weights").textContent = `${weightVram.toFixed(1)}GB`;
    document.getElementById("lbl-diag-cache").textContent = `${kvCacheVram.toFixed(1)}GB`;
    document.getElementById("lbl-diag-free").textContent = `${Math.max(0, maxCapacity - totalVram).toFixed(1)}GB`;

    let recText = "";
    if (totalVram <= 8) {
      recText = "🟢 <strong>Fits fully in entry-level hardware.</strong> Excellent for RTX 3060/4060, AMD RX 7600 (8GB VRAM). Runs at maximum speed.";
    } else if (totalVram <= 12) {
      recText = "🟢 <strong>Fits in mid-range GPUs.</strong> Perfect for RTX 3060 12GB or RTX 4070. High token throughput.";
    } else if (totalVram <= 16) {
      recText = "🟢 <strong>Fits in RTX 4060 Ti 16GB / RX 7800 XT.</strong> Good headroom for medium context windows.";
    } else if (totalVram <= 24) {
      recText = "🟡 <strong>Fits in standard consumer flagship (RTX 3090, 4090, RX 7900 XTX 24GB).</strong> Ready for large contexts or higher quantizations.";
    } else if (totalVram <= 48) {
      recText = "🟠 <strong>Requires Dual-GPU configuration.</strong> Needs 2x RTX 3090/4090 (48GB combined) or an Apple Mac Studio (64GB unified memory). CPU offloading will drastically reduce generation speeds.";
    } else {
      recText = "🔴 <strong>Requires multi-GPU datacenter hardware or unified system RAM.</strong> Recommend using GGUF format with partial CPU offloading. Warning: CPU offloading on desktop architectures will result in slow generation rates (< 5 tokens/sec).";
    }
    vramRecommendation.innerHTML = recText;
  };

  // Wire up listeners
  [vramModelSelect, vramQuantSelect, vramContextSlider].forEach((elem) => {
    elem.addEventListener("input", updateVramCalculator);
    elem.addEventListener("change", updateVramCalculator);
  });
  vramCustomInput.addEventListener("input", updateVramCalculator);
  updateVramCalculator();

  // VRAM Presets
  const vramPresets = document.querySelectorAll(".vram-preset-pill");
  vramPresets.forEach((pill) => {
    pill.addEventListener("click", () => {
      const modelVal = pill.getAttribute("data-model");
      const quantVal = pill.getAttribute("data-quant");
      const contextVal = pill.getAttribute("data-context");

      vramPresets.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");

      vramModelSelect.value = modelVal;
      vramQuantSelect.value = quantVal;
      vramContextSlider.value = contextVal;

      updateVramCalculator();
    });
  });

  [vramModelSelect, vramQuantSelect, vramContextSlider].forEach((elem) => {
    elem.addEventListener("input", () => {
      vramPresets.forEach((p) => p.classList.remove("active"));
    });
  });


  // --- 7. Docker Custom Script & Tab Switching ---
  const dockerGpuInputs = document.querySelectorAll('input[name="docker-gpu"]');
  const dockerScriptCode = document.getElementById("docker-script-code");
  const dockerCopyBtn = document.getElementById("docker-copy-btn");

  const updateDockerScript = () => {
    const gpu = document.querySelector('input[name="docker-gpu"]:checked').value;
    let script = "#!/usr/bin/env bash\n# Docker GPU runtime setup for CachyOS / Arch Linux\n\n";

    if (gpu === "nvidia") {
      script += `# 1. Install Docker, Docker Compose, and NVIDIA Container Toolkit\n`;
      script += `sudo pacman -S --needed --noconfirm docker docker-compose nvidia-container-toolkit\n\n`;
      script += `# 2. Configure NVIDIA container runtime hooks\n`;
      script += `sudo nvidia-ctk runtime configure --runtime=docker\n\n`;
      script += `# 3. Start and enable Docker service daemon\n`;
      script += `sudo systemctl enable --now docker.service\n\n`;
      script += `# 4. Configure permissions (optional, add user to docker group)\n`;
      script += `sudo usermod -aG docker $USER\n`;
      script += `newgrp docker # Activate group in current shell session\n\n`;
      script += `echo "NVIDIA container runtime installation complete. Verify setup with:"\n`;
      script += `echo "docker run --rm --gpus all nvidia/cuda:12.0.0-base-ubuntu22.04 nvidia-smi"\n`;
    } else {
      script += `# 1. Install Docker, Docker Compose, and ROCm libraries\n`;
      script += `sudo pacman -S --needed --noconfirm docker docker-compose opencl-rocm clinfo\n\n`;
      script += `# 2. Configure permissions for direct hardware access\n`;
      script += `# Docker containers access ROCm devices via /dev/kfd and /dev/dri\n`;
      script += `sudo usermod -aG docker,video,render $USER\n`;
      script += `sudo systemctl enable --now docker.service\n\n`;
      script += `echo "ROCm Docker configuration complete. Render groups updated."\n`;
      script += `echo "Verify ROCm container access with:"\n`;
      script += `echo "docker run --rm --device=/dev/kfd --device=/dev/dri rocm/dev-ubuntu-media:latest rocm-smi"\n`;
    }

    dockerScriptCode.innerHTML = highlightShell(script);
  };

  // Wire up listener for GPU change
  dockerGpuInputs.forEach((input) => {
    input.addEventListener("change", updateDockerScript);
  });
  updateDockerScript();

  // Copy Docker Script
  dockerCopyBtn.addEventListener("click", async () => {
    const textToCopy = dockerScriptCode.textContent.trim();
    const originalText = dockerCopyBtn.textContent;

    try {
      await navigator.clipboard.writeText(textToCopy);
      dockerCopyBtn.textContent = "Copied!";
      dockerCopyBtn.style.color = "var(--accent-green)";
      showToast("📋 Docker setup script copied to clipboard!");
      
      setTimeout(() => {
        dockerCopyBtn.textContent = originalText;
        dockerCopyBtn.style.color = "";
      }, 1800);
    } catch (err) {
      console.error("Failed to copy docker script: ", err);
    }
  });

  // Download Docker Script
  const dockerDownloadBtn = document.getElementById("docker-download-btn");
  dockerDownloadBtn.addEventListener("click", () => {
    const textToDownload = dockerScriptCode.textContent.trim();
    const blob = new Blob([textToDownload], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "docker-gpu-setup.sh";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  // Tab switching for docker compose files
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content-panel");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab");

      tabBtns.forEach((b) => b.classList.remove("active"));
      tabContents.forEach((c) => c.classList.remove("active"));

      btn.classList.add("active");
      document.getElementById(targetTab).classList.add("active");
    });
  });

  // Wire up compose copy buttons
  const composeCopyContainers = document.querySelectorAll("#docker-setup .tab-content-panel .code-box");
  composeCopyContainers.forEach((container) => {
    const btn = container.querySelector(".copy-btn");
    const code = container.querySelector("code");

    btn.addEventListener("click", async () => {
      const textToCopy = code.textContent.trim();
      const originalText = btn.textContent;

      try {
        await navigator.clipboard.writeText(textToCopy);
        btn.textContent = "Copied!";
        btn.style.color = "var(--accent-green)";
        showToast("📋 Docker Compose configuration copied to clipboard!");
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.color = "";
        }, 1800);
      } catch (err) {
        console.error("Failed to copy docker compose code: ", err);
      }
    });
  });

  // --- FAQ Filter & Live Search Logic ---
  const faqSearchInput = document.getElementById("faq-search");
  const faqTags = document.querySelectorAll("#faq-tags-container .faq-tag");
  const faqBlocksToFilter = document.querySelectorAll(".faq-holder .faq-block");

  let activeFilterTag = "all";
  let activeSearchQuery = "";

  const filterFAQ = () => {
    faqBlocksToFilter.forEach((block) => {
      const tags = block.getAttribute("data-tags") || "";
      const text = block.textContent.toLowerCase();
      
      const matchesTag = (activeFilterTag === "all" || tags.split(" ").includes(activeFilterTag));
      const matchesSearch = (activeSearchQuery === "" || text.includes(activeSearchQuery));

      if (matchesTag && matchesSearch) {
        block.style.display = "block";
      } else {
        block.style.display = "none";
        block.classList.remove("active");
        block.querySelector(".faq-body").style.maxHeight = null;
      }
    });
  };

  if (faqSearchInput) {
    faqSearchInput.addEventListener("input", (e) => {
      activeSearchQuery = e.target.value.toLowerCase().trim();
      filterFAQ();
    });
  }

  faqTags.forEach((tagBtn) => {
    tagBtn.addEventListener("click", () => {
      faqTags.forEach((t) => t.classList.remove("active"));
      tagBtn.classList.add("active");
      activeFilterTag = tagBtn.getAttribute("data-tag");
      filterFAQ();
    });
  });

  // --- Live Telemetry Canvas Mockup ---
  const teleCanvas = document.getElementById("telemetry-canvas");
  if (teleCanvas) {
    const ctx = teleCanvas.getContext("2d");
    const cpuLabel = document.getElementById("tele-cpu-pct");
    const vramLabel = document.getElementById("tele-vram-pct");
    const tpsLabel = document.getElementById("tele-tps");

    let width = teleCanvas.width;
    let height = teleCanvas.height;

    const resizeCanvas = () => {
      const rect = teleCanvas.getBoundingClientRect();
      teleCanvas.width = rect.width * window.devicePixelRatio;
      teleCanvas.height = rect.height * window.devicePixelRatio;
      width = teleCanvas.width;
      height = teleCanvas.height;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    const cpuPoints = Array(50).fill(20);
    const vramPoints = Array(50).fill(35);
    let tokenTimer = 0;
    let currentTps = 0;

    const renderTelemetry = () => {
      const cpuVal = Math.floor(Math.sin(Date.now() / 1000) * 15 + 45 + Math.random() * 8);
      const vramVal = Math.floor(Math.sin(Date.now() / 3000) * 5 + 68 + Math.random() * 2);
      
      cpuLabel.textContent = `${cpuVal}%`;
      vramLabel.textContent = `${vramVal}%`;

      tokenTimer += 1;
      if (tokenTimer % 60 === 0) {
        currentTps = (Math.random() * 12 + 18).toFixed(1);
      }
      tpsLabel.textContent = `${currentTps} t/s`;

      cpuPoints.push(cpuVal);
      cpuPoints.shift();

      vramPoints.push(vramVal);
      vramPoints.shift();

      const w = teleCanvas.clientWidth;
      const h = teleCanvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // Grid Lines
      ctx.strokeStyle = "rgba(128, 128, 128, 0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 20; i < h; i += 25) {
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
      }
      ctx.stroke();

      const drawWave = (points, color, scaleY, offset) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const step = w / (points.length - 1);
        for (let i = 0; i < points.length; i++) {
          const x = i * step;
          const y = h - (points[i] * (h / 100)) * scaleY - offset;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      drawWave(cpuPoints, "#6366f1", 0.6, 5);
      drawWave(vramPoints, "#10b981", 0.5, 15);

      requestAnimationFrame(renderTelemetry);
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    renderTelemetry();
  }

  // --- 8. Scroll Spy & Dynamic Sidebar Indicator ---
  const sections = document.querySelectorAll(".content-section");
  const sidebarLinks = document.querySelectorAll(".sidebar-link");
  const sidebarIndicator = document.getElementById("sidebar-indicator");

  const onScroll = () => {
    let scrollPos = window.scrollY || document.documentElement.scrollTop;
    
    // Add offset for the header height
    scrollPos += 140;

    let activeLink = null;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute("id");

      if (scrollPos >= top && scrollPos < top + height) {
        sidebarLinks.forEach((link) => {
          link.classList.remove("active");
          if (link.getAttribute("href") === `#${id}`) {
            link.classList.add("active");
            activeLink = link;
          }
        });
      }
    });

    // Animate active indicator vertical line
    if (activeLink && sidebarIndicator) {
      sidebarIndicator.style.opacity = "1";
      sidebarIndicator.style.top = `${activeLink.offsetTop}px`;
      sidebarIndicator.style.height = `${activeLink.offsetHeight}px`;
    } else if (sidebarIndicator) {
      sidebarIndicator.style.opacity = "0";
    }
  };

  window.addEventListener("scroll", onScroll);
  onScroll();

  // --- Floating Back to Top Button ---
  const backToTopBtn = document.getElementById("back-to-top-btn");
  if (backToTopBtn) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 400) {
        backToTopBtn.classList.add("visible");
      } else {
        backToTopBtn.classList.remove("visible");
      }
    });

    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }
});
